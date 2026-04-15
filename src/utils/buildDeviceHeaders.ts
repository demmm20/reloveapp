import { InternalAxiosRequestConfig } from "axios";
import { getDeviceId } from "./deviceId";

const APP_VERSION = process.env.NEXT_PUBLIC_APP_VERSION ?? "1.0.0";

export const buildDeviceHeaders = (config: InternalAxiosRequestConfig) => {
  config.headers["x-device-id"] = getDeviceId();
  config.headers["x-platform"] = "web";
  config.headers["x-app-version"] = APP_VERSION;
  config.headers["x-timezone"] =
    Intl.DateTimeFormat().resolvedOptions().timeZone;
  config.headers["x-locale"] = navigator.language;
};
