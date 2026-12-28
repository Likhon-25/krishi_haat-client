export type ApiFetchOptions = RequestInit & {
  auth?: boolean;
};

export async function apiFetch(path: string, options: ApiFetchOptions = {}) {
  const { auth = true, ...requestOptions } = options;
  const headers = new Headers(requestOptions.headers);

  if (auth) {
    const tokenResponse = await fetch(
      (process.env.NEXT_PUBLIC_APP_URL as string) + "/api/auth/token",
      { credentials: "include" },
    );
    const tokenJson = await tokenResponse.json();
    const token = tokenJson.token;
    headers.set("Authorization", `Bearer ${token}`);
  }

  const isBinaryBody =
    requestOptions.body instanceof Blob ||
    requestOptions.body instanceof FormData ||
    requestOptions.body instanceof ArrayBuffer ||
    requestOptions.body instanceof URLSearchParams;

  if (
    requestOptions.body !== undefined &&
    !isBinaryBody &&
    !headers.has("Content-Type")
  ) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(process.env.NEXT_PUBLIC_API_URL + path, {
    ...requestOptions,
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
