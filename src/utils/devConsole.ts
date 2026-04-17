// eslint-disable-next-line @typescript-eslint/no-explicit-any
type LogFn = (...args: any[]) => void;

const isDev = process.env.NODE_ENV !== "production";

const noop: LogFn = () => {};

const createLogger = (label: string) => {
  const prefix = `[${label}]`;

  return {
    log: isDev
      ? (...args: Parameters<LogFn>) => console.log(prefix, ...args)
      : noop,
    info: isDev
      ? (...args: Parameters<LogFn>) => console.info(prefix, ...args)
      : noop,
    warn: isDev
      ? (...args: Parameters<LogFn>) => console.warn(prefix, ...args)
      : noop,
    error: isDev
      ? (...args: Parameters<LogFn>) => console.error(prefix, ...args)
      : noop,
    debug: isDev
      ? (...args: Parameters<LogFn>) => console.debug(prefix, ...args)
      : noop,
    table: isDev
      ? (...args: Parameters<LogFn>) => console.table(...args)
      : noop,
  };
};

export const devConsole = createLogger("DEV");
