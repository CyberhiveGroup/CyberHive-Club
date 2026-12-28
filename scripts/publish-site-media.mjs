import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const bucket = 'cyberhive-media';
const archive = path.resolve('migration-data');

function firestoreField(document, field) {
  return field.reduce(
    (value, key) => typeof key === 'number'
      ? value?.arrayValue?.values?.[key]
      : value?.mapValue?.fields?.[key],
    { mapValue: { fields: document.fields } },
  );
}

async function publish() {
  const key = process.env.SUPABASE_SECRET_KEY;
  const project = new URL(process.env.SUPABASE_URL ?? '');
  if (!/^https:\/\/[a-z0-9]+\.supabase\.co\/?$/.test(project.href) || !key) {
    throw new Error('Set the Supabase project URL and migration secret key in .env.local.');
  }
  const headers = { apikey: key };
  if (key.startsWith('eyJ')) headers.Authorization = `Bearer ${key}`;

  const document = JSON.parse(await readFile(path.join(archive, 'firestore-public.json'), 'utf8'));
  const manifest = JSON.parse(await readFile(path.join(archive, 'media-manifest.json'), 'utf8'));
  const saved = manifest.assets.filter(asset => asset.status === 'saved');
  const missing = manifest.assets.filter(asset => asset.status === 'unavailable');
  const galleryOmissions = new Map();

  for (const asset of manifest.assets) {
    for (const field of asset.fields) {
      if (firestoreField(document, field)?.stringValue !== asset.source) {
        throw new Error(`The archive and manifest disagree at ${field.join('.')}.`);
      }
    }
  }

  for (const asset of missing) {
    for (const field of asset.fields) {
      if (field.at(-3) === 'gallery') {
        const gallery = firestoreField(document, field.slice(0, -2)).arrayValue;
        const indexes = galleryOmissions.get(gallery) ?? new Set();
        indexes.add(field.at(-2));
        galleryOmissions.set(gallery, indexes);
      } else if (field[0] === 'teams' && field.at(-1) === 'imageUrl') {
        firestoreField(document, field).stringValue = '/logo.png';
      }
    }
  }

  const bucketList = await fetch(new URL('/storage/v1/bucket', project), { headers });
  if (!bucketList.ok) throw new Error(`Could not list Storage buckets (HTTP ${bucketList.status}).`);
  const existing = (await bucketList.json()).find(item => item.id === bucket);
  if (existing && !existing.public) throw new Error(`The ${bucket} bucket exists and is private.`);
  if (!existing) {
    const response = await fetch(new URL('/storage/v1/bucket', project), {
      method: 'POST',
      headers: { ...headers, 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: bucket, name: bucket, public: true }),
    });
    if (!response.ok) throw new Error(`Could not create the public media bucket (HTTP ${response.status}).`);
  }

  let next = 0;
  const workers = Array.from({ length: Math.min(saved.length, 4) }, async () => {
    while (next < saved.length) {
      const asset = saved[next++];
      const local = path.resolve(archive, asset.localFile);
      if (!local.startsWith(path.join(archive, 'media') + path.sep)) {
        throw new Error('The manifest references a file outside the media archive.');
      }
      const bytes = await readFile(local);
      if (bytes.length !== asset.bytes) throw new Error(`Size mismatch for ${asset.objectKey}.`);
      const objectKey = asset.objectKey.split('/').map(encodeURIComponent).join('/');
      const uploadPath = new URL(`/storage/v1/object/${bucket}/${objectKey}`, project);
      const publicPath = new URL(`/storage/v1/object/public/${bucket}/${objectKey}`, project);
      const uploaded = await fetch(uploadPath, {
        method: 'POST',
        headers: { ...headers, 'Content-Type': asset.mime, 'x-upsert': 'false' },
        body: bytes,
        signal: AbortSignal.timeout(90_000),
      });
      await uploaded.body?.cancel();
      const verified = await fetch(publicPath, { signal: AbortSignal.timeout(45_000) });
      if (!verified.ok || !bytes.equals(Buffer.from(await verified.arrayBuffer()))) {
        throw new Error(`Could not verify ${asset.objectKey} (upload HTTP ${uploaded.status}, download HTTP ${verified.status}).`);
      }
      for (const field of asset.fields) firestoreField(document, field).stringValue = publicPath.href;
    }
  });
  const results = await Promise.allSettled(workers);
  const errors = results.filter(result => result.status === 'rejected');
  if (errors.length) throw new Error(errors.map(result => result.reason.message).join('\n'));

  for (const [gallery, indexes] of galleryOmissions) {
    gallery.values = gallery.values.filter((_, index) => !indexes.has(index));
  }
  const output = path.join(archive, 'firestore-ready.json');
  await writeFile(output, JSON.stringify(document, null, 2) + '\n');
  console.log(`Verified ${saved.length} media files in ${bucket} and wrote the updated import JSON.`);
}

publish().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
