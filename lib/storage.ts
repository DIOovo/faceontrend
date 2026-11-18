import fs from "fs/promises";
import path from "path";
import { Readable } from "node:stream";
import { DeleteObjectCommand, GetObjectCommand, HeadObjectCommand, ListObjectsV2Command, PutObjectCommand, R2_PRIVATE_BUCKET, getSignedUrl, r2Client, r2Configured } from "./r2.ts";

const MOCK_ROOT = path.join(process.cwd(), ".mock-storage");
// Immutable compatibility prefix: existing database rows and R2 objects use it.
const PRIVATE_ROOT = "private/pioneertemplate";
export const BUCKETS = { uploads: "uploads", results: "outputs", templates: "templates" } as const;
export type BucketName = (typeof BUCKETS)[keyof typeof BUCKETS];

export function scopedStoragePath(bucket: BucketName, objectPath: string): string {
  return `${PRIVATE_ROOT}/${bucket}/${objectPath.replace(/^\/+/, "")}`;
}

export function privateObjectRef(bucket: BucketName, objectPath: string) {
  if (!r2Configured) throw new Error("R2_PRIVATE_STORAGE_NOT_CONFIGURED");
  return `r2:${R2_PRIVATE_BUCKET}:${scopedStoragePath(bucket, objectPath)}`;
}

export async function putObject(bucket: BucketName, objectPath: string, data: Buffer, contentType: string) {
  const key = scopedStoragePath(bucket, objectPath);
  if (r2Configured) {
    await r2Client().send(new PutObjectCommand({ Bucket: R2_PRIVATE_BUCKET, Key: key, Body: data, ContentType: contentType }));
    return `r2:${R2_PRIVATE_BUCKET}:${key}`;
  }
  if (process.env.NODE_ENV === "production") throw new Error("R2_PRIVATE_STORAGE_NOT_CONFIGURED");
  const physicalBucket = R2_PRIVATE_BUCKET || "local-private";
  const abs = path.join(MOCK_ROOT, physicalBucket, key);
  await fs.mkdir(path.dirname(abs), { recursive: true });
  await fs.writeFile(abs, data);
  return `mock:${physicalBucket}:${key}`;
}

/** Stream a provider response into private R2 without buffering the full MP4. */
export async function putResponseObject(
  bucket: BucketName,
  objectPath: string,
  response: Response,
  contentType: string,
) {
  if (!response.body) throw new Error("OBJECT_RESPONSE_BODY_MISSING");
  const key = scopedStoragePath(bucket, objectPath);
  if (r2Configured) {
    const contentLength = Number(response.headers.get("content-length"));
    await r2Client().send(new PutObjectCommand({
      Bucket: R2_PRIVATE_BUCKET,
      Key: key,
      Body: Readable.fromWeb(response.body as import("node:stream/web").ReadableStream),
      ContentType: contentType,
      ...(Number.isSafeInteger(contentLength) && contentLength >= 0
        ? { ContentLength: contentLength }
        : {}),
    }));
    return `r2:${R2_PRIVATE_BUCKET}:${key}`;
  }
  if (process.env.NODE_ENV === "production") throw new Error("R2_PRIVATE_STORAGE_NOT_CONFIGURED");
  return putObject(bucket, objectPath, Buffer.from(await response.arrayBuffer()), contentType);
}

export async function objectExists(bucket: BucketName, objectPath: string): Promise<boolean> {
  const key = scopedStoragePath(bucket, objectPath);
  if (r2Configured) {
    try {
      await r2Client().send(new HeadObjectCommand({ Bucket: R2_PRIVATE_BUCKET, Key: key }));
      return true;
    } catch (error) {
      const status = (error as { $metadata?: { httpStatusCode?: number } }).$metadata?.httpStatusCode;
      if (status === 404) return false;
      throw error;
    }
  }
  if (process.env.NODE_ENV === "production") throw new Error("R2_PRIVATE_STORAGE_NOT_CONFIGURED");
  const physicalBucket = R2_PRIVATE_BUCKET || "local-private";
  return fs.access(path.join(MOCK_ROOT, physicalBucket, key)).then(() => true, () => false);
}

export async function requireTemplateReferenceImages(paths?: readonly string[]): Promise<void> {
  if (!paths?.length) return;
  const abortSignal = AbortSignal.timeout(8000);
  try {
    await Promise.all(paths.map(async (imagePath) => {
      const object = await r2Client().send(new HeadObjectCommand({
        Bucket: R2_PRIVATE_BUCKET,
        Key: scopedStoragePath(BUCKETS.templates, imagePath),
      }), { abortSignal });
      if (!object.ContentLength) throw new Error("REFERENCE_UNAVAILABLE");
    }));
  } catch {
    throw new Error("REFERENCE_UNAVAILABLE");
  }
}

function parseRef(ref: string) {
  const [kind, bucket, ...rest] = ref.split(":");
  return { kind, bucket, key: rest.join(":") };
}

export async function getObject(ref: string): Promise<{ data: Buffer; contentType: string } | null> {
  const { kind, bucket, key } = parseRef(ref);
  if (kind === "r2") {
    if (!r2Configured || bucket !== R2_PRIVATE_BUCKET) return null;
    try {
      const result = await r2Client().send(new GetObjectCommand({ Bucket: bucket, Key: key }));
      if (!result.Body) return null;
      return { data: Buffer.from(await result.Body.transformToByteArray()), contentType: result.ContentType || guessContentType(key) };
    } catch { return null; }
  }
  if (kind === "mock" && process.env.NODE_ENV !== "production") {
    try { return { data: await fs.readFile(path.join(MOCK_ROOT, bucket, key)), contentType: guessContentType(key) }; }
    catch { return null; }
  }
  return null;
}

export async function createDownloadRedirect(ref: string, expiresInSeconds = 600, downloadName?: string): Promise<string | null> {
  const { kind, bucket, key } = parseRef(ref);
  if (kind !== "r2" || !r2Configured || bucket !== R2_PRIVATE_BUCKET) return null;
  const ResponseContentDisposition = downloadName ? `attachment; filename="${downloadName.replace(/["\\\r\n]/g, "_")}"` : undefined;
  return getSignedUrl(r2Client(), new GetObjectCommand({ Bucket: bucket, Key: key, ResponseContentDisposition }), { expiresIn: Math.min(86_400, Math.max(60, expiresInSeconds)) });
}

export async function deleteObject(ref: string) {
  const { kind, bucket, key } = parseRef(ref);
  if (kind === "r2") {
    if (!r2Configured || bucket !== R2_PRIVATE_BUCKET) throw new Error("R2_REFERENCE_INVALID");
    await r2Client().send(new DeleteObjectCommand({ Bucket: bucket, Key: key }));
  } else if (kind === "mock" && process.env.NODE_ENV !== "production") {
    await fs.rm(path.join(MOCK_ROOT, bucket, key), { force: true });
  }
}

export async function listPrivateObjects(prefix: string) {
  if (!r2Configured) return [];
  const result = await r2Client().send(new ListObjectsV2Command({ Bucket: R2_PRIVATE_BUCKET, Prefix: prefix }));
  return result.Contents ?? [];
}

export function contentTypeToExt(ct: string) {
  if (ct.includes("png")) return "png";
  if (ct.includes("webp")) return "webp";
  if (ct.includes("mp4")) return "mp4";
  if (ct.includes("m4a") || ct.includes("aac")) return "m4a";
  if (ct.includes("wav")) return "wav";
  return "jpg";
}

function guessContentType(p: string) {
  if (p.endsWith(".png")) return "image/png";
  if (p.endsWith(".webp")) return "image/webp";
  if (p.endsWith(".mp4")) return "video/mp4";
  if (p.endsWith(".jpg") || p.endsWith(".jpeg")) return "image/jpeg";
  return "application/octet-stream";
}
