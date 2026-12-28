export async function apiFetch(path: string, options: RequestInit = {}) {
  const tokenResponse = await fetch(
    (process.env.NEXT_PUBLIC_APP_URL as string) + "/api/auth/token",
    { credentials: "include" },
  );
  const tokenJson = await tokenResponse.json();
  const token = tokenJson.token;

  const headers = new Headers(options.headers);
  const isBinaryBody =
    options.body instanceof Blob ||
    options.body instanceof FormData ||
    options.body instanceof ArrayBuffer ||
    options.body instanceof URLSearchParams;

  if (options.body !== undefined && !isBinaryBody && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  headers.set("Authorization", `Bearer ${token}`);

  const response = await fetch(process.env.NEXT_PUBLIC_API_URL + path, {
    ...options,
    headers,
  });

  const text = await response.text();
  let json: any = null;

  if (text) {
    try {
      json = JSON.parse(text);
    } catch {
      json = null;
    }
  }

  if (!response.ok) {
    const message =
      json &&
      typeof json === "object" &&
      "message" in json &&
      typeof (json as { message?: unknown }).message === "string"
        ? (json as { message: string }).message
        : "Request failed";

    throw new Error(message);
  }

  return json;
}
