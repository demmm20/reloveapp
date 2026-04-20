class SessionManager {
  private static instance: SessionManager;
  private accessToken: string | null = null;
  private deviceId: string | null = null; // null only before first call; never null after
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

  getDeviceId(): string {
    if (typeof window === "undefined") return "ssr";

    if (this.deviceId) return this.deviceId;

    let deviceId = localStorage.getItem(this.DEVICE_ID_KEY);

    if (!deviceId) {
      deviceId = crypto.randomUUID();
      localStorage.setItem(this.DEVICE_ID_KEY, deviceId);
    }

    this.deviceId = deviceId;
    return this.deviceId;
  }
}

export const sessionManager = SessionManager.getInstance();
