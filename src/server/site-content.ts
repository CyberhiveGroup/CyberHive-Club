import 'server-only';
import { unstable_cache } from 'next/cache';
import { cache } from 'react';
import { Pool } from 'pg';
import {
  contentSchema,
  type AppContent,
  type ContentVersions,
  type SectionUpdate,
} from '@/lib/content-schema';
import { defaultContent } from '@/lib/default-content';
import { postgresConnectionConfig } from '@/lib/postgres-config';

let pool: Pool | undefined;
export const PUBLISHED_CONTENT_TAG = 'cyberhive-published-content';

function getPool() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) return undefined;

  if (!pool) {
    pool = new Pool({
      ...postgresConnectionConfig(connectionString),
      max: 5,
      connectionTimeoutMillis: 5_000,
      query_timeout: 10_000,
    });
    pool.on('error', () => console.error('An idle site database connection failed.'));
  }
  return pool;
}

export const loadPublishedContent = cache(unstable_cache(
  async () => (await loadSiteContent()).content,
  ['cyberhive-published-content'],
  { tags: [PUBLISHED_CONTENT_TAG], revalidate: 60 },
));

export async function loadSiteContent(): Promise<{
  content: AppContent;
  versions: ContentVersions;
  canSave: boolean;
}> {
  const db = getPool();
  if (!db) return { content: defaultContent, versions: {}, canSave: false };

  const { rows } = await db.query<{ section: keyof AppContent; value: unknown; version: number }>(
    'select section, value, version from site_private.site_content',
  );
  return {
    content: contentSchema.parse({ ...defaultContent, ...Object.fromEntries(
      rows.map(row => [row.section, row.value]),
    ) }),
    versions: Object.fromEntries(rows.map(row => [row.section, row.version])),
    canSave: true,
  };
}

export async function saveSiteContent(updates: SectionUpdate[]) {
  const db = getPool();
  if (!db) return { status: 'unconfigured' } as const;

  const client = await db.connect();
  let discardConnection = false;
  try {
    await client.query('begin');
    const versions: ContentVersions = {};
    // Take locks in a consistent order when requests touch multiple sections.
    const orderedUpdates = [...updates].sort((a, b) => a.section.localeCompare(b.section));
    for (const { section, value, version } of orderedUpdates) {
      const encoded = JSON.stringify(value);
      const saved = version === 0
        ? await client.query<{ version: number }>(
            `insert into site_private.site_content (section, value) values ($1, $2::jsonb)
             on conflict (section) do nothing returning version`, [section, encoded],
          )
        : await client.query<{ version: number }>(
            `update site_private.site_content set value = $2::jsonb, version = version + 1, updated_at = now()
             where section = $1 and version = $3 returning version`, [section, encoded, version],
          );
      if (saved.rows.length === 0) {
        await client.query('rollback');
        return { status: 'conflict', section } as const;
      }
      versions[section] = saved.rows[0].version;
    }
    await client.query('commit');
    return { status: 'saved', versions } as const;
  } catch (error) {
    try {
      await client.query('rollback');
    } catch {
      discardConnection = true;
    }
    throw error;
  } finally {
    client.release(discardConnection);
  }
}
