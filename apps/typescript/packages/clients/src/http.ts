import fetch from "node-fetch";

export class PythonBackendError extends Error {
  public readonly status: number;
  public readonly body: unknown;

  public constructor(status: number, body: unknown, message: string) {
    super(message);
    this.name = "PythonBackendError";
    this.status = status;
    this.body = body;
  }
}

export async function postJson<TResponse>(url: string, body: unknown): Promise<TResponse> {
  let response;
  try {
    response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(body),
    });
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    throw new PythonBackendError(0, null, "Python backend unreachable at " + url + ": " + reason);
  }

  const text = await response.text();
  let parsed: unknown = null;
  if (text) {
    try {
      parsed = JSON.parse(text) as unknown;
    } catch {
      parsed = text;
    }
  }

  if (!response.ok) {
    throw new PythonBackendError(
      response.status,
      parsed,
      "Python backend returned HTTP " + response.status + " for " + url,
    );
  }
  return parsed as TResponse;
}