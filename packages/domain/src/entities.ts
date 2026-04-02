export type Event = {
  id: string;
  name: string;
  datetime: string;
  description?: string;
};

export type MediaItem = {
  id: string;
  type: "audio" | "video" | "image" | "file" | "song" | "text";
  name: string;
};

export type ScheduledJob = {
  id: string;
  toolName: string;
  runAt: string;
};

