export type AppConfig = {
  holyricsHost: string;
  holyricsPort: number;
  holyricsToken: string;
  holyricsAuthMode: "token" | "hash";
  openAiModel: string;
  logLevel: "debug" | "info" | "warn" | "error";
};

export const defaultConfig: AppConfig = {
  holyricsHost: "127.0.0.1",
  holyricsPort: 8080,
  holyricsToken: "",
  holyricsAuthMode: "token",
  openAiModel: "gpt-5-mini",
  logLevel: "info"
};

