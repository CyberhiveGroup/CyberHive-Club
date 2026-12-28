import { readFile } from 'node:fs/promises';
import { Client } from 'pg';
import { contentSchema, contentSections } from '../src/lib/content-schema.ts';
import { defaultContent } from '../src/lib/default-content.ts';
import { postgresConnectionConfig } from '../src/lib/postgres-config.ts';

function decodeFirestoreValue(value) {
  if ('nullValue' in value) return null;
  if ('booleanValue' in value) return value.booleanValue;
  if ('stringValue' in value) return value.stringValue;
  if ('timestampValue' in value) return value.timestampValue;
  if ('doubleValue' in value && typeof value.doubleValue === 'number') return value.doubleValue;
  if ('integerValue' in value) {
    const number = Number(value.integerValue);
    if (Number.isSafeInteger(number)) return number;
    throw new Error('The export contains an integer outside JavaScript’s safe range.');
  }
  if ('arrayValue' in value) return (value.arrayValue.values ?? []).map(decodeFirestoreValue);
  if ('mapValue' in value) return decodeFirestoreFields(value.mapValue.fields ?? {});
  throw new Error('The export contains an unsupported Firestore value.');
}

function decodeFirestoreFields(fields) {
  return Object.fromEntries(
    Object.entries(fields).map(([key, value]) => [key, decodeFirestoreValue(value)]),
  );
}

function applyDefaults(defaults, imported) {
  if (imported === undefined) return defaults;
  if (!isObject(defaults) || !isObject(imported)) return imported;

  return Object.fromEntries(Object.entries(defaults).map(([key, value]) => [
    key, applyDefaults(value, Object.hasOwn(imported, key) ? imported[key] : undefined),
  ]));
}

function isObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

async function main() {
  const [file, ...flags] = process.argv.slice(2);
  if (!file || file.startsWith('--') || flags.some(flag => !['--dry-run', '--replace'].includes(flag))) {
    throw new Error('Usage: npm run content:import -- <export.json> [--dry-run] [--replace]');
  }

  const exported = JSON.parse((await readFile(file, 'utf8')).replace(/^\uFEFF/, ''));
  if (!isObject(exported)) throw new Error('Expected one Firestore site content document.');
  if (typeof exported.name === 'string' && !exported.name.endsWith('/documents/content/site')) {
    throw new Error('Expected an export of the Firestore document content/site.');
  }
  const imported = isObject(exported.fields) ? decodeFirestoreFields(exported.fields) : exported;
  const importedSections = contentSections.filter(section => Object.hasOwn(imported, section));
  if (!importedSections.length) throw new Error('The export has no recognized CyberHive content sections.');

  const parsed = contentSchema.safeParse(applyDefaults(defaultContent, imported));
  if (!parsed.success) {
    const errors = parsed.error.issues.map(issue => `${issue.path.join('.')}: ${issue.message}`);
    throw new Error(`Invalid site content:\n${errors.join('\n')}`);
  }
  const content = parsed.data;
  console.log(`Validated ${importedSections.length} exported sections. Missing sections use bundled defaults.`);
  console.log(`Teams: ${content.teams.length}, classes: ${content.cslClasses.length}, upcoming events: ${content.upcomingEvents.length}, past events: ${content.pastEvents.length}, resources: ${content.resources.length}`);
  if (flags.includes('--dry-run')) return;

  const connectionString = process.env.DATABASE_MIGRATION_URL || process.env.DATABASE_URL;
  if (!connectionString) throw new Error('Set DATABASE_MIGRATION_URL or DATABASE_URL before importing.');

  const client = new Client({ ...postgresConnectionConfig(connectionString), connectionTimeoutMillis: 10_000 });
  try {
    await client.connect();
    await client.query('begin');
    await client.query('lock table site_private.site_content in share row exclusive mode');
    const existing = await client.query('select 1 from site_private.site_content limit 1');
    if (existing.rows.length && !flags.includes('--replace')) {
      await client.query('rollback');
      throw new Error('The destination already contains content. Back it up before using --replace.');
    }

    for (const section of contentSections) {
      await client.query(
        `insert into site_private.site_content as stored (section, value) values ($1, $2::jsonb)
         on conflict (section) do update
         set value = excluded.value, version = stored.version + 1, updated_at = now()`,
        [section, JSON.stringify(content[section])],
      );
    }
    await client.query('commit');
    console.log(`Imported ${contentSections.length} sections.`);
  } finally {
    // Closing an open connection also rolls back any uncommitted import.
    await client.end();
  }
}

main().catch(error => {
  // Database error details can contain connection or content data.
  console.error(error.code ? `Import failed with error code ${error.code}.` : error.message);
  process.exitCode = 1;
});
