/** Error codes the server sends, plus NETWORK_ERROR for requests that never got an answer. */
export type ApiErrorCode =
  | 'VALIDATION_ERROR'
  | 'UNAUTHORIZED'
  | 'FORBIDDEN'
  | 'NOT_FOUND'
  | 'CONFLICT'
  | 'PAYLOAD_TOO_LARGE'
  | 'TOO_MANY_REQUESTS'
  | 'SERVICE_UNAVAILABLE'
  | 'INTERNAL_ERROR'
  | 'NETWORK_ERROR';

/** Shape of `details` for schema validation errors. */
export type FieldErrorDetails = {
  formErrors: string[];
  fieldErrors: Record<string, string[] | undefined>;
};

/**
 * Every failed request throws this. `status` is 0 when the server could not be
 * reached (offline, DNS, timeout).
 */
export class ApiError extends Error {
  readonly status: number;
  readonly code: ApiErrorCode;
  readonly details: Record<string, unknown> | undefined;

  constructor(init: { status: number; code: ApiErrorCode; message: string; details?: unknown }) {
    super(init.message);
    this.name = 'ApiError';
    this.status = init.status;
    this.code = init.code;
    this.details =
      init.details && typeof init.details === 'object' ? (init.details as Record<string, unknown>) : undefined;
  }

  get isNetworkError() {
    return this.status === 0;
  }

  /** `details.reason`, used by the OTP endpoints (wrong_code, expired, locked…). */
  get reason(): string | undefined {
    const reason = this.details?.reason;
    return typeof reason === 'string' ? reason : undefined;
  }

  /** A numeric value from `details`, e.g. `attemptsLeft` or `retryAfterSeconds`. */
  detailNumber(key: string): number | undefined {
    const value = this.details?.[key];
    return typeof value === 'number' ? value : undefined;
  }

  /** First message per field path (`zip`, `spouse.firstName`, `children.0.dateOfBirth`…). */
  get fieldErrors(): Record<string, string> {
    const fieldErrors = (this.details as Partial<FieldErrorDetails> | undefined)?.fieldErrors;
    const result: Record<string, string> = {};
    if (!fieldErrors) return result;
    for (const [field, messages] of Object.entries(fieldErrors)) {
      if (messages?.[0]) result[field] = messages[0];
    }
    return result;
  }
}

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError;
}
