/**
 * Backend response envelopes.
 *
 * The backend is inconsistent (AGENTS.md §8.3): most endpoints wrap payloads in
 * `ApiResponse`, but login / logout / deleteComment return bare objects, and
 * several `data` payloads are wrapped again in a `msg` key.
 *
 * These types describe what the wire actually looks like. Unwrapping happens
 * exactly once, in `src/api/*.api.ts`, which returns clean frontend models.
 */

/** The common `ApiResponse` wrapper used by most endpoints. */
export interface ApiEnvelope<T> {
  statusCode: number;
  success: boolean;
  data: T;
  message?: string;
}

/** Several post endpoints wrap their real payload in a pointless `msg` key. */
export interface MsgWrapped<T> {
  msg: T;
}

/** Bare shape returned by `POST users/auth/logout` and comment deletion. */
export interface BareResult {
  success: boolean;
  message?: string;
}

/**
 * Every rejection from the axios instance is normalised to this shape by the
 * response interceptor in `src/lib/axios.ts`. Use it instead of `any` in catch
 * blocks — `@typescript-eslint/no-explicit-any` is an error in this project.
 */
export interface ApiClientError {
  status?: number;
  message: string;
  error: unknown[];
}

/** Type guard so `catch (e: unknown)` can be narrowed safely. */
export function isApiClientError(value: unknown): value is ApiClientError {
  return (
    typeof value === "object" &&
    value !== null &&
    "message" in value &&
    typeof (value as { message: unknown }).message === "string"
  );
}

/** Pulls a human-readable message out of anything thrown. */
export function toErrorMessage(value: unknown, fallback = "Something went wrong"): string {
  if (isApiClientError(value)) return value.message;
  if (value instanceof Error) return value.message;
  return fallback;
}
