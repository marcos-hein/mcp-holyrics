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

export type HolyricsRequest<TInput> = {
  action: HolyricsAction;
  input: TInput;
};

export class HolyricsClient {
  async request<TInput>(request: HolyricsRequest<TInput>): Promise<HolyricsRequest<TInput>> {
    return request;
  }
}

