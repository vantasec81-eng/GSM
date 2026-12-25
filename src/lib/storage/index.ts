import "server-only";
import { DeleteObjectCommand, GetObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { getEnv } from "@/config/env";

/** S3 si un bucket est configuré, sinon disque local (développement et tests uniquement). */
type Backend = { local: string; client?: undefined } | { local?: undefined; client: S3Client; bucket: string };

function backend(): Backend {
  const env = getEnv();
  if (!env.S3_BUCKET) {
    if (env.NODE_ENV === "production" && !env.TEST_MODE) throw new Error("Stockage S3 non configuré");
    return { local: resolve(/* turbopackIgnore: true */ process.cwd(), env.UPLOAD_DIR ?? ".data/uploads") };
  }
  return {
    bucket: env.S3_BUCKET,
    client: new S3Client({
      region: env.S3_REGION,
      endpoint: env.S3_ENDPOINT,
      forcePathStyle: Boolean(env.S3_ENDPOINT),
      credentials: { accessKeyId: env.S3_ACCESS_KEY_ID!, secretAccessKey: env.S3_SECRET_ACCESS_KEY! },
    }),
  };
}

export async function putObject(key: string, body: Buffer, contentType: string) {
  const b = backend();
  if (b.local !== undefined) {
    const path = join(/* turbopackIgnore: true */ b.local, key);
    await mkdir(dirname(path), { recursive: true });
    await writeFile(path, body);
  } else {
    await b.client.send(new PutObjectCommand({ Bucket: b.bucket, Key: key, Body: body, ContentType: contentType }));
  }
}

export async function getObject(key: string): Promise<Uint8Array> {
  const b = backend();
  if (b.local !== undefined) return readFile(join(/* turbopackIgnore: true */ b.local, key));
  const result = await b.client.send(new GetObjectCommand({ Bucket: b.bucket, Key: key }));
  return result.Body!.transformToByteArray();
}

export async function deleteObject(key: string) {
  const b = backend();
  if (b.local !== undefined) await rm(join(/* turbopackIgnore: true */ b.local, key), { force: true });
  else await b.client.send(new DeleteObjectCommand({ Bucket: b.bucket, Key: key }));
}
