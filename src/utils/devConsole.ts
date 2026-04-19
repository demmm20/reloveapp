const isDev = process.env.NODE_ENV !== "production";

type ConsoleMethod = (...args: unknown[]) => unknown;

export const devConsole = new Proxy({} as Console, {
  get(_target, property: string | symbol) {
    const value = Reflect.get(console, property);

    if (typeof value !== "function") {
      return value;
    }

    return (...args: unknown[]) => {
      if (isDev) {
        Reflect.apply(value as ConsoleMethod, console, args);
      }
    };
  },
});
