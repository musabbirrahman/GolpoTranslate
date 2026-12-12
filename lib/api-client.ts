export class ApiResponseError extends Error {
  readonly endpoint: string;
  readonly status: number;

  constructor(endpoint: string, status: number, message: string) {
    super(message);
    this.name = 'ApiResponseError';
    this.endpoint = endpoint;
    this.status = status;
  }
}

/**
 * Safely parses a JSON response from an internal API route without crashing inside
 * `res.json()` if the server or reverse proxy returns an HTML error page or plain text.
 */
export async function parseJsonResponse<T = Record<string, unknown>>(
  res: Response,
  endpoint: string,
  fallbackErrorMessage: string
): Promise<T> {
  const status = typeof res.status === 'number' ? res.status : res.ok ? 200 : 500;
  let rawText = '';
  let parsed: unknown = undefined;
  let parseSucceeded = false;

  if (typeof res.text === 'function') {
    rawText = await res.text();
    const trimmed = rawText.trim();
    if (trimmed.length > 0) {
      try {
        parsed = JSON.parse(trimmed);
        parseSucceeded = true;
      } catch {
        parseSucceeded = false;
      }
    }
  } else if (typeof res.json === 'function') {
    try {
      parsed = await res.json();
      parseSucceeded = true;
    } catch (err: unknown) {
      parseSucceeded = false;
      rawText = err instanceof Error ? err.message : '';
    }
  }

  const trimmed = rawText.trim();

  if (!res.ok) {
    const serverError =
      parseSucceeded &&
      parsed !== null &&
      typeof parsed === 'object' &&
      'error' in parsed &&
      typeof (parsed as { error?: unknown }).error === 'string' &&
      (parsed as { error: string }).error.trim().length > 0
        ? (parsed as { error: string }).error.trim()
        : '';

    if (serverError) {
      throw new ApiResponseError(
        endpoint,
        status,
        `${endpoint} (HTTP ${status}): ${serverError}`
      );
    }

    const looksLikeHtml =
      trimmed.startsWith('<') || /<!doctype|<html/i.test(trimmed.slice(0, 120));
    const statusLabel = res.statusText ? `${status} ${res.statusText}` : `${status}`;

    throw new ApiResponseError(
      endpoint,
      status,
      looksLikeHtml
        ? `${fallbackErrorMessage} — ${endpoint} returned an HTML error response (HTTP ${statusLabel}). Please retry.`
        : `${fallbackErrorMessage} — ${endpoint} returned HTTP ${statusLabel}${trimmed ? `: ${trimmed.slice(0, 160)}` : ''}.`
    );
  }

  if (!parseSucceeded || parsed === null || typeof parsed !== 'object') {
    const looksLikeHtml =
      trimmed.startsWith('<') || /<!doctype|<html/i.test(trimmed.slice(0, 120));
    throw new ApiResponseError(
      endpoint,
      status,
      looksLikeHtml
        ? `${fallbackErrorMessage} — ${endpoint} returned an unexpected HTML page instead of JSON (HTTP ${status}).`
        : `${fallbackErrorMessage} — ${endpoint} returned an invalid non-JSON response (HTTP ${status}).`
    );
  }

  return parsed as T;
}
