import { get, head, put, BlobPreconditionFailedError } from '@vercel/blob';
import { readFile } from 'node:fs/promises';

export class Problem extends Error {
  constructor(status) {
    super(String(status));
    this.status = status;
  }
}
export async function read(name) {
  const file = await get('studio/' + name + '.json', { access: 'private', useCache: false });
  if (!file) return { etag: null, data: null };
  if (file.statusCode !== 200) throw new Problem(503);
  return { etag: file.blob.etag, data: await new Response(file.stream).json() };
}
export async function write(name, data, etag) {
  const text = JSON.stringify(data);
  if (Buffer.byteLength(text) > 3000000) throw new Problem(413);
  try {
    // The download CDN may prefix compressed JSON's ETag with W/.
    // Match the storage validator before performing a conditional write.
    if (etag?.startsWith('W/')) {
      const meta = await head('studio/' + name + '.json');
      if (meta.etag !== etag.slice(2)) throw new Problem(409);
      etag = meta.etag;
    }
    await put('studio/' + name + '.json', text, {
      access: 'private',
      contentType: 'application/json',
      addRandomSuffix: false,
      ...(etag ? { allowOverwrite: true, ifMatch: etag } : { allowOverwrite: false }),
    });
  } catch (e) {
    if (e instanceof BlobPreconditionFailedError || /already exists/i.test(e.message))
      throw new Problem(409);
    throw e;
  }
}
export async function load() {
  const record = await read('journal');
  if (!record.data) record.data = JSON.parse(await readFile('journal-runtime/seed.json', 'utf8'));
  return record;
}
export function published(data) {
  return data.rows.filter((row) => !row.deleted && row.live).map((row) => row.live);
}
