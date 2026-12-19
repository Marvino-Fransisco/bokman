export type ApiFailure = {
  readonly code: string;
  readonly message: string;
  readonly details?: Readonly<Record<string, string | number>>;
};

export type ApiResponse<T> = {
  readonly data: T | null;
  readonly error: ApiFailure | null;
};

export const apiResponses = {
  of: <T>(data: T): ApiResponse<T> => ({ data, error: null }),
  empty: (): ApiResponse<null> => ({ data: null, error: null }),
  failure: (error: ApiFailure): ApiResponse<null> => ({ data: null, error }),
};
