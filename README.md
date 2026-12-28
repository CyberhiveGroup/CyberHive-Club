# CyberHive Hub

CyberHive is a Next.js site with a public club website and a Clerk-protected admin dashboard. The Next.js server reads and publishes content in Supabase Postgres.

## Local setup

1. Install Node.js 22.18 or newer and run `npm ci`.
2. Copy `.env.example` to `.env.local`. Keep secrets in that file locally and in the hosting provider's environment settings for deployment.
3. Create the club's Supabase project. In its SQL Editor, apply [the site content migration](supabase/migrations/202612280001_site_content.sql). Set `DATABASE_URL` to the project's Postgres connection string with `sslmode=verify-full`. For a serverless deployment, use the transaction pooler URL. Disable the Supabase Data API in project settings. The application uses SQL connections to the private `site_private` schema.
4. Configure the club's Clerk application keys and set `CLERK_ADMIN_USER_IDS` to the comma-separated user IDs of approved editors from **that** Clerk application. Configure sign-in for `/sign-in` and restrict account enrollment in the Clerk Dashboard. A fresh Clerk application requires provisioning the club's admins there.
5. Run `npm run dev` and open `http://localhost:9002`. The public site can use the bundled defaults without a database connection. Editing requires both configured services.

## Transfer existing content

1. Using an authorized Firebase account, export the existing `content/site` Firestore document to a JSON file. The importer accepts either decoded site fields or the [Firestore REST document JSON](https://firebase.google.com/docs/firestore/reference/rest/v1/projects.databases.documents/get). Keep the export outside the repository.
2. Run `npm run content:import -- "PATH_TO_EXPORT.json" --dry-run` to validate the export and review content counts. Missing sections use bundled defaults. Check that the expected events, teams, classes, and resources are present before continuing.
3. Run `npm run content:import -- "PATH_TO_EXPORT.json"` to load the empty destination. The importer uses `DATABASE_MIGRATION_URL` if provided, or `DATABASE_URL` otherwise. A Supabase direct or session-pooler connection can be used for the import.
4. Verify public pages, detail URLs, image and document links, and an admin save in staging. For cutover, pause edits on the old deployment and take a fresh export. To repeat the import against a populated destination, back it up and pass `--replace`. This replaces the imported sections as one transaction and invalidates older admin drafts. Keep the original export and the previous deployment for recovery.

The import preserves media URLs. For an archive with a media manifest, run `node --env-file=.env.local scripts/publish-site-media.mjs` first to publish the verified files to the public `cyberhive-media` bucket and generate `migration-data/firestore-ready.json` for the import. Set `SUPABASE_URL` in Vercel so Next.js can serve images from that bucket. The Storage secret is used only for the local media transfer.
