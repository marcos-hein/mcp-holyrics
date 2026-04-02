export type TraceableInput = {
  requestId?: string;
  idempotencyKey?: string;
};

export type SearchMediaInput = TraceableInput & {
  query: string;
  mediaType?: "audio" | "video" | "image" | "file";
};

export type GetSchedulesInput = {
  month: number;
  year: number;
};

