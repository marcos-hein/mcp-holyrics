export type Logger = {
  info: (message: string, context?: Record<string, unknown>) => void;
  warn: (message: string, context?: Record<string, unknown>) => void;
  error: (message: string, context?: Record<string, unknown>) => void;
};

const write = (
  level: "info" | "warn" | "error",
  message: string,
  context?: Record<string, unknown>
) => {
  const payload = {
    level,
    message,
    context: context ?? {}
  };

  console[level](JSON.stringify(payload));
};

export const logger: Logger = {
  info: (message, context) => write("info", message, context),
  warn: (message, context) => write("warn", message, context),
  error: (message, context) => write("error", message, context)
};

