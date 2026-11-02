import { DeleteObjectCommand, GetObjectCommand, HeadObjectCommand, ListObjectsV2Command, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

export const PUBLIC_ASSET_ORIGIN = "https://assets.vidoro.io";
export const PUBLIC_ASSET_BUCKET = "vidoro-assets";
export const R2_PRIVATE_BUCKET = process.env.R2_PRIVATE_BUCKET?.trim() || "";
export const r2Configured = Boolean(process.env.R2_ACCOUNT_ID && process.env.R2_ACCESS_KEY_ID && process.env.R2_SECRET_ACCESS_KEY && R2_PRIVATE_BUCKET && R2_PRIVATE_BUCKET !== PUBLIC_ASSET_BUCKET);

let cached: S3Client | null = null;
export function r2Client(): S3Client {
  if (!r2Configured) throw new Error("R2_PRIVATE_STORAGE_NOT_CONFIGURED");
  return (cached ??= new S3Client({
    region: "auto",
    endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
    credentials: { accessKeyId: process.env.R2_ACCESS_KEY_ID!, secretAccessKey: process.env.R2_SECRET_ACCESS_KEY! },
  }));
}

export { DeleteObjectCommand, GetObjectCommand, HeadObjectCommand, ListObjectsV2Command, PutObjectCommand, getSignedUrl };
