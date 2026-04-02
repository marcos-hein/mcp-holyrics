import { createHash, randomUUID } from "node:crypto";

export type HolyricsAction =
  | "GetSchedules"
  | "GetEvents"
  | "GetCurrentSchedule"
  | "SearchLyrics"
  | "SearchText"
  | "GetAudios"
  | "GetVideos"
  | "GetImages"
  | "GetFiles";

export type HolyricsAuthMode = "token" | "hash";

export type HolyricsClientOptions = {
  host: string;
  port: number;
  token: string;
  authMode?: HolyricsAuthMode;
  fetch?: typeof fetch;
  timeoutMs?: number;
};

export type HolyricsRequest<TInput> = {
  action: HolyricsAction;
  input: TInput;
};

export type HolyricsSuccessResponse<TData> = {
  status: "ok";
  data: TData;
};

export type HolyricsErrorResponse = {
  status: "error";
  error: string;
};

export type HolyricsApiResponse<TData> =
  | HolyricsSuccessResponse<TData>
  | HolyricsErrorResponse;

export type ScheduleQuery = {
  month: number;
  year: number;
};

export type EventQuery = Record<string, unknown>;

export type SearchLyricsQuery = {
  text: string;
};

export type SearchTextQuery = {
  text: string;
};

export type ListMediaQuery = {
  query?: string;
};

export type HolyricsHttpErrorCode =
  | "HOLYRICS_BAD_RESPONSE"
  | "HOLYRICS_HTTP_ERROR"
  | "HOLYRICS_REQUEST_ERROR"
  | "HOLYRICS_TIMEOUT";

export class HolyricsClientError extends Error {
  readonly code: HolyricsHttpErrorCode;
  readonly details?: unknown;

  constructor(code: HolyricsHttpErrorCode, message: string, details?: unknown) {
    super(message);
    this.name = "HolyricsClientError";
    this.code = code;
    this.details = details;
  }
}

export class HolyricsClient {
  readonly #host: string;
  readonly #port: number;
  readonly #token: string;
  readonly #authMode: HolyricsAuthMode;
  readonly #fetchImpl: typeof fetch;
  readonly #timeoutMs: number;

  constructor(options: HolyricsClientOptions) {
    this.#host = options.host;
    this.#port = options.port;
    this.#token = options.token;
    this.#authMode = options.authMode ?? "token";
    this.#fetchImpl = options.fetch ?? fetch;
    this.#timeoutMs = options.timeoutMs ?? 5_000;
  }

  async getSchedules<TData = unknown>(input: ScheduleQuery): Promise<TData> {
    return this.request<TData, ScheduleQuery>({
      action: "GetSchedules",
      input
    });
  }

  async getEvents<TData = unknown>(input: EventQuery = {}): Promise<TData> {
    return this.request<TData, EventQuery>({
      action: "GetEvents",
      input
    });
  }

  async searchLyrics<TData = unknown>(input: SearchLyricsQuery): Promise<TData> {
    return this.request<TData, SearchLyricsQuery>({
      action: "SearchLyrics",
      input
    });
  }

  async searchText<TData = unknown>(input: SearchTextQuery): Promise<TData> {
    return this.request<TData, SearchTextQuery>({
      action: "SearchText",
      input
    });
  }

  async getAudios<TData = unknown>(input: ListMediaQuery = {}): Promise<TData> {
    return this.request<TData, ListMediaQuery>({
      action: "GetAudios",
      input
    });
  }

  async getVideos<TData = unknown>(input: ListMediaQuery = {}): Promise<TData> {
    return this.request<TData, ListMediaQuery>({
      action: "GetVideos",
      input
    });
  }

  async getImages<TData = unknown>(input: ListMediaQuery = {}): Promise<TData> {
    return this.request<TData, ListMediaQuery>({
      action: "GetImages",
      input
    });
  }

  async getFiles<TData = unknown>(input: ListMediaQuery = {}): Promise<TData> {
    return this.request<TData, ListMediaQuery>({
      action: "GetFiles",
      input
    });
  }

  async request<TData, TInput>(request: HolyricsRequest<TInput>): Promise<TData> {
    const controller = new AbortController();
    const timeout = setTimeout(() => {
      controller.abort();
    }, this.#timeoutMs);

    try {
      const response = await this.#fetchImpl(this.#buildUrl(request.action), {
        method: "POST",
        headers: this.#buildHeaders(request.action),
        body: JSON.stringify(request.input),
        signal: controller.signal
      });

      if (!response.ok) {
        throw new HolyricsClientError(
          "HOLYRICS_HTTP_ERROR",
          `Holyrics request failed with status ${response.status}`,
          { action: request.action, status: response.status }
        );
      }

      const payload = (await response.json()) as unknown;

      return this.#parsePayload<TData>(payload, request.action);
    } catch (error) {
      if (error instanceof HolyricsClientError) {
        throw error;
      }

      if (error instanceof Error && error.name === "AbortError") {
        throw new HolyricsClientError(
          "HOLYRICS_TIMEOUT",
          `Holyrics request timed out for action ${request.action}`,
          { action: request.action, timeoutMs: this.#timeoutMs }
        );
      }

      throw new HolyricsClientError(
        "HOLYRICS_REQUEST_ERROR",
        `Holyrics request could not be completed for action ${request.action}`,
        { action: request.action, cause: error }
      );
    } finally {
      clearTimeout(timeout);
    }
  }

  #buildUrl(action: HolyricsAction): string {
    const base = new URL(`http://${this.#host}:${this.#port}/api/${action}`);

    if (this.#authMode === "token") {
      base.searchParams.set("token", this.#token);
    }

    return base.toString();
  }

  #buildHeaders(action: HolyricsAction): Record<string, string> {
    const headers: Record<string, string> = {
      "Content-Type": "application/json"
    };

    if (this.#authMode === "hash") {
      const rid = randomUUID();
      const sid = Date.now().toString();
      const dtoken = this.#createHash(`${rid}:${sid}:${this.#token}:${action}`);

      headers.Auth = "1";
      headers.sid = sid;
      headers.rid = rid;
      headers.dtoken = dtoken;
    }

    return headers;
  }

  #createHash(input: string): string {
    return createHash("sha256").update(input).digest("hex");
  }

  #parsePayload<TData>(payload: unknown, action: HolyricsAction): TData {
    if (!this.#isApiResponse<TData>(payload)) {
      throw new HolyricsClientError(
        "HOLYRICS_BAD_RESPONSE",
        `Holyrics returned an invalid payload for action ${action}`,
        { action, payload }
      );
    }

    if (payload.status === "error") {
      throw new HolyricsClientError(
        "HOLYRICS_REQUEST_ERROR",
        payload.error,
        { action, payload }
      );
    }

    return payload.data;
  }

  #isApiResponse<TData>(payload: unknown): payload is HolyricsApiResponse<TData> {
    if (typeof payload !== "object" || payload === null) {
      return false;
    }

    if (!("status" in payload)) {
      return false;
    }

    if (payload.status === "ok") {
      return "data" in payload;
    }

    if (payload.status === "error") {
      return "error" in payload && typeof payload.error === "string";
    }

    return false;
  }
}
