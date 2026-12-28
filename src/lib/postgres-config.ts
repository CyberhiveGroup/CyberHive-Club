import { readFileSync } from 'node:fs';
import { join } from 'node:path';

export function postgresConnectionConfig(connectionString: string) {
  const url = new URL(connectionString);
  if (!url.hostname.endsWith('.pooler.supabase.com') || url.searchParams.has('sslrootcert')) {
    return { connectionString };
  }

  // node-postgres gives the URI's sslmode precedence over the supplied TLS options.
  url.searchParams.delete('sslmode');
  return {
    connectionString: url.toString(),
    ssl: {
      ca: readFileSync(join(process.cwd(), 'supabase/prod-ca-2021.crt'), 'utf8'),
      rejectUnauthorized: true,
    },
  };
}
