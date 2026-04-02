export type AppResult<TData, TError = string> =
  | {
      ok: true;
      data: TData;
      error: null;
      warnings: string[];
      traceId: string;
    }
  | {
      ok: false;
      data: null;
      error: TError;
      warnings: string[];
      traceId: string;
    };

