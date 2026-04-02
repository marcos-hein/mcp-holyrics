export type AppConfig = {
  holyricsHost: string;
  holyricsPort: number;
  holyricsToken: string;
  holyricsAuthMode: "token" | "hash";
  openAiApiKey: string;
  openAiModel: string;
  logLevel: "debug" | "info" | "warn" | "error";
  databaseUrl: string;
};

export const defaultConfig: AppConfig = {
  holyricsHost: "127.0.0.1",
  holyricsPort: 8091,
  holyricsToken: "",
  holyricsAuthMode: "token",
  openAiApiKey: "",
  openAiModel: "gpt-5-mini",
  logLevel: "info",
  databaseUrl: "file:./data/app.db"
};

const isAuthMode = (value: string | undefined): value is AppConfig["holyricsAuthMode"] => {
  return value === "token" || value === "hash";
};

const isLogLevel = (value: string | undefined): value is AppConfig["logLevel"] => {
  return value === "debug" || value === "info" || value === "warn" || value === "error";
};

export const loadConfig = (env: NodeJS.ProcessEnv = process.env): AppConfig => ({
  holyricsHost: env.HOLYRICS_HOST ?? defaultConfig.holyricsHost,
  holyricsPort: env.HOLYRICS_PORT ? Number(env.HOLYRICS_PORT) : defaultConfig.holyricsPort,
  holyricsToken: env.HOLYRICS_TOKEN ?? defaultConfig.holyricsToken,
  holyricsAuthMode: isAuthMode(env.HOLYRICS_AUTH_MODE)
    ? env.HOLYRICS_AUTH_MODE
    : defaultConfig.holyricsAuthMode,
  openAiApiKey: env.OPENAI_API_KEY ?? defaultConfig.openAiApiKey,
  openAiModel: env.OPENAI_MODEL ?? defaultConfig.openAiModel,
  logLevel: isLogLevel(env.LOG_LEVEL) ? env.LOG_LEVEL : defaultConfig.logLevel,
  databaseUrl: env.DATABASE_URL ?? defaultConfig.databaseUrl
});
