class SessionManager {
  private static instance: SessionManager;
  private accessToken: string | null = null;
  private deviceId: string | null = null;
  private readonly DEVICE_ID_KEY = "x-device-id";

  private constructor() {}

  static getInstance() {
    if (!SessionManager.instance) {
      SessionManager.instance = new SessionManager();
    }
    return SessionManager.instance;
  }

  setAccessToken(token: string) {
    this.accessToken = token;
  }

  getAccessToken() {
    return this.accessToken;
  }

  clearAccessToken() {
    this.accessToken = null;
  }

  getDeviceId(): string | null {
    if (typeof window === "undefined") return null;

    if (this.deviceId) return this.deviceId;

    let deviceId = localStorage.getItem(this.DEVICE_ID_KEY);

    if (!deviceId) {
      deviceId = crypto.randomUUID();
      localStorage.setItem(this.DEVICE_ID_KEY, deviceId);
    }

    this.deviceId = deviceId;
    return this.deviceId;
  }

  setDeviceId(deviceId: string) {
    this.deviceId = deviceId;
    localStorage.setItem(this.DEVICE_ID_KEY, deviceId);
  }
}

export const sessionManager = SessionManager.getInstance();
