const PRIVATE_NO_STORE = "private, no-store";

export function privateNoStoreJson(data: unknown, init: ResponseInit = {}): Response {
  const headers = new Headers(init.headers);
  headers.set("Cache-Control", PRIVATE_NO_STORE);
  return Response.json(data, { ...init, headers });
}
