// Leave room for multipart headers below Vercel's 4.5 MB request ceiling.
export const MAX_GUEST_UPLOAD_BYTES = 4 * 1024 * 1024;
export const MAX_GUEST_REQUEST_BYTES = MAX_GUEST_UPLOAD_BYTES + 64 * 1024;
