import axios from "axios";

/**
 * Extract human-readable error message from unknown error.
 * Handles AxiosError (BE response), plain Error, and unknown throws.
 *
 * @param error  - The caught error (unknown)
 * @param fallback - Fallback message if nothing can be extracted
 */
export function getApiErrorMessage(
  error: unknown,
  fallback = "Terjadi kesalahan",
): string {
  if (axios.isAxiosError(error)) {
    return error.response?.data?.message ?? fallback;
  }
  if (error instanceof Error) return error.message;
  return fallback;
}

/**
 * Get HTTP status code from AxiosError.
 * Returns undefined for non-Axios errors.
 */
export function getApiErrorStatus(error: unknown): number | undefined {
  if (axios.isAxiosError(error)) return error.response?.status;
  return undefined;
}