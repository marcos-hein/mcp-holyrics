import type { AppResult } from "@mcp-holyrics/shared";

export type TraceableInput = {
  requestId?: string;
  idempotencyKey?: string;
};

export type ToolName =
  | "get_schedules"
  | "get_events"
  | "search_lyrics"
  | "search_texts"
  | "search_media";

export type SearchMediaInput = TraceableInput & {
  query: string;
  mediaType?: "audio" | "video" | "image" | "file";
};

export type SearchTextsInput = TraceableInput & {
  text: string;
};

export type GetSchedulesInput = TraceableInput & {
  month: number;
  year: number;
};

export type GetEventsInput = TraceableInput & {
  eventId?: string;
  date?: string;
};

export type SearchLyricsInput = TraceableInput & {
  text: string;
};

export type ScheduleRecord = {
  id: string;
  title: string;
  date: string;
};

export type EventRecord = {
  id: string;
  title: string;
  date: string;
};

export type LyricsRecord = {
  id: string;
  title: string;
  artist?: string;
};

export type TextRecord = {
  id: string;
  title: string;
};

export type MediaRecord = {
  id: string;
  title: string;
  mediaType: "audio" | "video" | "image" | "file";
};

export type GetSchedulesResult = AppResult<{
  items: ScheduleRecord[];
}>;

export type GetEventsResult = AppResult<{
  items: EventRecord[];
}>;

export type SearchLyricsResult = AppResult<{
  items: LyricsRecord[];
}>;

export type SearchTextsResult = AppResult<{
  items: TextRecord[];
}>;

export type SearchMediaResult = AppResult<{
  items: MediaRecord[];
}>;
