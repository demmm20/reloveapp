/* eslint-disable @typescript-eslint/no-explicit-any */

const isDev = process.env.NODE_ENV !== "production";

const devConsoleObj: Partial<Console> = {};
const allKeys = new Set([
  ...Object.getOwnPropertyNames(console),
  ...Object.getOwnPropertyNames(Object.getPrototypeOf(console)),
]);
for (const key of allKeys) {
  const fn = (console as any)[key];
  if (typeof fn === "function") {
    (devConsoleObj as any)[key] = (...args: any[]) => {
      if (isDev) fn.apply(console, args);
    };
  }
}

export const devConsole = devConsoleObj as Console;
