/* eslint-disable @typescript-eslint/no-explicit-any */

const isDev = process.env.NODE_ENV !== "production";

const devConsoleObj: Partial<Console> = {};
for (const key of Object.getOwnPropertyNames(Object.getPrototypeOf(console))) {
  const fn = (console as any)[key];
  if (typeof fn === "function") {
    (devConsoleObj as any)[key] = (...args: any[]) => {
      if (isDev) fn.apply(console, args);
    };
  }
}

export const devConsole = devConsoleObj as Console;
