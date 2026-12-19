const state = {
  auth: {
    authenticated: false,
    user: null,
    users: [],
    permissions: []
  },
  players: [],
  teamPlayers: [],
  teamDepartures: [],
  leagues: [],
  activeLeagueId: null,
  selectedPlayerId: null,
  selectedImageFile: null,
  selectedTeamImageFile: null,
  ocrTarget: "market",
  lastOcrHints: {},
  pendingMobileDetailOpen: false,
  isAnalyzing: false,
  isEnriching: false,
  isAnalyzingTeam: false,
  biwenger: {
    authenticated: false,
    connected: false,
    userId: null,
    leagueName: "",
    leagueId: null,
    leagueIcon: "",
    leagueCover: "",
    availableLeagues: [],
    userName: "",
    competition: "",
    scoreId: null,
    scoring: "",
    scoreName: "",
    credits: null,
    bidCountFree: false,
    marketShowBids: null,
    leaguePremium: false,
    clauseEnabled: false,
    clauseEditable: false,
    marketMode: "",
    lineupMultiPos: null,
    rewardSettings: {},
    importing: false,
    contextGeneration: 0
  },
  futbolFantasy: {
    connected: false,
    userName: "",
    trackingUrl: "https://www.futbolfantasy.com/seguimiento",
    syncing: false
  },
  finance: {
    balance: null,
    teamValue: null,
    maximumBid: null,
    activeBids: 0,
    bidTotal: 0,
    updatedAt: ""
  },
  leagueOverview: null,
  leagueFixtures: null,
  liveRound: null,
  liveRoundDebug: null,
  liveRoundFetchedAt: 0,
  liveRoundLoading: null,
  currentRoundPoints: null,
  currentRoundPointsFetchedAt: 0,
  currentRoundPointsLoading: null,
  currentRoundPointsIssue: null,
  selectedLiveRoundUserId: null,
  rivalTeam: null,
  rivalProfiles: {},
  biwengerOperations: null,
  recentDetailsCache: {},
  offerSimulation: {
    selectedOfferIds: []
  },
  targetPlayerIds: [],
  teamAlerts: [],
  teamNews: [],
  teamNewsLoading: false,
  teamNewsUpdatedAt: null,
  favorites: [],
  favoriteCatalog: [],
  favoriteAlerts: [],
  favoriteNews: [],
  favoriteNewsLoading: false,
  favoriteNewsUpdatedAt: null,
  favoriteCatalogLoading: false,
  favoriteCatalogExtended: false,
  favoriteCatalogExtending: false,
  favoriteClauseDataAvailable: false,
  favoriteStateUpdatedAt: null,
  trackedTeams: [],
  trackedTeamArticles: [],
  trackedTeamFilter: [],
  trackedTeamSourceFilter: [],
  trackedTeamsUpdatedAt: null,
  trackedTeamFeedLoading: false,
  dailyPlanMode: "balanced",
  autoSync: {
    running: false,
    lastAt: null,
    status: "pending",
    deferredSources: false
  },
  lineupRequested: false,
  recommendedLineup: null,
  editableLineup: null,
  competition: "club",
  scoring: "mixed",
  weights: {
    starter: 35,
    system: 25,
    price: 20,
    form: 15,
    fit: 15
  },
  filters: {
    position: "all",
    budget: null
  },
  preferences: {
    strictBudget: true,
    riskAverse: false,
    investmentMode: false,
    showImageUpload: false,
    showMarketAnalysis: false,
    showSportDirector: true,
    showExperimentalLiveRound: false,
    showFutbolFantasySettings: false,
    showApiConfig: false,
    startupSync: true,
    autoSync: false,
    notifications: false,
    planMode: "balanced",
    rewards: {
      pointValue: 0,
      fixed: 0,
      goal: 0,
      idealLineup: 0,
      gameMvp: 0,
      roundRank1: 0,
      roundRank2: 0,
      roundRank3: 0,
      leagueRank1: 0,
      leagueRank2: 0,
      leagueRank3: 0
    }
  }
};

const DEFAULT_LEAGUE_PREFERENCES = {
  strictBudget: true,
  riskAverse: false,
  investmentMode: false,
  showImageUpload: false,
  showMarketAnalysis: false,
  showSportDirector: true,
  showExperimentalLiveRound: false,
  showFutbolFantasySettings: false,
  showApiConfig: false,
  startupSync: true,
  autoSync: false,
  notifications: false,
  planMode: "balanced",
  rewards: {
    pointValue: 0,
    fixed: 0,
    goal: 0,
    idealLineup: 0,
    gameMvp: 0,
    roundRank1: 0,
    roundRank2: 0,
    roundRank3: 0,
    leagueRank1: 0,
    leagueRank2: 0,
    leagueRank3: 0
  }
};

const qs = (selector) => document.querySelector(selector);
const qsa = (selector) => Array.from(document.querySelectorAll(selector));
const yieldToInterface = () => new Promise((resolve) => window.setTimeout(resolve, 0));
const activeViewName = () => String(qs(".view.active")?.id || "home-view").replace(/-view$/, "");
const isViewActive = (viewName) => activeViewName() === viewName;
const isMobileNavigationLayout = () => window.matchMedia("(max-width: 720px)").matches;
const openMobileSidebar = () => {
  if (!isMobileNavigationLayout()) return;
  document.body.classList.add("mobile-sidebar-open");
  qs("#mobile-sidebar-backdrop")?.removeAttribute("hidden");
};
const closeMobileSidebar = () => {
  document.body.classList.remove("mobile-sidebar-open");
  qs("#mobile-sidebar-backdrop")?.setAttribute("hidden", "");
};
const renderedComponents = new Set();
const loadedViews = new Set();
const shouldSkipComponentRender = (component, viewName) => {
  if (!isViewActive(viewName)) return true;
  if (backgroundDataSyncDepth > 0 && renderedComponents.has(component)) return true;
  renderedComponents.add(component);
  return false;
};
let lastInterfaceInteractionAt = Date.now();
const markInterfaceInteraction = () => { lastInterfaceInteractionAt = Date.now(); };
const waitForInterfaceIdle = async (minimumIdleMs = 1200) => {
  while (Date.now() - lastInterfaceInteractionAt < minimumIdleMs) {
    await new Promise((resolve) => window.setTimeout(resolve, Math.min(500, minimumIdleMs)));
  }
};

const APP_CONFIG = window.APP_CONFIG || {};
const LOCAL_LEAGUES_KEY = "fantasy-market-scout.leagues.v1";
const LOCAL_API_BASE_KEY = "fantasy-market-scout.api-base.v1";
const LOCAL_DEVICE_KEY = "fantasy-market-scout.device-key.v1";
const REMEMBERED_BIWENGER_EMAIL_KEY = "fantasy-market-scout.biwenger-email.v1";
const BIWENGER_SESSION_KEY = "biwenger-session";
const FUTBOL_FANTASY_SESSION_KEY = "futbolfantasy-session";
const APP_UPDATE_CHECK_KEY = "radar-fantasy.update-check.v1";
const FANTASY_SETTINGS_TAB_KEY = "radar-fantasy.settings-platform.v1";
const APP_VERSION = "3.18.3";
const APP_VERSION_CODE = 88;
const DEFAULT_MOBILE_API_BASE_URL = "https://alufi.es/fms";
const ANDROID_UPDATE_MANIFEST_URL = "https://alufi.es/fms/android-update.json";
const LATEST_RELEASE_API_URL = "https://api.github.com/repos/macbel/RadarFantasy/releases/latest";
const DECISION_HISTORY_KEY = "fantasy-market-scout.decision-history.v1";
const TEAM_ALERTS_READ_KEY = "radar-fantasy.team-alerts-read.v1";
const DAILY_FEEDBACK_KEY = "radar-fantasy.daily-feedback.v1";
const AUTO_SYNC_KEY = "radar-fantasy.auto-sync.v1";
const NOTIFICATION_SIGNATURE_KEY = "radar-fantasy.notification-signatures.v1";
const FAVORITE_WATCH_STATE_KEY = "radar-fantasy.favorite-watch-state.v1";
const FAVORITE_ALERT_HISTORY_KEY = "radar-fantasy.favorite-alert-history.v1";
const LEAGUE_FAVORITES_CACHE_KEY = "radar-fantasy.league-favorites.v1";
const TEAM_TRACKING_KEY = "radar-fantasy.team-tracking.v1";
const APP_THEME_MODE_KEY = "radar-fantasy.theme-mode.v1";
const APP_THEME_LOCATION_KEY = "radar-fantasy.theme-location.v1";
const OFFLINE_ENTITLEMENT_KEY = "radar-fantasy.offline-entitlement.v1";
const OFFLINE_ENTITLEMENT_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;
const APP_THEME_MODES = new Set(["auto", "day", "night"]);
let lastDecisionHistorySignature = "";
const trimTrailingSlash = (value) => String(value || "").replace(/\/+$/, "");
const currentProtocol = window.location?.protocol || "http:";
const canUseRelativeApi = ["http:", "https:"].includes(currentProtocol);
const relativeApiUrl = (path) => {
  if (typeof window === "undefined" || !window.location) return path;
  const cleanPath = `/${String(path || "").replace(/^\/+/, "")}`;
  const pathname = window.location.pathname || "/";
  const segments = pathname.split("/").filter(Boolean);
  const lastSegment = segments[segments.length - 1] || "";
  const looksLikeFile = /\.[a-z0-9]+$/i.test(lastSegment);
  const baseDir = pathname.endsWith("/")
    ? pathname.replace(/\/+$/, "")
    : looksLikeFile
      ? `/${segments.slice(0, -1).join("/")}`.replace(/\/+$/, "")
      : pathname.replace(/\/+$/, "");
  const appRoot = baseDir && baseDir !== "/" ? baseDir : "";
  return `${window.location.origin}${appRoot}${cleanPath}`;
};
const assetUrl = (path) => {
  if (typeof document === "undefined" || !document.baseURI) return path;
  try {
    return new URL(path, document.baseURI).href;
  } catch (error) {
    return path;
  }
};
const isNativeRuntime = () => Boolean(window.Capacitor?.isNativePlatform?.() || ["capacitor:", "app:"].includes(currentProtocol));
const readStoredApiBase = () => {
  return trimTrailingSlash(readLocalValue(LOCAL_API_BASE_KEY));
};
const writeStoredApiBase = (value) => {
  writeLocalValue(LOCAL_API_BASE_KEY, value ? trimTrailingSlash(value) : "");
};
const normalizeApiBase = (value) => {
  const base = trimTrailingSlash(value || "");
  return /\/api$/i.test(base) ? base.replace(/\/api$/i, "") : base;
};
const configuredApiBase = () => trimTrailingSlash(
  normalizeApiBase(readStoredApiBase())
  || normalizeApiBase(isNativeRuntime() ? APP_CONFIG.mobileApiBaseUrl : "")
  || normalizeApiBase(isNativeRuntime() ? DEFAULT_MOBILE_API_BASE_URL : "")
  || normalizeApiBase(APP_CONFIG.apiBaseUrl)
  || normalizeApiBase(APP_CONFIG.mobileApiBaseUrl)
  || ""
);
const canUseApi = () => Boolean(configuredApiBase()) || canUseRelativeApi;
const apiUrl = (path) => {
  const cleanPath = `/${String(path || "").replace(/^\/+/, "")}`;
  return configuredApiBase() ? `${configuredApiBase()}${cleanPath}` : relativeApiUrl(cleanPath);
};
const nativePreferences = () => window.Capacitor?.Plugins?.Preferences || null;
const nativeLocalDatabase = () => window.Capacitor?.Plugins?.LocalData || null;
const isManagedLocalDataKey = (key) => /^(fantasy-market-scout|radar-fantasy)\./.test(String(key || ""));
let localDatabaseReady = false;
let localDatabaseCheckpointTimer = null;
const localDatabaseEntries = () => {
  const entries = [];
  try {
    for (let index = 0; index < window.localStorage.length; index += 1) {
      const key = window.localStorage.key(index);
      if (!isManagedLocalDataKey(key)) continue;
      entries.push({ key, value: window.localStorage.getItem(key) || "" });
    }
  } catch (error) {
    // The native database still works when the WebView cache cannot be enumerated.
  }
  return entries;
};
const checkpointLocalDatabase = async () => {
  if (!localDatabaseReady) return false;
  if (window.RadarLocalFirst) return window.RadarLocalFirst.flush();
  const database = nativeLocalDatabase();
  if (!database) return true;
  const entries = localDatabaseEntries();
  await database.setMany({ entries });
  return true;
};
const scheduleLocalDatabaseCheckpoint = (delay = 180) => {
  if (!isNativeRuntime() || !nativeLocalDatabase()) return;
  window.clearTimeout(localDatabaseCheckpointTimer);
  localDatabaseCheckpointTimer = window.setTimeout(() => {
    void checkpointLocalDatabase().catch(() => null);
  }, delay);
};
const initializeLocalDatabase = async () => {
  if (window.RadarLocalFirst) {
    const result = await window.RadarLocalFirst.initialize();
    localDatabaseReady = true;
    return result;
  }
  const database = nativeLocalDatabase();
  if (!isNativeRuntime() || !database) {
    localDatabaseReady = true;
    return { engine: "web-storage", restored: 0 };
  }
  const result = await database.getAll({ scope: "guest" });
  const entries = Array.isArray(result?.entries) ? result.entries : [];
  localDatabaseReady = true;
  return { engine: "sqlite", restored: entries.length };
};
const decodeOfflineEntitlement = (token) => {
  try {
    const [encodedHeader, encodedClaims, encodedSignature] = String(token || "").split(".");
    if (!encodedHeader || !encodedClaims || !encodedSignature) return null;
    const decodeBytes = (part) => {
      const normalized = part.replace(/-/g, "+").replace(/_/g, "/");
      return Uint8Array.from(atob(normalized + "=".repeat((4 - (normalized.length % 4)) % 4)), (char) => char.charCodeAt(0));
    };
    const decode = (part) => JSON.parse(new TextDecoder().decode(decodeBytes(part)));
    return { encodedHeader, encodedClaims, encodedSignature, header: decode(encodedHeader), claims: decode(encodedClaims) };
  } catch (_) {
    return null;
  }
};
const verifyOfflineEntitlement = async (token, user) => {
  const decoded = decodeOfflineEntitlement(token);
  const publicKey = String(APP_CONFIG.offlineAuthPublicKey || "").trim();
  if (!decoded || decoded.header?.alg !== "RS256" || !publicKey || !user?.id) return false;
  const claims = decoded.claims || {};
  const expectedAudience = String(APP_CONFIG.offlineAuthAudience || "radar-fantasy-android");
  const expectedIssuer = String(APP_CONFIG.offlineAuthIssuer || "radar-fantasy");
  if (String(claims.sub || "") !== String(user.id) || String(claims.aud || "") !== expectedAudience || String(claims.iss || "") !== expectedIssuer) return false;
  const issuedAt = Number(claims.iat || 0) * 1000;
  const expiresAt = Number(claims.exp || 0) * 1000;
  const permissions = Array.isArray(claims.permissions) ? claims.permissions : [];
  if (!Number.isFinite(issuedAt) || !Number.isFinite(expiresAt) || issuedAt <= 0 || expiresAt <= issuedAt
    || expiresAt <= Date.now() || issuedAt > Date.now() + 120000 || expiresAt - issuedAt > OFFLINE_ENTITLEMENT_MAX_AGE_MS
    || !Number.isInteger(Number(claims.authz)) || Number(claims.authz) < 1
    || !["user", "admin"].includes(String(claims.role || ""))
    || permissions.some((permission) => !Object.hasOwn(PLATFORM_PERMISSION_META, permission))) return false;
  try {
    const body = `${decoded.encodedHeader}.${decoded.encodedClaims}`;
    const normalize = publicKey.replace(/-----BEGIN PUBLIC KEY-----|-----END PUBLIC KEY-----|\s+/g, "");
    const der = Uint8Array.from(atob(normalize), (char) => char.charCodeAt(0));
    const key = await crypto.subtle.importKey("spki", der, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["verify"]);
    const signatureNormalized = decoded.encodedSignature.replace(/-/g, "+").replace(/_/g, "/");
    const signature = Uint8Array.from(atob(signatureNormalized + "=".repeat((4 - (signatureNormalized.length % 4)) % 4)), (char) => char.charCodeAt(0));
    const validSignature = await crypto.subtle.verify("RSASSA-PKCS1-v1_5", key, signature, new TextEncoder().encode(body));
    if (!validSignature || !claims.device) return false;
    const deviceBytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(await ensureDeviceKey()));
    const deviceHash = Array.from(new Uint8Array(deviceBytes), (value) => value.toString(16).padStart(2, "0")).join("");
    return String(claims.device) === deviceHash;
  } catch (_) {
    return false;
  }
};
const offlineUserFromEntitlement = (token, user) => {
  const claims = decodeOfflineEntitlement(token)?.claims || {};
  return {
    ...user,
    id: String(claims.sub || user?.id || ""),
    role: String(claims.role || "user"),
    permissions: Array.isArray(claims.permissions) ? [...claims.permissions] : [],
    authorizationVersion: Number(claims.authz || 0)
  };
};
const cacheOfflineEntitlement = async (user, token) => {
  const database = nativeLocalDatabase();
  if (!isNativeRuntime() || !database || !user?.id) return false;
  token = String(token || "");
  if (!token || !(await verifyOfflineEntitlement(token, user))) return false;
  const payload = { token, user: offlineUserFromEntitlement(token, user), validatedAt: Date.now(), wallClock: Date.now() };
  if (window.RadarLocalFirst) await window.RadarLocalFirst.setSecure(OFFLINE_ENTITLEMENT_KEY, payload, "device");
  else await database.setSecure({ key: OFFLINE_ENTITLEMENT_KEY, value: JSON.stringify(payload) });
  return true;
};
const readOfflineEntitlement = async () => {
  const database = nativeLocalDatabase();
  if (!isNativeRuntime() || !database) return null;
  try {
    const payload = window.RadarLocalFirst
      ? await window.RadarLocalFirst.getSecure(OFFLINE_ENTITLEMENT_KEY, "device")
      : JSON.parse((await database.getSecure({ key: OFFLINE_ENTITLEMENT_KEY }))?.value || "null");
    if (!payload?.user?.id || !payload.token || !(await verifyOfflineEntitlement(payload.token, payload.user))) return null;
    if (Date.now() + 60 * 1000 < Number(payload.wallClock || 0)) return null;
    const claims = decodeOfflineEntitlement(payload.token)?.claims;
    if (!claims || Number(claims.exp || 0) * 1000 <= Date.now()) return null;
    return { ...payload, user: offlineUserFromEntitlement(payload.token, payload.user) };
  } catch (error) {
    return null;
  }
};
const clearOfflineEntitlement = async () => {
  const database = nativeLocalDatabase();
  if (!database) return;
  if (window.RadarLocalFirst) await window.RadarLocalFirst.removeSecure(OFFLINE_ENTITLEMENT_KEY, "device");
  else await database.removeSecure({ key: OFFLINE_ENTITLEMENT_KEY });
};
const readLocalValue = (key) => {
  if (isNativeRuntime() && window.RadarLocalFirst) {
    if (window.RadarLocalFirst.isAccountOpen?.()) return window.RadarLocalFirst.get(key, "") || "";
    const durable = window.RadarLocalFirst.get(key, null);
    if (durable !== null) return durable;
  }
  try {
    const stored = window.localStorage.getItem(key);
    if (stored) return stored;
  } catch (error) {
    // Fall through to the durable repository.
  }
  return "";
};
const writeLocalValue = (key, value) => {
  const normalizedKey = String(key || "");
  try {
    if (value) window.localStorage.setItem(normalizedKey, value);
    else window.localStorage.removeItem(normalizedKey);
  } catch (error) {
    // Native SQLite remains authoritative when WebView storage is unavailable.
  }
  if (window.RadarLocalFirst && isNativeRuntime() && isManagedLocalDataKey(normalizedKey)) {
    void (value ? window.RadarLocalFirst.set(normalizedKey, value) : window.RadarLocalFirst.remove(normalizedKey)).catch(() => null);
  }
  scheduleLocalDatabaseCheckpoint();
};
const readJsonLocalValue = (key, fallback = null) => {
  if (isNativeRuntime() && window.RadarLocalFirst) {
    if (window.RadarLocalFirst.isAccountOpen?.()) return window.RadarLocalFirst.getJSON(key, fallback);
    const durable = window.RadarLocalFirst.getJSON(key, null);
    if (durable !== null) return durable;
  }
  try {
    const raw = window.localStorage.getItem(key);
    if (raw) return JSON.parse(raw);
  } catch (error) {
    // Fall through to SQLite.
  }
  return fallback;
};
const writeJsonLocalValue = (key, value) => {
  writeLocalValue(key, JSON.stringify(value));
  scheduleLocalDatabaseCheckpoint();
};
const readAppThemeMode = () => {
  const mode = readLocalValue(APP_THEME_MODE_KEY) || "night";
  return APP_THEME_MODES.has(mode) ? mode : "night";
};
let appThemeMode = readAppThemeMode();
let themeLocationPromise = null;
let themeRefreshTimer = null;
let systemThemeListenerBound = false;
const systemPrefersDay = () => {
  try {
    return !window.matchMedia("(prefers-color-scheme: dark)").matches;
  } catch (error) {
    return false;
  }
};
const dayOfYear = (date) => {
  const start = new Date(date.getFullYear(), 0, 0);
  return Math.floor((date - start) / 86400000);
};
const solarDaylightFor = (date, latitude, longitude) => {
  const lat = Number(latitude);
  const lon = Number(longitude);
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null;
  const rad = Math.PI / 180;
  const gamma = (2 * Math.PI / 365) * (dayOfYear(date) - 1 + ((date.getHours() - 12) / 24));
  const equation = 229.18 * (
    0.000075
    + 0.001868 * Math.cos(gamma)
    - 0.032077 * Math.sin(gamma)
    - 0.014615 * Math.cos(2 * gamma)
    - 0.040849 * Math.sin(2 * gamma)
  );
  const declination = 0.006918
    - 0.399912 * Math.cos(gamma)
    + 0.070257 * Math.sin(gamma)
    - 0.006758 * Math.cos(2 * gamma)
    + 0.000907 * Math.sin(2 * gamma)
    - 0.002697 * Math.cos(3 * gamma)
    + 0.00148 * Math.sin(3 * gamma);
  const zenith = 90.833 * rad;
  const cosHourAngle = (Math.cos(zenith) / (Math.cos(lat * rad) * Math.cos(declination))) - (Math.tan(lat * rad) * Math.tan(declination));
  if (cosHourAngle < -1) return true;
  if (cosHourAngle > 1) return false;
  const hourAngle = Math.acos(cosHourAngle) / rad;
  const solarNoon = 720 - (4 * lon) - equation - date.getTimezoneOffset();
  const sunrise = solarNoon - (hourAngle * 4);
  const sunset = solarNoon + (hourAngle * 4);
  const currentMinutes = date.getHours() * 60 + date.getMinutes();
  return currentMinutes >= sunrise && currentMinutes < sunset;
};
const requestThemeLocation = () => {
  if (themeLocationPromise) return themeLocationPromise;
  const cached = readJsonLocalValue(APP_THEME_LOCATION_KEY, null);
  if (cached && Date.now() - Number(cached.savedAt || 0) < 30 * 86400000) {
    return Promise.resolve(cached);
  }
  if (!navigator.geolocation) return Promise.resolve(null);
  themeLocationPromise = new Promise((resolve) => {
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const location = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          savedAt: Date.now()
        };
        writeJsonLocalValue(APP_THEME_LOCATION_KEY, location);
        resolve(location);
      },
      () => resolve(cached || null),
      { enableHighAccuracy: false, maximumAge: 12 * 60 * 60 * 1000, timeout: 8000 }
    );
  }).finally(() => {
    themeLocationPromise = null;
  });
  return themeLocationPromise;
};
const resolveAppTheme = async () => {
  if (appThemeMode === "day" || appThemeMode === "night") return appThemeMode;
  const location = await requestThemeLocation();
  const daylight = location ? solarDaylightFor(new Date(), location.latitude, location.longitude) : null;
  return daylight == null ? (systemPrefersDay() ? "day" : "night") : (daylight ? "day" : "night");
};
const applyAppTheme = async () => {
  const resolved = await resolveAppTheme();
  document.documentElement.dataset.theme = resolved;
  document.documentElement.dataset.themeMode = appThemeMode;
  const themeSwitch = qs("#topbar-theme-switch");
  if (themeSwitch) {
    themeSwitch.setAttribute("aria-checked", String(resolved === "night"));
    themeSwitch.setAttribute("aria-label", "Modo oscuro");
    themeSwitch.title = resolved === "night" ? "Cambiar a modo día" : "Cambiar a modo noche";
  }
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", resolved === "day" ? "#b9dcb6" : "#081317");
  const selector = qs("#appearance-mode");
  if (selector && selector.value !== appThemeMode) selector.value = appThemeMode;
};
const scheduleAppThemeRefresh = () => {
  window.clearTimeout(themeRefreshTimer);
  themeRefreshTimer = window.setTimeout(() => {
    void applyAppTheme().finally(scheduleAppThemeRefresh);
  }, appThemeMode === "auto" ? 5 * 60 * 1000 : 60 * 60 * 1000);
};
const setAppThemeMode = async (mode) => {
  appThemeMode = APP_THEME_MODES.has(mode) ? mode : "night";
  writeLocalValue(APP_THEME_MODE_KEY, appThemeMode);
  await applyAppTheme();
  scheduleAppThemeRefresh();
};
const initAppTheme = () => {
  void applyAppTheme().finally(scheduleAppThemeRefresh);
  if (!systemThemeListenerBound && window.matchMedia) {
    systemThemeListenerBound = true;
    try {
      window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => {
        if (appThemeMode === "auto") void applyAppTheme();
      });
    } catch (error) {
      // Older WebViews do not support media query listeners.
    }
  }
};
const createDeviceKey = () => {
  try {
    const bytes = new Uint8Array(24);
    window.crypto.getRandomValues(bytes);
    return Array.from(bytes, (value) => value.toString(16).padStart(2, "0")).join("");
  } catch (error) {
    return `device-${Math.random().toString(36).slice(2)}-${Date.now().toString(36)}`;
  }
};
let deviceKey = "";
let deviceKeyPromise = null;
const ensureDeviceKey = async () => {
  if (deviceKey) return deviceKey;
  if (deviceKeyPromise) return deviceKeyPromise;
  deviceKeyPromise = (async () => {
    const preferences = nativePreferences();
    let stableKey = "";
    if (isNativeRuntime() && preferences) {
      try {
        stableKey = String((await preferences.get({ key: LOCAL_DEVICE_KEY }))?.value || "");
      } catch (error) {
        // Fall through to the existing WebView key for migration.
      }
    }
    stableKey = stableKey || readLocalValue(LOCAL_DEVICE_KEY) || createDeviceKey();
    writeLocalValue(LOCAL_DEVICE_KEY, stableKey);
    if (isNativeRuntime() && preferences) {
      try { await preferences.set({ key: LOCAL_DEVICE_KEY, value: stableKey }); } catch (error) { /* local fallback kept */ }
    }
    deviceKey = stableKey;
    return stableKey;
  })();
  return deviceKeyPromise;
};
const apiFetch = async (path, options = {}) => {
  const { headers = {}, signal = null, ...requestOptions } = options;
  const method = String(requestOptions.method || "GET").toUpperCase();
  const retryableRead = method === "GET" || method === "HEAD";
  const deviceKey = await ensureDeviceKey();
  let providerHeaders = {};
  if (isNativeRuntime() && window.RadarLocalFirst) {
    try {
      const providerSession = await window.RadarLocalFirst.getSecure(BIWENGER_SESSION_KEY);
      if (providerSession?.token) {
        providerHeaders.Authorization = `Bearer ${providerSession.token}`;
        if (providerSession.leagueId) providerHeaders["X-FMS-Biwenger-League"] = String(providerSession.leagueId);
        if (providerSession.xVersion) providerHeaders["X-FMS-Biwenger-Version"] = String(providerSession.xVersion);
      }
      const futbolFantasySession = await window.RadarLocalFirst.getSecure(FUTBOL_FANTASY_SESSION_KEY);
      if (futbolFantasySession?.cookie) providerHeaders["X-FMS-FutbolFantasy-Cookie"] = String(futbolFantasySession.cookie);
    } catch (_) {
      // A missing provider credential is handled by the endpoint as onboarding.
    }
  }
  for (let attempt = 0; attempt < (retryableRead ? 2 : 1); attempt += 1) {
    const response = await fetch(apiUrl(path), {
      credentials: "include",
      cache: "no-store",
      ...requestOptions,
      signal: signal || activeDataSyncController?.signal,
      headers: {
        "X-FMS-Device-Key": deviceKey,
        ...(isNativeRuntime() ? { "X-FMS-Local-First": "1" } : {}),
        ...providerHeaders,
        ...headers
      }
    });
    if (!retryableRead || ![404, 503, 504].includes(response.status) || attempt > 0) return response;
    await new Promise((resolve) => window.setTimeout(resolve, 280));
  }
  throw new Error("No se pudo completar la lectura solicitada.");
};

const isBiwengerAuthenticationError = (error) => /HTTP\s*(401|403)|sesion (?:de )?Biwenger (?:invalida|caducada|cerrada)|no hay una sesion|token (?:invalido|caducado)/i.test(String(error?.message || error || ""));
const isBiwengerStaleEntityError = (error) => /HTTP\s*404|entity not found|entidad no encontrada|ya no esta activa/i.test(String(error?.message || error || ""));
const isBiwengerRateLimitError = (error) => /HTTP\s*429|too many requests|limitando temporalmente/i.test(String(error?.message || error || ""));
const friendlyBiwengerError = (error, fallback = "Biwenger no ha respondido.") => isBiwengerRateLimitError(error)
  ? "Biwenger está limitando temporalmente las consultas. Espera unos segundos; la conexión y los últimos datos siguen disponibles."
  : (error?.message || fallback);
const operationalErrorMessage = (status, payload = {}) => {
  if (status === 401 || status === 403) return "La sesión de Biwenger ha caducado. Vuelve a conectar tu cuenta.";
  if (status === 404) return "La liga o el jugador ya no está disponible en Biwenger. Actualiza la liga.";
  if (status === 429) return `Biwenger limita las consultas. Espera ${Number(payload.retryAfterSeconds || 60)} segundos antes de reintentar.`;
  if (status >= 500) return "Biwenger no ha respondido. Se conservan los últimos datos, marcados como obsoletos.";
  return payload.message || "No se pudieron actualizar los datos operativos.";
};
const OCR_ENGINE_OPTIONS = {
  workerPath: assetUrl("vendor/tesseract/worker.min.js"),
  corePath: APP_CONFIG.ocrCoreUrl || "https://cdn.jsdelivr.net/npm/tesseract.js-core@5.0.0/tesseract-core.wasm.js",
  langPath: APP_CONFIG.ocrLangPath || "https://tessdata.projectnaptha.com/4.0.0",
  workerBlobURL: false
};
const createClientLeagueId = () => `league-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
const isCompactMarketLayout = () => window.matchMedia("(max-width: 1360px)").matches;
const isCompactTeamLayout = () => window.matchMedia("(max-width: 900px)").matches;

const apiUnavailableMessage = () => configuredApiBase()
  ? `No se pudo conectar con la API configurada (${configuredApiBase()}).`
  : isNativeRuntime()
    ? "Guardado local activo. Añade la URL publica de tu API en Ajustes para usar fuentes reales."
    : "Esta version web no tiene backend /api disponible. Indica la URL de la API en Ajustes o publica tambien el backend.";

const describeApiError = (status, path = "/api") => {
  if (status === 404) {
    return configuredApiBase()
      ? `La API configurada no expone ${path}.`
      : `Esta web solo esta sirviendo el frontend y falta ${path}.`;
  }
  if (status === 401 || status === 403) {
    return "La API ha rechazado el acceso a las fuentes.";
  }
  if (status >= 500) {
    return "La API de fuentes ha fallado en el servidor.";
  }
  return apiUnavailableMessage();
};

const readLocalLeagueDb = () => {
  const scopedKey = platformStorageKey(LOCAL_LEAGUES_KEY);
  if (isNativeRuntime() && window.RadarLocalFirst) {
    if (window.RadarLocalFirst.isAccountOpen?.()) {
      const durable = window.RadarLocalFirst.getJSON(scopedKey, null);
      return durable && typeof durable === "object" && durable.leagues ? durable : null;
    }
    const durable = window.RadarLocalFirst.getJSON(scopedKey, null);
    if (durable && typeof durable === "object" && durable.leagues) return durable;
  }
  try {
    const raw = window.localStorage.getItem(scopedKey);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object" && parsed.leagues) return parsed;
    }
  } catch (error) {
    // Fall through to SQLite.
  }
  return null;
};

const writeLocalLeagueDb = (db) => {
  const scopedKey = platformStorageKey(LOCAL_LEAGUES_KEY);
  const serialized = JSON.stringify(db);
  try {
    window.localStorage.setItem(scopedKey, serialized);
  } catch (error) {
    // SQLite remains authoritative when WebView storage cannot be written.
  }
  if (window.RadarLocalFirst && isNativeRuntime() && isManagedLocalDataKey(scopedKey)) {
    void window.RadarLocalFirst.set(scopedKey, serialized).catch(() => null);
  }
  scheduleLocalDatabaseCheckpoint();
};

const buildLocalLeaguePayload = (db) => ({
  leagues: Object.values(db.leagues || {}).sort((a, b) => {
    const left = Date.parse(b.updatedAt || b.createdAt || 0);
    const right = Date.parse(a.updatedAt || a.createdAt || 0);
    return left - right;
  }),
  activeLeagueId: db.activeLeagueId || null
});

const readLeagueFavoritesCache = () => readJsonStorage(LEAGUE_FAVORITES_CACHE_KEY, {});
const writeLeagueFavoritesCache = (value) => writeJsonStorage(LEAGUE_FAVORITES_CACHE_KEY, value);
const readTeamTrackingStorage = () => readJsonStorage(TEAM_TRACKING_KEY, { teams: [], articles: [], updatedAt: null, filter: [] });
const writeTeamTrackingStorage = (value) => writeJsonStorage(TEAM_TRACKING_KEY, value);

const writeLeagueFavoritesCacheEntry = (leagueId, favorites, updatedAt = new Date().toISOString()) => {
  if (!leagueId) return updatedAt;
  const cache = readLeagueFavoritesCache();
  cache[String(leagueId)] = {
    updatedAt,
    favorites: Array.isArray(favorites) ? favorites.map(cleanWorldcupPlayerIdentity) : []
  };
  writeLeagueFavoritesCache(cache);
  return updatedAt;
};

const resolveLeagueFavorites = (league) => {
  const leagueId = String(league?.id || "");
  const persisted = leagueId ? readLeagueFavoritesCache()[leagueId] : null;
  const remoteUpdatedAt = Date.parse(league?.favoritesUpdatedAt || league?.updatedAt || 0) || 0;
  const localUpdatedAt = Date.parse(persisted?.updatedAt || 0) || 0;
  if (persisted && localUpdatedAt >= remoteUpdatedAt) {
    return {
      favorites: Array.isArray(persisted.favorites) ? persisted.favorites.map(cleanWorldcupPlayerIdentity) : [],
      updatedAt: persisted.updatedAt || league?.favoritesUpdatedAt || null
    };
  }
  return {
    favorites: Array.isArray(league?.favorites) ? league.favorites.map(cleanWorldcupPlayerIdentity) : [],
    updatedAt: league?.favoritesUpdatedAt || null
  };
};

const mergeLeaguePreferences = (basePreferences = {}, leaguePreferences = {}) => ({
  ...DEFAULT_LEAGUE_PREFERENCES,
  ...(basePreferences || {}),
  ...(leaguePreferences || {}),
  rewards: {
    ...(DEFAULT_LEAGUE_PREFERENCES.rewards || {}),
    ...(basePreferences?.rewards || {}),
    ...(leaguePreferences?.rewards || {})
  }
});

const FANTASY_PROVIDER_META = {
  biwenger: { label: "Biwenger", className: "biwenger" },
  mister: { label: "Mister Fantasy", className: "mister" },
  local: { label: "Local / manual", className: "local" }
};

const normalizedFantasyProvider = (value) => {
  const provider = String(value || "").toLowerCase().trim();
  return Object.prototype.hasOwnProperty.call(FANTASY_PROVIDER_META, provider) ? provider : "local";
};

const leagueFantasyProvider = (league = activeLeague()) => {
  if (Number(league?.biwengerLeagueId || 0) > 0) return "biwenger";
  const explicit = normalizedFantasyProvider(league?.fantasyProvider);
  if (explicit !== "local") return explicit;
  const sameConnectedLeague = state.biwenger.connected
    && normalize(league?.name || "")
    && normalize(league?.name || "") === normalize(state.biwenger.leagueName || "");
  return sameConnectedLeague ? "biwenger" : explicit;
};

const competitionIsManagedByLeague = (league = activeLeague()) => leagueFantasyProvider(league) === "biwenger";

const syncCompetitionControl = () => {
  const select = qs("#competition-select");
  if (!select) return;
  const managed = competitionIsManagedByLeague();
  select.disabled = managed;
  select.title = managed
    ? "La competición se sincroniza automáticamente desde la liga de Biwenger."
    : "Selecciona el tipo de competición de esta liga.";
  let help = qs("#competition-help");
  if (!help) {
    help = document.createElement("small");
    help.id = "competition-help";
    help.className = "settings-help competition-help";
    select.insertAdjacentElement("afterend", help);
  }
  select.setAttribute("aria-describedby", help.id);
  help.textContent = managed
    ? "Sincronizada desde Biwenger para esta liga. El sistema de puntuación sigue siendo independiente."
    : "Configurable por liga. El sistema de puntuación es independiente.";
};

const ensureLocalLeagueDb = () => {
  const existing = readLocalLeagueDb();
  if (existing?.leagues && Object.keys(existing.leagues).length) return existing;
  const now = new Date().toISOString();
  const leagueId = createClientLeagueId();
  const db = {
    version: 1,
    activeLeagueId: leagueId,
    leagues: {
      [leagueId]: {
        id: leagueId,
        name: "Mi liga",
        createdAt: now,
        updatedAt: now,
        competition: state.competition,
        fantasyProvider: "local",
        scoring: state.scoring,
        marketPlayers: [],
        teamPlayers: [],
        teamDepartures: [],
        favorites: [],
        finance: { ...state.finance },
        weights: { ...state.weights },
        filters: { ...state.filters },
        preferences: mergeLeaguePreferences({}, {}),
        favoritesUpdatedAt: null
      }
    }
  };
  writeLocalLeagueDb(db);
  return db;
};

const saveLocalLeagueSnapshot = () => {
  if (!state.activeLeagueId) return buildLocalLeaguePayload(ensureLocalLeagueDb());
  const db = ensureLocalLeagueDb();
  const now = new Date().toISOString();
  const existing = db.leagues[state.activeLeagueId] || {
    id: state.activeLeagueId,
    name: activeLeague()?.name || "Mi liga",
    createdAt: now
  };
  const visual = activeLeagueVisual();
  db.leagues[state.activeLeagueId] = {
    ...existing,
    updatedAt: now,
    competition: state.competition,
    scoring: state.scoring,
    marketPlayers: state.players,
    teamPlayers: state.teamPlayers,
    teamDepartures: state.teamDepartures,
    favorites: state.favorites,
    finance: { ...state.finance },
    weights: { ...state.weights },
    filters: { ...state.filters },
    preferences: { ...state.preferences },
    icon: safeRemoteImageUrl(visual.icon) || existing.icon || null,
    cover: safeRemoteImageUrl(visual.cover) || existing.cover || null,
    biwengerLeagueId: activeLeague()?.biwengerLeagueId || existing.biwengerLeagueId || null,
    fantasyMode: activeLeague()?.fantasyMode ?? existing.fantasyMode ?? null,
    fantasyProvider: leagueFantasyProvider(activeLeague() || existing),
    editableLineup: state.editableLineup,
    lineupRequested: Boolean(state.lineupRequested && state.editableLineup?.playerIds?.length),
    favoritesUpdatedAt: state.favoriteStateUpdatedAt || existing.favoritesUpdatedAt || now,
    leagueOverview: state.leagueOverview,
    leagueFixtures: state.leagueFixtures,
    leagueFixturesSavedAt: state.leagueFixtures ? now : (existing.leagueFixturesSavedAt || null),
    targetPlayerIds: state.targetPlayerIds.slice(0, 2)
  };
  db.activeLeagueId = state.activeLeagueId;
  writeLocalLeagueDb(db);
  scheduleLocalDatabaseCheckpoint();
  return buildLocalLeaguePayload(db);
};

const createLocalLeague = (name, fantasyProvider = "local") => {
  const db = ensureLocalLeagueDb();
  const now = new Date().toISOString();
  const leagueId = createClientLeagueId();
  db.leagues[leagueId] = {
    id: leagueId,
    name,
    createdAt: now,
    updatedAt: now,
    competition: state.competition,
    fantasyProvider: normalizedFantasyProvider(fantasyProvider),
    scoring: state.scoring,
    marketPlayers: [],
    teamPlayers: [],
    teamDepartures: [],
    favorites: [],
    finance: { ...state.finance },
    weights: { ...state.weights },
    filters: { ...state.filters },
    preferences: mergeLeaguePreferences({}, {}),
    favoritesUpdatedAt: null
  };
  db.activeLeagueId = leagueId;
  writeLocalLeagueDb(db);
  return buildLocalLeaguePayload(db);
};

const selectLocalLeague = (leagueId) => {
  const db = ensureLocalLeagueDb();
  if (!db.leagues[leagueId]) return buildLocalLeaguePayload(db);
  db.activeLeagueId = leagueId;
  writeLocalLeagueDb(db);
  return buildLocalLeaguePayload(db);
};

const deleteLocalLeague = (leagueId) => {
  const db = ensureLocalLeagueDb();
  if (!db.leagues[leagueId]) return buildLocalLeaguePayload(db);
  delete db.leagues[leagueId];
  const remainingIds = Object.keys(db.leagues);
  if (!remainingIds.length) {
    const now = new Date().toISOString();
    const fallbackId = createClientLeagueId();
    db.leagues[fallbackId] = {
      id: fallbackId,
      name: "Mi liga",
      createdAt: now,
      updatedAt: now,
      competition: state.competition,
      fantasyProvider: "local",
      scoring: state.scoring,
      marketPlayers: [],
      teamPlayers: [],
      teamDepartures: [],
      favorites: [],
      finance: { ...state.finance },
      weights: { ...state.weights },
      filters: { ...state.filters },
      preferences: mergeLeaguePreferences({}, {}),
      favoritesUpdatedAt: null
    };
    db.activeLeagueId = fallbackId;
  } else if (db.activeLeagueId === leagueId) {
    db.activeLeagueId = remainingIds[0];
  }
  writeLocalLeagueDb(db);
  return buildLocalLeaguePayload(db);
};

const escapeHtml = (value) => String(value ?? "")
  .replace(/&/g, "&amp;")
  .replace(/</g, "&lt;")
  .replace(/>/g, "&gt;")
  .replace(/"/g, "&quot;")
  .replace(/'/g, "&#39;");

const formatMoney = (value) => {
  if (!Number.isFinite(value) || value <= 0) return "S/D";
  if (value >= 1000000) {
    const millions = value / 1000000;
    return `${millions.toLocaleString("es-ES", { maximumFractionDigits: 1 })} M`;
  }
  return value.toLocaleString("es-ES");
};

const formatFinanceMoney = (value) => Number.isFinite(value)
  ? `${Math.round(value).toLocaleString("es-ES")} €`
  : "S/D";
const formatCompactFinanceMoney = (value) => {
  if (!Number.isFinite(value)) return "—";
  if (Math.abs(value) >= 1000000) return `${(value / 1000000).toLocaleString("es-ES", { maximumFractionDigits: 1 })} M€`;
  if (Math.abs(value) >= 1000) return `${Math.round(value / 1000).toLocaleString("es-ES")} mil €`;
  return formatFinanceMoney(value);
};

const numericPreference = (value, fallback = 0) => {
  const numeric = Number(value);
  return Number.isFinite(numeric) && numeric > 0 ? Math.round(numeric) : fallback;
};

const normalizedRewardPreferences = () => {
  const rewards = state.preferences?.rewards || {};
  return {
    pointValue: numericPreference(rewards.pointValue),
    fixed: numericPreference(rewards.fixed),
    goal: numericPreference(rewards.goal),
    idealLineup: numericPreference(rewards.idealLineup),
    gameMvp: numericPreference(rewards.gameMvp),
    roundRank1: numericPreference(rewards.roundRank1 ?? rewards.rank1),
    roundRank2: numericPreference(rewards.roundRank2 ?? rewards.rank2),
    roundRank3: numericPreference(rewards.roundRank3 ?? rewards.rank3),
    leagueRank1: numericPreference(rewards.leagueRank1),
    leagueRank2: numericPreference(rewards.leagueRank2),
    leagueRank3: numericPreference(rewards.leagueRank3)
  };
};

const formatCurrencyInput = (value) => Number.isFinite(Number(value))
  ? `${Math.round(Number(value)).toLocaleString("es-ES")} €`
  : "";

const parseCurrencyInput = (value) => {
  const raw = String(value || "").trim().toLowerCase();
  const multiplier = /\b(m|mill(?:on|ones)?)\b/.test(raw)
    ? 1000000
    : (/\b(k|mil)\b/.test(raw) ? 1000 : 1);
  if (multiplier > 1) {
    const compact = raw
      .replace(/[^\d,.-]/g, "")
      .replace(/\.(?=\d{3}(?:\D|$))/g, "")
      .replace(",", ".");
    const parsed = Number.parseFloat(compact);
    return Number.isFinite(parsed) ? Math.round(parsed * multiplier) : 0;
  }
  const digits = raw.replace(/[^\d-]/g, "");
  const parsed = Number(digits);
  return Number.isFinite(parsed) ? parsed : 0;
};

const moneyAmount = (value) => {
  const numeric = Number(value);
  if (Number.isFinite(numeric)) return numeric;
  return parseCurrencyInput(value);
};

const formatActivityDate = (value) => {
  if (!value) return "";
  const numeric = Number(value);
  const date = Number.isFinite(numeric)
    ? new Date(numeric > 100000000000 ? numeric : numeric * 1000)
    : new Date(value);
  return Number.isNaN(date.getTime()) ? "" : date.toLocaleDateString("es-ES");
};

const bindCurrencyInputs = (container = document) => {
  container.querySelectorAll(".currency-input").forEach((input) => {
    input.addEventListener("focus", () => {
      input.value = String(parseCurrencyInput(input.value) || "");
      input.select();
    });
    input.addEventListener("blur", () => {
      input.value = formatCurrencyInput(parseCurrencyInput(input.value));
    });
  });
};

const mergeFinance = (finance = {}) => {
  const validEntries = Object.entries(finance).filter(([key, value]) => {
    if (value === undefined || value === null || value === "") return false;
    if (["balance", "teamValue", "maximumBid", "activeBids", "bidTotal"].includes(key)) {
      return Number.isFinite(Number(value));
    }
    return true;
  });
  state.finance = {
    ...state.finance,
    ...Object.fromEntries(validEntries),
    updatedAt: finance.updatedAt || new Date().toISOString()
  };
};

const normalize = (text) =>
  String(text || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

const readJsonStorage = (key, fallback) => {
  const scopedKey = platformStorageKey(key);
  if (isNativeRuntime() && window.RadarLocalFirst) {
    if (window.RadarLocalFirst.isAccountOpen?.()) return window.RadarLocalFirst.getJSON(scopedKey, fallback);
    const durable = window.RadarLocalFirst.getJSON(scopedKey, null);
    if (durable !== null) return durable;
  }
  try {
    const parsed = JSON.parse(window.localStorage.getItem(scopedKey) || "null");
    if (parsed !== null) return parsed;
  } catch (error) {
    // Fall through to SQLite.
  }
  return fallback;
};

const writeJsonStorage = (key, value) => {
  const scopedKey = platformStorageKey(key);
  const serialized = JSON.stringify(value);
  try {
    window.localStorage.setItem(scopedKey, serialized);
  } catch (error) {
    // SQLite is authoritative in the native runtime.
  }
  if (window.RadarLocalFirst && isNativeRuntime() && isManagedLocalDataKey(scopedKey)) {
    void window.RadarLocalFirst.set(scopedKey, serialized).catch(() => null);
  }
  scheduleLocalDatabaseCheckpoint();
};

const dailyFeedbackRows = () => {
  const rows = readJsonStorage(DAILY_FEEDBACK_KEY, []);
  const leagueId = String(state.activeLeagueId || "local");
  const oldest = Date.now() - 90 * 86400000;
  return (Array.isArray(rows) ? rows : []).filter((row) =>
    String(row.leagueId || "local") === leagueId
    && Number(new Date(row.createdAt || 0)) >= oldest
  );
};

const learnedDecisionAdjustment = (player, actionType = "bid") => {
  const playerId = String(player?.biwengerPlayerId || player?.id || "");
  const position = String(player?.position || "");
  const rows = dailyFeedbackRows().slice(-80);
  let score = 0;
  rows.forEach((row) => {
    const direction = row.useful ? 1 : -1;
    const ageDays = Math.max(0, (Date.now() - new Date(row.createdAt).getTime()) / 86400000);
    const recency = Math.max(0.2, 1 - ageDays / 120);
    if (String(row.actionType || "") === actionType) score += direction * 0.35 * recency;
    if (position && row.position === position) score += direction * 0.28 * recency;
    if (playerId && String(row.playerId || "") === playerId) score += direction * 1.35 * recency;
  });
  return Math.max(-6, Math.min(6, Math.round(score * 10) / 10));
};

const normalizedTeamName = (text) => normalize(text)
  .replace(/\b(fc|cf|club|futbol|football|de|the|seleccion|national|team)\b/g, " ")
  .replace(/[^a-z0-9]+/g, " ")
  .replace(/\s+/g, " ")
  .trim();

const teamAliasesForMatching = () => ({
  ...(window.TEAM_ALIASES || {}),
  ...(window.NATIONAL_TEAM_ALIASES || {})
});

const canonicalTeamName = (text) => {
  const normalized = normalizedTeamName(text);
  if (!normalized) return "";
  const aliases = teamAliasesForMatching();
  const direct = aliases[normalized];
  if (direct) return normalizedTeamName(direct);
  const entry = Object.entries(aliases).find(([alias, target]) => {
    const aliasKey = normalizedTeamName(alias);
    const targetKey = normalizedTeamName(target);
    return normalized === aliasKey || normalized === targetKey;
  });
  return entry ? normalizedTeamName(entry[1]) : normalized;
};

const teamNamesForFixtureMatching = (player) => {
  const names = [
    player?.team,
    player?.nationalTeam,
    player?.clubTeam,
    player?.baseTeam,
    player?.sourceSummary?.identity?.nationalTeam,
    player?.sourceSummary?.identity?.clubTeam,
    player?.sourceSummary?.fantasy?.teamName,
    player?.sourceSummary?.apiFootball?.teamName,
    player?.sourceSummary?.apiFootball?.nationalTeamName
  ].filter(Boolean);
  const expanded = names.flatMap((name) => {
    const canonical = canonicalTeamName(name);
    const reverseAliases = Object.entries(teamAliasesForMatching())
      .filter(([, target]) => canonicalTeamName(target) === canonical)
      .map(([alias]) => alias);
    return [name, canonical, ...reverseAliases];
  });
  return [...new Set(expanded.map((name) => String(name).trim()).filter(Boolean))];
};

const teamNameMatchScore = (left, right) => {
  const a = canonicalTeamName(left);
  const b = canonicalTeamName(right);
  if (!a || !b) return 0;
  if (a === b) return 100;
  if (a.length >= 5 && b.length >= 5 && (a.includes(b) || b.includes(a))) return 88;
  const aTokens = new Set(a.split(" ").filter((token) => token.length > 2));
  const bTokens = new Set(b.split(" ").filter((token) => token.length > 2));
  const overlap = [...aTokens].filter((token) => bTokens.has(token)).length;
  return overlap ? Math.round((overlap / Math.max(aTokens.size, bTokens.size)) * 75) : 0;
};

const hasUpcomingFixtureEvents = (fixtures = state.leagueFixtures) => {
  if (fixtures?.stale) return false;
  const events = fixtures?.events || [];
  const nowSeconds = Date.now() / 1000;
  return Array.isArray(events) && events.some((event) => fixtureIsUpcoming(event, nowSeconds));
};

const fixtureIsUpcoming = (event, nowSeconds = Date.now() / 1000) =>
  Number(event?.timestamp || 0) >= nowSeconds - (3 * 60 * 60)
  && !["finished", "postponed", "cancelled", "canceled", "abandoned"].includes(String(event?.status || "").toLowerCase());

const fixtureDataNeedsRefresh = (fixtures = state.leagueFixtures) => {
  const fetchedAtMs = Number(fixtures?.fetchedAtTs || 0) * 1000;
  const partial = fixtures?.playerCoverage?.total > 0 && fixtures.playerCoverage.covered < fixtures.playerCoverage.total;
  const maxAge = partial ? 10 * 60 * 1000 : 45 * 60 * 1000;
  const stale = !Number.isFinite(fetchedAtMs) || fetchedAtMs <= 0 || Date.now() - fetchedAtMs > maxAge;
  return Number(fixtures?.schemaVersion || 0) < 10 || stale || !hasUpcomingFixtureEvents(fixtures);
};

const fixtureCompetitionFamily = (value) => {
  const normalized = normalize(value).replace(/-/g, " ");
  if (/worldcup|world cup|copa del mundo|mundial/.test(normalized)) return "world-cup";
  if (/champions/.test(normalized)) return "champions-league";
  if (/bundesliga/.test(normalized)) return "bundesliga";
  if (/premier league|english premier/.test(normalized)) return "premier-league";
  if (/serie a|italian serie/.test(normalized)) return "serie-a";
  if (/ligue 1|french ligue/.test(normalized)) return "ligue-1";
  if (/eredivisie/.test(normalized)) return "eredivisie";
  if (/copa del rey/.test(normalized)) return "copa-del-rey";
  if (/supercopa/.test(normalized)) return "supercopa";
  if (/laliga 2|la liga 2|laliga hy(?:per)?motion|la liga hy(?:per)?motion|segunda division|liga adelante|liga smartbank/.test(normalized)) return "la-liga-2";
  if (/liga profesional(?: de futbol)?|liga profesional argentina|primera division argentina|argentina primera division|primera nacional/.test(normalized)) return "argentina-primera";
  if (/(^| )(laliga|la liga|spanish la liga|liga ea sports|laliga ea sports|primera division de espana|primera division espanola)( |$)/.test(normalized)) return "la-liga";
  return "";
};

const selectedFixtureCompetition = () => activeFixtureContext().exactCompetitionSlug;

const activeFixtureContext = () => {
  const activeLeagueId = state.activeLeagueId;
  const biwengerLeagueId = Number(activeLeague()?.biwengerLeagueId || 0);
  const remote = biwengerLeagueId > 0
    ? (state.biwenger.availableLeagues || []).find((league) => Number(league.id || 0) === biwengerLeagueId)
    : null;
  const exactCompetitionSlug = biwengerLeagueId > 0
    ? String(remote?.competition || "")
    : String(state.competition || activeLeague()?.competition || "");
  return { activeLeagueId, biwengerLeagueId, exactCompetitionSlug };
};

const fixturePayloadMatchesCompetition = (fixtures, competition = selectedFixtureCompetition()) => {
  const expected = fixtureCompetitionFamily(competition);
  const received = fixtureCompetitionFamily(fixtures?.competition || "");
  if (!expected) return false;
  return received !== "" && expected === received;
};

const fixtureEventMatchesCompetition = (event, competition = selectedFixtureCompetition()) => {
  const expected = fixtureCompetitionFamily(competition);
  if (!expected) return true;
  const label = event?.competition || event?.competitionName || event?.competitionLabel || "";
  const received = fixtureCompetitionFamily(label);
  return !received || received === expected;
};

const filterFixturePayloadByCompetition = (fixtures, competition = selectedFixtureCompetition()) => {
  if (!fixtures || typeof fixtures !== "object") return fixtures;
  const events = Array.isArray(fixtures.events) ? fixtures.events : [];
  const expected = fixtureCompetitionFamily(competition);
  if (expected && Number(fixtures.schemaVersion || 0) < 10) {
    return { ...fixtures, events: [] };
  }
  return {
    ...fixtures,
    events: events.filter((event) => fixtureEventMatchesCompetition(event, competition)
      && !["postponed", "cancelled", "canceled", "abandoned"].includes(String(event?.status || "").toLowerCase()))
  };
};

const playerIsEliminatedFromCompetition = (player) => {
  const eliminatedTeams = state.leagueFixtures?.eliminatedTeams || [];
  if (!Array.isArray(eliminatedTeams) || !eliminatedTeams.length) return false;
  return teamNamesForFixtureMatching(player).some((playerTeam) => (
    eliminatedTeams.some((team) => teamNameMatchScore(playerTeam, team) >= 88)
  ));
};

const upcomingFixtureCoverage = (fixtures = state.leagueFixtures) => {
  const events = fixtures?.events || [];
  const nowSeconds = Date.now() / 1000;
  const teams = new Set();
  events
    .filter((event) => fixtureIsUpcoming(event, nowSeconds))
    .forEach((event) => {
      [event.home?.name, event.away?.name].filter(Boolean).forEach((name) => teams.add(canonicalTeamName(name)));
    });
  return teams.size;
};

const fixtureCandidatesForPlayer = (player, fixtures = state.leagueFixtures) => {
  const events = fixtures?.events || [];
  const nowSeconds = Date.now() / 1000;
  const teamNames = teamNamesForFixtureMatching(player);
  return events
    .filter((event) => fixtureIsUpcoming(event, nowSeconds))
    .map((event) => {
      const homeName = event.home?.name || "";
      const awayName = event.away?.name || "";
      const homeScore = Math.max(...teamNames.map((name) => teamNameMatchScore(name, homeName)), 0);
      const awayScore = Math.max(...teamNames.map((name) => teamNameMatchScore(name, awayName)), 0);
      const isHome = homeScore >= awayScore;
      return { event, score: Math.max(homeScore, awayScore), isHome };
    })
    .filter((candidate) => candidate.score >= 55)
    .sort((left, right) => Number(left.event.timestamp || 0) - Number(right.event.timestamp || 0));
};

const fixturePlayerCoverage = (fixtures, players = [...state.players, ...state.teamPlayers]) => {
  const unique = new Map();
  players.forEach((player) => {
    const key = String(player?.biwengerPlayerId || player?.id || `${player?.name || ""}-${player?.team || ""}`);
    if (teamNamesForFixtureMatching(player).length) unique.set(key, player);
  });
  const rows = [...unique.values()];
  const missing = rows.filter((player) => fixtureCandidatesForPlayer(player, fixtures).length === 0);
  return { covered: rows.length - missing.length, total: rows.length,
    unmatchedTeams: [...new Set(missing.map((player) => player.team || player.clubTeam || "").filter(Boolean))].sort() };
};

const mergeFixturePayloads = (first, second) => {
  if (!fixturePayloadMatchesCompetition(first) || !fixturePayloadMatchesCompetition(second)) return first;
  const seasonA = String(first?.seasonId || first?.seasonName || "");
  const seasonB = String(second?.seasonId || second?.seasonName || "");
  if (seasonA && seasonB && seasonA !== seasonB) return first;
  const coverageA = fixturePlayerCoverage(first);
  const coverageB = fixturePlayerCoverage(second);
  const preferred = coverageB.covered > coverageA.covered ? second : first;
  const supplemental = preferred === first ? second : first;
  const events = [...(preferred.events || [])];
  for (const event of supplemental.events || []) {
    if (!fixtureEventMatchesCompetition(event) || ["postponed", "cancelled", "canceled", "abandoned"].includes(String(event?.status || "").toLowerCase())) continue;
    const index = events.findIndex((existing) => {
      const sameId = existing.id && event.id && String(existing.id) === String(event.id)
        && String(existing.competitionId || "") === String(event.competitionId || "");
      const samePair = teamNameMatchScore(existing.home?.name, event.home?.name) >= 88
        && teamNameMatchScore(existing.away?.name, event.away?.name) >= 88;
      return samePair && (sameId || Math.abs(Number(existing.timestamp || 0) - Number(event.timestamp || 0)) <= 36 * 3600);
    });
    if (index < 0) events.push(event);
    else {
      const current = events[index];
      events[index] = {
        ...event, ...current,
        home: { ...event.home, ...current.home, image: current.home?.image || event.home?.image },
        away: { ...event.away, ...current.away, image: current.away?.image || event.away?.image },
        sofascoreUrl: current.sofascoreUrl || event.sofascoreUrl,
        feeberseUrl: current.feeberseUrl || event.feeberseUrl,
        detailUrl: current.detailUrl || event.detailUrl
      };
    }
  }
  events.sort((a, b) => Number(a.timestamp || 0) - Number(b.timestamp || 0));
  return { ...preferred, events, sourceStrategy: `${first.sourceStrategy || "primary"}+${second.sourceStrategy || "secondary"}` };
};

const nextMatchForPlayer = (player) => {
  const candidates = fixtureCandidatesForPlayer(player);
  if (!candidates.length) return null;
  const { event, isHome } = candidates[0];
  return {
    opponent: isHome ? event.away : event.home,
    isHome,
    timestamp: Number(event.timestamp || 0),
    detailUrl: event.sofascoreUrl || event.detailUrl || null
  };
};

const upcomingMatchesForPlayer = (player, limit = 3) => {
  const events = state.leagueFixtures?.events || [];
  const nowSeconds = Date.now() / 1000;
  const teamNames = teamNamesForFixtureMatching(player);
  return events
    .filter((event) => Number(event.timestamp || 0) >= nowSeconds - (3 * 60 * 60))
    .map((event) => {
      const homeName = event.home?.name || "";
      const awayName = event.away?.name || "";
      const homeScore = Math.max(...teamNames.map((name) => teamNameMatchScore(name, homeName)), 0);
      const awayScore = Math.max(...teamNames.map((name) => teamNameMatchScore(name, awayName)), 0);
      const isHome = homeScore >= awayScore;
      return {
        ...event,
        matchScore: Math.max(homeScore, awayScore),
        isHome,
        opponent: isHome ? event.away : event.home
      };
    })
    .filter((event) => event.matchScore >= 55)
    .sort((left, right) => Number(left.timestamp || 0) - Number(right.timestamp || 0))
    .slice(0, limit);
};

const teamRecentStrength = (teamName) => {
  const events = state.leagueFixtures?.events || [];
  const finished = events.filter((event) => Number.isFinite(event.homeScore) && Number.isFinite(event.awayScore));
  const rows = finished.map((event) => {
    const homeMatch = teamNameMatchScore(teamName, event.home?.name || "");
    const awayMatch = teamNameMatchScore(teamName, event.away?.name || "");
    if (Math.max(homeMatch, awayMatch) < 55) return null;
    const isHome = homeMatch >= awayMatch;
    const goalsFor = Number(isHome ? event.homeScore : event.awayScore);
    const goalsAgainst = Number(isHome ? event.awayScore : event.homeScore);
    return { goalsFor, goalsAgainst, points: goalsFor > goalsAgainst ? 3 : goalsFor === goalsAgainst ? 1 : 0 };
  }).filter(Boolean).slice(-5);
  if (!rows.length) return 50;
  const pointsRate = rows.reduce((sum, row) => sum + row.points, 0) / (rows.length * 3);
  const goalDiff = rows.reduce((sum, row) => sum + row.goalsFor - row.goalsAgainst, 0) / rows.length;
  return Math.round(clamp(38 + pointsRate * 42 + goalDiff * 8));
};

const fixtureEaseForPlayer = (player) => {
  const matches = upcomingMatchesForPlayer(player, 3);
  if (!matches.length) return { score: 50, matches: [], label: "calendario sin datos" };
  const weighted = matches.map((match, index) => {
    const opponentStrength = teamRecentStrength(match.opponent?.name || "");
    const homeBonus = match.isHome ? 5 : -3;
    return { ...match, ease: clamp(100 - opponentStrength + homeBonus), weight: [1, 0.72, 0.5][index] || 0.4 };
  });
  const score = Math.round(weighted.reduce((sum, match) => sum + match.ease * match.weight, 0) / weighted.reduce((sum, match) => sum + match.weight, 0));
  return {
    score,
    matches: weighted,
    label: score >= 66 ? "calendario favorable" : score <= 38 ? "calendario exigente" : "calendario neutro"
  };
};

// The player's fixture is not enough to decide whether spending makes sense.
// This reads the shared calendar snapshot, which normally contains the recent
// round and the next 45 days, and keeps market advice aligned with the point in
// the competition rather than treating every day of the season equally.
const competitionMarketContext = (fixtures = state.leagueFixtures) => {
  const events = Array.isArray(fixtures?.events) ? fixtures.events : [];
  const now = Date.now() / 1000;
  const futureEvents = events.filter((event) => Number(event.timestamp || 0) > now + (3 * 60 * 60));
  const roundNumbers = futureEvents
    .map((event) => Number(String(event.round || "").match(/\d+/)?.[0] || 0))
    .filter((round) => round > 0);
  const distinctFutureRounds = [...new Set(roundNumbers)];
  const firstFutureAt = futureEvents.reduce((first, event) => Math.min(first, Number(event.timestamp || Infinity)), Infinity);
  const currentRound = distinctFutureRounds.length ? Math.min(...distinctFutureRounds) : 0;
  const explicitlyFinal = futureEvents.some((event) => /(^|\s)final($|\s)/i.test(String(event?.round || "")) && !/semi|quarter|octav/i.test(String(event?.round || "")));
  const finalRound = (currentRound >= 30 || explicitlyFinal)
    && futureEvents.length >= 1
    && distinctFutureRounds.length === 1
    && firstFutureAt <= now + (14 * 86400);
  const noUpcomingMatches = events.length > 0 && futureEvents.length === 0;
  const earlySeason = currentRound > 0 && currentRound <= 4;
  const phase = noUpcomingMatches ? "finished" : finalRound ? "final" : earlySeason ? "early" : "regular";
  const message = noUpcomingMatches
    ? "El calendario cargado no tiene más partidos: no comprometas saldo en pujas."
    : finalRound
      ? "Última jornada detectada: no abras nuevas pujas."
      : earlySeason
        ? `Inicio de temporada (jornada ${currentRound}): protege liquidez y evita concentrar presupuesto.`
        : "Calendario y presupuesto en fase regular.";
  return {
    known: events.length > 0,
    futureEvents: futureEvents.length,
    currentRound,
    earlySeason,
    finalRound,
    noUpcomingMatches,
    biddingClosed: noUpcomingMatches || finalRound,
    phase,
    message
  };
};

const earlySeasonBudgetGuard = (player, score = 0, context = competitionMarketContext()) => {
  const price = Number(player?.price || player?.biwengerValue || 0);
  const balance = Number(state.finance?.balance);
  const maximumBid = currentMaximumBid();
  const teamValue = Number(state.finance?.teamValue || 0);
  const liquidBudget = Number.isFinite(maximumBid) && maximumBid > 0
    ? maximumBid
    : Number.isFinite(balance) && balance > 0 ? balance : 0;
  const totalBudget = Math.max(liquidBudget, (Number.isFinite(balance) ? Math.max(0, balance) : 0) + Math.max(0, teamValue));
  const budgetShare = totalBudget > 0 && price > 0 ? price / totalBudget : 0;
  const premium = score >= 74 || Number(player?.recommendation || 0) >= 74;
  return {
    budgetShare,
    premium,
    blocksBid: context.earlySeason && premium && budgetShare >= 0.20,
    limitsBid: context.earlySeason && budgetShare >= 0.14,
    message: context.earlySeason && budgetShare >= 0.14
      ? `${Math.round(budgetShare * 100)}% de tu presupuesto al inicio de temporada.`
      : null
  };
};

const marketIntelligenceForPlayer = (player, system, price, fit) => {
  const calendar = fixtureEaseForPlayer(player);
  const starterFactor = clamp(Number(player.starter || 0)) / 100;
  const fixturesKnown = hasUpcomingFixtureEvents();
  const eliminatedFromCompetition = playerIsEliminatedFromCompetition(player);
  const explicitlyOut = player.outOfCompetition === true || player.activeInCompetition === false || eliminatedFromCompetition;
  const comprehensiveTournamentCalendar = state.competition === "worldcup" && upcomingFixtureCoverage() >= 12;
  const noNextMatch = explicitlyOut || (comprehensiveTournamentCalendar && !calendar.matches.length);
  const fixtureUnresolved = fixturesKnown && !calendar.matches.length && !noNextMatch;
  const healthStatus = player.health?.status || "unknown";
  const availability = healthStatus === "suspended" || noNextMatch
    ? 0.02
    : healthStatus === "injured"
      ? 0.06
      : healthStatus === "doubtful"
        ? 0.62
        : 1;
  const positionBase = ({ POR: 3.8, DF: 4.4, MC: 4.8, DL: 5.1, ENT: 3.2 })[player.position] || 4.4;
  const modelExpectedPoints = (
    starterFactor * availability * (
      positionBase
      + (system - 50) / 18
      + (Number(player.form || 50) - 50) / 24
      + (calendar.score - 50) / 32
    )
  );
  const fantasyAverage = fantasyAveragePointsForScoring(player);
  const expectedPoints = Math.round((Number.isFinite(fantasyAverage)
    ? modelExpectedPoints * 0.56 + fantasyAverage * availability * 0.44
    : modelExpectedPoints) * 10) / 10;
  const priceMillions = Math.max(Number(player.price || 0) / 1_000_000, 0.2);
  const pointsPerMillion = Math.round((expectedPoints / priceMillions) * 100) / 100;
  const valueDiff = Number(player.biwengerDiff ?? player.sourceSummary?.fantasy?.biwengerDiff ?? 0);
  const trendSignal = Number(player.valueTrend || 0);
  const demandSignal = Math.min(18, Number(player.bidCount || player.rivalBidCount || 0) * 5);
  const revaluationScore = Math.round(clamp(
    48
    + Math.max(-24, Math.min(24, trendSignal * 3))
    + Math.max(-18, Math.min(18, valueDiff / Math.max(Number(player.price || 1), 1) * 240))
    + demandSignal
    + (price - 50) * 0.18
  ));
  const matches = calendar.matches;
  const congestionDays = matches.length >= 2 ? (Number(matches[1].timestamp || 0) - Number(matches[0].timestamp || 0)) / 86400 : null;
  let contextualRisk = 0;
  const contextualReasons = [];
  if (congestionDays !== null && congestionDays < 5) {
    contextualRisk += congestionDays < 3.5 ? 12 : 7;
    contextualReasons.push(`dos partidos en ${Math.max(1, Math.round(congestionDays))} días`);
  }
  if (player.starter < 55) {
    contextualRisk += 12;
    contextualReasons.push("titularidad baja");
  }
  if (player.health?.status === "doubtful") {
    contextualRisk += 15;
    contextualReasons.push("estado dudoso");
  }
  if (healthStatus === "suspended") {
    contextualRisk += 55;
    contextualReasons.push("sancionado: no juega el siguiente partido");
  } else if (healthStatus === "injured") {
    contextualRisk += 42;
    contextualReasons.push("lesionado");
  }
  if (noNextMatch) {
    contextualRisk += 38;
    contextualReasons.push(eliminatedFromCompetition ? "seleccion eliminada de la competicion" : "sin partido proximo localizado en la jornada");
  } else if (fixtureUnresolved) {
    contextualRisk += 5;
    contextualReasons.push("partido pendiente de enlazar; no se penaliza como ausencia");
  }
  contextualRisk = Math.round(clamp(contextualRisk));

  let role = "Fondo de plantilla";
  if (player.starter >= 72 && expectedPoints >= 5.5 && fit >= 55) role = "Titular inmediato";
  else if (revaluationScore >= 68 && pointsPerMillion >= 0.8) role = "Inversión";
  else if (fit >= 72) role = "Cubre una carencia";
  else if (player.starter >= 60 && expectedPoints >= 4) role = "Refuerzo de rotación";
  if (contextualRisk >= 35 || player.starter < 30 || noNextMatch || healthStatus === "suspended") role = "Evitar por ahora";

  return {
    calendar,
    expectedPoints: Math.max(0, expectedPoints),
    pointsPerMillion: Math.max(0, pointsPerMillion),
    revaluationScore,
    contextualRisk,
    contextualReasons,
    role,
    noNextMatch,
    fixtureUnresolved,
    fixturesKnown
  };
};

const renderNextMatch = (player, compact = false) => {
  const match = nextMatchForPlayer(player);
  if (!match) {
    const intel = player.marketIntelligence;
    const label = intel?.noNextMatch ? "Sin próximo partido" : intel?.fixtureUnresolved ? "Partido pendiente de enlazar" : "Calendario pendiente";
    return `<span class="next-match unavailable">${escapeHtml(label)}</span>`;
  }
  const date = new Date(match.timestamp * 1000);
  const day = date.toLocaleDateString("es-ES", { weekday: "short", day: "2-digit", month: "2-digit", timeZone: "Europe/Madrid" });
  const time = date.toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Madrid" });
  const content = `
    ${match.opponent?.image ? `<img src="${escapeHtml(match.opponent.image)}" alt="" loading="lazy" />` : ""}
    <span><strong>${match.isHome ? "vs" : "@"} ${escapeHtml(match.opponent?.name || "Rival")}</strong><small>${escapeHtml(day)} · ${escapeHtml(time)}</small></span>
  `;
  return match.detailUrl
    ? `<a class="next-match ${compact ? "compact" : ""}" href="${escapeHtml(match.detailUrl)}" target="_blank" rel="noopener" onclick="event.stopPropagation()">${content}</a>`
    : `<span class="next-match ${compact ? "compact" : ""}">${content}</span>`;
};

const nextMatchPlainText = (player) => {
  const match = nextMatchForPlayer(player);
  if (!match) {
    if (player.marketIntelligence?.noNextMatch) return "Sin próximo partido";
    if (player.marketIntelligence?.fixtureUnresolved) return "Partido pendiente de enlazar";
    return "Calendario pendiente";
  }
  const date = new Date(match.timestamp * 1000);
  const day = date.toLocaleDateString("es-ES", { weekday: "short", day: "2-digit", month: "2-digit", timeZone: "Europe/Madrid" });
  const time = date.toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Madrid" });
  return `${match.isHome ? "vs" : "@"} ${match.opponent?.name || "Rival"} · ${day} ${time}`;
};

const renderMarketSignals = (player) => {
  const intel = player.marketIntelligence;
  const relative = player.marketRelative;
  if (!intel) return "";
  const calendarClass = intel.calendar.score >= 66 ? "positive" : intel.calendar.score <= 38 ? "negative" : "neutral";
  const valueClass = intel.revaluationScore >= 65 ? "positive" : intel.revaluationScore <= 38 ? "negative" : "neutral";
  const relativeClass = relative?.valueScore >= 68 ? "positive" : relative?.valueScore <= 42 ? "negative" : "neutral";
  const scarcityClass = relative?.scarcityScore >= 70 ? "warning" : relative?.scarcityScore <= 38 ? "negative" : "neutral";
  const recent = player.recentForm;
  const recentClass = recent?.hot
    ? "positive"
    : (recent?.noRecentMinutes || recent?.cold || (recent?.score || 50) <= 38)
      ? "negative"
      : (recent?.score || 50) <= 52 ? "warning" : "neutral";
  const recentTitle = recent
    ? `${recent.label} · ${recent.matches ? `${recent.playedCount}/${recent.matches} partidos con minutos` : "sin muestra fiable"}`
    : "";
  return `
    <span class="market-signals">
      <b class="market-signal role">${escapeHtml(intel.role)}</b>
      ${recent ? `<b class="market-signal ${recentClass}" title="${escapeHtml(recentTitle)}">RAC ${recent.score}</b>` : ""}
      <b class="market-signal ${calendarClass}" title="${escapeHtml(intel.calendar.label)}">CAL ${intel.calendar.score}</b>
      <b class="market-signal ${valueClass}" title="Potencial de revalorización">VAL ${intel.revaluationScore}</b>
      <b class="market-signal efficiency" title="Puntos esperados por millón">${intel.pointsPerMillion.toLocaleString("es-ES")} pts/M</b>
      <b class="market-signal confidence" title="Confianza del análisis">${analysisConfidence(player).label}</b>
      ${relative ? `<b class="market-signal ${relativeClass}" title="${escapeHtml(relative.label)}">REL ${relative.valueScore}</b>` : ""}
      ${relative ? `<b class="market-signal ${scarcityClass}" title="${relative.viableCount}/${relative.positionCount} perfiles fiables en ${relative.position}">ESC ${relative.scarcityScore}</b>` : ""}
      ${relative?.cheapTrap ? `<b class="market-signal negative" title="Precio bajo, pero titularidad o retorno esperado insuficiente">TRAMPA</b>` : ""}
    </span>
  `;
};

const renderTopFiveRecommendations = (players) => {
  const target = qs("#market-top-five-list");
  if (!target) return;
  const top = marketTopCandidates(players);
  if (!top.length) {
    const context = competitionMarketContext();
    target.innerHTML = `<p class="muted-empty compact">${escapeHtml(context.biddingClosed ? context.message : "Ahora mismo no hay fichajes recomendables. Los perfiles sin minutos recientes o con decisión Evitar quedan fuera del Top 5.")}</p>`;
    return;
  }
  target.innerHTML = top.map((player, index) => {
    const fantasyAverage = fantasyAveragePointsForScoring(player);
    const pointsText = Number.isFinite(fantasyAverage)
      ? `${fantasyAverage.toLocaleString("es-ES", { maximumFractionDigits: 1 })} pts/part.`
      : `${playerAccumulatedPoints(player).toLocaleString("es-ES")} pts`;
    const recentText = player.recentForm?.label ? ` · ${player.recentForm.label}` : "";
    return `
      <button class="top-five-card" type="button" data-player-id="${player.id}">
        <span class="top-five-rank">${index + 1}</span>
        ${renderPlayerMedia(player, "sm")}
        <span class="top-five-main">
          <span class="player-name-line"><strong>${escapeHtml(player.name)}</strong>${renderRecentFormDots(player)}</span>
          <small>${renderPositionBadge(player.position)} ${renderScoringBadge(player)} ${escapeHtml(player.team)} · ${player.starter}% titular · ${pointsText}${escapeHtml(recentText)}</small>
          <small>${escapeHtml(nextMatchPlainText(player))}</small>
        </span>
        <span class="top-five-side">
          <b>${player.recommendation}</b>
          <small>${formatMoney(player.price)}</small>
          ${renderDecisionBadge(player, true)}
          ${playerHasOwnBid(player) ? `<i class="bid-badge active">Tu puja ${formatFinanceMoney(playerOwnBidAmount(player))}</i>` : renderMaximumBidBadge(player, true)}
        </span>
      </button>
    `;
  }).join("");
  target.querySelectorAll("[data-player-id]").forEach((button) => {
    button.addEventListener("click", () => {
      state.selectedPlayerId = button.dataset.playerId;
      state.pendingMobileDetailOpen = true;
      renderTable();
    });
  });
};

const renderMarketDecisionCenter = (players) => {
  const target = qs("#market-decision-lanes");
  if (!target) return;
  if (!players.length) {
    target.innerHTML = `<p class="muted-empty compact">Carga o actualiza el mercado para ver acciones recomendadas.</p>`;
    return;
  }
  const competitionContext = competitionMarketContext();
  const lanes = [
    ["buy", "Fichar", "Prioridad real"],
    ["limited", "Pujar con límite", "Interesantes sin calentarse"],
    ["watch", "Vigilar", "Esperar precio o datos"],
    ["avoid", "Evitar", "Riesgo o no pujables"]
  ];
  target.innerHTML = `${competitionContext.known ? `<p class="muted-empty compact">${escapeHtml(competitionContext.message)}</p>` : ""}` + lanes.map(([type, title, subtitle]) => {
    const lanePlayers = players.filter((player) => player.marketDecision?.type === type).slice(0, 4);
    return `
      <article class="decision-lane ${type}">
        <header>
          <strong>${escapeHtml(title)}</strong>
          <small>${escapeHtml(subtitle)}</small>
        </header>
        ${lanePlayers.length ? lanePlayers.map((player) => `
          <button class="decision-player" type="button" data-player-id="${player.id}">
            ${renderPlayerMedia(player, "sm")}
            <span>
              <span class="player-name-line"><b>${escapeHtml(player.name)}</b>${renderRecentFormDots(player)}</span>
              <small>${renderPositionBadge(player.position)} ${renderScoringBadge(player)} ${player.recommendation} · ${player.marketDecision.recommendedBid ? formatFinanceMoney(player.marketDecision.recommendedBid) : player.marketDecision.summary}</small>
            </span>
          </button>
        `).join("") : `<p class="muted-empty compact">Sin candidatos.</p>`}
      </article>
    `;
  }).join("");
  target.querySelectorAll("[data-player-id]").forEach((button) => {
    button.addEventListener("click", () => {
      state.selectedPlayerId = button.dataset.playerId;
      state.pendingMobileDetailOpen = true;
      renderTable();
    });
  });
};

const analysisConfidence = (player) => {
  const reasons = [];
  let score = 18;
  const dataConfidence = Number(player.dataConfidence || 0);
  score += Math.min(22, dataConfidence * 0.22);
  if (player.sourceStatus === "live") {
    score += 18;
    reasons.push("fuentes actualizadas");
  } else if (player.sourceStatus === "seed") {
    score += 8;
    reasons.push("base local");
  } else {
    reasons.push("estimación local");
  }
  if (player.sourceLinks?.futbolFantasy || player.sourceSummary?.fantasy?.teamLineupUrl) {
    score += 14;
    reasons.push("Futbol Fantasy");
  }
  if (Array.isArray(player.sourceSummary?.recentMatches) && player.sourceSummary.recentMatches.length) {
    score += Math.min(14, player.sourceSummary.recentMatches.length * 3);
    reasons.push("racha real");
  }
  if (player.biwengerPlayerId) {
    score += 8;
    reasons.push("Biwenger");
  }
  if (player.photo || player.emblem || player.flag) score += 4;
  if (nextMatchForPlayer(player)) {
    score += 8;
    reasons.push("próximo partido");
  } else if (hasUpcomingFixtureEvents()) {
    score -= 10;
    reasons.push("sin cruce localizado");
  }
  if (player.health?.status && player.health.status !== "unknown") score += 6;
  if (Number(player.bidCount || player.rivalBidCount || 0) > 0 || player.rivalBidVisibility === "count") score += 3;
  const value = Math.round(clamp(score));
  return {
    score: value,
    label: value >= 74 ? "Alta" : value >= 52 ? "Media" : "Baja",
    className: value >= 74 ? "high" : value >= 52 ? "medium" : "low",
    reasons: reasons.slice(0, 4)
  };
};

const renderConfidenceBadge = (player) => {
  const confidence = analysisConfidence(player);
  return `<span class="confidence-badge ${confidence.className}" title="${escapeHtml(confidence.reasons.join(" · ") || "Sin explicación")}">Conf. ${confidence.label}</span>`;
};

const smartBidPlan = (player) => {
  const price = Number(player.price || player.biwengerValue || 0);
  const referenceValue = Number(player.referenceValue || player.biwengerValue || player.sourceSummary?.fantasy?.marketValue || price || 0);
  const maximumBid = currentMaximumBid();
  const hasMaximumBid = maximumBid !== null && maximumBid >= 0;
  const ownBidAmount = playerOwnBidAmount(player);
  const hasOwnBid = playerHasOwnBid(player);
  const demand = Math.max(0, Number(player.bidCount || 0), Number(player.rivalBidCount || 0));
  const decision = player.marketDecision || {};
  const solvencyGuard = decision.solvencyGuard || matchdaySolvencyGuard(player, price);
  const confidence = analysisConfidence(player);
  const baseRecommended = Number(decision.recommendedBid || 0) || (decision.type === "buy" || decision.type === "limited" ? price : 0);
  const rationalBase = Number(decision.reasonableLimit || player.maxBid || baseRecommended || price || 0);
  const demandBoost = demand > 0 && player.recommendation >= 68 ? Math.min(0.075, demand * 0.0175) : 0;
  const confidenceDiscount = confidence.score < 52 ? 0.05 : confidence.score < 70 ? 0.025 : 0;
  const healthDiscount = player.health?.status === "doubtful" ? 0.045 : ["injured", "suspended"].includes(player.health?.status) ? 0.2 : 0;
  let recommendedBid = roundBidAmount(baseRecommended * (1 - confidenceDiscount - healthDiscount));
  let rationalMax = roundBidAmount(rationalBase * (1 - Math.max(confidenceDiscount * 0.5, healthDiscount * 0.5)));
  let aggressiveBid = roundBidAmount(Math.max(recommendedBid, rationalMax) * (1 + demandBoost));
  if (decision.type !== "avoid" && decision.type !== "watch" && price > 0) recommendedBid = Math.max(price, recommendedBid || price);
  rationalMax = Math.max(rationalMax, recommendedBid);
  aggressiveBid = Math.max(aggressiveBid, rationalMax);
  if (hasMaximumBid && !hasOwnBid) {
    recommendedBid = Math.min(recommendedBid, maximumBid);
    rationalMax = Math.min(rationalMax, maximumBid);
    aggressiveBid = Math.min(aggressiveBid, maximumBid);
  }
  if (solvencyGuard.known && Number.isFinite(solvencyGuard.maxSafeBid)) {
    recommendedBid = Math.min(recommendedBid, solvencyGuard.maxSafeBid);
    rationalMax = Math.min(rationalMax, solvencyGuard.maxSafeBid);
    aggressiveBid = Math.min(aggressiveBid, solvencyGuard.maxSafeBid);
  }
  if (decision.type === "avoid") {
    recommendedBid = 0;
    rationalMax = 0;
    aggressiveBid = 0;
  }
  const blocked = solvencyGuard.blocksBid || (!hasOwnBid && hasMaximumBid && price > maximumBid);
  const overReference = recommendedBid && referenceValue ? recommendedBid - referenceValue : null;
  const warning = solvencyGuard.blocksBid
    ? solvencyGuard.message
    : blocked
      ? `No entra en tu puja máxima: necesitas ${formatFinanceMoney(price - maximumBid)} más.`
    : decision.type === "avoid"
      ? "No comprometer saldo ahora."
      : overReference > Math.max(250000, referenceValue * 0.08)
        ? "La puja recomendada ya supera bastante el valor de referencia."
        : demand > 1
          ? "Hay competencia visible: usa el tope agresivo solo si es objetivo prioritario."
          : "Importe razonable para no romper saldo.";
  return {
    price,
    referenceValue,
    maximumBid: hasMaximumBid ? maximumBid : null,
    recommendedBid,
    rationalMax,
    aggressiveBid,
    overReference,
    demand,
    hasOwnBid,
    ownBidAmount,
    blocked,
    solvencyGuard,
    warning
  };
};

const renderSmartBidSummary = (player) => {
  const plan = smartBidPlan(player);
  return `
    <div class="smart-bid-grid">
      <div><span>Puja sugerida</span><strong>${plan.recommendedBid ? formatFinanceMoney(plan.recommendedBid) : "No pujar"}</strong></div>
      <div><span>Tope racional</span><strong>${plan.rationalMax ? formatFinanceMoney(plan.rationalMax) : "S/D"}</strong></div>
      <div><span>Modo agresivo</span><strong>${plan.aggressiveBid ? formatFinanceMoney(plan.aggressiveBid) : "S/D"}</strong></div>
      <div><span>Vs valor ref.</span><strong class="${plan.overReference > 0 ? "negative" : "positive"}">${Number.isFinite(plan.overReference) ? formatSignedMoney(plan.overReference) : "S/D"}</strong></div>
    </div>
    <p class="smart-bid-warning">${escapeHtml(plan.warning)}</p>
  `;
};

const playerDecisionSentence = (player) => {
  const decision = player.marketDecision;
  const plan = smartBidPlan(player);
  const confidence = analysisConfidence(player);
  if (!decision) return "Sin decisión calculada.";
  if (plan.blocked) return `${decision.label}: deportivamente puede interesar, pero hoy no es pujable con tu puja máxima.`;
  if (decision.type === "buy") return `Fichar: prioridad alta, confianza ${confidence.label.toLowerCase()} y tope racional ${formatFinanceMoney(plan.rationalMax)}.`;
  if (decision.type === "limited") return `Pujar con límite: entra si no pasa de ${formatFinanceMoney(plan.rationalMax)}.`;
  if (decision.type === "watch") return `Vigilar: espera mejor precio o datos más fiables antes de pujar.`;
  return `Evitar: ${decision.summary}`;
};

const renderStrategyPlayer = (player, extra = "") => `
  <button class="strategy-player" type="button" data-strategy-player="${escapeHtml(player.id)}">
    ${renderPlayerMedia(player, "sm")}
    <span>
      <span class="player-name-line"><strong>${escapeHtml(player.name)}</strong>${renderRecentFormDots(player)}</span>
      <small class="strategy-player-meta">
        ${renderPositionBadge(player.position)}
        ${renderScoringBadge(player)}
        <span>${player.recommendation} rec. · ${escapeHtml(extra || playerDecisionSentence(player))}</span>
      </small>
    </span>
  </button>
`;

const bindStrategyPlayerLinks = (root) => {
  if (!root) return;
  root.querySelectorAll("[data-strategy-player]").forEach((button) => {
    button.addEventListener("click", () => {
      state.selectedPlayerId = button.dataset.strategyPlayer;
      state.pendingMobileDetailOpen = true;
      renderTable();
    });
  });
};

const opportunityBuckets = (players) => ([
  {
    key: "bargain",
    title: "Gangas reales",
    text: "Precio amable con titularidad y puntos",
    players: players.filter((player) =>
      player.recommendation >= 70
      && player.starter >= 60
      && player.marketRelative?.valueScore >= 62
      && !player.exceedsMaximumBid
      && player.marketDecision?.type !== "avoid"
    )
  },
  {
    key: "starter",
    title: "Titulares infravalorados",
    text: "Probables titulares que no se han disparado",
    players: players.filter((player) =>
      player.starter >= 72
      && player.priceScore >= 52
      && player.marketDecision?.type !== "avoid"
    )
  },
  {
    key: "expensive",
    title: "Caros con mala racha",
    text: "Mucho precio para poco retorno reciente",
    players: players.filter((player) =>
      player.marketRelative?.overpayRisk
      || (player.recentForm?.cold && player.priceScore < 48)
    )
  },
  {
    key: "growth",
    title: "Revalorización probable",
    text: "Subida de valor o demanda de mercado",
    players: players.filter((player) =>
      player.marketIntelligence?.revaluationScore >= 66
      && player.marketDecision?.type !== "avoid"
    )
  },
  {
    key: "avoid",
    title: "No tocar",
    text: "Riesgo, baja, sanción o sin partido",
    players: players.filter((player) => player.marketDecision?.type === "avoid")
  }
]);

const renderOpportunityRadar = (players) => {
  const target = qs("#opportunity-radar");
  if (!target) return;
  if (!players.length) {
    target.innerHTML = `<p class="muted-empty compact">Sin mercado analizado.</p>`;
    return;
  }
  target.innerHTML = opportunityBuckets(players).map((bucket) => {
    const rows = bucket.players.slice(0, 3);
    return `
      <div class="radar-column ${bucket.key}">
        <header><strong>${escapeHtml(bucket.title)}</strong><small>${escapeHtml(bucket.text)}</small></header>
        ${rows.length
          ? rows.map((player) => renderStrategyPlayer(player, `${formatMoney(player.price)} · ${nextMatchPlainText(player)}`)).join("")
          : `<p class="muted-empty compact">Sin candidatos.</p>`}
      </div>
    `;
  }).join("");
  bindStrategyPlayerLinks(target);
};

const marketAlertsForPlayers = (players) => {
  const alerts = [];
  const top = players[0];
  if (top) alerts.push({ type: "top", title: "Mejor oportunidad", text: `${top.name}: ${playerDecisionSentence(top)}`, player: top });
  players.filter((player) => player.exceedsMaximumBid && player.recommendation >= 58).slice(0, 3).forEach((player) => {
    alerts.push({ type: "budget", title: "Fuera de puja máxima", text: `${player.name} supera tu límite por ${formatFinanceMoney(player.maximumBidGap)}.`, player });
  });
  players.filter((player) => Number(player.bidCount || player.rivalBidCount || 0) >= 2).slice(0, 3).forEach((player) => {
    alerts.push({ type: "demand", title: "Mercado caliente", text: `${player.name} tiene ${Number(player.bidCount || player.rivalBidCount || 0)} pujas visibles.`, player });
  });
  players.filter((player) => player.squadFitScore >= 78 && player.marketDecision?.type !== "avoid").slice(0, 3).forEach((player) => {
    alerts.push({ type: "fit", title: "Cubre carencia", text: `${player.name} mejora una posición débil: ${POSITION_NAMES[player.position] || player.position}.`, player });
  });
  players.filter((player) => ["injured", "suspended", "doubtful"].includes(player.health?.status)).slice(0, 4).forEach((player) => {
    alerts.push({ type: "health", title: healthMeta(player).label, text: `${player.name}: ${player.health?.detail || player.marketDecision?.summary || "revisar estado"}.`, player });
  });
  players.filter((player) => player.marketIntelligence?.noNextMatch).slice(0, 3).forEach((player) => {
    alerts.push({ type: "fixture", title: "Sin próximo partido", text: `${player.name} baja mucho porque no localizamos partido inmediato.`, player });
  });
  players.filter((player) => analysisConfidence(player).score < 52 && player.recommendation >= 65).slice(0, 3).forEach((player) => {
    alerts.push({ type: "source", title: "Datos flojos", text: `${player.name} gusta, pero la confianza del análisis es baja.`, player });
  });
  players.filter((player) => Number(player.biwengerDiff ?? player.sourceSummary?.fantasy?.biwengerDiff ?? 0) !== 0)
    .sort((a, b) => Math.abs(Number(b.biwengerDiff ?? b.sourceSummary?.fantasy?.biwengerDiff ?? 0)) - Math.abs(Number(a.biwengerDiff ?? a.sourceSummary?.fantasy?.biwengerDiff ?? 0)))
    .slice(0, 3)
    .forEach((player) => {
      const diff = Number(player.biwengerDiff ?? player.sourceSummary?.fantasy?.biwengerDiff ?? 0);
      alerts.push({ type: diff > 0 ? "rise" : "drop", title: diff > 0 ? "Sube valor" : "Pierde valor", text: `${player.name}: ${formatSignedMoney(diff)} en Biwenger.`, player });
    });
  return alerts.slice(0, 9);
};

const renderMarketAlerts = (players) => {
  const target = qs("#market-alerts");
  if (!target) return;
  const alerts = marketAlertsForPlayers(players);
  const badge = qs("#market-alert-count");
  if (badge) {
    badge.textContent = String(alerts.length);
    badge.hidden = alerts.length === 0;
  }
  if (!alerts.length) {
    target.innerHTML = `<p class="muted-empty compact">Sin alertas relevantes.</p>`;
    return;
  }
  target.innerHTML = alerts.map((alert) => `
    <button class="market-alert ${alert.type}" type="button" data-strategy-player="${escapeHtml(alert.player.id)}">
      <strong>${escapeHtml(alert.title)}</strong>
      <span>${escapeHtml(alert.text)}</span>
    </button>
  `).join("");
  bindStrategyPlayerLinks(target);
};

const MARKET_ANALYSIS_TAB_KEY = "radar-fantasy.market-analysis-tab.v1";
const MARKET_ANALYSIS_COLLAPSED_KEY = "radar-fantasy.market-analysis-collapsed.v1";
const MARKET_ANALYSIS_TABS = ["plan", "radar", "alerts", "sources", "history"];

const activateMarketAnalysisTab = (tabName, persist = true) => {
  const selected = MARKET_ANALYSIS_TABS.includes(tabName) ? tabName : "plan";
  qsa("[data-analysis-tab]").forEach((button) => {
    const active = button.dataset.analysisTab === selected;
    button.setAttribute("aria-selected", String(active));
    button.tabIndex = active ? 0 : -1;
  });
  qsa("[data-analysis-panel]").forEach((panel) => {
    panel.hidden = panel.dataset.analysisPanel !== selected;
  });
  if (persist) writeLocalValue(platformStorageKey(MARKET_ANALYSIS_TAB_KEY), selected);
};

const setMarketAnalysisCollapsed = (collapsed, persist = true) => {
  const body = qs("#market-analysis-body");
  const button = qs("#market-analysis-toggle");
  if (!body || !button) return;
  body.hidden = Boolean(collapsed);
  button.setAttribute("aria-expanded", String(!collapsed));
  button.textContent = collapsed ? "Mostrar" : "Ocultar";
  if (persist) writeLocalValue(platformStorageKey(MARKET_ANALYSIS_COLLAPSED_KEY), collapsed ? "1" : "0");
};

const initMarketAnalysisCenter = () => {
  activateMarketAnalysisTab(readLocalValue(platformStorageKey(MARKET_ANALYSIS_TAB_KEY)) || "plan", false);
  setMarketAnalysisCollapsed(readLocalValue(platformStorageKey(MARKET_ANALYSIS_COLLAPSED_KEY)) === "1", false);
  qsa("[data-analysis-tab]").forEach((button) => button.addEventListener("click", () => {
    activateMarketAnalysisTab(button.dataset.analysisTab);
  }));
  qs("#market-analysis-toggle")?.addEventListener("click", () => {
    setMarketAnalysisCollapsed(!qs("#market-analysis-body")?.hidden);
  });
};

const teamNeedPositions = () => {
  const counts = teamPositionCounts({ availableOnly: true });
  return Object.entries(SQUAD_TARGETS)
    .map(([position, target]) => ({
      position,
      current: counts[position] || 0,
      target,
      gap: Math.max(0, target - (counts[position] || 0))
    }))
    .filter((item) => item.gap > 0)
    .sort((a, b) => b.gap - a.gap);
};

const rivalMarketPressureSummary = (players) => {
  const rows = (state.leagueOverview?.standings || []).filter((row) => !row.isMe);
  const contested = players
    .filter((player) => Number(player.bidCount || player.rivalBidCount || 0) > 0)
    .sort((a, b) => Number(b.bidCount || b.rivalBidCount || 0) - Number(a.bidCount || a.rivalBidCount || 0));
  const richest = rows
    .map((row) => ({
      ...row,
      liquidity: Number(row.maximumBid ?? row.finance?.maximumBid ?? row.cash ?? row.balance)
    }))
    .filter((row) => Number.isFinite(row.liquidity))
    .sort((a, b) => Number(b.liquidity || 0) - Number(a.liquidity || 0))[0];
  if (!rows.length && !contested.length) {
    return "Actualiza Centro de liga y pujas para estimar presión rival.";
  }
  const parts = [];
  if (contested[0]) {
    parts.push(`${contested[0].name} concentra ${Number(contested[0].bidCount || contested[0].rivalBidCount || 0)} puja${Number(contested[0].bidCount || contested[0].rivalBidCount || 0) === 1 ? "" : "s"}.`);
  }
  if (richest) {
    parts.push(`${richest.name} parece el rival con más margen visible (${formatFinanceMoney(richest.liquidity)}).`);
  } else if (rows.length) {
    parts.push(`${rows.length} rivales cargados; liquidez no expuesta por Biwenger.`);
  }
  return parts.join(" ");
};

const renderMarketPlan = (players) => {
  const target = qs("#market-plan");
  if (!target) return;
  if (!players.length) {
    target.innerHTML = `<p class="muted-empty compact">Carga el mercado para generar una estrategia con tu saldo, equipo y pujas.</p>`;
    return;
  }
  const buy = players.filter((player) => player.marketDecision?.type === "buy" && !player.exceedsMaximumBid).slice(0, 2);
  const limited = players.filter((player) => player.marketDecision?.type === "limited" && !player.exceedsMaximumBid).slice(0, 3);
  const avoid = players.filter((player) => player.marketDecision?.type === "avoid").slice(0, 3);
  const needs = teamNeedPositions().slice(0, 2);
  const incomingOffers = activeIncomingOffers(state.biwengerOperations?.offers || []);
  const balance = Number(state.finance.balance);
  const maximumBid = currentMaximumBid();
  const futureBalanceText = Number.isFinite(balance)
    ? `Saldo actual ${formatFinanceMoney(balance)}${maximumBid !== null ? ` · puja máxima ${formatFinanceMoney(maximumBid)}` : ""}`
    : "Conecta Biwenger para usar saldo y puja máxima reales.";
  const negativeAdvice = Number.isFinite(balance) && balance < 0
    ? `Prioridad: salir del negativo. Simula ofertas recibidas antes de fichar; necesitas ${formatFinanceMoney(Math.abs(balance))}.`
    : "Puedes fichar sin perder de vista el saldo futuro y las pujas activas.";
  const needText = needs.length
    ? `Refuerza ${needs.map((item) => `${POSITION_NAMES[item.position] || item.position} (${item.current}/${item.target})`).join(" y ")}.`
    : "Tu plantilla está razonablemente equilibrada por posiciones.";
  const rivalPressure = rivalMarketPressureSummary(players);
  target.innerHTML = `
    <div class="market-plan-summary">
      <div><span>Contexto</span><strong>${escapeHtml(futureBalanceText)}</strong></div>
      <div><span>Plantilla</span><strong>${escapeHtml(needText)}</strong></div>
      <div><span>Disciplina</span><strong>${escapeHtml(negativeAdvice)}</strong></div>
      <div><span>Ofertas</span><strong>${incomingOffers.length ? `${incomingOffers.length} oferta${incomingOffers.length === 1 ? "" : "s"} para simular` : "Sin ofertas recibidas cargadas"}</strong></div>
      <div class="market-plan-rivals"><span>Rivales</span><strong>${escapeHtml(rivalPressure)}</strong></div>
    </div>
    <div class="market-plan-actions">
      ${buy.length ? `<div><strong>Comprar si el precio no se calienta</strong>${buy.map((player) => renderStrategyPlayer(player, `tope ${formatFinanceMoney(smartBidPlan(player).rationalMax)}`)).join("")}</div>` : ""}
      ${limited.length ? `<div><strong>Pujar con límite</strong>${limited.map((player) => renderStrategyPlayer(player, `máx. ${formatFinanceMoney(smartBidPlan(player).rationalMax)}`)).join("")}</div>` : ""}
      ${avoid.length ? `<div><strong>Evitar hoy</strong>${avoid.map((player) => renderStrategyPlayer(player, player.marketDecision?.summary || "riesgo alto")).join("")}</div>` : ""}
    </div>
  `;
  bindStrategyPlayerLinks(target);
};

const assistantMarketPlayers = () => {
  const competitionPlayers = state.players.map(playerForCompetition);
  return competitionPlayers
    .map((player) => analyzePlayer(player, competitionPlayers))
    .filter((player) => !playerIsAlreadyInTeam(player))
    .sort(compareMarketRecommendations);
};

const assistantTeamPlayers = () => {
  const roster = state.teamPlayers.map(playerForCompetition);
  return roster
    .map((player) => {
      const analyzed = analyzePlayer(player, roster);
      return { ...analyzed, lineupScore: lineupPlayerScore(analyzed) };
    })
    .sort((a, b) => (POSITION_ORDER[a.position] ?? 99) - (POSITION_ORDER[b.position] ?? 99) || b.lineupScore - a.lineupScore);
};

const activeSaleForPlayer = (player) => {
  const playerId = Number(player?.biwengerPlayerId || player?.playerId || 0);
  if (playerId <= 0) return null;
  return (state.biwengerOperations?.sales || []).find((sale) => Number(sale.playerId || 0) === playerId) || null;
};

const assistantBidBudget = () => {
  const guard = matchdaySolvencyGuard(null, currentMaximumBid() ?? 1_000_000_000_000);
  return guard.known ? guard.maxSafeBid : Math.max(0, currentMaximumBid() ?? Infinity);
};

const isIncomingOffer = (offer) => {
  if (!offer || terminalOfferStatuses.has(String(offer.status || "").toLowerCase())) return false;
  if (offer.isIncoming) return moneyAmount(offer.amount) > 0;
  if (offer.isMine) return false;
  const userId = Number(state.biwenger.userId || 0);
  const fromId = Number(offer.fromId || 0);
  const toId = Number(offer.toId || 0);
  if (userId > 0 && toId === userId && fromId !== userId) return moneyAmount(offer.amount) > 0;
  const source = normalize(`${offer.source || ""} ${offer.offerSource || ""} ${offer.direction || ""} ${offer.type || ""}`);
  if (/incoming|received|recib|owner/.test(source) && !/outgoing|sent|own-check/.test(source)) return moneyAmount(offer.amount) > 0;
  const playerId = Number(offer.playerId || 0);
  if (playerId > 0 && teamPlayerByBiwengerId(playerId)) return moneyAmount(offer.amount) > 0;
  return false;
};

const incomingOfferRank = (offer) => (
  Math.max(0, Number(offer?.expiresTs || 0)) * 1_000_000
  + Math.max(0, Number(offer?.timestampTs || 0)) * 1_000
  + Math.max(0, Number(offer?.offerId || 0))
);

const activeIncomingOffers = (offers = state.biwengerOperations?.offers || []) => {
  const byParty = new Map();
  offers.filter(isIncomingOffer).forEach((offer) => {
    const playerId = Number(offer.playerId || 0);
    const fromId = Number(offer.fromId || 0);
    const toId = Number(offer.toId || state.biwenger.userId || 0);
    const key = `${playerId}:${fromId}:${toId}`;
    const previous = byParty.get(key);
    if (!previous || incomingOfferRank(offer) > incomingOfferRank(previous)) byParty.set(key, offer);
  });
  return [...byParty.values()];
};

const incomingOfferPlayerKey = (offer = {}) => {
  const playerId = Number(offer.playerId || 0);
  if (playerId > 0) return `player:${playerId}`;
  const playerName = normalize(offer.playerName || operationPlayerData(offer).name || "");
  return playerName && playerName !== "jugador" ? `name:${playerName}` : `offer:${offerIdKey(offer)}`;
};

const bestIncomingOffersByPlayer = (incoming = []) => {
  const bestByPlayer = new Map();
  incoming.forEach((offer) => {
    const key = incomingOfferPlayerKey(offer);
    const previous = bestByPlayer.get(key);
    const amount = moneyAmount(offer.amount);
    const previousAmount = previous ? moneyAmount(previous.amount) : -1;
    if (!previous || amount > previousAmount || (amount === previousAmount && incomingOfferRank(offer) > incomingOfferRank(previous))) {
      bestByPlayer.set(key, offer);
    }
  });
  return [...bestByPlayer.values()];
};

const currentLiveRoundOwnTeam = () => {
  const teams = state.liveRound?.teams || [];
  if (!Array.isArray(teams) || !teams.length) return null;
  const userId = Number(state.biwenger.userId || 0);
  if (userId > 0) {
    const byId = teams.find((team) => Number(team.userId || 0) === userId);
    return byId || null;
  }
  const mine = teams.find((team) => team.isMe);
  if (mine) return mine;
  return null;
};

const estimatedRoundReward = () => {
  const fallbackRewards = normalizedRewardPreferences();
  const officialSettings = state.liveRound?.rewardSettings || state.biwenger.rewardSettings || {};
  const rewards = officialSettings.available ? {
    pointValue: numericPreference(officialSettings.pointValue),
    fixed: numericPreference(officialSettings.fixed),
    goal: numericPreference(officialSettings.goal),
    idealLineup: numericPreference(officialSettings.idealLineup),
    gameMvp: numericPreference(officialSettings.gameMvp),
    roundRank1: numericPreference(officialSettings.roundRank1),
    roundRank2: numericPreference(officialSettings.roundRank2),
    roundRank3: numericPreference(officialSettings.roundRank3),
    leagueRank1: numericPreference(officialSettings.leagueRank1),
    leagueRank2: numericPreference(officialSettings.leagueRank2),
    leagueRank3: numericPreference(officialSettings.leagueRank3)
  } : fallbackRewards;
  const team = currentLiveRoundOwnTeam();
  const reliablePoints = Number(team?.points);
  const derivedPoints = Array.isArray(team?.players)
    ? team.players.reduce((sum, player) => sum + (Number.isFinite(Number(player.roundPoints)) ? Number(player.roundPoints) : 0), 0)
    : 0;
  const hasReliablePoints = Boolean(team?.pointsReliable && Number.isFinite(reliablePoints));
  const hasDerivedPoints = derivedPoints !== 0;
  const points = hasReliablePoints ? reliablePoints : (hasDerivedPoints ? derivedPoints : (Number.isFinite(reliablePoints) ? reliablePoints : 0));
  const rank = Number(team?.provisionalRank || team?.rank || 0);
  const leagueRow = (state.leagueOverview?.standings || []).find((row) => row.isMe || Number(row.userId || 0) === Number(state.biwenger.userId || 0));
  const leagueRank = Number(leagueRow?.position || 0);
  const hasRoundData = Boolean(team && (hasReliablePoints || hasDerivedPoints || Number(points) !== 0));
  const pointsReward = Math.max(0, Math.round((Number.isFinite(points) ? points : 0) * rewards.pointValue));
  const roundPositionReward = !hasRoundData ? 0 : rank === 1
    ? rewards.roundRank1
    : rank === 2
      ? rewards.roundRank2
      : rank === 3
        ? rewards.roundRank3
        : 0;
  const leaguePositionReward = !hasRoundData ? 0 : leagueRank === 1
    ? rewards.leagueRank1
    : leagueRank === 2
      ? rewards.leagueRank2
      : leagueRank === 3
        ? rewards.leagueRank3
        : 0;
  const roundGoals = Array.isArray(team?.players)
    ? team.players.reduce((sum, player) => sum + Math.max(0, Number(player.roundGoals || 0)), 0)
    : 0;
  const idealPlayers = Array.isArray(team?.players)
    ? team.players.filter((player) => player.isIdeal || player.idealLineup)
    : [];
  const gameMvpPlayers = Array.isArray(team?.players)
    ? team.players.filter((player) => player.isGameMvp || player.gameMVP || player.mvp)
    : [];
  const officialReward = state.liveRound?.officialReward || state.liveRound?.roundReward || null;
  const officialAmount = moneyAmount(officialReward?.amount);
  const hasOfficialReward = Boolean(officialReward?.available && Number.isFinite(officialAmount) && officialAmount > 0);
  if (hasOfficialReward) {
    const details = [
      `Biwenger: ${formatFinanceMoney(officialAmount)}`,
      officialReward.confidence ? `confianza ${officialReward.confidence}` : null,
      officialReward.path ? `campo ${officialReward.path}` : null
    ].filter(Boolean);
    return {
      amount: officialAmount,
      pointsReward: 0,
      positionReward: 0,
      points: Number.isFinite(points) ? Math.round(points) : 0,
      rank: rank || null,
      configured: true,
      reliable: true,
      official: true,
      hasRoundData: true,
      source: "Recompensa oficial Biwenger",
      teamName: team?.name || "",
      updatedAt: state.liveRound?.updatedAt || "",
      details
    };
  }
  const fixedReward = hasRoundData ? rewards.fixed : 0;
  const goalReward = hasRoundData ? roundGoals * rewards.goal : 0;
  const idealReward = hasRoundData ? idealPlayers.length * rewards.idealLineup : 0;
  const gameMvpReward = hasRoundData ? gameMvpPlayers.length * rewards.gameMvp : 0;
  const positionReward = roundPositionReward + leaguePositionReward;
  const configured = Object.values(rewards).some((value) => value > 0);
  const source = !state.biwenger.connected
    ? "Conecta Biwenger"
    : !team
      ? "Jornada no cargada"
      : hasReliablePoints
        ? "Puntos confirmados"
        : hasDerivedPoints
          ? "Suma de jugadores"
          : "Sin puntos expuestos";
  return {
    amount: fixedReward + pointsReward + positionReward + goalReward + idealReward + gameMvpReward,
    fixedReward,
    pointsReward,
    positionReward,
    goalReward,
    idealReward,
    gameMvpReward,
    points: Number.isFinite(points) ? Math.round(points) : 0,
    rank: rank || null,
    configured,
    reliable: hasReliablePoints,
    hasRoundData,
    source: officialSettings.available ? "Ajustes de liga Biwenger" : source,
    teamName: team?.name || "",
    updatedAt: state.liveRound?.updatedAt || "",
    details: [
      fixedReward > 0 ? `fijo: ${formatFinanceMoney(fixedReward)}` : null,
      rewards.pointValue > 0 ? `${Math.round(points)} pts x ${formatFinanceMoney(rewards.pointValue)} = ${formatFinanceMoney(pointsReward)}` : null,
      roundPositionReward > 0 ? `puesto jornada #${rank}: ${formatFinanceMoney(roundPositionReward)}` : null,
      leaguePositionReward > 0 ? `puesto liga #${leagueRank}: ${formatFinanceMoney(leaguePositionReward)}` : null,
      goalReward > 0 ? `${roundGoals} gol(es): ${formatFinanceMoney(goalReward)}` : null,
      idealReward > 0 ? `${idealPlayers.length} en once ideal: ${formatFinanceMoney(idealReward)}` : null,
      gameMvpReward > 0 ? `${gameMvpPlayers.length} MVP de partido: ${formatFinanceMoney(gameMvpReward)}` : null,
      configured && !hasRoundData ? "pendiente de puntos de jornada" : null
    ].filter(Boolean)
  };
};

const renderRoundRewardDetail = (reward, options = {}) => {
  const compact = options.compact === true;
  if (!reward.configured) return "Configura premios en Ajustes";
  const base = [
    reward.source,
    reward.points ? `${reward.points} pts` : null,
    reward.rank ? `#${reward.rank}` : null
  ].filter(Boolean).join(" · ");
  const details = reward.details?.length ? reward.details.join(" · ") : base;
  return compact ? base : details;
};

const incomingOfferSummary = (incoming = activeIncomingOffers()) => {
  const balance = Number(state.biwengerOperations?.finance?.balance ?? state.finance.balance);
  const applicable = bestIncomingOffersByPlayer(incoming);
  const total = applicable.reduce((sum, offer) => sum + moneyAmount(offer.amount), 0);
  return {
    count: incoming.length,
    applicableCount: applicable.length,
    total,
    balanceAfterAll: Number.isFinite(balance) ? balance + total : null,
    balance
  };
};

const playerCurrentMarketPrice = (player = {}) => [
  player.biwengerValue,
  player.price,
  player.referenceValue,
  player.sourceSummary?.fantasy?.marketValue
].map(Number).find((value) => Number.isFinite(value) && value > 0) || 0;

const assistantBidCandidates = (players = assistantMarketPlayers()) => players
  .map((player) => {
    const plan = smartBidPlan(player);
    const hasOwnBid = playerHasOwnBid(player);
    const currentBid = Number(plan.ownBidAmount || 0);
    const targetAmount = plan.demand >= 2 && player.recommendation >= 76 ? plan.aggressiveBid : plan.recommendedBid;
    const amount = hasOwnBid ? Math.max(currentBid, Math.min(plan.rationalMax || targetAmount, targetAmount || currentBid)) : targetAmount;
    const delta = hasOwnBid ? Math.max(0, amount - currentBid) : amount;
    const recent = player.recentForm || recentFormProfile(player);
    const priority = clamp(
      player.recommendation
      + (player.squadFitScore - 58) * 0.45
      + (recent.score - 50) * 0.1
      + Math.min(8, Number(plan.demand || 0) * 2)
      + (player.marketDecision?.type === "buy" ? 6 : 0)
      - (plan.blocked ? 40 : 0)
      - (player.marketIntelligence?.contextualRisk || 0) * 0.12
    );
    const action = hasOwnBid
      ? (delta > 0 ? "Subir puja" : "Mantener puja")
      : "Pujar";
    const reason = [
      `${player.recommendation}/100 recomendacion`,
      `${player.starter}% titular`,
      recent.label,
      player.marketIntelligence?.role,
      plan.demand ? `${plan.demand} puja(s) visibles` : null,
      player.squadFitScore >= 70 ? "cubre necesidad de plantilla" : null
    ].filter(Boolean).join(" · ");
    return { player, plan, amount, delta, priority: Math.round(priority), action, reason };
  })
  .filter((row) =>
    row.amount > 0
    && row.priority >= 58
    && row.player.marketDecision?.type !== "avoid"
    && (!row.plan.blocked || row.plan.hasOwnBid)
  )
  .sort((a, b) => b.priority - a.priority || b.delta - a.delta);

const assistantBidRows = (players = assistantMarketPlayers()) => {
  const candidates = assistantBidCandidates(players);
  let remaining = assistantBidBudget();
  const selected = [];
  const skippedByBudget = [];
  candidates.forEach((row) => {
    if (selected.length >= 6) return;
    const delta = Math.max(0, Number(row.delta || 0));
    if (delta > 0 && Number.isFinite(remaining) && delta > remaining) {
      skippedByBudget.push(row);
      return;
    }
    selected.push({
      ...row,
      remainingAfter: Number.isFinite(remaining) ? Math.max(0, remaining - delta) : null
    });
    if (delta > 0 && Number.isFinite(remaining)) remaining -= delta;
  });
  selected.meta = {
    budget: assistantBidBudget(),
    used: selected.reduce((sum, row) => sum + Math.max(0, Number(row.delta || 0)), 0),
    remaining: Number.isFinite(remaining) ? Math.max(0, remaining) : null,
    skippedByBudget: skippedByBudget.length
  };
  return selected;
};

const currentRoundInProgress = (fixtures = state.leagueFixtures) => {
  const timestamps = (fixtures?.events || [])
    .map((event) => Number(event.timestamp || 0))
    .filter((timestamp) => Number.isFinite(timestamp) && timestamp > 0)
    .sort((left, right) => left - right);
  if (!timestamps.length) return false;
  const now = Date.now() / 1000;
  // Fixtures are fetched for the current matchday. Protect the squad from its
  // first kick-off until the final game has had time to finish.
  return timestamps[0] <= now && now <= timestamps[timestamps.length - 1] + (6 * 60 * 60);
};

const saleWouldBreakCurrentRoundLineup = (player) => {
  const fieldPlayers = state.teamPlayers.filter((candidate) => candidate.position !== "ENT");
  if (fieldPlayers.length <= 11) return true;
  const remaining = fieldPlayers.filter((candidate) => String(candidate.id) !== String(player.id));
  const byPosition = remaining.reduce((counts, candidate) => {
    counts[candidate.position] = (counts[candidate.position] || 0) + 1;
    return counts;
  }, {});
  return !FORMATIONS.some((formation) => Object.entries(formation.slots)
    .every(([position, needed]) => (byPosition[position] || 0) >= needed));
};

const saleUrgencyForPlayer = (player, context = {}) => {
  const counts = teamPositionCounts();
  const target = SQUAD_TARGETS[player.position] || 3;
  const positionCount = counts[player.position] || 0;
  const surplus = Math.max(0, positionCount - target);
  const value = teamPlayerBiwengerValue(player);
  const recent = player.recentForm || recentFormProfile(player);
  const quality = Number(player.lineupScore ?? player.recommendation ?? 50);
  const eliminated = player.outOfCompetition === true
    || player.activeInCompetition === false
    || playerIsEliminatedFromCompetition(player);
  const noNextMatch = eliminated || Boolean(player.marketIntelligence?.noNextMatch);
  const unavailableStatus = ["injured", "suspended"].includes(String(player.health?.status || "").toLowerCase());
  const fantasyAverage = fantasyAveragePointsForScoring(player);
  const topPlayer = quality >= 80
    || (Number(player.starter || 0) >= 78 && Number.isFinite(fantasyAverage) && fantasyAverage >= 6.5);
  const valueDiff = Number(player.biwengerDiff ?? player.sourceSummary?.fantasy?.biwengerDiff ?? 0);
  const balance = Number.isFinite(Number(context.balanceAfterRoundAndOffers))
    ? Number(context.balanceAfterRoundAndOffers)
    : Number(state.finance.balance);
  const baseBalance = Number.isFinite(Number(context.baseBalance)) ? Number(context.baseBalance) : Number(state.finance.balance);
  const rewardAmount = Math.max(0, Number(context.roundRewardAmount || 0));
  const debtBefore = Number.isFinite(baseBalance) ? Math.max(0, -baseBalance) : 0;
  const debtAfter = Number.isFinite(balance) ? Math.max(0, -balance) : 0;
  const rewardRelief = debtBefore > 0 ? clamp((debtBefore - debtAfter) / debtBefore, 0, 1) : 0;
  const negativePressure = Number.isFinite(balance) && balance < 0 ? Math.round(14 * (1 - rewardRelief * 0.75)) : 0;
  const roundCoversDebt = Number.isFinite(baseBalance) && baseBalance < 0 && Number.isFinite(balance) && balance >= 0 && rewardAmount > 0;
  const roundAlmostCoversDebt = rewardRelief >= 0.55 && rewardAmount > 0;
  const immediateRisk = noNextMatch || player.health?.status === "suspended" || player.health?.status === "injured";
  const lineupProtected = currentRoundInProgress() && saleWouldBreakCurrentRoundLineup(player);
  const protectHotStreak = recent.hot && !immediateRisk;
  let score = 18 + negativePressure + learnedDecisionAdjustment(player, "sale");
  score += surplus * 14;
  score += Math.max(0, 72 - quality) * 0.55;
  if (recent.cold) score += 14;
  if (recent.noRecentMinutes) score += 22;
  if (noNextMatch) score += 18;
  if (player.health?.status === "suspended") score += 18;
  else if (player.health?.status === "injured") score += 16;
  else if (player.health?.status === "doubtful") score += 8;
  if (valueDiff < 0) score += Math.min(14, Math.abs(valueDiff) / Math.max(value, 1) * 120);
  if (positionCount <= target && quality >= 72) score -= 18;
  if (recent.hot && quality >= 76) score -= 14;
  if (roundCoversDebt && quality >= 66) score -= 16;
  if (roundCoversDebt && protectHotStreak) score -= 12;
  if (roundAlmostCoversDebt && protectHotStreak) score -= 10;
  if (debtAfter > 0 && value > debtAfter * 2.2 && quality >= 70 && !immediateRisk) score -= 14;
  if (protectHotStreak) score = Math.min(score - 28, 46);
  if (lineupProtected) score = Math.min(score, 0);
  if (eliminated) score = Math.max(score, 94);
  else if (unavailableStatus && !topPlayer) score = Math.max(score, 78);
  const multiplier = score >= 74
    ? (negativePressure ? 1 : 1.04)
    : score >= 58
      ? 1.08
      : 1.12;
  const suggestedPrice = roundSaleAmount(Math.max(value, value * multiplier));
  return {
    score: Math.round(clamp(score)),
    value,
    suggestedPrice,
    surplus,
    quality,
    recent,
    action: lineupProtected ? "Mantener" : eliminated ? "Vender hoy" : score >= 70 ? "Vender hoy" : score >= 54 ? "Poner caro" : "Mantener",
    reason: [
      eliminated ? "eliminado: no volverá a jugar" : null,
      lineupProtected ? "jornada en curso: es necesario para completar el once y evitar penalización" : null,
      unavailableStatus && !topPlayer ? `${player.health?.status === "suspended" ? "sancionado" : "lesionado"} y no es una pieza top` : null,
      unavailableStatus && topPlayer ? "baja temporal, pero pieza top" : null,
      surplus > 0 ? `sobran ${surplus} en ${player.position}` : null,
      `${Math.round(quality)}/100 once`,
      protectHotStreak ? `${recent.label}: proteger` : recent.label,
      noNextMatch ? "sin proximo partido" : null,
      valueDiff < 0 ? `valor ${formatSignedMoney(valueDiff)}` : null,
      roundCoversDebt ? "la jornada cubre el negativo" : null,
      !roundCoversDebt && roundAlmostCoversDebt ? `solo faltan ${formatFinanceMoney(debtAfter)} tras jornada/ofertas` : null,
      negativePressure ? "necesitas liquidez" : null
    ].filter(Boolean).join(" · ")
  };
};

const salePlanKeepsValidLineup = (players, selectedPlayerKeys, nextPlayer) => {
  const nextKey = String(nextPlayer?.biwengerPlayerId || nextPlayer?.id || "");
  const removed = new Set([...selectedPlayerKeys, nextKey]);
  const remaining = players
    .filter((player) => player.position !== "ENT")
    .filter((player) => !removed.has(String(player.biwengerPlayerId || player.id || "")));
  if (remaining.length < 11) return false;
  const byPosition = remaining.reduce((counts, player) => {
    counts[player.position] = (counts[player.position] || 0) + 1;
    return counts;
  }, {});
  return FORMATIONS.some((formation) => Object.entries(formation.slots)
    .every(([position, needed]) => (byPosition[position] || 0) >= needed));
};

const recentOwnAcquisition = (player, now = Date.now()) => {
  const playerId = Number(player.biwengerPlayerId || player.playerId || 0);
  const userId = Number(state.biwenger.userId || 0);
  if (!(playerId > 0) || !(userId > 0)) return null;
  const transfers = (state.biwengerOperations?.activity || []).filter((entry) => Number(entry.playerId) === playerId
    && ["bought", "bought-from-market", "transfer", "clause", "sold", "sold-to-market"].includes(entry.direction))
    .map((entry) => {
      const value = entry.date || entry.createdAt;
      const numeric = Number(value);
      const at = numeric > 0 ? (numeric < 100000000000 ? numeric * 1000 : numeric) : new Date(value || 0).getTime();
      return { entry, at };
    }).filter(({ entry, at }) => Number.isFinite(at) && at > 0 && at <= now
      && (Number(entry.to?.id) === userId || Number(entry.from?.id) === userId))
    .sort((a, b) => b.at - a.at);
  const latest = transfers[0];
  return latest && Number(latest.entry.to?.id) === userId && now - latest.at <= 48 * 3600000
    ? { at: latest.at, source: "Movimiento oficial de Biwenger" } : null;
};

const lineupSafeLiquiditySet = (players, rows, debt, maxSales = 6) => {
  const estimate = (row) => Math.max(0, Number(row.sale.value || 0));
  let best = [], bestIncome = 0, visited = 0;
  const greedy = [], greedyKeys = new Set();
  let greedyIncome = 0;
  [...rows].sort((a, b) => estimate(b) - estimate(a)).forEach((row) => {
    const key = String(row.player.biwengerPlayerId || row.player.id);
    if (greedyIncome >= debt || greedy.length >= maxSales || row.existingSale || greedyKeys.has(key)
      || row.sale.reason.includes("jornada en curso") || !salePlanKeepsValidLineup(players, greedyKeys, row.player)) return;
    greedy.push(row); greedyKeys.add(key); greedyIncome += estimate(row);
  });
  const search = (start, selected, income, keys) => {
    if (++visited > 5000) return null;
    if (income > bestIncome) { best = selected; bestIncome = income; }
    if (income >= debt) return selected;
    if (selected.length >= maxSales) return null;
    const maximumRemaining = rows.slice(start).map(estimate).sort((a,b)=>b-a).slice(0,maxSales-selected.length).reduce((sum,value)=>sum+value,0);
    if (income + maximumRemaining < debt) return null;
    for (let index = start; index < rows.length; index += 1) {
      const row = rows[index];
      const key = String(row.player.biwengerPlayerId || row.player.id);
      if (keys.has(key) || row.existingSale || row.sale.reason.includes("jornada en curso") || !salePlanKeepsValidLineup(players, keys, row.player)) continue;
      const result = search(index + 1, [...selected, row], income + estimate(row), new Set([...keys, key]));
      if (result) return result;
    }
    return null;
  };
  const searched = search(0, [], 0, new Set());
  const covered = searched || (greedyIncome >= debt ? greedy : null);
  if (!covered && greedyIncome > bestIncome) { best = greedy; bestIncome = greedyIncome; }
  return { rows: covered || best, covered: Boolean(covered), income: covered ? covered.reduce((sum, row) => sum + estimate(row), 0) : bestIncome };
};

const assistantSaleRows = (players = assistantTeamPlayers(), context = {}) => {
  const evaluated = players.map((player) => ({ player, sale: saleUrgencyForPlayer(player, context), existingSale: activeSaleForPlayer(player), acquisition: recentOwnAcquisition(player) }))
    .filter((row) => Number(row.sale.value || 0) > 0);
  const risk = (row) => row.player.outOfCompetition === true || row.player.activeInCompetition === false || playerIsEliminatedFromCompetition(row.player)
    || ["injured", "suspended"].includes(row.player.health?.status);
  const ordinary = evaluated.filter((row) => row.sale.action !== "Mantener" && row.sale.score >= 54 && (!row.acquisition || risk(row)))
    .sort((a, b) => b.sale.score - a.sale.score || b.sale.value - a.sale.value);
  const rawBalance = context.baseBalance ?? state.biwengerOperations?.finance?.balance ?? state.finance.balance;
  const balance = rawBalance === null || rawBalance === "" ? null : Number(rawBalance);
  const debt = Number.isFinite(balance) ? Math.max(0, -balance) : 0;
  if (debt <= 0) return ordinary.slice(0, 6);
  const ordered = [...evaluated].filter((row) => !row.existingSale).sort((a, b) => Number(risk(b)) - Number(risk(a))
    || Number(Boolean(a.acquisition) && !risk(a)) - Number(Boolean(b.acquisition) && !risk(b))
    || Number(Boolean(a.sale.recent?.hot)) - Number(Boolean(b.sale.recent?.hot))
    || a.sale.quality - b.sale.quality || b.sale.value - a.sale.value);
  // Prefer a complete alternative that preserves the recent purchase and a valid eleven.
  const alternatives = lineupSafeLiquiditySet(players, ordered.filter((row) => !row.acquisition || risk(row)), debt);
  const proposal = alternatives.covered ? alternatives : lineupSafeLiquiditySet(players, ordered, debt);
  let potential = 0;
  return proposal.rows.map((row) => {
    potential += Number(row.sale.value || 0);
    const remaining = Math.max(0, debt - potential);
    return { ...row, sale: { ...row.sale, score: Math.max(76, row.sale.score), action: "Valorar venta por liquidez",
      origin: "local", horizonRounds: 1, liquidityOnly: !risk(row), recentAcquisition: Boolean(row.acquisition),
      suggestedPrice: row.sale.value,
      reason: `saldo negativo ${formatFinanceMoney(debt)}: esta venta estima ${formatFinanceMoney(Number(row.sale.value || 0))}. Si se completan las ventas anteriores y esta, quedarían ${formatFinanceMoney(remaining)} por cubrir. ${risk(row) ? row.sale.reason + "." : "Alternativa de financiación, no un descarte deportivo."}${row.acquisition ? " Compra reciente: no se ha podido confirmar otra alternativa suficiente que conserve un once válido." : ""} Mantenerlo requiere otras ventas; no cuentes ingresos hasta confirmarlos.` } };
  });
};

const assistantOfferRows = (incoming, myOffers, futureIncome = 0) => {
  const balance = Number(state.biwengerOperations?.finance?.balance ?? state.finance.balance);
  const committed = myOffers.reduce((sum, offer) => sum + moneyAmount(offer.amount), 0);
  const adjustedBalance = Number.isFinite(balance) ? balance + Number(futureIncome || 0) : balance;
  const targetAmount = Number.isFinite(adjustedBalance) ? Math.max(0, -adjustedBalance, -(adjustedBalance - committed)) : 0;
  const applicableIncoming = bestIncomingOffersByPlayer(incoming);
  const recommended = chooseRecommendedOfferSet(applicableIncoming, targetAmount);
  const recommendedIds = new Set(recommended.map(offerIdKey));
  return applicableIncoming.map((offer) => {
    const metrics = offerSportCost(offer);
    const value = operationCurrentValue(offer);
    const amount = moneyAmount(offer.amount);
    const overValueRatio = value > 0 ? (amount - value) / value : 0;
    let action = "Valorar";
    if (recommendedIds.has(offerIdKey(offer)) || (metrics.cost <= 42 && overValueRatio >= 0.03)) action = "Aceptar";
    else if (metrics.quality >= 72 && overValueRatio < 0.12) action = "Rechazar";
    else if (metrics.overValue < -Math.max(250000, value * 0.08)) action = "Rechazar";
    const priority = action === "Aceptar" ? 90 - metrics.cost + Math.max(0, overValueRatio * 60) : 55 - metrics.cost * 0.25;
    return {
      offer,
      metrics,
      value,
      amount,
      action,
      priority: Math.round(clamp(priority)),
      reason: [
        `oferta ${formatFinanceMoney(amount)}`,
        `valor ${formatFinanceMoney(value)}`,
        metrics.overValue >= 0 ? `sobre valor ${formatSignedMoney(metrics.overValue)}` : `bajo valor ${formatSignedMoney(metrics.overValue)}`,
        metrics.label,
        recommendedIds.has(offerIdKey(offer)) ? "encaja en simulacion" : null
      ].filter(Boolean).join(" · ")
    };
  }).sort((a, b) => b.priority - a.priority);
};

const assistantPlanSnapshot = () => {
  const operations = state.biwengerOperations || {};
  const offers = operations.offers || [];
  const myOffers = activeOwnBidOffers(offers);
  const incoming = activeIncomingOffers(offers);
  const rawBalance = operations.finance?.balance ?? state.finance.balance;
  const balance = rawBalance === null || rawBalance === undefined || rawBalance === "" ? null : Number(rawBalance);
  const roundReward = estimatedRoundReward();
  const bids = assistantBidRows();
  const offerRows = assistantOfferRows(incoming, myOffers, roundReward.amount);
  const recommendedOfferAmount = offerRows
    .filter((row) => row.action === "Aceptar")
    .reduce((sum, row) => sum + moneyAmount(row.amount), 0);
  const allOfferAmount = bestIncomingOffersByPlayer(incoming).reduce((sum, offer) => sum + moneyAmount(offer.amount), 0);
  const saleContext = {
    baseBalance: balance,
    roundRewardAmount: roundReward.amount,
    balanceAfterRoundAndOffers: Number.isFinite(balance)
      ? balance + roundReward.amount + recommendedOfferAmount
      : null
  };
  const sales = assistantSaleRows(assistantTeamPlayers(), saleContext);
  const salePotential = sales
    .filter((row) => row.sale.action !== "Mantener" && !row.existingSale)
    .reduce((sum, row) => sum + Number(row.sale.suggestedPrice || 0), 0);
  const bidDelta = bids.reduce((sum, row) => sum + Number(row.delta || 0), 0);
  const bidWinCost = bids.reduce((sum, row) => sum + moneyAmount(row.amount), 0);
  const committedNow = myOffers.reduce((sum, offer) => sum + moneyAmount(offer.amount), 0);
  return {
    operations,
    offers,
    myOffers,
    incoming,
    bids,
    sales,
    offerRows,
    roundReward,
    balance,
    committedNow,
    bidDelta,
    bidWinCost,
    allOfferAmount,
    recommendedOfferAmount,
    salePotential,
    balanceAfterAllOffers: Number.isFinite(balance) ? balance + allOfferAmount : null,
    balanceAfterRecommendedOffers: Number.isFinite(balance) ? balance + recommendedOfferAmount : null,
    balanceAfterRound: Number.isFinite(balance) ? balance + roundReward.amount : null,
    balanceAfterRecommendedOffersAndRound: Number.isFinite(balance) ? balance + recommendedOfferAmount + roundReward.amount : null,
    planBalance: Number.isFinite(balance) ? balance - bidWinCost + recommendedOfferAmount + salePotential + roundReward.amount : null,
    projectedWithSales: Number.isFinite(balance) ? balance + recommendedOfferAmount + salePotential + roundReward.amount : null
  };
};

const DAILY_PLAN_CONFIG = {
  conservative: { label: "Conservador", maxBids: 2, minBidPriority: 72, minSaleScore: 70, bidMode: "recommended" },
  balanced: { label: "Equilibrado", maxBids: 4, minBidPriority: 62, minSaleScore: 58, bidMode: "balanced" },
  aggressive: { label: "Agresivo", maxBids: 6, minBidPriority: 56, minSaleScore: 54, bidMode: "aggressive" }
};

const playerDataReliability = (player = {}) => {
  const confidence = analysisConfidence(player);
  const fantasyStarter = Number(player.sourceSummary?.fantasy?.nextStarterProbability);
  const starter = Number(player.starter);
  const starterGap = Number.isFinite(fantasyStarter) && Number.isFinite(starter) ? Math.abs(fantasyStarter - starter) : 0;
  const fantasyHealth = String(player.sourceSummary?.fantasy?.health?.status || "");
  const health = String(player.health?.status || "");
  const conflicts = [];
  if (starterGap >= 24) conflicts.push(`titularidad difiere ${Math.round(starterGap)} puntos`);
  if (fantasyHealth && health && fantasyHealth !== "unknown" && health !== "unknown" && fantasyHealth !== health) conflicts.push("estado físico discrepante");
  const timestamps = [
    player.sourceUpdatedAt,
    player.updatedAt,
    player.sourceSummary?.updatedAt,
    player.sourceSummary?.fantasy?.updatedAt
  ].map((value) => new Date(value || 0).getTime()).filter((value) => Number.isFinite(value) && value > 0);
  const newest = timestamps.length ? Math.max(...timestamps) : null;
  const ageHours = newest ? Math.max(0, (Date.now() - newest) / 3600000) : null;
  const freshness = ageHours === null ? "sin hora" : ageHours <= 24 ? "hoy" : ageHours <= 72 ? "reciente" : "antiguo";
  const expected = Number(player.marketIntelligence?.expectedPoints);
  const uncertainty = Math.max(0.8, (100 - confidence.score) / 13 + conflicts.length * 0.7);
  return {
    ...confidence,
    conflicts,
    freshness,
    ageHours,
    expectedPoints: Number.isFinite(expected) ? expected : null,
    pointsLow: Number.isFinite(expected) ? Math.max(0, Math.round((expected - uncertainty) * 10) / 10) : null,
    pointsHigh: Number.isFinite(expected) ? Math.round((expected + uncertainty) * 10) / 10 : null
  };
};

const dailyLineupActions = () => {
  const alerts = buildTeamAlerts().filter((alert) => alert.inLineup);
  const selectedIds = new Set((state.editableLineup?.playerIds || []).map(String));
  const candidates = teamPlayersWithLineupScore();
  return alerts.map((alert) => {
    const replacement = candidates
      .filter((player) => player.position === alert.player.position && !selectedIds.has(String(player.id)))
      .filter((player) => !["injured", "suspended"].includes(player.health?.status))
      .sort((a, b) => b.lineupScore - a.lineupScore)[0] || null;
    return {
      id: `lineup:${alert.id}`,
      type: "lineup",
      player: alert.player,
      priority: alert.priority + 20,
      title: replacement ? `Sustituye a ${alert.player.name} por ${replacement.name}` : `Revisa a ${alert.player.name} en el once`,
      reason: `${alert.title}. ${replacement ? `Alternativa ${replacement.lineupScore}/100 para el once.` : "No hay sustituto claro en su posición."}`,
      amount: null,
      confidence: 92,
      executable: true,
      replacementId: replacement?.id || null
    };
  });
};

const selectScenarioBids = (mode, candidates = assistantBidCandidates()) => {
  const config = DAILY_PLAN_CONFIG[mode] || DAILY_PLAN_CONFIG.balanced;
  const budget = assistantBidBudget();
  let remaining = budget;
  const selected = [];
  candidates.forEach((row) => {
    if (selected.length >= config.maxBids || row.priority < config.minBidPriority) return;
    const amount = config.bidMode === "aggressive"
      ? row.plan.aggressiveBid
      : config.bidMode === "recommended"
        ? row.plan.recommendedBid
        : row.amount;
    const delta = row.plan.hasOwnBid ? Math.max(0, amount - Number(row.plan.ownBidAmount || 0)) : amount;
    if (delta <= 0 || (Number.isFinite(remaining) && delta > remaining)) return;
    selected.push({ ...row, amount, delta });
    if (Number.isFinite(remaining)) remaining -= delta;
  });
  selected.meta = { budget, remaining, used: selected.reduce((sum, row) => sum + row.delta, 0) };
  return selected;
};

const dailyRivalInsights = (players = []) => {
  const contested = [...players]
    .filter((player) => Number(player.bidCount || player.rivalBidCount || 0) > 0)
    .sort((a, b) => Number(b.bidCount || b.rivalBidCount || 0) - Number(a.bidCount || a.rivalBidCount || 0))[0];
  const rivalSales = players.filter((player) => marketSellerInfo(player).type === "rival");
  const sellers = new Map();
  rivalSales.forEach((player) => {
    const seller = marketSellerInfo(player).name || "Rival";
    sellers.set(seller, (sellers.get(seller) || 0) + 1);
  });
  const activeSeller = [...sellers.entries()].sort((a, b) => b[1] - a[1])[0];
  const standings = (state.leagueOverview?.standings || []).filter((row) => !row.isMe);
  const insights = [];
  const topProfile = Object.values(state.rivalProfiles || {}).sort((a, b) => Number(b.threat || 0) - Number(a.threat || 0))[0];
  if (topProfile) insights.push({ title: `Amenaza: ${topProfile.name}`, text: `${topProfile.threat}/100. Su necesidad probable es ${POSITION_NAMES[topProfile.weakestPosition] || topProfile.weakestPosition || "sin definir"}; anticipa competencia en esa posición.` });
  if (contested) insights.push({ title: "Demanda visible", text: `${contested.name} concentra ${Number(contested.bidCount || contested.rivalBidCount || 0)} puja(s). No superes el tope racional por presión.` });
  if (activeSeller) insights.push({ title: "Rival vendedor", text: `${activeSeller[0]} tiene ${activeSeller[1]} jugador(es) en venta; puede estar buscando liquidez.` });
  if (state.rivalTeam?.players?.length) {
    const weak = teamNeedPositions().map((item) => item.position).slice(0, 2).join(" y ");
    insights.push({ title: "Plantilla rival cargada", text: `${state.rivalTeam.name || "El rival"} tiene ${state.rivalTeam.players.length} jugadores visibles. Vigila competencia por ${weak || "tus posiciones débiles"}.` });
  } else if (standings.length) {
    insights.push({ title: "Contexto de liga", text: `${standings.length} rivales disponibles. Abre Liga para perfilar una plantilla concreta.` });
  }
  return insights.slice(0, 3);
};

const dailyScenarioSnapshot = (mode = state.dailyPlanMode, marketPlayers = null, shared = {}) => {
  const config = DAILY_PLAN_CONFIG[mode] || DAILY_PLAN_CONFIG.balanced;
  const base = shared.base || assistantPlanSnapshot();
  const bids = selectScenarioBids(mode, shared.bidCandidates || assistantBidCandidates());
  const saleContext = {
    baseBalance: base.balance,
    roundRewardAmount: base.roundReward.amount,
    balanceAfterRoundAndOffers: base.balanceAfterRecommendedOffersAndRound
  };
  const saleLimit = mode === "conservative" ? 2 : mode === "balanced" ? 4 : 6;
  const sales = (shared.saleRows || assistantSaleRows(assistantTeamPlayers(), saleContext))
    .filter((row) => row.sale.score >= config.minSaleScore && !row.existingSale)
    .slice(0, saleLimit);
  const offers = base.offerRows.filter((row) => row.action === "Aceptar" || (mode !== "aggressive" && row.action === "Rechazar"));
  const acceptedIncome = offers.filter((row) => row.action === "Aceptar").reduce((sum, row) => sum + row.amount, 0);
  const saleIncome = sales.reduce((sum, row) => sum + row.sale.suggestedPrice, 0);
  const bidCost = bids.reduce((sum, row) => sum + Math.max(0, row.amount - Math.max(0, Number(playerOwnBidAmount(row.player) || 0))), 0);
  const projectedBalance = Number.isFinite(base.balance)
    ? base.balance - activeBidCommitmentTotal() - bidCost
    : null;
  const analyzedMarket = marketPlayers || shared.analyzedMarket || assistantMarketPlayers();
  const actions = [
    ...dailyLineupActions(),
    ...bids.map((row) => ({
      id: `bid:${row.player.biwengerPlayerId || row.player.id}`,
      type: "bid",
      player: row.player,
      priority: row.priority,
      title: `${row.action} por ${row.player.name}`,
      reason: `${row.reason}. Tope racional ${formatFinanceMoney(row.plan.rationalMax)}.`,
      amount: row.amount,
      confidence: playerDataReliability(row.player).score,
      executable: state.biwenger.connected && Boolean(row.player.biwengerPlayerId),
      ownerId: Number(row.player.marketOwnerId || 0)
    })),
    ...sales.map((row) => ({
      id: `sale:${row.player.biwengerPlayerId || row.player.id}`,
      type: "sale",
      player: row.player,
      priority: row.sale.score,
      title: `${row.sale.action}: ${row.player.name}`,
      reason: row.sale.reason,
      amount: row.sale.suggestedPrice,
      confidence: playerDataReliability(row.player).score,
      executable: state.biwenger.connected && Boolean(row.player.biwengerPlayerId)
    })),
    ...offers.map((row) => {
      const player = operationPlayerData(row.offer);
      return {
        id: `offer:${row.offer.offerId}:${row.action}`,
        type: "offer",
        player,
        priority: row.priority,
        title: `${row.action} oferta por ${player.name}`,
        reason: row.reason,
        amount: row.amount,
        confidence: Math.round(Math.max(45, 100 - row.metrics.cost)),
        executable: state.biwenger.connected && Boolean(row.offer.offerId),
        offerId: Number(row.offer.offerId),
        offerStatus: row.action === "Aceptar" ? "accepted" : "rejected"
      };
    })
  ].sort((a, b) => b.priority - a.priority).slice(0, 7);
  const reliabilityRows = [...analyzedMarket, ...state.teamPlayers.map(playerForCompetition)];
  const lineupPlayers = state.editableLineup?.playerIds?.length
    ? resolvedEditableLineup().selected
    : (calculateBestLineup()?.selected || []);
  const expectedLineupPoints = Math.round(lineupPlayers.reduce((sum, player) => {
    const system = systemScore(player, state.scoring);
    const intelligence = player.marketIntelligence || marketIntelligenceForPlayer(player, system, player.priceScore || 50, player.squadFitScore || squadFitScore(player));
    return sum + Number(intelligence.expectedPoints || 0);
  }, 0) * 10) / 10;
  const confidence = reliabilityRows.length
    ? Math.round(reliabilityRows.reduce((sum, player) => sum + analysisConfidence(player).score, 0) / reliabilityRows.length)
    : 0;
  return {
    mode,
    config,
    base,
    bids,
    sales,
    offers,
    actions,
    bidCost,
    saleIncome,
    acceptedIncome,
    projectedBalance,
    conditionalBalance: Number.isFinite(projectedBalance) ? projectedBalance + base.roundReward.amount + acceptedIncome + saleIncome : null,
    expectedLineupPoints,
    confidence,
    rivalInsights: dailyRivalInsights(analyzedMarket)
  };
};

const dailyPlanSnapshot = (marketPlayers = null) => {
  const base = assistantPlanSnapshot();
  const bidCandidates = assistantBidCandidates();
  const analyzedMarket = marketPlayers || assistantMarketPlayers();
  const saleContext = {
    baseBalance: base.balance,
    roundRewardAmount: base.roundReward.amount,
    balanceAfterRoundAndOffers: base.balanceAfterRecommendedOffersAndRound
  };
  const shared = { base, bidCandidates, analyzedMarket, saleRows: assistantSaleRows(assistantTeamPlayers(), saleContext) };
  const scenarios = Object.keys(DAILY_PLAN_CONFIG).map((mode) => dailyScenarioSnapshot(mode, analyzedMarket, shared));
  const selectedMode = state.dailyPlanMode || state.preferences.planMode || "balanced";
  return {
    selected: scenarios.find((scenario) => scenario.mode === selectedMode) || scenarios[1],
    scenarios
  };
};

const recordDailyActionFeedback = (action, useful) => {
  const rows = readJsonStorage(DAILY_FEEDBACK_KEY, []);
  rows.push({
    leagueId: String(state.activeLeagueId || "local"),
    actionId: action.id,
    actionType: action.type,
    playerId: String(action.player?.biwengerPlayerId || action.player?.id || ""),
    position: String(action.player?.position || ""),
    useful: Boolean(useful),
    createdAt: new Date().toISOString()
  });
  writeJsonStorage(DAILY_FEEDBACK_KEY, rows.slice(-240));
};

const renderDailyPlan = (marketPlayers = null) => {
  if (shouldSkipComponentRender("daily-plan", "market")) return;
  const metrics = qs("#daily-plan-metrics");
  const actionsTarget = qs("#daily-plan-actions");
  const scenariosTarget = qs("#daily-plan-scenarios");
  const rivalsTarget = qs("#daily-rival-intel");
  const status = qs("#daily-plan-status");
  if (!metrics || !actionsTarget || !scenariosTarget || !rivalsTarget || !status) return;
  state.dailyPlanMode = state.preferences.planMode || state.dailyPlanMode || "balanced";
  const snapshot = dailyPlanSnapshot(marketPlayers);
  const plan = snapshot.selected;
  qsa("[data-plan-mode]").forEach((button) => button.classList.toggle("active", button.dataset.planMode === plan.mode));
  const lastSync = state.autoSync.lastAt ? new Date(state.autoSync.lastAt) : null;
  status.textContent = state.autoSync.running
    ? "Sincronizando mercado, equipo, fuentes y operaciones..."
    : lastSync && !Number.isNaN(lastSync.getTime())
      ? `Datos revisados ${lastSync.toLocaleString("es-ES", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" })}.`
      : "Plan calculado con los últimos datos guardados.";
  metrics.innerHTML = [
    ["Saldo actual", formatFinanceMoney(plan.base.balance), plan.base.balance < 0 ? "negative" : "positive", "Biwenger"],
    ["Saldo sin ingresos pendientes", formatFinanceMoney(plan.projectedBalance), plan.projectedBalance < 0 ? "negative" : "positive", `${plan.config.label}`],
    ["Acciones", String(plan.actions.length), "", `${plan.bids.length} pujas · ${plan.sales.length} ventas`],
    ["Once esperado", `${plan.expectedLineupPoints} pts`, "", "estimación próxima jornada"],
    ["Fuentes", `${plan.confidence}/100`, plan.confidence >= 70 ? "positive" : "", "confianza media"],
    ["Ingresos condicionados", formatFinanceMoney(plan.base.roundReward.amount + plan.acceptedIncome + plan.saleIncome), plan.base.roundReward.amount > 0 ? "positive" : "", "ventas, ofertas y primas pendientes"]
  ].map(([label, value, className, detail]) => `
    <div class="daily-plan-metric"><span>${escapeHtml(label)}</span><strong class="${className}">${escapeHtml(value)}</strong><small>${escapeHtml(detail || "")}</small></div>
  `).join("");

  actionsTarget.innerHTML = plan.actions.length ? plan.actions.map((action) => {
    const reliability = action.player ? playerDataReliability(action.player) : { score: action.confidence, label: "Media", conflicts: [], expectedPoints: null };
    const expectedRange = reliability.expectedPoints === null
      ? ""
      : `${reliability.pointsLow}-${reliability.pointsHigh} pts esperados`;
    const conflict = reliability.conflicts?.length ? ` · ${reliability.conflicts[0]}` : "";
    return `
      <article class="daily-plan-action ${action.type}" data-daily-action="${escapeHtml(action.id)}">
        <div class="daily-plan-action-main">
          ${action.player ? renderPlayerMedia(action.player, "sm") : ""}
          <div class="daily-plan-action-copy">
            <strong>${escapeHtml(action.title)}</strong>
            <small>${escapeHtml(action.reason)}</small><small>${escapeHtml(decisionEvidence(action))} ${action.player ? renderProfileLink(action.player) : ""}</small>
            <div class="daily-plan-action-meta">
              ${action.player ? renderPositionBadge(action.player.position) : ""}
              ${action.player ? renderScoringBadge(action.player) : ""}
              ${action.player ? renderRecentFormDots(action.player) : ""}
              ${action.amount ? `<span class="daily-confidence">${formatFinanceMoney(action.amount)}</span>` : ""}
              <span class="daily-confidence ${reliability.score < 55 ? "low" : ""}">Conf. ${Math.round(reliability.score)}/100</span>
              ${expectedRange ? `<span class="daily-confidence">${escapeHtml(expectedRange)}</span>` : ""}
              ${conflict ? `<span class="daily-confidence low">${escapeHtml(conflict.replace(/^ · /, ""))}</span>` : ""}
            </div>
          </div>
        </div>
        <div class="daily-action-controls">
          <button class="icon-button daily-feedback" type="button" data-action-id="${escapeHtml(action.id)}" data-useful="1" title="Esta recomendación me resulta útil" aria-label="Marcar recomendación útil">+</button>
          <button class="icon-button daily-feedback" type="button" data-action-id="${escapeHtml(action.id)}" data-useful="0" title="No quiero recomendaciones como esta" aria-label="Descartar recomendación">−</button>
          <button class="${action.type === "lineup" ? "ghost-button" : "primary-button"} execute-daily-action" type="button" data-action-id="${escapeHtml(action.id)}" ${action.executable ? "" : "disabled"}>${action.type === "lineup" ? "Corregir" : "Ejecutar"}</button>
        </div>
      </article>
    `;
  }).join("") : `<p class="muted-empty compact">No hay acciones urgentes. Mantén el equipo y evita pujar por inercia.</p>`;

  scenariosTarget.innerHTML = snapshot.scenarios.map((scenario) => `
    <button class="daily-scenario ${scenario.mode === plan.mode ? "active" : ""}" type="button" data-scenario-mode="${scenario.mode}">
      <header><strong>${escapeHtml(scenario.config.label)}</strong><b class="${scenario.projectedBalance < 0 ? "negative" : "positive"}">${formatFinanceMoney(scenario.projectedBalance)}</b></header>
      <span>${scenario.bids.length} pujas · ${scenario.sales.length} ventas · ${scenario.offers.filter((row) => row.action === "Aceptar").length} ofertas</span>
      <small>Coste de fichajes ${formatFinanceMoney(scenario.bidCost)} · Con ingresos pendientes: ${formatFinanceMoney(scenario.conditionalBalance)}</small>
    </button>
  `).join("");
  rivalsTarget.innerHTML = plan.rivalInsights.length ? plan.rivalInsights.map((insight) => `
    <div class="daily-rival-insight"><header><strong>${escapeHtml(insight.title)}</strong></header><span>${escapeHtml(insight.text)}</span></div>
  `).join("") : `<div class="daily-rival-insight"><span>Actualiza Liga para incorporar hábitos y presión visible de los rivales.</span></div>`;

  qsa("[data-scenario-mode]").forEach((button) => button.addEventListener("click", () => {
    state.dailyPlanMode = button.dataset.scenarioMode;
    state.preferences.planMode = state.dailyPlanMode;
    persistLeagueSettings();
    renderDailyPlan(marketPlayers);
  }));
  actionsTarget.querySelectorAll(".daily-feedback").forEach((button) => button.addEventListener("click", () => {
    const action = plan.actions.find((item) => item.id === button.dataset.actionId);
    if (!action) return;
    const useful = button.dataset.useful === "1";
    recordDailyActionFeedback(action, useful);
    button.classList.add("active");
    status.textContent = useful ? "Preferencia aprendida para próximas recomendaciones." : "Esta recomendación perderá peso en próximos planes.";
  }));
  actionsTarget.querySelectorAll(".execute-daily-action").forEach((button) => button.addEventListener("click", () => executeDailyPlanAction(button.dataset.actionId)));
};

const renderDailyPlanIfVisible = () => {
  if (!isViewActive("market") || !shouldShowSportDirector()) return;
  renderDailyPlan(filteredPlayers());
};

const executeDailyPlanAction = async (actionId) => {
  const action = dailyPlanSnapshot().selected.actions.find((item) => item.id === actionId);
  if (!action) return;
  if (action.type === "lineup") {
    if (action.replacementId && state.editableLineup?.playerIds) {
      state.editableLineup.playerIds = state.editableLineup.playerIds.map((id) => String(id) === String(action.player.id) ? action.replacementId : id);
      renderLineup();
      await saveActiveLeague();
    }
    openView("team");
    window.requestAnimationFrame(() => qs("#lineup-output")?.scrollIntoView({ behavior: "smooth", block: "start" }));
    return;
  }
  if (!state.biwenger.connected) {
    setOcrStatus("Conecta Biwenger desde Ajustes para ejecutar esta decisión.", "error");
    openView("settings");
    return;
  }
  const confirmation = action.type === "bid"
    ? `Enviar puja de ${formatFinanceMoney(action.amount)} por ${action.player.name}?`
    : action.type === "sale"
      ? `Poner a ${action.player.name} en venta por ${formatFinanceMoney(action.amount)}?`
      : `${action.offerStatus === "accepted" ? "Aceptar" : "Rechazar"} la oferta de ${formatFinanceMoney(action.amount)} por ${action.player.name}?`;
  if (!window.confirm(confirmation)) return;
  const status = qs("#daily-plan-status");
  if (status) status.textContent = `Ejecutando: ${action.title}...`;
  try {
    if (action.type === "bid") {
      await postBiwengerAssistantAction("/api/biwenger/bid", { playerId: Number(action.player.biwengerPlayerId), amount: action.amount, toUserId: action.ownerId });
    } else if (action.type === "sale") {
      await postBiwengerAssistantAction("/api/biwenger/sale", { playerId: Number(action.player.biwengerPlayerId), price: action.amount });
    } else if (action.type === "offer") {
      await postBiwengerAssistantAction("/api/biwenger/offer-status", { offerId: action.offerId, status: action.offerStatus });
    }
    recordDailyActionFeedback(action, true);
    await loadBiwengerOperations(false);
    await refreshBiwengerStatus(`${action.title}: acción confirmada por Biwenger.`);
    renderFinance();
    renderTable();
    renderTeam();
    await saveActiveLeague();
  } catch (error) {
    setOcrStatus(error.message || "No se pudo ejecutar la decisión.", "error");
    if (status) status.textContent = error.message || "La acción no se pudo completar.";
  }
};

const renderAssistantPlayerRow = (player, meta = "") => {
  const marketPrice = playerCurrentMarketPrice(player);
  return `
    <div class="assistant-player">
      ${renderPlayerMedia(player, "sm")}
      <div>
        <div class="player-name-line"><strong>${escapeHtml(player.name)}</strong>${renderRecentFormDots(player)}</div>
        <div class="assistant-player-meta">
          ${renderPositionBadge(player.position)}
          ${renderScoringBadge(player)}
          ${player.team ? `<span class="assistant-meta-text">${escapeHtml(player.team)}</span>` : ""}
          <span class="assistant-meta-text">Valor ${marketPrice ? formatFinanceMoney(marketPrice) : "S/D"}</span>
          ${meta ? `<span class="assistant-meta-text">${escapeHtml(meta)}</span>` : ""}
        </div>
      </div>
    </div>
  `;
};

const targetPlayerKey = (player) => favoritePlayerKey(player);

const analyzeTargetPlayerWithoutCurrentCashLimit = (player, marketPlayers) => {
  const originalFinance = state.finance;
  const originalOperations = state.biwengerOperations;
  state.finance = { ...state.finance, balance: 1_000_000_000_000, maximumBid: 1_000_000_000_000 };
  if (originalOperations) {
    state.biwengerOperations = {
      ...originalOperations,
      finance: { ...(originalOperations.finance || {}), balance: 1_000_000_000_000, maximumBid: 1_000_000_000_000 }
    };
  }
  try {
    return analyzePlayer(playerForCompetition(player), marketPlayers);
  } finally {
    state.finance = originalFinance;
    state.biwengerOperations = originalOperations;
  }
};

const targetMarketPlayers = () => {
  const competitionPlayers = state.players.map(playerForCompetition);
  return competitionPlayers
    .map((player) => analyzeTargetPlayerWithoutCurrentCashLimit(player, competitionPlayers))
    .filter((player) => !playerIsAlreadyInTeam(player))
    .sort(compareMarketRecommendations);
};

const targetBidForPlayer = (player) => {
  const price = playerCurrentMarketPrice(player);
  const decision = player.marketDecision || {};
  const demand = Math.max(0, Number(player.bidCount || 0), Number(player.rivalBidCount || 0));
  const base = Math.max(price, Number(decision.recommendedBid || 0));
  const rationalLimit = Math.max(base, Number(decision.reasonableLimit || player.maxBid || base));
  const contested = demand >= 2 && Number(player.recommendation || 0) >= 76;
  const target = contested ? roundBidAmount(base * (1 + Math.min(0.06, demand * 0.015))) : base;
  return {
    amount: Math.min(Math.max(price, target), rationalLimit || target),
    limit: rationalLimit,
    contested
  };
};

const targetSaleLiquidity = (player) => {
  const playerId = Number(player?.biwengerPlayerId || 0);
  const offers = bestIncomingOffersByPlayer(activeIncomingOffers())
    .filter((offer) => Number(offer.playerId || 0) === playerId)
    .sort((left, right) => moneyAmount(right.amount) - moneyAmount(left.amount));
  const offerAmount = moneyAmount(offers[0]?.amount);
  const marketValue = teamPlayerBiwengerValue(player);
  return {
    amount: Math.max(marketValue, offerAmount),
    source: offerAmount >= marketValue && offerAmount > 0 ? "oferta recibida" : "valor de mercado"
  };
};

const targetPlanKeepsValidLineup = (soldPlayers, targetPlayers) => {
  const soldKeys = new Set(soldPlayers.map((player) => String(player.biwengerPlayerId || player.id || "")));
  const remaining = state.teamPlayers
    .filter((player) => player.position !== "ENT")
    .filter((player) => !soldKeys.has(String(player.biwengerPlayerId || player.id || "")));
  const incoming = targetPlayers.filter((player) => player.position !== "ENT");
  const finalPlayers = [...remaining, ...incoming];
  if (finalPlayers.length < 11) return false;
  const byPosition = finalPlayers.reduce((counts, player) => {
    const position = player.position || "MC";
    counts[position] = (counts[position] || 0) + 1;
    return counts;
  }, {});
  return FORMATIONS.some((formation) => Object.entries(formation.slots)
    .every(([position, needed]) => (byPosition[position] || 0) >= needed));
};

const targetAcquisitionPlan = (selectedIds = state.targetPlayerIds) => {
  const market = targetMarketPlayers();
  const selected = [...new Set((selectedIds || []).map(String).filter(Boolean))]
    .map((id) => market.find((player) => targetPlayerKey(player) === id))
    .filter(Boolean)
    .slice(0, 2);
  if (!selected.length) return { status: "empty", market, selected: [] };

  const targetRows = selected.map((player) => ({ player, bid: targetBidForPlayer(player) }));
  const rejectedTargets = targetRows.filter(({ player, bid }) => (
    !["buy", "limited"].includes(player.marketDecision?.type)
    || Number(player.recommendation || 0) < 64
    || bid.amount <= 0
    || player.recentForm?.noRecentMinutes
    || ["injured", "suspended"].includes(String(player.health?.status || "").toLowerCase())
  ));
  const totalCost = targetRows.reduce((sum, row) => sum + Number(row.bid.amount || 0), 0);
  const rawBalance = state.biwengerOperations?.finance?.balance ?? state.finance.balance;
  const balance = rawBalance === null || rawBalance === undefined || rawBalance === "" ? null : Number(rawBalance);
  const selectedOwnBidTotal = targetRows.reduce((sum, row) => sum + Number(playerOwnBidAmount(row.player) || 0), 0);
  const otherCommitments = Math.max(0, activeBidCommitmentTotal() - selectedOwnBidTotal);
  const available = Number.isFinite(balance) ? balance - otherCommitments : null;
  const shortfall = Number.isFinite(available) ? Math.max(0, totalCost - available) : null;
  if (rejectedTargets.length) {
    return { status: "not-worth", market, selected, targetRows, rejectedTargets, totalCost, balance, available, shortfall, sales: [] };
  }
  if (!Number.isFinite(balance)) {
    return { status: "no-balance", market, selected, targetRows, totalCost, balance: null, available: null, shortfall: null, sales: [] };
  }
  if (shortfall <= 0) {
    return { status: "cash", market, selected, targetRows, totalCost, balance, available, shortfall: 0, sales: [], projectedBalance: available - totalCost };
  }

  const team = assistantTeamPlayers();
  const candidates = team
    .filter((player) => player.position !== "ENT")
    .map((player) => {
      const sale = saleUrgencyForPlayer(player, { baseBalance: balance, balanceAfterRoundAndOffers: balance });
      const liquidity = targetSaleLiquidity(player);
      const hotPenalty = sale.recent?.hot ? 18 : 0;
      const sportingCost = Math.max(1, Number(sale.quality || 50) - Number(sale.score || 0) * 0.35 + hotPenalty);
      return { player, sale, liquidity, sportingCost };
    })
    .filter((row) => row.liquidity.amount > 0 && !row.sale.reason.includes("jornada en curso"))
    .sort((left, right) => left.sportingCost / left.liquidity.amount - right.sportingCost / right.liquidity.amount)
    .slice(0, 16);

  let best = null;
  const totalMasks = 1 << candidates.length;
  for (let mask = 1; mask < totalMasks; mask += 1) {
    let count = 0;
    let proceeds = 0;
    let sportingCost = 0;
    const rows = [];
    for (let index = 0; index < candidates.length; index += 1) {
      if (!(mask & (1 << index))) continue;
      count += 1;
      if (count > 5) break;
      const row = candidates[index];
      rows.push(row);
      proceeds += row.liquidity.amount;
      sportingCost += row.sportingCost;
    }
    if (count > 5 || proceeds < shortfall) continue;
    if (!targetPlanKeepsValidLineup(rows.map((row) => row.player), selected)) continue;
    const excess = proceeds - shortfall;
    const rank = sportingCost * 1_000_000 + count * 180_000 + excess * 0.004;
    if (!best || rank < best.rank) best = { rows, proceeds, sportingCost, rank };
  }
  if (!best) {
    return { status: "no-safe-sales", market, selected, targetRows, totalCost, balance, available, shortfall, sales: [] };
  }
  const targetAverage = targetRows.reduce((sum, row) => sum + Number(row.player.recommendation || 0), 0) / targetRows.length;
  const saleAverage = best.rows.reduce((sum, row) => sum + Number(row.sale.quality || 0), 0) / best.rows.length;
  const extraSalePenalty = Math.max(0, best.rows.length - targetRows.length) * 7;
  const sportingGain = Math.round(targetAverage - saleAverage - extraSalePenalty);
  const worthIt = sportingGain >= 4 && best.rows.every((row) => !row.sale.recent?.hot || row.sale.score >= 70);
  return {
    status: worthIt ? "sell" : "sales-not-worth",
    market,
    selected,
    targetRows,
    totalCost,
    balance,
    available,
    shortfall,
    sales: best.rows,
    saleProceeds: best.proceeds,
    projectedBalance: available + best.proceeds - totalCost,
    sportingGain,
    targetAverage: Math.round(targetAverage),
    saleAverage: Math.round(saleAverage)
  };
};

const renderTargetPlayerSelectors = (market = targetMarketPlayers()) => {
  const first = qs("#target-player-one");
  const second = qs("#target-player-two");
  if (!first || !second) return;
  const selected = [...new Set(state.targetPlayerIds.map(String).filter(Boolean))].slice(0, 2);
  const optionMarkup = market.map((player) => `<option value="${escapeHtml(targetPlayerKey(player))}">${escapeHtml(player.name)} · ${escapeHtml(player.position)} · ${escapeHtml(formatFinanceMoney(playerCurrentMarketPrice(player)))}</option>`).join("");
  first.innerHTML = `<option value="">Selecciona un jugador</option>${optionMarkup}`;
  second.innerHTML = `<option value="">Ninguno</option>${optionMarkup}`;
  first.value = selected[0] || "";
  second.value = selected[1] || "";
  [...first.options].forEach((option) => { option.disabled = Boolean(option.value && option.value === second.value); });
  [...second.options].forEach((option) => { option.disabled = Boolean(option.value && option.value === first.value); });
};

const renderTargetPlayerPlan = () => {
  const target = qs("#target-player-plan");
  if (!target) return;
  const plan = targetAcquisitionPlan();
  renderTargetPlayerSelectors(plan.market);
  if (plan.status === "empty") {
    target.innerHTML = `<p class="muted-empty">Selecciona uno o dos jugadores del mercado para calcular el plan.</p>`;
    return;
  }
  const targetCards = plan.targetRows.map((row) => `
    <article class="target-player-card">
      ${renderAssistantPlayerRow(row.player, `${row.player.recommendation}/100 recomendación`)}
      <div class="target-player-numbers">
        <span>Puja objetivo <strong>${formatFinanceMoney(row.bid.amount)}</strong></span>
        <span>Tope racional <strong>${formatFinanceMoney(row.bid.limit)}</strong></span>
      </div>
      <small>${escapeHtml(row.player.marketDecision?.summary || "Objetivo analizado por rendimiento, encaje y riesgo.")}</small>
    </article>
  `).join("");
  const summary = `
    <div class="target-plan-metrics">
      <div><span>Coste previsto</span><strong>${formatFinanceMoney(plan.totalCost)}</strong></div>
      <div><span>Saldo utilizable</span><strong class="${plan.available < 0 ? "negative" : "positive"}">${Number.isFinite(plan.available) ? formatFinanceMoney(plan.available) : "S/D"}</strong></div>
      <div><span>Liquidez necesaria</span><strong class="${plan.shortfall > 0 ? "negative" : "positive"}">${Number.isFinite(plan.shortfall) ? formatFinanceMoney(plan.shortfall) : "S/D"}</strong></div>
      <div><span>Saldo final estimado</span><strong class="${plan.projectedBalance < 0 ? "negative" : "positive"}">${Number.isFinite(plan.projectedBalance) ? formatFinanceMoney(plan.projectedBalance) : "S/D"}</strong></div>
    </div>`;
  let verdict = "";
  if (plan.status === "not-worth") {
    const names = plan.rejectedTargets.map((row) => row.player.name).join(" y ");
    verdict = `<div class="target-verdict warning"><strong>No te aconsejo acometer este fichaje ahora.</strong><p>${escapeHtml(names)} no supera el filtro mínimo de rendimiento, disponibilidad y riesgo. No merece vender jugadores para financiarlo.</p></div>`;
  } else if (plan.status === "no-balance") {
    verdict = `<div class="target-verdict warning"><strong>Falta el saldo real.</strong><p>Actualiza Biwenger para calcular si necesitas vender y cuánto.</p></div>`;
  } else if (plan.status === "cash") {
    verdict = `<div class="target-verdict success"><strong>Puedes intentarlo sin vender.</strong><p>El saldo disponible cubre las pujas objetivo y respeta las demás pujas activas.</p></div>`;
  } else if (plan.status === "no-safe-sales") {
    verdict = `<div class="target-verdict warning"><strong>No hay una venta segura que lo haga viable.</strong><p>Las ventas necesarias dejarían la plantilla corta o sin una formación válida. No te aconsejo forzar el fichaje.</p></div>`;
  } else if (plan.status === "sales-not-worth") {
    verdict = `<div class="target-verdict warning"><strong>Financieramente posible, pero deportivamente no compensa.</strong><p>La mejora estimada es ${plan.sportingGain >= 0 ? "+" : ""}${plan.sportingGain} puntos: venderías una parte de la plantilla demasiado valiosa para estos objetivos.</p></div>`;
  } else {
    verdict = `<div class="target-verdict success"><strong>El plan sí compensa.</strong><p>La mejora deportiva estimada es +${plan.sportingGain} y las ventas conservan un once válido.</p></div>`;
  }
  const saleRows = plan.sales?.length ? `
    <section class="target-sales-plan">
      <header><strong>${plan.status === "sell" ? "Ventas aconsejadas" : "Ventas que harían falta (no aconsejadas)"}</strong><small>Ingresos estimados: ${formatFinanceMoney(plan.saleProceeds)}</small></header>
      ${plan.sales.map((row) => `
        <div class="target-sale-row">
          ${renderAssistantPlayerRow(row.player, `${row.sale.quality}/100 nivel de once`)}
          <div><strong>${formatFinanceMoney(row.liquidity.amount)}</strong><small>${escapeHtml(row.liquidity.source)} · ${escapeHtml(row.sale.reason)}</small></div>
        </div>
      `).join("")}
    </section>` : "";
  target.innerHTML = `<div class="target-player-selection">${targetCards}</div>${summary}${verdict}${saleRows}<p class="target-plan-note">Las pujas y ventas son estimaciones: comprueba los importes finales en Biwenger antes de ejecutar una operación.</p>`;
};

const updateTargetPlayerSelection = () => {
  const selected = [qs("#target-player-one")?.value, qs("#target-player-two")?.value].filter(Boolean);
  state.targetPlayerIds = [...new Set(selected)].slice(0, 2);
  renderTargetPlayerPlan();
  void saveActiveLeague();
};

const renderBidSaleAssistant = () => {
  const target = qs("#bid-sale-assistant");
  if (!target) return;
  if (state.biwenger.connected && ["error", "partial"].includes(state.biwengerOperations?.status)) {
    const status = state.biwengerOperations.status;
    target.innerHTML = `<p class="muted-empty">${escapeHtml(status === "partial" ? "Biwenger solo ha entregado parte de las pujas y ofertas. Reintenta la sincronización antes de decidir." : state.biwengerOperations.diagnostics?.error || "Los datos operativos no están disponibles. Reintenta la sincronización.")}</p>`;
    return;
  }
  if (state.biwenger.connected && !state.players.length) {
    target.innerHTML = `<p class="muted-empty">El mercado aún no se ha confirmado. Importa el mercado de Biwenger o revisa los filtros activos.</p>`;
    return;
  }
  const plan = assistantPlanSnapshot();
  const { bids, sales, offerRows, incoming, myOffers, balance, committedNow, bidDelta, bidWinCost, allOfferAmount, recommendedOfferAmount, salePotential, roundReward } = plan;
  const bidBudgetMeta = bids.meta || {};
  const projected = plan.balanceAfterRecommendedOffers;
  const projectedAllOffers = plan.balanceAfterAllOffers;
  const projectedRound = plan.balanceAfterRound;
  const projectedAllOffersRound = Number.isFinite(projectedAllOffers) ? projectedAllOffers + roundReward.amount : null;
  const projectedWithSales = plan.projectedWithSales;
  const planBalance = plan.planBalance;
  const actionCount = bids.filter((row) => row.action !== "Mantener puja" && Number(row.delta || 0) > 0).length
    + sales.filter((row) => row.sale.action !== "Mantener" && !row.existingSale).length
    + offerRows.filter((row) => row.action === "Aceptar" || row.action === "Rechazar").length;
  const mainAdvice = !state.biwenger.connected
    ? "Conecta Biwenger para que el asistente use saldo, puja maxima y ofertas reales."
    : Number.isFinite(balance) && balance < 0
      ? "Plan defensivo: prioriza ofertas/ventas antes de nuevas pujas."
      : bids.length
        ? "Plan activo: hay margen para atacar el mercado sin perder disciplina."
        : "Plan prudente: no hay fichajes claros con los datos actuales.";
  const bidBudgetText = Number.isFinite(bidBudgetMeta.budget)
    ? `${formatFinanceMoney(bidBudgetMeta.used || 0)} de ${formatFinanceMoney(bidBudgetMeta.budget)}`
    : "Sin límite Biwenger";
  const bidHeaderText = Number.isFinite(balance) && balance < 0 && assistantBidBudget() <= 0
    ? `Compras bloqueadas: faltan ${formatFinanceMoney(Math.abs(balance))} para asegurar la jornada.`
    : bids.length
      ? `${bidBudgetText}${bidBudgetMeta.skippedByBudget ? ` · ${bidBudgetMeta.skippedByBudget} candidato${bidBudgetMeta.skippedByBudget === 1 ? "" : "s"} fuera por límite` : ""}`
      : "Sin compras claras ahora mismo.";

  target.innerHTML = `
    <div class="assistant-hero">
      <div>
        <p class="eyebrow">Plan de hoy</p>
        <h4>${escapeHtml(mainAdvice)}</h4>
        <div class="assistant-hero-actions">
          <button class="primary-button execute-assistant-plan" type="button" ${!state.biwenger.connected || !actionCount ? "disabled" : ""}>Ejecutar acciones sugeridas</button>
          <small>${actionCount ? `${actionCount} accion${actionCount === 1 ? "" : "es"} listas para revisar` : "Sin acciones ejecutables ahora"}</small>
        </div>
      </div>
      <div class="assistant-metrics">
        <div><span>Saldo</span><strong class="${balance < 0 ? "negative" : "positive"}">${formatFinanceMoney(balance)}</strong></div>
        <div><span>Pujas nuevas / límite</span><strong>${escapeHtml(bidBudgetText)}</strong></div>
        <div><span>Ofertas recibidas</span><strong>${incoming.length} · máximo aplicable ${formatFinanceMoney(allOfferAmount)}</strong></div>
        <div><span>Aceptando las mejores</span><strong class="${projectedAllOffers < 0 ? "negative" : "positive"}">${formatFinanceMoney(projectedAllOffers)}</strong></div>
        <div><span>Ofertas recomendadas</span><strong class="${projected < 0 ? "negative" : "positive"}">${formatFinanceMoney(projected)}</strong><small>${formatFinanceMoney(recommendedOfferAmount)}</small></div>
        <div><span>Recompensa jornada</span><strong class="${roundReward.amount > 0 ? "positive" : ""}">${formatFinanceMoney(roundReward.amount)}</strong><small>${escapeHtml(renderRoundRewardDetail(roundReward, { compact: true }))}</small></div>
        <div><span>Saldo fin jornada</span><strong class="${projectedRound < 0 ? "negative" : "positive"}">${formatFinanceMoney(projectedRound)}</strong><small>${escapeHtml(roundReward.source)}</small></div>
        <div><span>Ofertas + jornada</span><strong class="${projectedAllOffersRound < 0 ? "negative" : "positive"}">${formatFinanceMoney(projectedAllOffersRound)}</strong></div>
        <div><span>Si ganas pujas</span><strong class="${planBalance < 0 ? "negative" : "positive"}">${formatFinanceMoney(planBalance)}</strong></div>
        <div><span>Con ventas sugeridas</span><strong class="${projectedWithSales < 0 ? "negative" : "positive"}">${formatFinanceMoney(projectedWithSales)}</strong></div>
      </div>
      ${Number.isFinite(planBalance) ? `
        <p class="assistant-plan-summary">
          Plan completo: ${formatFinanceMoney(balance)}
          - ${formatFinanceMoney(bidWinCost)} + ofertas recomendadas ${formatFinanceMoney(recommendedOfferAmount)}
          + ventas ${formatFinanceMoney(salePotential)} + jornada ${formatFinanceMoney(roundReward.amount)}
          = <strong class="${planBalance < 0 ? "negative" : "positive"}">${formatFinanceMoney(planBalance)}</strong>
        </p>
      ` : ""}
      ${roundReward.configured ? `
        <p class="assistant-plan-summary reward-breakdown">
          Premios previstos: <strong class="${roundReward.amount > 0 ? "positive" : ""}">${formatFinanceMoney(roundReward.amount)}</strong>
          · ${escapeHtml(renderRoundRewardDetail(roundReward))}
        </p>
      ` : ""}
    </div>
    <div class="assistant-grid">
      <section class="assistant-card">
        <header><strong>Pujas a realizar</strong><small>${escapeHtml(bidHeaderText)}</small></header>
        ${bids.length ? bids.map((row) => `
          <form class="assistant-action-row assistant-bid-form" data-bid-player-id="${row.player.biwengerPlayerId || ""}" data-bid-owner-id="${row.player.marketOwnerId || ""}" data-minimum-bid="${Math.max(1, row.player.price || 1)}">
            ${renderAssistantPlayerRow(row.player, `${row.priority}/100 prioridad`)}
            <div class="assistant-action-copy">
              <strong>${escapeHtml(row.action)} · ${formatFinanceMoney(row.amount)}</strong>
              <small>${escapeHtml(row.reason)} · tope ${formatFinanceMoney(row.plan.rationalMax)}${row.remainingAfter !== null ? ` · margen restante ${formatFinanceMoney(row.remainingAfter)}` : ""}</small>
            </div>
            <input class="bid-amount-input currency-input" type="text" inputmode="numeric" value="${formatCurrencyInput(row.amount)}" aria-label="Importe recomendado" />
            <button class="primary-button place-bid-button" type="submit" ${!state.biwenger.connected || !row.player.biwengerPlayerId || (!row.plan.hasOwnBid && row.plan.blocked) ? "disabled" : ""}>Enviar</button>
          </form>
        `).join("") : `<p class="muted-empty compact">${Number.isFinite(balance) && balance < 0 ? "Las nuevas pujas se activarán cuando las ventas u ofertas aceptadas dejen saldo disponible." : "El asistente no ve una puja que compense riesgo, precio y encaje."}</p>`}
      </section>
      <section class="assistant-card">
        <header><strong>Jugadores a vender</strong><small>${sales.length ? "Precio de salida sugerido." : "Plantilla sin ventas urgentes."}</small></header>
        ${sales.length ? sales.map((row) => {
          const listed = Boolean(row.existingSale);
          const activeSalePrice = row.existingSale ? saleListingPrice(row.existingSale) : moneyAmount(row.sale.suggestedPrice);
          return `
          <form class="assistant-action-row assistant-sale-form ${row.sale.action === "Mantener" ? "muted" : ""} ${listed ? "listed" : ""}" data-player-id="${row.player.biwengerPlayerId || ""}">
            ${renderAssistantPlayerRow(row.player, `${row.sale.score}/100 venta`)}
            <div class="assistant-action-copy">
              <strong>${listed ? "Ya en venta" : escapeHtml(row.sale.action)} · ${formatFinanceMoney(activeSalePrice)}</strong>
              <small>${listed ? `Puesto en venta en Biwenger${row.existingSale?.priceSource ? ` · ${escapeHtml(row.existingSale.priceSource)}` : ""}` : escapeHtml(row.sale.reason || "sin alerta fuerte")}</small>
            </div>
            <input class="operation-amount currency-input" type="text" inputmode="numeric" value="${formatCurrencyInput(activeSalePrice)}" aria-label="Precio de venta sugerido" ${listed ? "disabled" : ""} />
            <button class="${listed ? "primary-button" : "ghost-button"}" type="submit" ${!state.biwenger.connected || !row.player.biwengerPlayerId || row.sale.action === "Mantener" || listed ? "disabled" : ""}>${listed ? "Ya en venta" : "Vender"}</button>
          </form>
        `; }).join("") : `<p class="muted-empty compact">No venderia por vender; no hay candidatos claros con los datos actuales.</p>`}
      </section>
      <section class="assistant-card assistant-card-wide">
        <header><strong>Ofertas recibidas</strong><small>${offerRows.length ? "Decision sugerida segun saldo y coste deportivo." : "Sin ofertas recibidas cargadas."}</small></header>
        ${offerRows.length ? offerRows.map((row) => `
          <div class="assistant-action-row assistant-offer-row ${row.action.toLowerCase()}">
            ${renderOperationIdentity(row.offer)}
            <div class="assistant-action-copy">
              <strong>${escapeHtml(row.action)} · ${formatFinanceMoney(row.amount)}</strong>
              <small>${escapeHtml(row.reason)}</small>
            </div>
            <button class="ghost-button assistant-offer-response" type="button" data-offer-id="${row.offer.offerId}" data-offer-player-id="${row.offer.playerId || 0}" data-offer-from-id="${row.offer.fromId || 0}" data-offer-amount="${moneyAmount(row.offer.amount)}" data-status="accepted" ${!state.biwenger.connected || row.action === "Rechazar" ? "disabled" : ""}>Aceptar</button>
            <button class="danger-button assistant-offer-response" type="button" data-offer-id="${row.offer.offerId}" data-offer-player-id="${row.offer.playerId || 0}" data-offer-from-id="${row.offer.fromId || 0}" data-offer-amount="${moneyAmount(row.offer.amount)}" data-status="rejected" ${!state.biwenger.connected || row.action === "Aceptar" ? "disabled" : ""}>Rechazar</button>
          </div>
        `).join("") : `<p class="muted-empty compact">Cuando Biwenger devuelva ofertas, aqui aparecera la recomendacion exacta.</p>`}
      </section>
    </div>
  `;
  bindCurrencyInputs(target);
  bindAssistantActions(target);
};

const postBiwengerAssistantAction = async (path, payload = {}) => {
  const response = await apiFetch(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
  const result = await response.json().catch(() => ({}));
  if (result.operations) applyBiwengerOperations(result.operations);
  if (!response.ok) throw new Error(result.error || "Biwenger no ha aceptado la accion");
  return result;
};

const executeAssistantPlan = async () => {
  if (!state.biwenger.connected) {
    setLeagueOperationStatus("Conecta Biwenger antes de ejecutar acciones del asistente.", "error");
    return;
  }
  setLeagueOperationStatus("Comprobando mercado y ofertas actuales antes de ejecutar...", "busy");
  const freshOperations = await loadBiwengerOperations(false);
  if (!freshOperations) {
    setLeagueOperationStatus("No se pudo verificar el estado actual de Biwenger. No se ha ejecutado ninguna accion.", "error");
    return;
  }
  const plan = assistantPlanSnapshot();
  const bidActions = plan.bids.filter((row) =>
    row.action !== "Mantener puja"
    && Number(row.delta || 0) > 0
    && moneyAmount(row.amount) > 0
    && Number(row.player?.biwengerPlayerId || 0) > 0
    && (!row.plan.blocked || row.plan.hasOwnBid)
  );
  const saleActions = plan.sales.filter((row) =>
    row.sale.action !== "Mantener"
    && !row.existingSale
    && Number(row.sale.suggestedPrice || 0) > 0
    && Number(row.player?.biwengerPlayerId || 0) > 0
  );
  const offerActions = plan.offerRows.filter((row) =>
    (row.action === "Aceptar" || row.action === "Rechazar")
    && Number(row.offer?.offerId || 0) > 0
  );
  const totalActions = bidActions.length + saleActions.length + offerActions.length;
  if (!totalActions) {
    setLeagueOperationStatus("No hay acciones sugeridas ejecutables en este momento.", "");
    return;
  }
  const bidTotal = bidActions.reduce((sum, row) => sum + moneyAmount(row.amount), 0);
  const saleTotal = saleActions.reduce((sum, row) => sum + Number(row.sale.suggestedPrice || 0), 0);
  const acceptTotal = offerActions
    .filter((row) => row.action === "Aceptar")
    .reduce((sum, row) => sum + moneyAmount(row.amount), 0);
  const rejectCount = offerActions.filter((row) => row.action === "Rechazar").length;
  const warning = [
    "Vas a ejecutar acciones reales en Biwenger.",
    "",
    `${bidActions.length} puja(s) por ${formatFinanceMoney(bidTotal)}.`,
    `${saleActions.length} venta(s) por ${formatFinanceMoney(saleTotal)}.`,
    `${offerActions.filter((row) => row.action === "Aceptar").length} oferta(s) aceptadas por ${formatFinanceMoney(acceptTotal)}.`,
    `${rejectCount} oferta(s) rechazadas.`,
    "",
    `Saldo estimado tras el plan completo: ${formatFinanceMoney(plan.planBalance)}.`,
    "Revisa que estas de acuerdo antes de continuar."
  ].join("\n");
  if (!window.confirm(warning)) {
    setLeagueOperationStatus("Ejecucion del asistente cancelada.", "");
    return;
  }

  const buttons = qsa(".execute-assistant-plan");
  buttons.forEach((button) => {
    button.disabled = true;
    button.textContent = "Ejecutando...";
  });
  const failures = [];
  let completed = 0;
  const runStep = async (label, callback) => {
    setLeagueOperationStatus(`Ejecutando ${completed + 1}/${totalActions}: ${label}...`, "busy");
    try {
      await callback();
      completed += 1;
    } catch (error) {
      failures.push(`${label}: ${error.message || "error"}`);
      completed += 1;
    }
  };

  for (const row of bidActions) {
    await runStep(`puja por ${row.player.name}`, () => postBiwengerAssistantAction("/api/biwenger/bid", {
      playerId: Number(row.player.biwengerPlayerId),
      amount: moneyAmount(row.amount),
      toUserId: Number(row.player.marketOwnerId || 0)
    }));
  }
  for (const row of saleActions) {
    await runStep(`venta de ${row.player.name}`, () => postBiwengerAssistantAction("/api/biwenger/sale", {
      playerId: Number(row.player.biwengerPlayerId),
      price: Number(row.sale.suggestedPrice || 0)
    }));
  }
  for (const row of offerActions) {
    await runStep(`${row.action.toLowerCase()} oferta por ${row.offer.playerName || "jugador"}`, () => postBiwengerAssistantAction("/api/biwenger/offer-status", {
      offerId: Number(row.offer.offerId),
      playerId: Number(row.offer.playerId || 0),
      fromId: Number(row.offer.fromId || 0),
      amount: moneyAmount(row.offer.amount),
      status: row.action === "Aceptar" ? "accepted" : "rejected"
    }));
  }

  await loadBiwengerOperations(false);
  await refreshBiwengerStatus();
  renderFinance();
  renderTable();
  renderTeam();
  renderBidSaleAssistant();
  await saveActiveLeague();

  buttons.forEach((button) => {
    button.disabled = false;
    button.textContent = "Ejecutar acciones sugeridas";
  });
  if (failures.length) {
    setLeagueOperationStatus(`Plan ejecutado con ${failures.length} incidencia(s): ${failures.slice(0, 3).join(" | ")}`, "error");
  } else {
    setLeagueOperationStatus(`Plan ejecutado: ${totalActions} accion${totalActions === 1 ? "" : "es"} completada${totalActions === 1 ? "" : "s"}.`, "ready");
  }
};

const bindAssistantActions = (target) => {
  target.querySelectorAll(".execute-assistant-plan").forEach((button) => button.addEventListener("click", executeAssistantPlan));
  target.querySelectorAll(".assistant-bid-form").forEach((form) => form.addEventListener("submit", (event) => {
    event.preventDefault();
    placeBiwengerBid(form, { buttonText: "Enviar" });
  }));
  target.querySelectorAll(".assistant-sale-form").forEach((form) => form.addEventListener("submit", async (event) => {
    event.preventDefault();
    try {
      const price = parseCurrencyInput(form.querySelector(".operation-amount").value);
      if (price <= 0) throw new Error("Introduce un precio de venta valido.");
      await biwengerOperation("/api/biwenger/sale", { playerId: Number(form.dataset.playerId), price }, `Jugador puesto a la venta por ${formatFinanceMoney(price)}.`);
      form.classList.add("listed");
      const button = form.querySelector("button[type='submit']");
      if (button) {
        button.textContent = "Ya en venta";
        button.disabled = true;
        button.classList.remove("ghost-button");
        button.classList.add("primary-button");
      }
      const input = form.querySelector(".operation-amount");
      if (input) input.disabled = true;
      await loadBiwengerOperations(false);
    } catch (error) {
      setLeagueOperationStatus(error.message, "error");
    }
  }));
  target.querySelectorAll(".assistant-offer-response").forEach((button) => button.addEventListener("click", async () => {
    try {
      const accepted = button.dataset.status === "accepted";
      await biwengerOperation("/api/biwenger/offer-status", {
        offerId: Number(button.dataset.offerId),
        playerId: Number(button.dataset.offerPlayerId || 0),
        fromId: Number(button.dataset.offerFromId || 0),
        amount: Number(button.dataset.offerAmount || 0),
        status: button.dataset.status
      }, accepted ? "Oferta aceptada desde el asistente." : "Oferta rechazada desde el asistente.");
      if (accepted) await refreshBiwengerStatus("Oferta aceptada. Finanzas sincronizadas con Biwenger.");
      await loadBiwengerOperations(false);
    } catch (error) {
      setLeagueOperationStatus(error.message || "No se pudo responder a la oferta.", "error");
    }
  }));
};

const readDecisionHistory = () => {
  try {
    const parsed = JSON.parse(readLocalValue(platformStorageKey(DECISION_HISTORY_KEY)) || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    return [];
  }
};

const writeDecisionHistory = (items) => {
  try {
    writeLocalValue(platformStorageKey(DECISION_HISTORY_KEY), JSON.stringify(items.slice(0, 120)));
  } catch (error) {
    // Ignore storage quota issues; the app can keep working without history.
  }
};

const resolveDecisionHistoryPlayer = (row = {}) => {
  const biwengerId = Number(row.id || 0);
  const normalizedName = normalize(row.name || "");
  const current = [...state.players, ...state.teamPlayers].find((player) =>
    (biwengerId > 0 && Number(player.biwengerPlayerId || player.id || 0) === biwengerId)
    || (normalizedName && normalize(player.name || "") === normalizedName)
  );
  return {
    ...(row || {}),
    ...(current || {}),
    id: current?.id || row.id || "",
    biwengerPlayerId: current?.biwengerPlayerId || row.id || null,
    name: current?.name || row.name || "Jugador",
    team: current?.team || row.team || "",
    position: current?.position || row.position || "MC",
    price: current?.price || row.price || 0,
    media: {
      ...(row.media || {}),
      ...(current?.media || {})
    },
    sourceSummary: {
      ...(row.sourceSummary || {}),
      ...(current?.sourceSummary || {})
    },
    sourceLinks: {
      ...(row.sourceLinks || {}),
      ...(current?.sourceLinks || {})
    },
    competitionPoints: current?.competitionPoints ?? row.competitionPoints ?? row.points ?? 0,
    points: current?.points ?? row.points ?? 0,
    recommendation: current?.recommendation ?? row.recommendation ?? 0,
    starter: current?.starter ?? row.starter ?? 0,
    recentForm: current?.recentForm || row.recentForm || recentFormProfile({
      ...row,
      sourceSummary: {
        ...(row.sourceSummary || {}),
        recentMatches: Array.isArray(row.sourceSummary?.recentMatches) ? row.sourceSummary.recentMatches : []
      }
    }),
    marketDecision: current?.marketDecision || row.marketDecision || null
  };
};

const recordDecisionHistory = (players) => {
  if (!players.length) return;
  const signature = [
    state.activeLeagueId || "local",
    state.scoring,
    players.slice(0, 12).map((player) => [
      player.biwengerPlayerId || player.id,
      player.recommendation,
      player.price,
      player.marketDecision?.type,
      playerOwnBidAmount(player) || 0
    ].join(":")).join("|")
  ].join("::");
  if (signature === lastDecisionHistorySignature) return;
  lastDecisionHistorySignature = signature;
  const history = readDecisionHistory();
  history.unshift({
    id: `${Date.now()}-${state.activeLeagueId || "local"}`,
    leagueId: state.activeLeagueId || "local",
    leagueName: activeLeagueName() || state.biwenger.leagueName || "Mi liga",
    scoring: state.scoring,
    createdAt: new Date().toISOString(),
    top: players.slice(0, 8).map((player) => ({
      id: player.biwengerPlayerId || player.id,
      name: player.name,
      team: player.team,
      position: player.position,
      price: player.price,
      biwengerValue: player.biwengerValue,
      competitionPoints: player.competitionPoints,
      points: player.points,
      recommendation: player.recommendation,
      decision: player.marketDecision?.type || "",
      bid: smartBidPlan(player).recommendedBid,
      starter: player.starter,
      confidence: analysisConfidence(player).score,
      media: player.media || {},
      recentForm: player.recentForm || null,
      nextMatch: nextMatchPlainText(player),
      marketDecision: player.marketDecision || null,
      sourceSummary: {
        ...(player.sourceSummary || {}),
        recentMatches: Array.isArray(player.sourceSummary?.recentMatches) ? player.sourceSummary.recentMatches.slice(-5) : []
      },
      sourceLinks: player.sourceLinks || {}
    }))
  });
  writeDecisionHistory(history);
};

const renderDecisionHistoryPanel = () => {
  const target = qs("#decision-history-panel");
  if (!target) return;
  const leagueId = state.activeLeagueId || "local";
  const history = readDecisionHistory().filter((item) => item.leagueId === leagueId).slice(0, 4);
  if (!history.length) {
    target.innerHTML = `<p class="muted-empty compact">Aparecerán las últimas lecturas del mercado.</p>`;
    return;
  }
  target.innerHTML = history.map((item, index) => {
    const previous = history[index + 1];
    const top = item.top?.[0];
    const previousTop = previous?.top?.find((row) => String(row.id) === String(top?.id));
    const delta = previousTop ? Number(top.recommendation || 0) - Number(previousTop.recommendation || 0) : null;
    const date = new Date(item.createdAt);
    const label = Number.isNaN(date.getTime()) ? "" : date.toLocaleString("es-ES", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
    const player = top ? resolveDecisionHistoryPlayer(top) : null;
    const currentMarketPlayer = player ? state.players.find((itemPlayer) => itemPlayer.id === player.id) : null;
    const nextMatchMarkup = player ? renderNextMatch(player, true) : "";
    return `
      <div class="history-row history-player-row ${currentMarketPlayer ? "clickable" : ""}" ${currentMarketPlayer ? `data-player-id="${escapeHtml(currentMarketPlayer.id)}"` : ""}>
        <span class="history-date">${escapeHtml(label)}</span>
        ${player ? renderPlayerMedia(player, "sm") : ""}
        <div class="history-player-copy">
          <div class="player-name-line"><strong>${player ? escapeHtml(player.name) : "Sin top"}</strong>${player ? renderRecentFormDots(player) : ""}</div>
          <small class="history-meta">
            ${player ? renderPositionBadge(player.position) : ""}
            ${player ? renderScoringBadge(player) : ""}
            ${player ? `<b>${Number(player.recommendation || top?.recommendation || 0)} rec.</b>` : ""}
            ${top ? `<b>${escapeHtml(top.decision || "decision")}</b>` : ""}
            ${delta === null ? "" : `<b>${delta >= 0 ? "+" : ""}${delta}</b>`}
          </small>
          ${player ? `<small class="history-next-match">${nextMatchMarkup || escapeHtml(top?.nextMatch || "Sin partido localizado")}</small>` : `<small>Sin jugadores</small>`}
        </div>
      </div>
    `;
  }).join("");
  target.querySelectorAll(".history-player-row[data-player-id]").forEach((row) => row.addEventListener("click", () => {
    state.selectedPlayerId = row.dataset.playerId;
    renderTable();
  }));
};

const renderSourceQualityPanel = (players) => {
  const target = qs("#source-quality-panel");
  if (!target) return;
  if (!players.length) {
    target.innerHTML = `<p class="muted-empty compact">Actualiza fuentes para medir cobertura.</p>`;
    return;
  }
  const total = players.length || 1;
  const live = players.filter((player) => player.sourceStatus === "live").length;
  const ff = players.filter((player) => player.sourceLinks?.futbolFantasy || player.sourceSummary?.fantasy?.teamLineupUrl || (player.sources || []).some((source) => /futbolfantasy/i.test(String(source)))).length;
  const recent = players.filter((player) => Array.isArray(player.sourceSummary?.recentMatches) && player.sourceSummary.recentMatches.length).length;
  const fixtures = players.filter((player) => nextMatchForPlayer(player)).length;
  const images = players.filter((player) => player.photo || player.emblem || player.flag).length;
  const health = players.filter((player) => player.health?.status && player.health.status !== "unknown").length;
  const reliability = players.map(playerDataReliability);
  const conflicts = reliability.filter((row) => row.conflicts.length).length;
  const current = reliability.filter((row) => row.freshness === "hoy" || row.freshness === "reciente").length;
  const confidenceAverage = players.length
    ? Math.round(players.reduce((sum, player) => sum + analysisConfidence(player).score, 0) / players.length)
    : 0;
  const rows = [
    ["Fuentes live", live, total],
    ["Futbol Fantasy", ff, total],
    ["Racha Biwenger", recent, total],
    ["Próximo partido", fixtures, total],
    ["Fotos/escudos", images, total],
    ["Estado físico", health, total],
    ["Datos recientes", current, total],
    ["Sin discrepancias", total - conflicts, total]
  ];
  target.innerHTML = `
    <div class="source-quality-score ${confidenceAverage >= 74 ? "high" : confidenceAverage >= 52 ? "medium" : "low"}">
      <strong>${confidenceAverage}</strong>
      <span>confianza media</span>
      ${conflicts ? `<small>${conflicts} jugador${conflicts === 1 ? "" : "es"} con fuentes discrepantes</small>` : `<small>Fuentes coherentes</small>`}
    </div>
    <div class="source-quality-grid">
      ${rows.map(([label, value, rowTotal]) => {
        const pct = rowTotal ? Math.round(value / rowTotal * 100) : 0;
        return `<div><span>${escapeHtml(label)}</span><strong>${value}/${rowTotal}</strong><i><b style="width:${pct}%"></b></i></div>`;
      }).join("")}
    </div>
  `;
};

const renderStrategicMarket = (players) => {
  if (shouldShowSportDirector()) {
    renderDailyPlan(players);
  }
  if (shouldShowMarketAnalysis()) {
    renderMarketPlan(players);
    renderOpportunityRadar(players);
    renderMarketAlerts(players);
    renderSourceQualityPanel(players);
    renderBidSaleAssistant();
    if (players.length && state.filters.position === "all") recordDecisionHistory(players);
    renderDecisionHistoryPanel();
  }
};

const renderDecisionDetail = (player) => {
  const decision = player.marketDecision;
  if (!decision) return "";
  const blocks = [
    ["Impacto deportivo", decision.sporting],
    ["Impacto económico", decision.economy],
    ["Encaje en tu equipo", decision.fit],
    ["Riesgo", decision.risk]
  ];
  return `
    <section class="decision-detail ${decision.className}">
      <header>
        <span>${renderDecisionBadge(player)}</span>
        <div>
          <strong>${escapeHtml(decision.summary)}</strong>
          <small>${decision.reasonableLimit ? `Tope razonable ${formatFinanceMoney(decision.reasonableLimit)}` : "Sin puja recomendada ahora"}</small>
        </div>
      </header>
      <div class="decision-detail-grid">
        ${blocks.map(([title, items]) => `
          <div>
            <span>${escapeHtml(title)}</span>
            ${items.map((item) => `<small>${escapeHtml(item)}</small>`).join("")}
          </div>
        `).join("")}
      </div>
    </section>
  `;
};

const renderUpcomingCalendar = (player) => {
  const matches = player.marketIntelligence?.calendar?.matches || [];
  if (!matches.length) return `<p class="muted-empty compact">No hay próximos partidos suficientes para valorar el calendario.</p>`;
  return `
    <div class="upcoming-calendar">
      ${matches.map((match) => {
        const date = new Date(Number(match.timestamp || 0) * 1000);
        const dateText = date.toLocaleDateString("es-ES", { day: "2-digit", month: "2-digit", timeZone: "Europe/Madrid" });
        const easeClass = match.ease >= 66 ? "positive" : match.ease <= 38 ? "negative" : "neutral";
        return `
          <div class="calendar-match ${easeClass}">
            ${match.opponent?.image ? `<img src="${escapeHtml(match.opponent.image)}" alt="" loading="lazy" />` : ""}
            <span><strong>${match.isHome ? "vs" : "@"} ${escapeHtml(match.opponent?.name || "Rival")}</strong><small>${dateText}</small></span>
            <b title="Facilidad estimada del partido">${Math.round(match.ease)}</b>
          </div>
        `;
      }).join("")}
    </div>
  `;
};

const MARKET_NOISE_PATTERNS = [
  "mercado",
  "mi equipo",
  "alineacion",
  "clasificacion",
  "noticias",
  "comunidad",
  "jugadores",
  "comprar",
  "vender",
  "pujar",
  "oferta",
  "saldo",
  "valor mercado",
  "valor de mercado",
  "clausula",
  "biwenger",
  "buscar",
  "favoritos",
  "puntos",
  "posicion",
  "precio",
  "fin",
  "hoy",
  "ayer",
  "manana",
  "jornada"
];

const COMPETITIONS = {
  club: {
    label: "Liga / clubes",
    teamFallback: "Sin equipo",
    contextLabel: "Club"
  },
  worldcup: {
    label: "Mundial / selecciones",
    teamFallback: "Sin seleccion",
    contextLabel: "Seleccion"
  }
};

const clamp = (value, min = 0, max = 100) => Math.max(min, Math.min(max, value));

const SQUAD_TARGETS = {
  POR: 2,
  DF: 5,
  MC: 5,
  DL: 3,
  ENT: 1
};
const POSITION_ORDER = { POR: 0, DF: 1, MC: 2, DL: 3, ENT: 4 };
const POSITION_NAMES = { POR: "Porteros", DF: "Defensas", MC: "Centrocampistas", DL: "Delanteros", ENT: "Entrenadores" };

const FORMATIONS = [
  { name: "4-3-3", slots: { POR: 1, DF: 4, MC: 3, DL: 3 } },
  { name: "4-4-2", slots: { POR: 1, DF: 4, MC: 4, DL: 2 } },
  { name: "4-5-1", slots: { POR: 1, DF: 4, MC: 5, DL: 1 } },
  { name: "3-5-2", slots: { POR: 1, DF: 3, MC: 5, DL: 2 } },
  { name: "3-4-3", slots: { POR: 1, DF: 3, MC: 4, DL: 3 } },
  { name: "5-3-2", slots: { POR: 1, DF: 5, MC: 3, DL: 2 } },
  { name: "5-4-1", slots: { POR: 1, DF: 5, MC: 4, DL: 1 } },
  { name: "3-3-4", slots: { POR: 1, DF: 3, MC: 3, DL: 4 }, premium: true },
  { name: "3-6-1", slots: { POR: 1, DF: 3, MC: 6, DL: 1 }, premium: true },
  { name: "4-2-4", slots: { POR: 1, DF: 4, MC: 2, DL: 4 }, premium: true },
  { name: "4-6-0", slots: { POR: 1, DF: 4, MC: 6, DL: 0 }, premium: true },
  { name: "5-2-3", slots: { POR: 1, DF: 5, MC: 2, DL: 3 }, premium: true }
];

const competitionMeta = () => COMPETITIONS[state.competition] || COMPETITIONS.club;

const currentTeamAliases = () => {
  if (state.competition === "worldcup") {
    return {
      ...window.TEAM_ALIASES,
      ...window.NATIONAL_TEAM_ALIASES
    };
  }
  return window.TEAM_ALIASES;
};

const escapeRegExp = (value) => String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const nationalAliasEntries = () => Object.entries(window.NATIONAL_TEAM_ALIASES || {})
  .sort((a, b) => b[0].length - a[0].length);

const clubAliasEntries = () => Object.entries(window.TEAM_ALIASES || {})
  .sort((a, b) => b[0].length - a[0].length);

const selectionFromText = (text) => {
  const value = normalize(text);
  const entry = nationalAliasEntries().find(([alias]) => {
    const key = normalize(alias);
    return new RegExp(`(^|\\s)${escapeRegExp(key)}(\\s|$)`).test(value);
  });
  return entry ? entry[1] : null;
};

const isNationalTeamName = (team) => {
  const value = normalize(team);
  if (!value || value === normalize(COMPETITIONS.worldcup.teamFallback)) return false;
  return Object.values(window.NATIONAL_TEAM_ALIASES || {}).some((name) => normalize(name) === value);
};

const applyFantasyStarterCalibration = (player) => {
  if ((player.criteriaVersion || 0) >= 4) return player;
  const fantasy = player.sourceSummary?.fantasy;
  if (!fantasy?.usedForStarter || !Number.isFinite(fantasy.nextStarterProbability)) return player;

  const next = fantasy.nextStarterProbability;
  const nextWeight = state.competition === "worldcup" ? 0.85 : 0.62;
  let starter = (player.starter || 0) * (1 - nextWeight) + next * nextWeight;

  if (next >= 80) {
    starter = Math.max(starter, next - 6);
  } else if (next <= 20) {
    starter = Math.min(starter, next + 8);
  }

  return {
    ...player,
    starter: Math.round(clamp(starter))
  };
};

const playerForCompetition = (player) => {
  if (state.competition !== "worldcup") {
    return applyFantasyStarterCalibration({
      ...player,
      sourceStatus: player.sourceStatus || "seed",
      dataConfidence: player.dataConfidence ?? 62,
      contextLabel: COMPETITIONS.club.contextLabel,
      baseTeam: player.team
    });
  }

  if (player.sourceStatus === "live" && player.competitionScope === "worldcup") {
    return applyFantasyStarterCalibration({
      ...player,
      team: player.nationalTeam || player.team || COMPETITIONS.worldcup.teamFallback,
      baseTeam: player.clubTeam || player.baseTeam || player.team,
      contextLabel: COMPETITIONS.worldcup.contextLabel
    });
  }

  const profile = player.competitionProfiles?.worldcup;
  const fallbackTeam = player.nationalTeam
    || (isNationalTeamName(player.team) ? player.team : null)
    || COMPETITIONS.worldcup.teamFallback;

  if (!profile) {
    const riskReasons = player.riskReasons || [];
    return applyFantasyStarterCalibration({
      ...player,
      team: fallbackTeam,
      baseTeam: player.team,
      starter: Math.max(8, Math.round(player.starter * 0.72)),
      form: Math.max(40, Math.round(player.form * 0.92)),
      asScore: Math.max(40, Math.round(player.asScore * 0.9)),
      sofascore: Math.max(40, Math.round(player.sofascore * 0.9)),
      stats: Math.max(40, Math.round(player.stats * 0.9)),
      valueTrend: Math.min(player.valueTrend || 0, 1),
      risk: player.risk === "low" ? "medium" : player.risk,
      riskReasons: ["Sin rol de seleccion enriquecido", ...riskReasons],
      sources: ["Contexto seleccion", ...(player.sources || [])],
      sourceStatus: player.sourceStatus || "manual",
      dataConfidence: Math.min(player.dataConfidence ?? 40, 45),
      note: "Valoracion conservadora en modo selecciones: falta confirmar convocatoria, rol y once probable.",
      contextLabel: COMPETITIONS.worldcup.contextLabel
    });
  }

  return applyFantasyStarterCalibration({
    ...player,
    ...profile,
    team: profile.team || fallbackTeam,
    baseTeam: player.team,
    price: profile.price || player.price,
    nationalTeam: profile.team || fallbackTeam,
    sourceStatus: profile.sourceStatus || player.sourceStatus || "seed",
    dataConfidence: profile.dataConfidence ?? player.dataConfidence ?? 62,
    contextLabel: COMPETITIONS.worldcup.contextLabel
  });
};

const sourceStatusLabel = (status) => {
  if (status === "live") return "Fuente real";
  if (status === "seed") return "Base local";
  return "Estimado";
};

const hasStaleStarterSignals = (players) => Array.isArray(players) && players.some((player) => {
  const fantasy = player?.sourceSummary?.fantasy;
  return player?.sourceStatus === "live"
    && player?.competitionScope === "worldcup"
    && fantasy?.usedForStarter
    && !Number.isFinite(fantasy?.nextStarterProbability);
});

const riskPenalty = (risk) => {
  if (risk === "high") return 18;
  if (risk === "medium") return 8;
  return 2;
};

const systemScore = (player, scoring) => {
  const base = (() => {
    if (scoring === "as") return player.asScore;
    if (scoring === "sofascore") return player.sofascore;
    if (scoring === "feeberse") return player.feeberseScore ?? player.sofascore;
    if (scoring === "feeberse-mixed") return Math.round((player.asScore + (player.feeberseScore ?? player.sofascore)) / 2);
    if (scoring === "stats") return player.stats;
    return Math.round((player.asScore + player.sofascore) / 2);
  })();
  const fantasySignal = fantasyPointScore(player, scoring);
  return fantasySignal === null ? base : Math.round(clamp(base * 0.68 + fantasySignal * 0.32));
};

const fantasyPointsForScoring = (player, scoring = state.scoring) => {
  const points = player?.sourceSummary?.fantasy?.points;
  if (!points || typeof points !== "object") return null;
  const key = scoring === "mixed" ? "mixed" : scoring;
  const raw = points[key];
  return raw !== null && raw !== undefined && raw !== "" && Number.isFinite(Number(raw)) ? Number(raw) : null;
};

const fantasyAveragePointsForScoring = (player, scoring = state.scoring) => {
  const directAverage = player?.sourceSummary?.fantasy?.avgPoints;
  if (directAverage && typeof directAverage === "object") {
    const key = scoring === "mixed" ? "mixed" : scoring;
    const rawValue = directAverage[key];
    if (rawValue !== null && rawValue !== undefined && rawValue !== "" && Number.isFinite(Number(rawValue))) return Number(rawValue);
  }
  const pointValues = player?.sourceSummary?.fantasy?.points;
  if (!pointValues || !Object.values(pointValues).some((value) => value !== null && value !== undefined && value !== "" && Number.isFinite(Number(value)))) return null;
  const points = fantasyPointsForScoring(player, scoring);
  const matches = Number(player?.sourceSummary?.fantasy?.competitionMatches || player?.sourceSummary?.fantasy?.matches || 0);
  if (!Number.isFinite(points) || !Number.isFinite(matches) || matches <= 0) return null;
  return points / matches;
};

const fantasyPointScore = (player, scoring = state.scoring) => {
  const average = fantasyAveragePointsForScoring(player, scoring);
  if (!Number.isFinite(average)) return null;
  return Math.round(clamp(44 + average * 5.2, 28, 98));
};

const priceScore = (player, allPlayers) => {
  const prices = allPlayers.map((item) => item.price).filter(Boolean);
  const max = Math.max(...prices, 1);
  const min = Math.min(...prices, max);
  if (!player.price) return 58;
  const relative = 100 - ((player.price - min) / Math.max(max - min, 1)) * 42;
  const production = (player.starter * 0.38 + player.form * 0.24 + player.stats * 0.2 + player.sofascore * 0.18);
  return clamp(relative * 0.48 + production * 0.52 + player.valueTrend);
};

const percentileRank = (values, value) => {
  const clean = values.filter((item) => Number.isFinite(Number(item))).map(Number).sort((a, b) => a - b);
  const numeric = Number(value);
  if (!clean.length || !Number.isFinite(numeric)) return 50;
  if (clean.length === 1) return 50;
  const lower = clean.filter((item) => item < numeric).length;
  const equal = clean.filter((item) => item === numeric).length;
  return Math.round(((lower + equal * 0.5) / clean.length) * 100);
};

const marketRelativeQuality = (player, scoring = state.scoring) => {
  const system = systemScore(player, scoring);
  return clamp(
    Number(player.starter || 0) * 0.48
    + system * 0.28
    + Number(player.form || 50) * 0.16
    + Number(player.dataConfidence || 62) * 0.08
  );
};

const marketRelativeProfile = (player, allPlayers, intelligence, scoring = state.scoring) => {
  const position = player.position || "MC";
  const positionPlayers = allPlayers.filter((item) => (item.position || "MC") === position);
  const target = SQUAD_TARGETS[position] || 4;
  const quality = marketRelativeQuality(player, scoring);
  const price = Number(player.price || player.biwengerValue || 0);
  const priceMillions = Math.max(price / 1_000_000, 0.2);
  const efficiency = quality / priceMillions;
  const comparablePrices = positionPlayers.map((item) => Number(item.price || item.biwengerValue || 0)).filter((value) => value > 0);
  const comparableQualities = positionPlayers.map((item) => marketRelativeQuality(item, scoring));
  const comparableEfficiency = positionPlayers.map((item) => {
    const itemPrice = Math.max(Number(item.price || item.biwengerValue || 0) / 1_000_000, 0.2);
    return marketRelativeQuality(item, scoring) / itemPrice;
  });
  const pricePercentile = percentileRank(comparablePrices, price);
  const qualityPercentile = percentileRank(comparableQualities, quality);
  const efficiencyPercentile = percentileRank(comparableEfficiency, efficiency);
  const isUnavailable = (item) => ["injured", "suspended"].includes(String(item.health?.status || item.status || "").toLowerCase());
  const viablePlayers = positionPlayers.filter((item) => !isUnavailable(item) && Number(item.starter || 0) >= 60 && marketRelativeQuality(item, scoring) >= 58);
  const premiumPlayers = viablePlayers.filter((item) => Number(item.starter || 0) >= 72 && marketRelativeQuality(item, scoring) >= 68);
  const scarcityScore = clamp(
    46
    + Math.max(0, target - viablePlayers.length) * 12
    + Math.max(0, 2 - premiumPlayers.length) * 9
    + Math.max(0, target * 2 - positionPlayers.length) * 3
    - Math.max(0, positionPlayers.length - target * 4) * 3
  );
  const edge = qualityPercentile - pricePercentile;
  const valueScore = clamp(
    50
    + edge * 0.45
    + (efficiencyPercentile - 50) * 0.38
    + (Number(intelligence?.expectedPoints || 0) - 4.5) * 2.2
  );
  const cheapTrap = pricePercentile <= 45 && (
    Number(player.starter || 0) < 45
    || Number(intelligence?.expectedPoints || 0) < 2.8
    || intelligence?.role === "Evitar por ahora"
  );
  const overpayRisk = pricePercentile >= 72 && qualityPercentile <= 58;
  const scarceFit = scarcityScore >= 70 && Number(player.starter || 0) >= 60 && !cheapTrap;
  let label = "Valor neutro";
  if (cheapTrap) label = "Barato con trampa";
  else if (valueScore >= 72 && scarceFit) label = "Oportunidad escasa";
  else if (valueScore >= 72) label = "Valor relativo alto";
  else if (scarceFit) label = "Perfil escaso";
  else if (overpayRisk) label = "Sobreprecio";
  else if (pricePercentile >= 78 && qualityPercentile >= 74) label = "Caro diferencial";
  return {
    position,
    positionCount: positionPlayers.length,
    viableCount: viablePlayers.length,
    premiumCount: premiumPlayers.length,
    target,
    quality: Math.round(quality),
    pricePercentile,
    qualityPercentile,
    efficiencyPercentile,
    valueScore: Math.round(valueScore),
    scarcityScore: Math.round(scarcityScore),
    edge: Math.round(edge),
    cheapTrap,
    overpayRisk,
    scarceFit,
    label
  };
};

const recommendationLabel = (score) => {
  if (score >= 82) return "Fichaje prioritario";
  if (score >= 72) return "Muy recomendable";
  if (score >= 62) return "Interesante";
  if (score >= 52) return "Solo a precio justo";
  return "Evitar sobrepuja";
};

const riskLabel = (risk) => {
  if (risk === "high") return "Alto";
  if (risk === "medium") return "Medio";
  return "Bajo";
};

const initialsFor = (name) => String(name || "?")
  .split(/\s+/)
  .filter(Boolean)
  .slice(0, 2)
  .map((part) => part[0]?.toUpperCase() || "")
  .join("") || "?";

const renderPlayerMedia = (player, size = "sm", options = {}) => {
  const media = player.media || {};
  const initials = initialsFor(player.name);
  const teamName = String(player.team || "?");
  const photoOnly = options.photoOnly === true;
  const playerImg = media.playerImage
    ? `<img class="player-photo-img" src="${escapeHtml(media.playerImage)}" alt="${photoOnly ? "" : `Foto de ${escapeHtml(player.name)}`}" loading="lazy" onerror="this.hidden=true;this.nextElementSibling.hidden=false" /><span class="player-photo-fallback" hidden>${escapeHtml(initials)}</span>`
    : !photoOnly && media.emblemImage
      ? `<img class="player-photo-img proxy" src="${escapeHtml(media.emblemImage)}" alt="Escudo o bandera de ${escapeHtml(teamName)}" loading="lazy" onerror="this.hidden=true;this.nextElementSibling.hidden=false" /><span class="player-photo-fallback" hidden>${escapeHtml(initials)}</span>`
      : `<span class="player-photo-fallback">${escapeHtml(initials)}</span>`;
  if (photoOnly) return `<span class="player-media ${size} fantasy-player-photo" aria-hidden="true"><span class="player-photo">${playerImg}</span></span>`;
  const hasExplicitPoints = Object.prototype.hasOwnProperty.call(options, "pointsValue");
  const pointsValue = hasExplicitPoints ? options.pointsValue : (player.competitionPoints ?? player.points ?? 0);
  const numericPoints = Number(pointsValue);
  const points = pointsValue !== null && pointsValue !== undefined && Number.isFinite(numericPoints)
    ? numericPoints.toLocaleString("es-ES")
    : "–";
  const emblem = media.emblemImage
      ? `<img class="player-emblem-img" src="${escapeHtml(media.emblemImage)}" alt="${media.emblemKind === "selection" ? "Bandera o escudo de seleccion" : "Escudo de club"} de ${escapeHtml(teamName)}" loading="lazy" onerror="this.hidden=true;this.nextElementSibling.hidden=false" /><span class="player-emblem-fallback" hidden>${escapeHtml(teamName.slice(0, 2).toUpperCase())}</span>`
      : `<span class="player-emblem-fallback">${escapeHtml(teamName.slice(0, 2).toUpperCase())}</span>`;
  const pointsClass = String(options.pointsClass || "").trim();
  const pointsBadge = options.showPoints === false
    ? ""
    : `<span class="player-points-overlay${pointsClass ? ` ${escapeHtml(pointsClass)}` : ""}" title="${escapeHtml(options.pointsTitle || "Puntos acumulados en Biwenger")}">${escapeHtml(points)}</span>`;

  return `
    <span class="player-media ${size}">
      <span class="player-photo">${playerImg}</span>
      <span class="player-emblem">${emblem}</span>
      ${pointsBadge}
    </span>
  `;
};

const favoritePlayerKey = (player) => {
  const biwengerId = Number(player?.biwengerPlayerId || 0);
  if (biwengerId > 0) return `biwenger:${biwengerId}`;
  return `player:${normalize(player?.name || "")}:${normalize(player?.team || "")}:${String(player?.position || "")}`;
};

const isFavoritePlayer = (player) => state.favorites.some((favorite) => favoritePlayerKey(favorite) === favoritePlayerKey(player));

let marketAIEnabled = false;
const marketAIPlayerId = player => String(player.biwengerPlayerId || player.playerId || player.id || "");
const renderPlayerAIButton = (player, origin) => {
  const id=marketAIPlayerId(player);
  if(!id)return "";
  if(origin==="market"&&platformUserCanAccess("team")&&state.teamPlayers.some(p=>marketAIPlayerId(p)===id))origin="squad";
  return `<button type="button" class="player-ai-button" data-player-ai-id="${escapeHtml(id)}" data-player-ai-origin="${origin}" aria-label="Consultar IA sobre ${escapeHtml(player.name)}" title="Consultar IA sobre ${escapeHtml(player.name)}" ${marketAIEnabled?"":"hidden"}>IA</button>`;
};

const renderFavoriteButton = (player, compact = false) => {
  const active = isFavoritePlayer(player);
  return `<button class="favorite-toggle ${compact ? "compact" : ""} ${active ? "active" : ""}" type="button" data-favorite-player="${escapeHtml(favoritePlayerKey(player))}" aria-label="${active ? "Quitar de favoritos" : "Añadir a favoritos"}" title="${active ? "Quitar de favoritos" : "Seguir jugador"}">★</button>`;
};

const favoritePlayerFromKey = (key) => {
  const allPlayers = [...state.favoriteCatalog, ...state.players, ...state.teamPlayers, ...state.favorites];
  return allPlayers.find((player) => favoritePlayerKey(player) === key) || null;
};

const favoriteStoredPlayer = (player) => {
  const clean = cleanWorldcupPlayerIdentity(playerForCompetition(player));
  return {
    id: clean.id,
    biwengerPlayerId: clean.biwengerPlayerId || null,
    name: clean.name,
    team: clean.team,
    clubTeam: clean.clubTeam || null,
    nationalTeam: clean.nationalTeam || null,
    position: clean.position,
    biwengerPosition: clean.biwengerPosition || clean.position,
    price: clean.price || 0,
    biwengerValue: clean.biwengerValue || clean.price || 0,
    competitionPoints: clean.competitionPoints || 0,
    media: clean.media || {},
    sourceLinks: clean.sourceLinks || {},
    competitionScope: clean.competitionScope || state.competition
  };
};

const setFavoritesStatus = (message, mode = "") => {
  const status = qs("#favorites-status");
  if (!status) return;
  status.dataset.mode = mode;
  const text = status.querySelector("span:last-child");
  if (text) text.textContent = message;
};

const currentFavoritePlayer = (favorite) => {
  const key = favoritePlayerKey(favorite);
  return state.favoriteCatalog.find((player) => favoritePlayerKey(player) === key)
    || state.players.find((player) => favoritePlayerKey(player) === key)
    || state.teamPlayers.find((player) => favoritePlayerKey(player) === key)
    || favorite;
};

const favoriteWatchStatus = (player) => {
  const key = favoritePlayerKey(player);
  const inMyTeam = state.teamPlayers.some((teamPlayer) => favoritePlayerKey(teamPlayer) === key);
  const watch = player.watchStatus || {};
  if (inMyTeam) return { inMyTeam: true, inMarket: false, sellerType: "", clauseAvailable: false, clause: null };
  return {
    inMyTeam: false,
    inMarket: Boolean(watch.inMarket || state.players.some((marketPlayer) => favoritePlayerKey(marketPlayer) === key)),
    sellerType: watch.marketSellerType || (state.players.find((marketPlayer) => favoritePlayerKey(marketPlayer) === key)?.marketSellerType || ""),
    sellerName: watch.marketOwnerName || (state.players.find((marketPlayer) => favoritePlayerKey(marketPlayer) === key)?.marketOwnerName || ""),
    salePrice: Number(watch.salePrice || state.players.find((marketPlayer) => favoritePlayerKey(marketPlayer) === key)?.salePrice || 0) || null,
    clauseAvailable: Boolean(watch.clauseAvailable),
    clause: Number(watch.clause || 0) || null
  };
};

const renderFavoriteStatusBadges = (player) => {
  const status = favoriteWatchStatus(player);
  const badges = [];
  if (status.inMyTeam) badges.push('<span class="favorite-watch-badge mine">En tu equipo</span>');
  if (status.inMarket && status.sellerType === "rival") {
    badges.push(`<span class="favorite-watch-badge rival">En venta por ${escapeHtml(status.sellerName || "un rival")}${status.salePrice ? ` · ${formatFinanceMoney(status.salePrice)}` : ""}</span>`);
  } else if (status.inMarket) {
    badges.push(`<span class="favorite-watch-badge market">Libre en el mercado${status.salePrice ? ` · ${formatFinanceMoney(status.salePrice)}` : ""}</span>`);
  }
  if (status.clauseAvailable) badges.push(`<span class="favorite-watch-badge clause">Cláusula disponible${status.clause ? ` · ${formatFinanceMoney(status.clause)}` : ""}</span>`);
  if (!badges.length) badges.push('<span class="favorite-watch-badge">En seguimiento</span>');
  return badges.join("");
};

const recentPlayerNewsArticles = (articles = [], maxAgeDays = 7) => {
  const minimum = Date.now() - maxAgeDays * 24 * 60 * 60 * 1000;
  const maximum = Date.now() + 24 * 60 * 60 * 1000;
  return (Array.isArray(articles) ? articles : [])
    .map((article) => ({ article, timestamp: new Date(article?.publishedAt || "").getTime() }))
    .filter(({ timestamp }) => Number.isFinite(timestamp) && timestamp >= minimum && timestamp <= maximum)
    .sort((left, right) => right.timestamp - left.timestamp)
    .slice(0, 6)
    .map(({ article }) => article);
};

const favoriteNewsForPlayer = (player) => {
  const key = favoritePlayerKey(player);
  const match = state.favoriteNews.find((entry) => entry.key === key
    || (normalize(entry.name) === normalize(player.name) && normalize(entry.team || "") === normalize(player.team || "")));
  return recentPlayerNewsArticles(match?.articles);
};

const renderFavoriteNews = (player) => {
  const articles = favoriteNewsForPlayer(player);
  if (state.favoriteNewsLoading && !articles.length) {
    return '<div class="favorite-news-list loading"><span>Actualizando noticias...</span></div>';
  }
  if (!articles.length) {
    return '<div class="favorite-news-list empty"><span>Sin titulares recientes para este jugador.</span></div>';
  }
  return `<div class="favorite-news-list">
    ${articles.map((article) => `<a class="favorite-news-item" href="${escapeHtml(article.link || "#")}" target="_blank" rel="noopener">
      <span>${escapeHtml(article.source || "Fuente")}</span>
      <strong>${escapeHtml(article.title || "Abrir fuente")}</strong>
      <time datetime="${escapeHtml(article.publishedAt)}">${escapeHtml(formatPlayerNewsDate(article.publishedAt))}</time>
    </a>`).join("")}
  </div>`;
};

const setTeamNewsStatus = (message, mode = "") => {
  const status = qs("#team-news-status");
  if (!status) return;
  status.className = `ocr-status ${mode}`.trim();
  const text = status.querySelector("span:last-child");
  if (text) text.textContent = message;
};

const teamNewsForPlayer = (player) => {
  const key = favoritePlayerKey(player);
  const match = state.teamNews.find((entry) => entry.key === key
    || (normalize(entry.name) === normalize(player.name) && normalize(entry.team || "") === normalize(player.team || "")));
  return recentPlayerNewsArticles(match?.articles);
};

const teamFantasyAlert = (player) => {
  const health = player.health || {};
  if (["injured", "suspended", "doubtful"].includes(health.status)) {
    return health.detail || health.expectedReturn || health.label || ({ injured: "Lesionado", suspended: "Sancionado", doubtful: "Duda" })[health.status];
  }
  const starter = Number(player.sourceSummary?.fantasy?.nextStarterProbability ?? player.starter);
  if (Number.isFinite(starter) && starter < 50) return `Riesgo de suplencia: ${Math.round(starter)}% de titularidad estimada.`;
  return "";
};

const renderTeamNews = () => {
  const target = qs("#team-news-list");
  if (!target) return;
  if (!state.teamPlayers.length) {
    target.innerHTML = '<p class="muted-empty">Carga tu equipo para buscar noticias relacionadas con sus jugadores.</p>';
    setTeamNewsStatus("Carga tu equipo para buscar noticias relevantes.");
    return;
  }
  const rows = state.teamPlayers.map((player) => ({
    player,
    articles: teamNewsForPlayer(player),
    alert: teamFantasyAlert(player)
  })).filter((row) => row.articles.length || row.alert);
  if (state.teamNewsLoading && !rows.length) {
    target.innerHTML = '<p class="muted-empty">Consultando FútbolFantasy y el resto de fuentes...</p>';
    return;
  }
  target.innerHTML = rows.length ? rows.map(({ player, articles, alert }) => `
    <article class="favorite-player-row team-news-row">
      <div class="favorite-player-main">
        ${renderPlayerMedia(player, "sm")}
        <div class="favorite-player-copy">
          <div class="player-name-line"><strong>${escapeHtml(player.name)}</strong>${renderRecentFormDots(player)}</div>
          <span>${renderPositionBadge(player.position)} ${escapeHtml(player.team || "Sin equipo")}</span>
          ${alert ? `<span class="favorite-watch-badge rival">${escapeHtml(alert)}</span>` : ""}
        </div>
      </div>
      <div class="favorite-news-list">
        ${articles.map((article) => `<a class="favorite-news-item" href="${escapeHtml(article.link || "#")}" target="_blank" rel="noopener">
          <span>${escapeHtml(article.source || "Fuente Fantasy")}</span>
          <strong>${escapeHtml(article.title || "Abrir noticia")}</strong>
          <time datetime="${escapeHtml(article.publishedAt)}">${escapeHtml(formatPlayerNewsDate(article.publishedAt))}</time>
        </a>`).join("") || '<span class="muted-empty">Sin enlace reciente; se muestra la alerta de las fuentes del jugador.</span>'}
      </div>
    </article>
  `).join("") : '<p class="muted-empty">No se han encontrado noticias ni alertas Fantasy relevantes para los jugadores actuales.</p>';
};

const refreshTeamNews = async ({ force = false, silent = false } = {}) => {
  if (!state.teamPlayers.length || state.teamNewsLoading) {
    renderTeamNews();
    return false;
  }
  state.teamNewsLoading = true;
  if (!silent) setTeamNewsStatus("Buscando noticias vinculadas a los jugadores de tu equipo...", "busy");
  renderTeamNews();
  try {
    const response = await apiFetch(`/api/team-news${force ? "?force=1" : ""}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        competition: state.competition === "worldcup" ? "worldcup" : "club",
        players: state.teamPlayers.map((player) => ({
          key: favoritePlayerKey(player),
          name: player.name,
          team: player.team,
          clubTeam: player.clubTeam || player.baseTeam || "",
          nationalTeam: player.nationalTeam || "",
          position: player.position,
          biwengerPlayerId: player.biwengerPlayerId,
          sourceLinks: player.sourceLinks || {}
        }))
      })
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(payload.error || "No se pudieron cargar las noticias del equipo.");
    state.teamNews = Array.isArray(payload.players) ? payload.players : [];
    state.teamNewsUpdatedAt = payload.generatedAt || new Date().toISOString();
    const newsCount = state.teamNews.reduce((sum, entry) => sum + (Array.isArray(entry.articles) ? entry.articles.length : 0), 0);
    setTeamNewsStatus(`${newsCount} noticias relacionadas con ${state.teamPlayers.length} jugadores de tu equipo.`, "ready");
    return true;
  } catch (error) {
    if (!silent) setTeamNewsStatus(error.message || "No se pudieron actualizar las noticias del equipo.", "error");
    return false;
  } finally {
    state.teamNewsLoading = false;
    renderTeamNews();
  }
};

const renderFavoritePlayerRow = (player, options = {}) => `
  <article class="favorite-player-row" data-favorite-row="${escapeHtml(favoritePlayerKey(player))}">
    <div class="favorite-player-main">
      ${renderPlayerMedia(player, "sm")}
      <div class="favorite-player-copy">
        <div class="player-name-line"><strong>${escapeHtml(player.name)}</strong>${renderRecentFormDots(player)}</div>
        <span>${renderPositionBadge(player.position)} ${escapeHtml(player.team || "Sin equipo")} · ${formatMoney(Number(player.biwengerValue || player.price || 0))}</span>
        ${options.showStatus === false ? "" : renderFavoriteStatusBadges(player)}
      </div>
      ${renderFavoriteButton(player)}
    </div>
    ${options.showNews === false ? "" : renderFavoriteNews(player)}
  </article>
`;

const favoriteAlertHistory = () => {
  const history = readJsonStorage(FAVORITE_ALERT_HISTORY_KEY, {});
  return Array.isArray(history[String(state.activeLeagueId || "default")])
    ? history[String(state.activeLeagueId || "default")]
    : [];
};

const writeFavoriteAlertHistory = (alerts) => {
  const history = readJsonStorage(FAVORITE_ALERT_HISTORY_KEY, {});
  history[String(state.activeLeagueId || "default")] = alerts.slice(0, 50);
  writeJsonStorage(FAVORITE_ALERT_HISTORY_KEY, history);
};

const renderFavorites = () => {
  const navCount = qs("#favorite-nav-count");
  if (navCount) {
    navCount.textContent = String(state.favorites.length);
    navCount.hidden = state.favorites.length === 0;
  }
  if (shouldSkipComponentRender("favorites", "favorites")) return;
  const currentList = qs("#favorite-current-list");
  const results = qs("#favorite-search-results");
  const alertList = qs("#favorite-alerts-list");
  const total = qs("#favorite-total");
  if (!currentList || !results || !alertList) return;

  const favorites = state.favorites.map(currentFavoritePlayer);
  currentList.innerHTML = favorites.length
    ? favorites.map((player) => renderFavoritePlayerRow(player)).join("")
    : '<p class="muted-empty">Todavía no sigues a ningún jugador. Utiliza el buscador o pulsa la estrella en Mercado y Mi equipo.</p>';
  if (total) total.textContent = `${favorites.length} jugador${favorites.length === 1 ? "" : "es"}`;
  if (navCount) {
    navCount.hidden = favorites.length === 0;
    navCount.textContent = String(favorites.length);
  }

  const alerts = favoriteAlertHistory();
  state.favoriteAlerts = alerts;
  alertList.innerHTML = alerts.length ? alerts.slice(0, 12).map((alert) => {
    const player = favoritePlayerFromKey(alert.playerKey) || { name: alert.playerName, team: "", position: "MC", media: {} };
    return `<article class="favorite-alert-row ${escapeHtml(alert.kind)}">
      ${renderPlayerMedia(player, "sm")}
      <div class="favorite-alert-copy"><div class="player-name-line"><strong>${escapeHtml(alert.playerName)}</strong>${renderRecentFormDots(player)}</div><span>${escapeHtml(alert.message)}</span></div>
      <time datetime="${escapeHtml(alert.occurredAt)}">${formatActivityDate(alert.occurredAt)}</time>
    </article>`;
  }).join("") : '<p class="muted-empty">Aún no se han detectado movimientos de tus favoritos.</p>';

  const query = normalize(qs("#favorite-search-name")?.value || "");
  const position = qs("#favorite-search-position")?.value || "all";
  if (!query && position === "all") {
    results.innerHTML = '<p class="muted-empty">Escribe un nombre o selecciona una demarcación para buscar jugadores.</p>';
    return;
  }
  const favoriteSearchDistance = (left, right, limit = 2) => {
    if (Math.abs(left.length - right.length) > limit) return limit + 1;
    let previous = Array.from({ length: right.length + 1 }, (_, index) => index);
    for (let row = 1; row <= left.length; row += 1) {
      const current = [row];
      let rowMinimum = current[0];
      for (let column = 1; column <= right.length; column += 1) {
        const value = Math.min(
          current[column - 1] + 1,
          previous[column] + 1,
          previous[column - 1] + (left[row - 1] === right[column - 1] ? 0 : 1)
        );
        current[column] = value;
        rowMinimum = Math.min(rowMinimum, value);
      }
      if (rowMinimum > limit) return limit + 1;
      previous = current;
    }
    return previous[right.length];
  };
  const favoriteNameScore = (name) => {
    if (!query) return 0;
    const candidate = normalize(name);
    if (candidate === query) return 0;
    if (candidate.startsWith(query)) return 1;
    if (candidate.includes(query)) return 2;
    const tokens = candidate.split(/\s+/).filter(Boolean);
    const distance = Math.min(favoriteSearchDistance(candidate, query), ...tokens.map((token) => favoriteSearchDistance(token, query)));
    return query.length >= 4 && distance <= 2 ? 10 + distance : Number.POSITIVE_INFINITY;
  };
  const filtered = state.favoriteCatalog.map((player) => ({ player, score: favoriteNameScore(player.name) })).filter(({ player, score }) => {
    const nameMatches = !query || Number.isFinite(score);
    const positionMatches = position === "all" || player.position === position;
    return nameMatches && positionMatches;
  }).sort((left, right) => left.score - right.score || left.player.name.localeCompare(right.player.name, "es")).slice(0, 80).map(({ player }) => player);
  results.innerHTML = filtered.length
    ? filtered.map((player) => renderFavoritePlayerRow(player, { showStatus: true, showNews: false })).join("")
    : '<p class="muted-empty">No hay jugadores que coincidan con esta búsqueda.</p>';
};

let favoriteCatalogSearchTimer = null;
const ensureExtendedFavoriteCatalog = async () => {
  if (state.favoriteCatalogExtended || state.favoriteCatalogExtending || !canUseApi()) return;
  if (state.favoriteCatalogLoading) {
    window.clearTimeout(favoriteCatalogSearchTimer);
    favoriteCatalogSearchTimer = window.setTimeout(ensureExtendedFavoriteCatalog, 250);
    return;
  }
  state.favoriteCatalogExtending = true;
  try {
    const activeCompetition = state.competition === "worldcup" ? "world-cup" : "la-liga";
    const alternateCompetition = activeCompetition === "world-cup" ? "la-liga" : "world-cup";
    setFavoritesStatus("Buscando también en el catálogo completo de Biwenger...", "busy");
    const response = await apiFetch(`/api/player-catalog?competition=${encodeURIComponent(alternateCompetition)}&score=2`);
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(payload.error || "No se pudo ampliar el catálogo de jugadores.");
    const combined = [...state.favoriteCatalog, ...hydrateImportedPlayers(payload.players || [])];
    const uniquePlayers = new Map();
    combined.forEach((player) => {
      const key = favoritePlayerKey(player);
      if (!uniquePlayers.has(key)) uniquePlayers.set(key, player);
    });
    state.favoriteCatalog = [...uniquePlayers.values()];
    state.favoriteCatalogExtended = true;
    setFavoritesStatus(`${state.favoriteCatalog.length} jugadores disponibles en los catálogos completos de Biwenger.`, "ready");
    renderFavorites();
  } catch (error) {
    setFavoritesStatus(error.message || "No se pudo ampliar la búsqueda de jugadores.", "error");
  } finally {
    state.favoriteCatalogExtending = false;
  }
};

const flushFavoriteNotificationQueue = async (newAlerts = [], currentPlayers = {}, now = Date.now()) => {
  const context = decisionContextKey();
  const queueKey = `radar-fantasy.favorite-notification-queue.v1.${context}`;
  const queued = readJsonStorage(queueKey, []);
  const all = [...queued, ...newAlerts.map((alert) => ({ ...alert, expected: currentPlayers[alert.playerKey], queuedAt: now }))];
  const byTransition = new Map();
  all.forEach((alert) => {
    if (!Number.isFinite(Number(alert.queuedAt)) || now - Number(alert.queuedAt) > 6 * 3600000) return;
    if (!state.favorites.some((favorite) => favoritePlayerKey(favorite) === alert.playerKey)) return;
    const current = currentPlayers[alert.playerKey];
    if (!current) return;
    if (alert.kind === "market" && (!current.inMarket || current.sellerType !== alert.expected?.sellerType || current.sellerName !== alert.expected?.sellerName || current.salePrice !== alert.expected?.salePrice)) return;
    if (alert.kind === "clause" && (!current.clauseAvailable || current.clause !== alert.expected?.clause)) return;
    byTransition.set(`${alert.playerKey}:${alert.kind}`, alert);
  });
  const pending = [...byTransition.values()];
  writeJsonStorage(queueKey, pending);
  if (!pending.length) return false;
  const priority = pending.some((alert) => alert.kind === "health") ? 100 : 82;
  const body = pending.slice(0, 3).map((alert) => `${alert.playerName}: ${alert.message}`).join(" · ")
    + (pending.length > 3 ? ` · y ${pending.length - 3} novedades más en Favoritos.` : "");
  const sent = await showDecisionNotification(`Favoritos · ${pending.length} novedad${pending.length === 1 ? "" : "es"}`, body,
    `${context}:favorites:${pending.map((alert) => alert.id).join(":")}`, "favorites", priority);
  // A response for another account/league may arrive after a switch: only touch the original queue.
  if (sent) {
    const delivered = new Set(pending.map((alert) => alert.id));
    writeJsonStorage(queueKey, readJsonStorage(queueKey, []).filter((alert) => !delivered.has(alert.id)));
  }
  return sent;
};

const processFavoriteWatchTransitions = async (payload) => {
  const leagueKey = decisionContextKey();
  const snapshots = readJsonStorage(FAVORITE_WATCH_STATE_KEY, {});
  const previous = snapshots[leagueKey] || null;
  const catalogMap = new Map((payload.players || []).map((player) => [favoritePlayerKey(player), player]));
  const currentPlayers = {};
  const newAlerts = [];
  state.favorites.forEach((favorite) => {
    const key = favoritePlayerKey(favorite);
    const player = catalogMap.get(key) || favorite;
    const status = favoriteWatchStatus(player);
    const before = previous?.players?.[key];
    const current = {
      inMarket: status.inMarket,
      sellerType: status.sellerType || "",
      sellerName: status.sellerName || "",
      salePrice: status.salePrice || null,
      clauseAvailable: status.clauseAvailable,
      clause: status.clause || null
    };
    if (payload.marketDataAvailable === false && before) {
      current.inMarket = Boolean(before.inMarket);
      current.sellerType = before.sellerType || "";
      current.sellerName = before.sellerName || "";
      current.salePrice = before.salePrice || null;
    }
    if (!payload.clauseDataAvailable && before) {
      current.clauseAvailable = Boolean(before.clauseAvailable);
      current.clause = before.clause || null;
    }
    currentPlayers[key] = current;
    if (!before) return;
    if (current.inMarket && (!before.inMarket || before.sellerType !== current.sellerType || before.sellerName !== current.sellerName)) {
      const rival = current.sellerType === "rival";
      newAlerts.push({
        id: `${Date.now()}-${key}-market`,
        playerKey: key,
        playerName: player.name,
        kind: "market",
        message: rival
          ? `${current.sellerName || "Un rival"} lo ha puesto en venta${current.salePrice ? ` por ${formatFinanceMoney(current.salePrice)}` : ""}.`
          : "Ha salido libre al mercado de Biwenger.",
        occurredAt: new Date().toISOString()
      });
    }
    if (payload.clauseDataAvailable && previous.clauseDataAvailable && current.clauseAvailable && !before.clauseAvailable) {
      newAlerts.push({
        id: `${Date.now()}-${key}-clause`,
        playerKey: key,
        playerName: player.name,
        kind: "clause",
        message: `Su cláusula ya está disponible${current.clause ? ` por ${formatFinanceMoney(current.clause)}` : ""}.`,
        occurredAt: new Date().toISOString()
      });
    }
  });
  snapshots[leagueKey] = {
    updatedAt: new Date().toISOString(),
    marketDataAvailable: payload.marketDataAvailable === false ? Boolean(previous?.marketDataAvailable) : true,
    clauseDataAvailable: payload.clauseDataAvailable ? true : Boolean(previous?.clauseDataAvailable),
    players: currentPlayers
  };
  writeJsonStorage(FAVORITE_WATCH_STATE_KEY, snapshots);
  if (newAlerts.length) writeFavoriteAlertHistory([...newAlerts].reverse().concat(favoriteAlertHistory()));
  await flushFavoriteNotificationQueue(newAlerts, currentPlayers);
};

const refreshFavoriteNews = async ({ force = false, silent = false } = {}) => {
  const favorites = state.favorites.map(currentFavoritePlayer);
  if (!favorites.length) {
    state.favoriteNews = [];
    state.favoriteNewsUpdatedAt = null;
    renderFavorites();
    return false;
  }
  if (state.favoriteNewsLoading) return false;
  state.favoriteNewsLoading = true;
  if (!silent) setFavoritesStatus("Actualizando noticias de favoritos...", "busy");
  renderFavorites();
  try {
    let payload = { players: [] };
    if (canUseApi()) {
      const response = await apiFetch(`/api/favorite-news${force ? "?force=1" : ""}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          competition: state.competition === "worldcup" ? "worldcup" : "club",
          players: favorites.map((player) => ({
            key: favoritePlayerKey(player),
            name: player.name,
            team: player.team,
            clubTeam: player.clubTeam || player.baseTeam || "",
            nationalTeam: player.nationalTeam || "",
            position: player.position,
            biwengerPlayerId: player.biwengerPlayerId,
            sourceLinks: player.sourceLinks || {}
          }))
        })
      });
      payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(payload.error || "No se pudieron cargar noticias de favoritos.");
    }
    state.favoriteNews = Array.isArray(payload.players) ? payload.players : [];
    state.favoriteNewsUpdatedAt = payload.generatedAt || new Date().toISOString();
    renderFavorites();
    if (!silent) {
      const newsCount = state.favoriteNews.reduce((sum, entry) => sum + (Array.isArray(entry.articles) ? entry.articles.length : 0), 0);
      setFavoritesStatus(`Favoritos actualizados: ${newsCount} titulares directos para ${favorites.length} jugador${favorites.length === 1 ? "" : "es"}.`, "ready");
    }
    return true;
  } catch (error) {
    if (!silent) setFavoritesStatus(error.message || "No se pudieron actualizar las noticias de favoritos.", "error");
    renderFavorites();
    return false;
  } finally {
    state.favoriteNewsLoading = false;
    renderFavorites();
  }
};

const loadFavoriteCatalog = async ({ force = false, notify = true } = {}) => {
  if (state.favoriteCatalogLoading) return false;
  if (!force && state.favoriteCatalog.length) {
    renderFavorites();
    return true;
  }
  state.favoriteCatalogLoading = true;
  setFavoritesStatus("Actualizando jugadores, mercado y cláusulas...", "busy");
  try {
    let payload = null;
    const competition = state.competition === "worldcup" ? "world-cup" : "la-liga";
    if (canUseApi()) {
      const publicResponse = await apiFetch(`/api/player-catalog?competition=${encodeURIComponent(competition)}&score=2`);
      const publicPayload = await publicResponse.json().catch(() => ({}));
      if (publicResponse.ok) {
        payload = {
          ...publicPayload,
          players: hydrateImportedPlayers(publicPayload.players || []),
          marketDataAvailable: false,
          clauseDataAvailable: false
        };
      }
      if (state.biwenger.connected) {
        const privateResponse = await apiFetch("/api/biwenger/watchlist");
        const privatePayload = await privateResponse.json().catch(() => ({}));
        if (privateResponse.ok) {
          const privatePlayers = hydrateImportedPlayers(privatePayload.players || []);
          const privateById = new Map(privatePlayers.map((player) => [favoritePlayerKey(player), player]));
          const publicPlayers = payload?.players || [];
          payload = {
            ...privatePayload,
            players: publicPlayers.length
              ? publicPlayers.map((player) => ({ ...player, ...(privateById.get(favoritePlayerKey(player)) || {}) }))
              : privatePlayers
          };
        } else if (!payload) {
          throw new Error(privatePayload.error || "No se pudo cargar el catálogo de Biwenger.");
        }
      }
    }
    if (!payload) {
      const combined = [...state.players, ...state.teamPlayers, ...state.favorites];
      const unique = new Map(combined.map((player) => [favoritePlayerKey(player), player]));
      payload = { players: [...unique.values()], marketDataAvailable: false, clauseDataAvailable: false };
    }
    if (notify) await processFavoriteWatchTransitions(payload);
    state.favoriteCatalog = payload.players;
    state.favoriteCatalogExtended = false;
    state.favoriteClauseDataAvailable = Boolean(payload.clauseDataAvailable);
    setFavoritesStatus(
      payload.source === "Biwenger catalogo publico" || state.favoriteCatalog.length > 100
        ? `${state.favoriteCatalog.length} jugadores del catálogo completo de Biwenger. ${state.biwenger.connected ? "Mercado y cláusulas actualizados." : "Conecta tu liga para vigilar mercado y cláusulas."}`
        : "No se pudo consultar el catálogo completo; se muestran temporalmente los jugadores guardados.",
      state.favoriteCatalog.length > 100 ? "ready" : ""
    );
    renderFavorites();
    return true;
  } catch (error) {
    setFavoritesStatus(error.message || "No se pudieron actualizar los favoritos.", "error");
    renderFavorites();
    return false;
  } finally {
    state.favoriteCatalogLoading = false;
  }
};

const refreshFavoritesAll = async ({ force = true } = {}) => {
  const loaded = await loadFavoriteCatalog({ force });
  if (state.favorites.length) await refreshFavoriteNews({ force, silent: !loaded });
  return loaded;
};

const toggleFavoritePlayer = async (player) => {
  if (!player) return;
  const key = favoritePlayerKey(player);
  const existingIndex = state.favorites.findIndex((favorite) => favoritePlayerKey(favorite) === key);
  if (existingIndex >= 0) state.favorites.splice(existingIndex, 1);
  else state.favorites.push(favoriteStoredPlayer(player));
  state.favoriteStateUpdatedAt = writeLeagueFavoritesCacheEntry(state.activeLeagueId, state.favorites);
  const catalog = state.favoriteCatalog;
  await saveActiveLeague();
  if (!state.favoriteCatalog.length) state.favoriteCatalog = catalog;
  renderTable();
  renderTeam();
  renderFavorites();
  setFavoritesStatus(existingIndex >= 0 ? `${player.name} eliminado de favoritos.` : `${player.name} añadido a favoritos.`, "ready");
  if (existingIndex < 0) refreshFavoriteNews({ force: true, silent: true });
};

const trackedTeamKey = (name) => normalize(String(name || "")).replace(/\s+/g, " ").trim();
const sanitizeTrackedTeamName = (value) => String(value || "").replace(/\s+/g, " ").trim().slice(0, 60);

const applyTeamTrackingPayload = (payload = {}, { preservePreferences = false } = {}) => {
  state.trackedTeams = Array.isArray(payload.teams)
    ? payload.teams.map((team) => sanitizeTrackedTeamName(team)).filter(Boolean)
    : [];
  state.trackedTeamArticles = Array.isArray(payload.articles) ? payload.articles : [];
  const allowedKeys = new Set(state.trackedTeams.map((team) => trackedTeamKey(team)));
  state.trackedTeamFilter = Array.isArray(payload.filter)
    ? payload.filter
      .map((team) => sanitizeTrackedTeamName(team))
      .filter((team) => allowedKeys.has(trackedTeamKey(team)))
    : (preservePreferences ? state.trackedTeamFilter : []);
  state.trackedTeamSourceFilter = Array.isArray(payload.sourceFilter)
    ? payload.sourceFilter.map((source) => String(source || "").trim()).filter(Boolean)
    : state.trackedTeamSourceFilter;
  state.trackedTeamsUpdatedAt = payload.updatedAt || null;
  writeTeamTrackingStorage({
    teams: state.trackedTeams,
    articles: state.trackedTeamArticles,
    updatedAt: state.trackedTeamsUpdatedAt,
    filter: state.trackedTeamFilter,
    sourceFilter: state.trackedTeamSourceFilter
  });
};

const setTeamTrackingStatus = (message, mode = "") => {
  const status = qs("#team-tracking-status");
  if (!status) return;
  status.dataset.mode = mode;
  const text = status.querySelector("span:last-child");
  if (text) text.textContent = message;
};

const renderTrackedTeamChips = () => {
  const target = qs("#team-tracking-list");
  if (!target) return;
  target.innerHTML = state.trackedTeams.length
    ? state.trackedTeams.map((team) => `
      <article class="team-tracking-team-chip">
        <strong>${escapeHtml(team)}</strong>
        <button class="ghost-button team-tracking-remove" type="button" data-remove-tracked-team="${escapeHtml(team)}" aria-label="Quitar ${escapeHtml(team)}">×</button>
      </article>
    `).join("")
    : '<p class="muted-empty">Todavía no sigues a ningún equipo. Añade uno para reunir noticias recientes.</p>';
};

const visibleTrackedTeamArticles = () => {
  const selectedTeams = new Set(state.trackedTeamFilter.map((team) => trackedTeamKey(team)));
  const selectedSources = new Set(state.trackedTeamSourceFilter.map((source) => normalize(source)));
  return state.trackedTeamArticles.filter((article) => {
    const teamMatches = !selectedTeams.size || (article.teams || []).some((team) => selectedTeams.has(trackedTeamKey(team)));
    const sourceMatches = !selectedSources.size || selectedSources.has(normalize(article.source || ""));
    return teamMatches && sourceMatches;
  });
};

const renderTrackedTeamFilter = () => {
  const target = qs("#team-tracking-filter");
  if (!target) return;
  if (state.trackedTeams.length <= 1) {
    target.hidden = true;
    target.innerHTML = "";
    return;
  }
  target.hidden = false;
  target.innerHTML = state.trackedTeams.map((team) => {
    const active = state.trackedTeamFilter.length ? state.trackedTeamFilter.some((item) => trackedTeamKey(item) === trackedTeamKey(team)) : false;
    return `<button class="ghost-button team-tracking-filter-chip ${active ? "active" : ""}" type="button" data-team-tracking-filter="${escapeHtml(team)}" aria-pressed="${active ? "true" : "false"}">${escapeHtml(team)}</button>`;
  }).join("");
};

const formatTrackedTeamDate = (value) => {
  const date = value ? new Date(value) : null;
  if (!date || Number.isNaN(date.getTime())) return "Ahora";
  return date.toLocaleString("es-ES", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
};

const renderTrackedTeamFeed = () => {
  const target = qs("#team-tracking-feed");
  const total = qs("#team-tracking-total");
  if (!target) return;
  const visibleArticles = visibleTrackedTeamArticles();
  if (total) total.textContent = `${visibleArticles.length} noticia${visibleArticles.length === 1 ? "" : "s"}`;
  target.innerHTML = visibleArticles.length
    ? visibleArticles.map((article) => `
      <article class="team-tracking-article">
        <header>
          <span class="team-tracking-source">${escapeHtml(article.source || "AS / MARCA")}</span>
          <time class="team-tracking-published" datetime="${escapeHtml(article.publishedAt || "")}">${escapeHtml(formatTrackedTeamDate(article.publishedAt))}</time>
        </header>
        <a href="${escapeHtml(article.link || "#")}" target="_blank" rel="noopener">${escapeHtml(article.title || "Noticia sin título")}</a>
        <div class="team-tracking-badges">
          ${(article.teams || []).map((team) => `<span class="team-tracking-badge">${escapeHtml(team)}</span>`).join("")}
        </div>
      </article>
    `).join("")
    : `<p class="muted-empty">${state.trackedTeams.length ? (state.trackedTeamFilter.length ? "No hay titulares visibles con el filtro actual. Marca otro equipo o desactiva el filtro." : "Todavía no han llegado titulares para los equipos seguidos. Pulsa Actualizar noticias.") : "Añade equipos y aparecerán aquí las últimas noticias filtradas."}</p>`;
};

const renderTeamTracking = () => {
  if (shouldSkipComponentRender("team-tracking", "team-tracking")) return;
  renderTrackedTeamChips();
  renderTrackedTeamFilter();
  renderTrackedTeamSourceFilter();
  renderTrackedTeamFeed();
};

const loadLocalTeamTracking = () => {
  applyTeamTrackingPayload(readTeamTrackingStorage());
  renderTeamTracking();
};

const syncTeamTrackingFromServer = async () => {
  if (!canUseApi()) return false;
  try {
    const response = await apiFetch(isNativeRuntime() ? "/api/mobile/team-tracking/feed" : "/api/team-tracking", isNativeRuntime()
      ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ teams: state.trackedTeams, competition: state.competition === "worldcup" ? "worldcup" : "club" }) }
      : {});
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(payload.error || "No se pudo cargar el seguimiento de equipos.");
    applyTeamTrackingPayload(payload, { preservePreferences: isNativeRuntime() });
    renderTeamTracking();
    return true;
  } catch (error) {
    return false;
  }
};

const saveTrackedTeams = async () => {
  writeTeamTrackingStorage({
    teams: state.trackedTeams,
    articles: state.trackedTeamArticles,
    updatedAt: state.trackedTeamsUpdatedAt,
    filter: state.trackedTeamFilter,
    sourceFilter: state.trackedTeamSourceFilter
  });
  scheduleLocalDatabaseCheckpoint();
  if (!canUseApi() || isNativeRuntime()) return;
  try {
    await apiFetch("/api/team-tracking/save", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ teams: state.trackedTeams })
    });
  } catch (error) {
    // Local copy remains authoritative until the API is reachable again.
  }
};

const refreshTrackedTeamFeed = async ({ force = false } = {}) => {
  if (!state.trackedTeams.length) {
    state.trackedTeamArticles = [];
    renderTeamTracking();
    setTeamTrackingStatus("Añade al menos un equipo para refrescar noticias.", "");
    return false;
  }
  if (state.trackedTeamFeedLoading) return false;
  state.trackedTeamFeedLoading = true;
  setTeamTrackingStatus("Consultando FutbolFantasy, AS y MARCA...", "busy");
  try {
    const params = new URLSearchParams();
    if (force) params.set("force", "1");
    params.set("competition", state.competition === "worldcup" ? "worldcup" : "club");
    const query = params.toString() ? `?${params.toString()}` : "";
    let payload = null;
    if (canUseApi()) {
      const response = await apiFetch(isNativeRuntime() ? "/api/mobile/team-tracking/feed" : `/api/team-tracking/feed${query}`, isNativeRuntime()
        ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ teams: state.trackedTeams, competition: state.competition === "worldcup" ? "worldcup" : "club", force: force ? 1 : 0 }) }
        : {});
      payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(payload.error || "No se pudieron refrescar las noticias de equipos.");
    } else {
      payload = readTeamTrackingStorage();
    }
    applyTeamTrackingPayload(payload, { preservePreferences: isNativeRuntime() });
    renderTeamTracking();
    setTeamTrackingStatus(`Seguimiento actualizado: ${state.trackedTeamArticles.length} titulares para ${state.trackedTeams.length} equipo${state.trackedTeams.length === 1 ? "" : "s"}.`, "ready");
    return true;
  } catch (error) {
    renderTeamTracking();
    setTeamTrackingStatus(error.message || "No se pudieron actualizar las noticias de equipos.", "error");
    return false;
  } finally {
    state.trackedTeamFeedLoading = false;
  }
};

const addTrackedTeam = async () => {
  const input = qs("#team-tracking-name");
  const teamName = sanitizeTrackedTeamName(input?.value || "");
  if (!teamName) {
    setTeamTrackingStatus("Escribe un equipo para añadirlo al seguimiento.", "error");
    input?.focus();
    return;
  }
  const key = trackedTeamKey(teamName);
  if (state.trackedTeams.some((team) => trackedTeamKey(team) === key)) {
    setTeamTrackingStatus(`${teamName} ya está en seguimiento.`, "ready");
    if (input) input.value = "";
    return;
  }
  state.trackedTeams.unshift(teamName);
  state.trackedTeams = state.trackedTeams.slice(0, 24);
  state.trackedTeamsUpdatedAt = new Date().toISOString();
  if (input) input.value = "";
  renderTeamTracking();
  setTeamTrackingStatus(`${teamName} añadido al seguimiento global.`, "ready");
  await saveTrackedTeams();
  void refreshTrackedTeamFeed({ force: true });
};

const removeTrackedTeam = async (teamName) => {
  const key = trackedTeamKey(teamName);
  state.trackedTeams = state.trackedTeams.filter((team) => trackedTeamKey(team) !== key);
  state.trackedTeamArticles = state.trackedTeamArticles.filter((article) => !(article.teams || []).some((team) => trackedTeamKey(team) === key));
  state.trackedTeamFilter = state.trackedTeamFilter.filter((team) => trackedTeamKey(team) !== key);
  state.trackedTeamsUpdatedAt = new Date().toISOString();
  renderTeamTracking();
  setTeamTrackingStatus(`${teamName} eliminado del seguimiento.`, "ready");
  await saveTrackedTeams();
};

const toggleTrackedTeamFilter = (teamName) => {
  const normalized = sanitizeTrackedTeamName(teamName);
  if (!normalized) return;
  const key = trackedTeamKey(normalized);
  const exists = state.trackedTeamFilter.some((team) => trackedTeamKey(team) === key);
  state.trackedTeamFilter = exists
    ? state.trackedTeamFilter.filter((team) => trackedTeamKey(team) !== key)
    : [...state.trackedTeamFilter, normalized];
  writeTeamTrackingStorage({
    teams: state.trackedTeams,
    articles: state.trackedTeamArticles,
    updatedAt: state.trackedTeamsUpdatedAt,
    filter: state.trackedTeamFilter,
    sourceFilter: state.trackedTeamSourceFilter
  });
  renderTeamTracking();
  setTeamTrackingStatus(
    state.trackedTeamFilter.length
      ? `Filtro activo: ${state.trackedTeamFilter.join(", ")}.`
      : "Filtro desactivado: vuelves a ver noticias de todos los equipos seguidos.",
    "ready"
  );
};

const toggleTrackedTeamSourceFilter = (source) => {
  const normalized = String(source || "").trim();
  if (!normalized) return;
  const current = state.trackedTeamSourceFilter.length ? state.trackedTeamSourceFilter : [...TEAM_TRACKING_SOURCES];
  const key = normalize(normalized);
  const selected = current.some((item) => normalize(item) === key);
  const next = selected
    ? current.filter((item) => normalize(item) !== key)
    : [...current, normalized];
  state.trackedTeamSourceFilter = next.length === TEAM_TRACKING_SOURCES.length ? [] : next;
  writeTeamTrackingStorage({
    teams: state.trackedTeams,
    articles: state.trackedTeamArticles,
    updatedAt: state.trackedTeamsUpdatedAt,
    filter: state.trackedTeamFilter,
    sourceFilter: state.trackedTeamSourceFilter
  });
  renderTeamTracking();
};

const healthMeta = (player) => {
  const health = player.health || {};
  if (health.status === "injured") return { className: "injured", mark: "×", label: "Lesionado" };
  if (health.status === "suspended") return { className: "suspended", mark: "", label: "Sancionado" };
  if (health.status === "doubtful") return { className: "doubtful", mark: "?", label: "Duda" };
  if (health.status === "unknown") return { className: "unknown", mark: "-", label: "Sin dato" };
  return { className: "available", mark: "OK", label: "Disponible" };
};

const renderHealthBadge = (player) => {
  const meta = healthMeta(player);
  const health = player.health || {};
  const title = [meta.label, health.detail, health.expectedReturn].filter(Boolean).join(" - ");
  const detail = [health.detail, health.expectedReturn && !String(health.detail || "").includes(health.expectedReturn) ? health.expectedReturn : ""].filter(Boolean).join(" · ");
  const medicalUrl = health.medicalUrl || null;
  return `<div class="health-cell"><span class="health-badge ${meta.className}" title="${escapeHtml(title)}"><b>${escapeHtml(meta.mark)}</b><span>${escapeHtml(meta.label)}</span></span>${detail ? `<small>${escapeHtml(detail)}</small>` : ""}${medicalUrl ? `<a href="${escapeHtml(medicalUrl)}" target="_blank" rel="noopener">Parte médico</a>` : ""}</div>`;
};

const readTeamAlertsState = () => {
  try {
    return JSON.parse(readLocalValue(platformStorageKey(TEAM_ALERTS_READ_KEY)) || "{}") || {};
  } catch (error) {
    return {};
  }
};

const writeTeamAlertsState = (value) => {
  try {
    writeLocalValue(platformStorageKey(TEAM_ALERTS_READ_KEY), JSON.stringify(value));
  } catch (error) {
    // Alertas still work in memory when private browsing blocks storage.
  }
};

const explicitPlayerStatusText = (player) => [
  player.statusText,
  player.note,
  player.health?.label,
  player.health?.detail,
  player.health?.expectedReturn,
  ...(player.riskReasons || []),
  player.sourceSummary?.fantasy?.lineupStatus,
  player.sourceSummary?.fantasy?.availability,
  player.sourceSummary?.fantasy?.predictionText
].filter(Boolean).join(" ");

const playerTeamAlert = (player, lineupIds) => {
  const health = player.health || {};
  const status = String(health.status || "unknown").toLowerCase();
  const statusText = normalize(explicitPlayerStatusText(player));
  const fantasy = player.sourceSummary?.fantasy || {};
  const identity = player.sourceSummary?.identity || {};
  const inLineup = lineupIds.has(String(player.id)) || lineupIds.has(String(player.biwengerPlayerId || ""));
  const confirmedNonStarter = fantasy.confirmedStarter === false
    || ["bench", "substitute", "not-starting", "non-starter", "out"].includes(String(fantasy.lineupStatus || "").toLowerCase())
    || /no titular confirmado|suplente confirmado|descartado|fuera de la convocatoria|no convocado/.test(statusText);
  const outsideCompetition = player.outOfCompetition === true
    || player.activeInCompetition === false
    || identity.competitionMismatch === true
    || /fuera de (la )?(competicion|liga)|abandona (la )?(competicion|liga)|ya no (juega|pertenece) (en|a)|traspasado a otra (liga|competicion)/.test(statusText);

  let kind = "";
  let title = "";
  let message = "";
  let priority = 0;

  if (status === "suspended") {
    kind = "suspended";
    title = "Sancionado para el próximo partido";
    message = health.detail || "No estará disponible por sanción o acumulación de tarjetas.";
    priority = 100;
  } else if (status === "injured") {
    kind = "injured";
    title = "Jugador lesionado";
    message = [health.detail, health.expectedReturn ? `Regreso previsto: ${health.expectedReturn}` : ""].filter(Boolean).join(" · ") || "Revisa su parte médico antes de mantenerlo en el once.";
    priority = 95;
  } else if (outsideCompetition) {
    kind = "outside";
    title = "Fuera de la competición";
    message = "Las fuentes indican que ya no pertenece a la competición de esta liga.";
    priority = 92;
  } else if (confirmedNonStarter) {
    kind = "nonstarter";
    title = "No será titular";
    message = "Las fuentes lo sitúan fuera del once inicial del próximo partido.";
    priority = 82;
  } else if (status === "doubtful") {
    kind = "doubtful";
    title = "Duda para el próximo partido";
    message = [health.detail, health.expectedReturn].filter(Boolean).join(" · ") || "Su disponibilidad todavía no está confirmada.";
    priority = 72;
  }

  if (!kind) return null;
  if (inLineup) {
    title = `Cambio recomendado en tu once: ${title.toLowerCase()}`;
    priority += 30;
  }
  return {
    id: `${player.biwengerPlayerId || player.id}:${kind}`,
    player,
    kind,
    title,
    message,
    priority,
    inLineup
  };
};

const buildTeamAlerts = () => {
  const lineupIds = new Set((state.editableLineup?.playerIds || []).map(String));
  return [...state.teamPlayers, ...state.teamDepartures]
    .map(playerForCompetition)
    .map((player) => playerTeamAlert(player, lineupIds))
    .filter(Boolean)
    .sort((a, b) => b.priority - a.priority || a.player.name.localeCompare(b.player.name, "es"));
};

const teamAlertsSignature = (alerts) => alerts.map((alert) => `${alert.id}:${alert.inLineup ? 1 : 0}`).join("|");

const renderTeamAlerts = () => {
  const button = qs("#team-alerts-button");
  const count = qs("#team-alerts-count");
  const list = qs("#team-alerts-list");
  const summary = qs("#team-alerts-summary");
  if (!button || !count || !list || !summary) return;

  state.teamAlerts = buildTeamAlerts();
  const signature = teamAlertsSignature(state.teamAlerts);
  const readState = readTeamAlertsState();
  const leagueKey = String(state.activeLeagueId || "default");
  const unread = Boolean(signature && readState[leagueKey] !== signature);
  const lineupAlerts = state.teamAlerts.filter((alert) => alert.inLineup).length;

  button.classList.toggle("has-alerts", state.teamAlerts.length > 0);
  button.classList.toggle("unread", unread);
  button.setAttribute("aria-label", state.teamAlerts.length
    ? `${state.teamAlerts.length} alertas de mi equipo${unread ? " sin revisar" : ""}`
    : "Sin alertas en mi equipo");
  count.hidden = state.teamAlerts.length === 0;
  count.textContent = String(state.teamAlerts.length);
  summary.innerHTML = state.teamAlerts.length
    ? `<strong>${state.teamAlerts.length} aviso${state.teamAlerts.length === 1 ? "" : "s"}</strong><span>${lineupAlerts ? `${lineupAlerts} afecta${lineupAlerts === 1 ? "" : "n"} a tu once actual.` : "Ninguno afecta al once actual."}</span>`
    : `<strong>Plantilla sin incidencias</strong><span>No hay lesiones, sanciones ni bajas confirmadas detectadas.</span>`;
  list.innerHTML = state.teamAlerts.length ? state.teamAlerts.map((alert) => `
    <article class="team-alert-row ${alert.kind} ${alert.inLineup ? "lineup" : ""}">
      ${renderPlayerMedia(alert.player, "sm")}
      <div class="team-alert-copy">
        <div class="player-name-line"><strong>${escapeHtml(alert.player.name)}</strong>${renderRecentFormDots(alert.player)}</div>
        <span>${renderPositionBadge(alert.player.position)} ${escapeHtml(alert.title)}</span>
        <p>${escapeHtml(alert.message)}</p>
      </div>
      <button class="ghost-button team-alert-action" type="button" data-team-alert-player="${escapeHtml(alert.player.id)}" data-team-alert-lineup="${alert.inLineup ? "1" : "0"}">
        ${alert.inLineup ? "Corregir once" : "Ver jugador"}
      </button>
    </article>
  `).join("") : `<p class="muted-empty">Tu equipo no presenta avisos relevantes con los datos disponibles.</p>`;

  list.querySelectorAll("[data-team-alert-player]").forEach((action) => action.addEventListener("click", () => {
    const playerId = action.dataset.teamAlertPlayer;
    const targetsLineup = action.dataset.teamAlertLineup === "1";
    closeTeamAlerts();
    openView("team");
    window.requestAnimationFrame(() => {
      const target = targetsLineup
        ? qs("#lineup-output")
        : qsa("[data-team-player-id]").find((row) => String(row.dataset.teamPlayerId) === String(playerId));
      target?.scrollIntoView({ behavior: "smooth", block: "center" });
      target?.classList.add("attention-target");
      window.setTimeout(() => target?.classList.remove("attention-target"), 1800);
    });
  }));
};

const openTeamAlerts = () => {
  renderTeamAlerts();
  const modal = qs("#team-alerts-modal");
  const button = qs("#team-alerts-button");
  if (!modal || !button) return;
  modal.hidden = false;
  document.body.classList.add("modal-open");
  button.setAttribute("aria-expanded", "true");
  const readState = readTeamAlertsState();
  readState[String(state.activeLeagueId || "default")] = teamAlertsSignature(state.teamAlerts);
  writeTeamAlertsState(readState);
  button.classList.remove("unread");
  qs("#close-team-alerts")?.focus();
};

const closeTeamAlerts = () => {
  const modal = qs("#team-alerts-modal");
  if (!modal || modal.hidden) return;
  modal.hidden = true;
  document.body.classList.remove("modal-open");
  qs("#team-alerts-button")?.setAttribute("aria-expanded", "false");
};

const updateNotificationStatus = (message = "") => {
  const target = qs("#notification-status");
  if (!target) return;
  if (message) {
    target.textContent = message;
    return;
  }
  const webPermission = typeof Notification !== "undefined" ? Notification.permission : "unsupported";
  target.textContent = state.preferences.notifications
    ? (webPermission === "denied" ? "Permiso bloqueado por el dispositivo." : "Avisos urgentes activados.")
    : "Avisos desactivados.";
};

const registerRadarServiceWorker = async () => {
  if (!("serviceWorker" in navigator) || isNativeRuntime() || !["http:", "https:"].includes(currentProtocol)) return null;
  try {
    return await navigator.serviceWorker.register(assetUrl("sw.js"), { scope: "./" });
  } catch (error) {
    return null;
  }
};

const requestDecisionNotifications = async () => {
  try {
    const nativePlugin = window.Capacitor?.Plugins?.LocalNotifications;
    if (nativePlugin) {
      const permission = await nativePlugin.requestPermissions();
      state.preferences.notifications = permission?.display === "granted";
    } else if (typeof Notification !== "undefined") {
      state.preferences.notifications = (await Notification.requestPermission()) === "granted";
    } else {
      state.preferences.notifications = false;
    }
    const input = qs("#notifications-enabled");
    if (input) input.checked = state.preferences.notifications;
    persistLeagueSettings();
    updateNotificationStatus(state.preferences.notifications ? "Avisos urgentes activados correctamente." : "El dispositivo no ha concedido permiso para avisos.");
    return state.preferences.notifications;
  } catch (error) {
    state.preferences.notifications = false;
    updateNotificationStatus("No se pudieron activar los avisos del dispositivo.");
    return false;
  }
};

const notificationIdFrom = (value) => {
  let hash = 0;
  String(value || "radar-fantasy").split("").forEach((char) => { hash = ((hash << 5) - hash + char.charCodeAt(0)) | 0; });
  return Math.max(1, Math.abs(hash % 2147483000));
};

const showDecisionNotification = async (title, body, tag, view = "market", priority = 82) => {
  if (!state.preferences.notifications || !platformUserCanAccess(view)) return false;
  const policy = notificationPolicy();
  if (notificationIsQuiet(policy) || priority < policy.minimum) return false;
  const deliveryKey = `radar-fantasy.notification-delivery.v1.${decisionContextKey()}`;
  const lastDelivery = readJsonStorage(deliveryKey, 0);
  if (Date.now() - Number(lastDelivery || 0) < policy.groupMinutes * 60000) return false;
  try {
    const nativePlugin = window.Capacitor?.Plugins?.LocalNotifications;
    if (nativePlugin) {
      await nativePlugin.schedule({ notifications: [{ title, body, id: notificationIdFrom(tag), extra: { view } }] });
      writeJsonStorage(deliveryKey, Date.now());
      return true;
    }
    if (typeof Notification === "undefined" || Notification.permission !== "granted") return false;
    const registration = await navigator.serviceWorker?.ready;
    if (registration?.showNotification) {
      await registration.showNotification(title, { body, tag, icon: assetUrl("assets/app-icon.png"), badge: assetUrl("assets/app-icon.png"), data: { url: assetUrl(`index.html#${view}`) } });
    } else {
      new Notification(title, { body, tag, icon: assetUrl("assets/app-icon.png"), data: { view } });
    }
    writeJsonStorage(deliveryKey, Date.now());
    return true;
  } catch (error) {
    return false;
  }
};

const notifyDailyPlanIfNeeded = async () => {
  if (isFantasyLeague()) return;
  if (!state.preferences.notifications || !platformUserCanAccess("market") || !platformUserCanAccess("team")) return;
  const snapshot = dailyPlanSnapshot().selected;
  const urgentLineup = buildTeamAlerts().filter((alert) => alert.inLineup);
  const urgentAction = snapshot.actions.find((action) => action.priority >= 82);
  const balanceRisk = Number.isFinite(snapshot.projectedBalance) && snapshot.projectedBalance < 0;
  if (!urgentLineup.length && !urgentAction && !balanceRisk) return;
  const signatures = readJsonStorage(NOTIFICATION_SIGNATURE_KEY, {});
  const leagueKey = decisionContextKey();
  const signature = [
    urgentLineup.map((alert) => alert.id).join(","),
    urgentAction?.id || "",
    balanceRisk ? Math.round(snapshot.projectedBalance / 100000) : 0
  ].join("|");
  if (signatures[leagueKey] === signature) return;
  const policy = notificationPolicy();
  if (notificationIsQuiet(policy)) return;
  const priority = urgentLineup.length || balanceRisk ? 100 : Number(urgentAction?.priority || 0);
  if (priority < policy.minimum) return;
  const lastSent = Number(signatures[`${leagueKey}:sentAt`] || 0);
  if (Date.now() - lastSent < policy.groupMinutes * 60000) return;
  const messages = [
    ...urgentLineup.map((alert) => `${alert.player.name}: ${alert.title}`),
    ...(balanceRisk ? [`Saldo sin ingresos pendientes: ${formatFinanceMoney(snapshot.projectedBalance)}`] : []),
    ...(urgentAction ? [urgentAction.title] : [])
  ];
  const sent = await showDecisionNotification(`Radar Fantasy · ${activeLeagueName() || "Plan de hoy"}`, messages.slice(0, 3).join(" · "), `${leagueKey}:${signature}`, "market", priority);
  if (sent) {
    signatures[leagueKey] = signature;
    signatures[`${leagueKey}:sentAt`] = Date.now();
    writeJsonStorage(NOTIFICATION_SIGNATURE_KEY, signatures);
  }
};

const slugifyPublic = (value) => normalize(value).replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

const futbolFantasySearchUrl = (player) => {
  const queryName = player?.sourceSummary?.fantasy?.profileName || player?.originalName || player?.name || "";
  const query = [
    "site:futbolfantasy.com/jugadores",
    queryName,
    state.competition === "worldcup" ? "world-cup-2026" : "",
    player?.team || ""
  ].filter(Boolean).join(" ");
  return queryName ? `https://www.google.com/search?q=${encodeURIComponent(query)}` : null;
};

const futbolFantasyLinkForPlayer = (player) => {
  const verified = player.sourceLinks?.futbolFantasy;
  if (verified) {
    return { url: verified, label: "FF", title: "Ficha verificada en FutbolFantasy" };
  }
  const teamLineupUrl = player.sourceSummary?.fantasy?.teamLineupUrl;
  if (teamLineupUrl) {
    return { url: teamLineupUrl, label: "FF equipo", title: "Once probable del equipo en FutbolFantasy" };
  }
  const search = player.sourceLinks?.futbolFantasySearch || futbolFantasySearchUrl(player);
  return search ? { url: search, label: "Buscar FF", title: "Buscar ficha en FutbolFantasy" } : null;
};

const playerProfileUrl = (player) =>
  player.sourceLinks?.futbolFantasy
  || player.sourceSummary?.fantasy?.teamLineupUrl
  || player.sourceLinks?.futbolFantasySearch
  || futbolFantasySearchUrl(player)
  || player.sourceLinks?.jornadaPerfecta
  || player.sourceLinks?.biwenger
  || null;

const renderProfileLink = (player) => {
  const futbolFantasy = futbolFantasyLinkForPlayer(player);
  if (futbolFantasy) {
    return `<a class="profile-link" href="${escapeHtml(futbolFantasy.url)}" target="_blank" rel="noopener" title="${escapeHtml(futbolFantasy.title)}">${escapeHtml(futbolFantasy.label)}</a>`;
  }
  const fallback = player.sourceLinks?.jornadaPerfecta || player.sourceLinks?.biwenger || null;
  if (!fallback) return `<span class="profile-link muted">S/D</span>`;
  return `<a class="profile-link" href="${escapeHtml(fallback)}" target="_blank" rel="noopener">${player.sourceLinks?.jornadaPerfecta ? "JP" : "BW"}</a>`;
};

const renderPositionBadge = (position, options = {}) => {
  const value = String(position || "MC").toUpperCase();
  const text = options.text ?? value;
  const title = options.title ? ` title="${escapeHtml(options.title)}"` : "";
  const extraClass = options.className ? ` ${escapeHtml(options.className)}` : "";
  return `<span class="badge position-badge pos-${escapeHtml(value)}${extraClass}"${title}>${escapeHtml(text)}</span>`;
};

const renderPositionIcon = (position, content = "", options = {}) => {
  const value = String(position || "MC").toUpperCase();
  const label = String(content || "").trim();
  const title = options.title ? ` title="${escapeHtml(options.title)}"` : "";
  return `<span class="position-icon pos-${escapeHtml(value)} ${label ? "has-content" : ""}" aria-hidden="true"${title}><span>${label ? escapeHtml(label) : ""}</span></span>`;
};

const scoringLabel = () => ({
  mixed: "AS/Sofa",
  as: "AS",
  sofascore: "SofaScore",
  feeberse: "Feeberse",
  "feeberse-mixed": "AS/Feeberse",
  stats: "Estadisticas"
}[state.scoring] || "Sistema");

const playerAccumulatedPoints = (player, options = {}) => {
  const expectedScoreId = Number(activeLeague()?.biwengerScoreId || state.biwenger.scoreId || 0);
  const actualScoreId = Number(player?.pointsScoreId || 0);
  const exactOfficial = actualScoreId > 0 && actualScoreId === expectedScoreId;
  const selectedPoints = fantasyPointsForScoring(player);
  if (!exactOfficial && selectedPoints !== null) return selectedPoints;
  if (!exactOfficial && player?.sourceSummary?.fantasy?.points) return options.allowMissing ? null : 0;
  if (expectedScoreId > 0 && !exactOfficial && (actualScoreId > 0 || Number(player?.biwengerPlayerId) > 0)) {
    return options.allowMissing ? null : 0;
  }
  const keys = [
    "competitionPoints",
    "points",
    "totalPoints",
    "seasonPoints",
    options.scoreKey,
    options.fallbackKey
  ].filter(Boolean);
  for (const key of keys) {
    if (player?.[key] === null || player?.[key] === undefined || player?.[key] === "") continue;
    const value = Number(player[key]);
    if (Number.isFinite(value)) return value;
  }
  return options.allowMissing ? null : 0;
};

const teamAccumulatedPoints = (players = state.teamPlayers) => {
  const unique = new Map();
  players.forEach((player) => unique.set(String(player?.biwengerPlayerId || player?.id || `${player?.name}-${player?.team}`), player));
  const values = [...unique.values()].map((player) => playerAccumulatedPoints(player, { allowMissing: true }));
  return { total: values.reduce((sum, value) => sum + (value ?? 0), 0), known: values.filter((value) => value !== null).length, count: values.length };
};

const renderScoringBadge = (player, options = {}) => {
  const points = playerAccumulatedPoints(player, { ...options, allowMissing: true });
  const title = options.title || "Puntos reales acumulados en Biwenger con el sistema configurado en la liga";
  const extraClass = options.className ? ` ${escapeHtml(options.className)}` : "";
  return `<span class="scoring-badge${extraClass}" title="${escapeHtml(title)}">${points === null ? "S/D" : `${points.toLocaleString("es-ES")} pts`}</span>`;
};

const selectedRecentScore = (match) => {
  const points = match?.points || {};
  const validNumber = (value) => value !== null && value !== undefined && value !== "" && Number.isFinite(Number(value));
  if (match?.scoreProvenance === "official-exact" && match?.scoreScope === "match"
    && (!match.scoreSystemId || Number(match.scoreSystemId) === Number(state.biwenger.scoreId))
    && validNumber(points.biwenger)) return Number(points.biwenger);
  const key = state.scoring === "mixed" ? "mixed" : state.scoring;
  if (match?.provider !== "biwenger" && validNumber(points[key])) return Number(points[key]);
  return null;
};

const recentDotClass = (score, played) => {
  if (!played) return "dnp";
  if (score === null) return "unknown";
  if (score === 0) return "zero";
  if (score < 0) return "negative";
  if (score <= 5) return "low";
  if (score <= 9) return "good";
  return "elite";
};

const matchHasMinutes = (match) => match?.minutes !== null
  && match?.minutes !== undefined
  && match?.minutes !== ""
  && Number.isFinite(Number(match.minutes));

const recentTimestampMs = (match) => {
  const raw = match?.timestamp;
  if (raw !== null && raw !== undefined && raw !== "" && Number.isFinite(Number(raw))) {
    const value = Number(raw);
    return value >= 1e12 ? value : value > 0 ? value * 1000 : 0;
  }
  const dated = Date.parse(String(match?.date || ""));
  return Number.isFinite(dated) ? dated : 0;
};

const recentMatchDate = (match) => /^\d{4}-\d{2}-\d{2}/.test(String(match?.date || ""))
  ? String(match.date).slice(0, 10)
  : recentTimestampMs(match) ? new Date(recentTimestampMs(match)).toISOString().slice(0, 10) : "";

const recentMatchKey = (match) => {
  if (!match) return "";
  if (match.matchKey) return String(match.matchKey);
  const date = recentMatchDate(match);
  const opponent = normalize(match.opponent || "");
  const competition = normalize(match.competition || match.tournamentName || "");
  const season = normalize(match.seasonName || String(match.seasonId || ""));
  const round = normalize(String(match.round || ""));
  if (date && opponent) return `match:${competition}:${season}:${round}:${date}:${opponent}`;
  if (match.provider && match.eventId) return `provider:${match.provider}:${match.eventId}`;
  return `undated:${match.provider || "unknown"}:${match.label || ""}`;
};

const recentMatchesNewestFirst = (matches) => [...(Array.isArray(matches) ? matches : [])]
  .filter((match) => match && !["postponed", "cancelled", "canceled", "abandoned"].includes(String(match.status || "").toLowerCase()))
  .map((match, index) => ({ match, index }))
  .sort((a, b) => recentTimestampMs(b.match) - recentTimestampMs(a.match)
    || (recentTimestampMs(a.match) === 0 ? Number(a.match.recentOrder ?? 0) - Number(b.match.recentOrder ?? 0) : 0)
    || a.index - b.index)
  .map(({ match }) => match);

const currentSeasonStartMs = () => {
  const now = new Date();
  const startYear = now.getMonth() >= 6 ? now.getFullYear() : now.getFullYear() - 1;
  return new Date(startYear, 6, 1, 0, 0, 0, 0).getTime();
};

const currentSeasonMatches = (matches = []) => {
  const seasonId = String(state.leagueFixtures?.seasonId || "");
  const seasonName = normalize(state.leagueFixtures?.seasonName || "");
  return matches.filter((match) => {
    if (match?.historyScope === "current-season") return true;
    if (match?.historyScope === "previous-season") return false;
    if (seasonId && String(match?.seasonId || "") === seasonId) return true;
    if (seasonName && normalize(match?.seasonName || "") === seasonName) return true;
    const timestamp = recentTimestampMs(match);
    const dated = timestamp > 0 ? timestamp : Date.parse(String(match?.date || ""));
    return Number.isFinite(dated) && dated >= currentSeasonStartMs() && dated <= Date.now() + 86400000;
  });
};

const recommendationHistoryMatches = (player) => {
  const summary = player?.sourceSummary || {};
  const primary = recentMatchesNewestFirst(summary.recentMatches).slice(0, 5);
  const external = recentMatchesNewestFirst(summary.sourceRecentMatches).slice(0, 5);
  const combined = mergeRecentMatchArrays(primary, external);
  const explicitPrevious = Array.isArray(summary.previousSeasonRecentMatches)
    ? recentMatchesNewestFirst(summary.previousSeasonRecentMatches).slice(0, 5)
    : [];
  const currentCombined = currentSeasonMatches(combined);
  if (currentCombined.length) return { matches: recentMatchesNewestFirst(currentCombined).slice(0, 5), usesPreviousSeason: false, seasonLabel: state.leagueFixtures?.seasonName || "" };
  const context = competitionMarketContext();
  const events = Array.isArray(state.leagueFixtures?.events) ? state.leagueFixtures.events : [];
  const completedCurrentRound = events.some((event) => {
    const round = Number(String(event?.round || "").match(/\d+/)?.[0] || 0);
    return round === 1
      && event?.homeScore !== null && event?.homeScore !== undefined
      && event?.awayScore !== null && event?.awayScore !== undefined
      && Number.isFinite(Number(event.homeScore)) && Number.isFinite(Number(event.awayScore));
  });
  const firstRoundWithoutHistory = context.currentRound === 1 && !completedCurrentRound;
  if (!firstRoundWithoutHistory) return { matches: combined, usesPreviousSeason: false, seasonLabel: "" };

  const candidates = explicitPrevious.length ? explicitPrevious : combined;
  if (!candidates.length) return { matches: [], usesPreviousSeason: false, seasonLabel: "" };
  const currentSeasonId = Number(state.leagueFixtures?.seasonId || 0);
  const priorSeason = currentSeasonId > 0
    ? candidates.filter((match) => Number(match?.seasonId || 0) > 0 && Number(match.seasonId) !== currentSeasonId)
    : [];
  const matches = recentMatchesNewestFirst(priorSeason.length ? priorSeason : candidates).slice(0, 5);
  const seasonLabel = String(matches.find((match) => match?.seasonName)?.seasonName || "temporada anterior");
  return { matches, usesPreviousSeason: true, seasonLabel };
};

const recentDisplayHistoryMatches = (player) => {
  const summary = player?.sourceSummary || {};
  const primary = Array.isArray(summary.recentMatches) ? summary.recentMatches : [];
  const context = activeFixtureContext();
  const season = String(summary.biwengerHistorySeasonId || "");
  const official = primary.filter((match) => match?.matchKey?.startsWith(`biwenger:${context.exactCompetitionSlug}:`)
    && (!season || String(match.seasonId) === season) && match.scoreScope === "match"
    && (!match.scoreSystemId || Number(match.scoreSystemId) === Number(state.biwenger.scoreId)));
  return { matches: recentMatchesNewestFirst(official).slice(0, 5), usesPreviousSeason: false, seasonLabel: state.leagueFixtures?.seasonName || "" };
};

const recentFormProfile = (player) => {
  const history = recommendationHistoryMatches(player);
  const matches = history.matches;
  const scored = matches.map((match) => {
    const score = selectedRecentScore(match);
    const hasMinutes = matchHasMinutes(match);
    const played = hasMinutes ? Number(match.minutes) > 0 : match?.played === true || (score !== null && score !== 0);
    return { match, score, played, minutes: hasMinutes ? Number(match.minutes) : null };
  });
  const playedRows = scored.filter((row) => row.played);
  const knownScores = playedRows.filter((row) => row.score !== null);
  const lastThree = scored.slice(0, 3);
  const playedCount = playedRows.length;
  const missedCount = scored.length - playedCount;
  const average = knownScores.length
    ? knownScores.reduce((sum, row) => sum + row.score, 0) / knownScores.length
    : null;
  const totalAverage = knownScores.length
    ? knownScores.reduce((sum, row) => sum + row.score, 0) / knownScores.length
    : null;
  const lastThreePlayed = lastThree.filter((row) => row.played).length;
  const score = scored.length
    ? clamp(
      42
      + (Number.isFinite(average) ? average * 5.6 : -8)
      + (playedCount / scored.length) * 24
      - missedCount * 7
      + (lastThreePlayed - Math.min(3, lastThree.length - lastThreePlayed)) * 4
    )
    : 50;
  const noRecentMinutes = scored.length >= 3 && scored.every((row) => row.match?.played === false || (matchHasMinutes(row.match) && row.minutes === 0));
  const cold = scored.length >= 3 && (noRecentMinutes || (Number.isFinite(totalAverage) && totalAverage <= 1.2));
  const hot = playedCount >= 3 && Number.isFinite(average) && average >= 6;
  return {
    matches: scored.length,
    playedCount,
    missedCount,
    lastThreePlayed,
    average,
    totalAverage,
    score: Math.round(score),
    noRecentMinutes,
    cold,
    hot,
    usesPreviousSeason: history.usesPreviousSeason,
    seasonLabel: history.seasonLabel,
    label: noRecentMinutes
      ? "sin minutos recientes"
      : cold
        ? "racha fría"
        : hot
          ? "racha fuerte"
          : scored.length ? "racha neutra" : "sin racha fiable"
  };
};

const identifiedRecentMatchRows = (matches = []) => {
  const identified = recentMatchesNewestFirst(currentSeasonMatches(matches)).filter((row) => recentMatchDate(row) && row.opponent).slice(0, 3);
  if (!identified.length) return ["No se ha localizado todavía el detalle de partidos recientes."];
  return identified.map((row) => {
    const date = new Date(`${recentMatchDate(row)}T12:00:00`).toLocaleDateString("es-ES");
    const role = row.starter === true ? "titular" : row.starter === false ? "suplente" : "rol sin dato";
    const minutes = matchHasMinutes(row) ? `${Number(row.minutes)} min · ${role}` : "minutos sin dato";
    const count = (value, label) => value !== null && value !== undefined && value !== "" && Number.isInteger(Number(value)) && Number(value) >= 0 ? `${label}: ${Number(value)}` : `${label}: sin dato`;
    return `${date} · ${row.opponent} · ${minutes} · ${count(row.goals, "Goles")} · ${count(row.assists, "Asistencias")} · Fuente: ${recentProviderLabel(row.provider)}`;
  });
};

const recentMatchDetail = (match, score, played, sourceRecentMatches = []) => {
  if (!match) return { title: "Sin dato", rows: ["No hay puntuacion disponible para este partido."] };
  const rows = [];
  const official = match.scoreProvenance === "official-exact" && score !== null;
  rows.push(score === null ? `Puntos (${match.scoreSystem || scoringLabel()}): sin dato` : `Puntos (${match.scoreSystem || scoringLabel()}): ${score}`);
  if (match.round) rows.push(`Jornada: ${match.round}`);
  if (played) {
    if (matchHasMinutes(match)) rows.push(`${Number(match.minutes)} min ${match.minutesSource === "derived-regulation" ? "aproximados por reglamento" : "jugados"}`);
    else rows.push("Minutos: sin dato");
    const minuteIn = match.minuteIn === null || match.minuteIn === undefined || match.minuteIn === "" ? null : Number(match.minuteIn);
    const minuteOut = match.minuteOut === null || match.minuteOut === undefined || match.minuteOut === "" ? null : Number(match.minuteOut);
    if (match.starter === true) {
      rows.push("Titular");
      if (Number.isFinite(minuteOut) && minuteOut > 0) rows.push(`↓ Sustituido en el ${match.minuteOutLabel || minuteOut}'`);
    } else if (match.starter === false && matchHasMinutes(match)) {
      rows.push("Suplente");
      if (Number.isFinite(minuteIn) && minuteIn > 0) rows.push(`↑ Entró en el ${match.minuteInLabel || minuteIn}'`);
      if (Number.isFinite(minuteOut) && minuteOut > 0) rows.push(`↓ Sustituido en el ${match.minuteOutLabel || minuteOut}'`);
    }
    if (match.dismissalMinute) rows.push(`Expulsado en el ${match.dismissalLabel || match.dismissalMinute}'`);
  } else {
    rows.push(match.played === false ? "No jugó" : "Minutos sin confirmar");
  }
  const goals = match.goals === null || match.goals === undefined || match.goals === "" ? null : Number(match.goals);
  rows.push(Number.isInteger(goals) && goals >= 0 ? `Goles: ${goals}` : "Goles: sin dato");
  const assists = match.assists === null || match.assists === undefined || match.assists === "" ? null : Number(match.assists);
  rows.push(Number.isInteger(assists) && assists >= 0 ? `Asistencias: ${assists}` : "Asistencias: sin dato");
  if (match.opponent) rows.push(`Rival: ${match.opponent}`);
  if (match.date) rows.push(`Fecha: ${match.date}`);
  if (official) {
    rows.push("Dato Biwenger de la liga");
  } else if (match.provider === "api-football") {
    rows.push("Fuente: API-Football");
  } else if (match.provider === "feeberse") {
    rows.push("Fuente: Feeberse Score");
  } else if (match.provider === "futbolfantasy") {
    rows.push("Fuente: FutbolFantasy");
  }
  return {
    title: match.opponent ? `Partido contra ${match.opponent}` : "Partido reciente",
    rows
  };
};

const recentMatchTitle = (detail) => detail.rows.join(" · ");

const recentMatchWasPlayed = (match, score) => matchHasMinutes(match)
  ? Number(match.minutes) > 0 : match?.played === true || (score !== null && score !== 0);

const recentMatchNeedsHydration = (match, score) => {
  if (match?.provider === "biwenger" && match?.played === false && match?.scoreScope === "match") return false;
  const played = recentMatchWasPlayed(match, score);
  const lacksRole = played && typeof match.starter !== "boolean";
  const lacksSubstitution = played && (match.minutesSource === "estimated"
    || (match.starter === true && Number(match.minutes) < 85 && !(Number(match.minuteOut) > 0) && !(Number(match.dismissalMinute) > 0))
    || (match.starter === false && !(Number(match.minuteIn) > 0)));
  return !matchHasMinutes(match) || match.goals === null || match.goals === undefined || match.assists === null || match.assists === undefined || lacksRole || lacksSubstitution;
};

const renderRecentFormDots = (player, options = {}) => {
  const history = recentDisplayHistoryMatches(player);
  const matches = history.matches;
  const historyError = state.recentDetailsCache[recentPlayerKey(player)]?.error;
  const loading = Number(player?.biwengerPlayerId || 0) > 0 && !player?.sourceSummary?.biwengerHistoryLoaded && !historyError;
  const padded = [...recentMatchesNewestFirst(matches).slice(0, 5), ...Array(Math.max(0, 5 - matches.length)).fill(null)];
  const playerAttrs = `data-recent-player-id="${escapeHtml(player?.id || "")}" data-recent-biwenger-id="${escapeHtml(player?.biwengerPlayerId || "")}" data-recent-player-name="${escapeHtml(player?.name || "")}"`;
  return `
    <span class="recent-form-dots recent-form-bars" ${options.passive ? 'data-recent-passive="true"' : ""} title="${escapeHtml(`Partidos jugados esta temporada según ${scoringLabel()}`)}">
      ${padded.map((match, index) => {
        if (!match) {
          const label = historyError ? "Historial no disponible. Vuelve a consultar en 45 segundos." : loading ? "Cargando partidos" : "Sin partidos registrados";
          return `<span ${options.passive ? "" : 'tabindex="0" role="button"'} class="recent-dot ${loading ? "unknown" : "missing"}" title="${label}" aria-label="${label}" ${playerAttrs}></span>`;
        }
        const score = selectedRecentScore(match);
        const played = recentMatchWasPlayed(match, score);
        const detail = recentMatchDetail(match, score, played, player.sourceSummary?.sourceRecentMatches || []);
        const label = recentMatchTitle(detail);
        const needsHydration = recentMatchNeedsHydration(match, score)
          && !state.recentDetailsCache[`${recentPlayerKey(player)}:deep`];
        return `<span ${options.passive ? "" : 'tabindex="0" role="button"'} class="recent-dot ${recentDotClass(score, played)}" style="--form-height:${played && score !== null ? Math.max(2, Math.min(10, Math.abs(score) * 0.6)) : 2}px" title="${escapeHtml(label)}" aria-label="${escapeHtml(label)}" ${playerAttrs} data-recent-match-key="${escapeHtml(recentMatchKey(match))}" data-recent-needs-hydration="${needsHydration ? "true" : "false"}" data-recent-detail="${escapeHtml(encodeURIComponent(JSON.stringify(detail)))}"></span>`;
      }).join("")}
    </span>
  `;
};

const renderPlayerPerformanceMeta = (player, options = {}) => `
  <span class="player-performance-meta ${options.compact ? "compact" : ""}">
    ${renderScoringBadge(player, options)}
    ${renderRecentFormDots(player)}
  </span>
`;

const compactPoints = (value) => {
  const numeric = Number(value || 0);
  if (!Number.isFinite(numeric)) return "0";
  if (numeric > 999) return "999+";
  return String(Math.round(numeric));
};

const formatSignedMoney = (value) => {
  if (!Number.isFinite(value) || value === 0) return "0 €";
  const sign = value > 0 ? "+" : "-";
  return `${sign} ${Math.abs(Math.round(value)).toLocaleString("es-ES")} €`;
};

const TERMINAL_OWN_BID_STATUSES = new Set(["accepted", "processed", "waitingmarket", "rejected", "cancelled", "canceled", "expired", "completed", "closed"]);

const isTerminalOwnBidStatus = (status) => TERMINAL_OWN_BID_STATUSES.has(String(status || "").toLowerCase());

const marketPlayerByBiwengerId = (playerId) =>
  state.players.find((player) => Number(player.biwengerPlayerId || 0) === Number(playerId || 0)) || null;

const teamPlayerByBiwengerId = (playerId) =>
  state.teamPlayers.find((player) => Number(player.biwengerPlayerId || 0) === Number(playerId || 0)) || null;

const isActiveOwnBidOffer = (offer) => {
  if (!offer?.isMine || offer?.isIncoming) return false;
  if (String(offer.status || "").toLowerCase() !== "waiting") return false;
  if (isTerminalOwnBidStatus(offer.status)) return false;
  if (moneyAmount(offer.amount) <= 0) return false;
  const playerId = Number(offer.playerId || 0);
  if (playerId <= 0) return false;
  const nowSeconds = Math.floor(Date.now() / 1000);
  const expiresAt = Number(offer.expiresTs || offer.untilTs || 0);
  if (Number.isFinite(expiresAt) && expiresAt > 0 && expiresAt < nowSeconds) return false;
  const timestamp = Number(offer.timestampTs || offer.updatedTs || 0);
  if (Number.isFinite(timestamp) && timestamp > 0 && timestamp < nowSeconds - 3 * 24 * 60 * 60) return false;
  const sourceOnly = normalize(`${offer.source || ""} ${offer.offerSource || ""}`);
  const source = normalize(`${sourceOnly} ${offer.type || ""}`);
  const offerId = Number(offer.offerId || offer.id || 0);
  if (offerId <= 0 && !/outgoing|sent|own-check/.test(sourceOnly)) return false;
  if (teamPlayerByBiwengerId(playerId)) return false;
  if (offer.isCurrentMarket === true || offer.isAuthoritativeOutgoing === true) return true;
  if (marketPlayerByBiwengerId(playerId)) return true;
  if (/market sale|market-sale|sale|sell|venta|sales/.test(source) && !/bid|puja|purchase|buy|outgoing|sent|own-check/.test(source)) {
    return false;
  }
  if (state.players.length) return false;
  return /bid|puja|purchase|buy|outgoing|sent|own-check|offer/.test(source);
};

const ownBidOfferRank = (offer) => {
  const source = normalize(`${offer?.source || ""} ${offer?.offerSource || ""}`);
  const sourceScore = /own-check|outgoing|sent/.test(source)
    ? 3000000000000
    : (/user|owner/.test(source) ? 2000000000000 : 1000000000000);
  const expires = Number(offer?.expiresTs || offer?.untilTs || 0);
  const timestamp = Number(offer?.timestampTs || offer?.updatedTs || 0);
  const offerId = Number(offer?.offerId || offer?.id || 0);
  return sourceScore
    + Math.max(0, Number.isFinite(expires) ? expires : 0) * 1000
    + Math.max(0, Number.isFinite(timestamp) ? timestamp : 0)
    + Math.max(0, Number.isFinite(offerId) ? offerId : 0) / 1000000;
};

const activeOwnBidOffers = (offers = state.biwengerOperations?.offers || []) => {
  const byPlayer = new Map();
  offers.filter(isActiveOwnBidOffer).forEach((offer) => {
    const playerId = Number(offer.playerId || 0);
    const previous = byPlayer.get(playerId);
    if (!previous || ownBidOfferRank(offer) > ownBidOfferRank(previous)) {
      byPlayer.set(playerId, offer);
    }
  });
  return [...byPlayer.values()];
};

const activeOwnOfferForPlayer = (player) => {
  const offers = state.biwengerOperations?.offers;
  if (!Array.isArray(offers)) return null;
  const playerId = Number(player?.biwengerPlayerId || 0);
  const playerName = normalize(player?.name || "");
  return activeOwnBidOffers(offers).find((offer) => {
    const offerPlayerId = Number(offer.playerId || 0);
    if (playerId > 0 && offerPlayerId > 0) return offerPlayerId === playerId;
    return playerName && normalize(offer.playerName || "") === playerName;
  }) || null;
};

const playerOwnBidAmount = (player) => {
  const activeOffer = activeOwnOfferForPlayer(player);
  if (activeOffer) return moneyAmount(activeOffer.amount);
  if (Array.isArray(state.biwengerOperations?.offers)) return null;
  if (!player?.hasBid && Number(player?.offerId || 0) <= 0) return null;
  const amount = moneyAmount(player?.myBidAmount ?? player?.bidAmount);
  return Number.isFinite(amount) && amount > 0 ? amount : null;
};

const playerHasOwnBid = (player) => {
  const activeOffer = activeOwnOfferForPlayer(player);
  if (activeOffer) return true;
  if (Array.isArray(state.biwengerOperations?.offers)) return false;
  const amount = playerOwnBidAmount(player);
  if (amount === null) return false;
  const status = String(player?.myBidStatus || player?.bidStatus || "").toLowerCase();
  if (isTerminalOwnBidStatus(status)) return false;
  const hasOfferId = Number(player?.offerId || 0) > 0;
  const hasActiveStatus = status === "waiting";
  if (player?.hasBid && (hasOfferId || hasActiveStatus)) return true;
  if (hasOfferId) return true;
  return false;
};

const renderValueTrend = (player, options = {}) => {
  const compact = options.compact === true;
  const amount = player.biwengerDiff ?? player.sourceSummary?.fantasy?.biwengerDiff ?? null;
  if (!Number.isFinite(amount) || amount === 0) {
    return `<span class="value-trend ${compact ? "compact" : ""} flat" title="Sin cambio reciente en valor Biwenger">${compact ? "BV " : ""}= 0 €</span>`;
  }
  const direction = amount > 0 ? "up" : "down";
  const arrow = amount > 0 ? "↑" : "↓";
  const title = amount > 0 ? "Ganando valor en Biwenger" : "Perdiendo valor en Biwenger";
  return `<span class="value-trend ${compact ? "compact " : ""}${direction}" title="${title}">${compact ? "BV " : ""}${arrow} ${formatSignedMoney(amount)}</span>`;
};

const offerIdKey = (offer) => String(offer.offerId || `${offer.playerId || 0}-${offer.fromId || 0}-${offer.amount || 0}`);

const currentMaximumBid = () => {
  const value = state.finance.maximumBid;
  if (value === null || value === undefined || value === "") return null;
  const numeric = Number(value);
  return Number.isFinite(numeric) ? numeric : null;
};

const nextMatchdayStartContext = (fixtures = state.leagueFixtures) => {
  const now = Date.now() / 1000;
  const events = (fixtures?.events || [])
    .map((event) => ({ ...event, timestamp: Number(event.timestamp || 0) }))
    .filter((event) => Number.isFinite(event.timestamp) && event.timestamp > 0);
  if (!events.length) return { known: false, timestamp: null, round: null };
  const groups = new Map();
  events.forEach((event) => {
    const round = String(event.round || "").trim();
    const key = round || "sin-jornada";
    const group = groups.get(key) || { round: round || null, timestamps: [] };
    group.timestamps.push(event.timestamp);
    groups.set(key, group);
  });
  const futureRounds = [...groups.values()]
    .map((group) => ({ ...group, timestamp: Math.min(...group.timestamps) }))
    .filter((group) => group.timestamp > now)
    .sort((left, right) => left.timestamp - right.timestamp);
  if (futureRounds.length) return { known: true, timestamp: futureRounds[0].timestamp, round: futureRounds[0].round };
  const nextEvent = events.filter((event) => event.timestamp > now).sort((left, right) => left.timestamp - right.timestamp)[0];
  return nextEvent
    ? { known: true, timestamp: nextEvent.timestamp, round: String(nextEvent.round || "").trim() || null }
    : { known: false, timestamp: null, round: null };
};

const nextBidResolutionContext = () => {
  const exposed = Number(state.biwengerOperations?.finance?.nextMarketExecution || state.finance?.nextMarketExecution || 0);
  if (Number.isFinite(exposed) && exposed > Date.now() / 1000) return { timestamp: exposed, source: "biwenger" };
  const now = Date.now();
  const madridHour = (timestamp) => Number(new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Madrid", hour: "2-digit", hourCycle: "h23" }).format(timestamp));
  const resolution = Math.ceil(now / 3600000) * 3600000;
  for (let hour = 0; hour < 48; hour += 1) {
    const candidate = resolution + hour * 3600000;
    if (madridHour(candidate) === 7) return { timestamp: Math.floor(candidate / 1000), source: "daily-07:00" };
  }
  return { timestamp: Math.floor((now + 86400000) / 1000), source: "daily-07:00" };
};

const protectedMatchdayStartContext = (fixtures = state.leagueFixtures) => {
  const now = Date.now() / 1000;
  const groups = new Map();
  (fixtures?.events || []).forEach((event) => {
    const timestamp = Number(event?.timestamp || 0);
    if (!Number.isFinite(timestamp) || timestamp <= 0) return;
    const round = String(event?.round || "").trim() || "sin-jornada";
    const group = groups.get(round) || { round: round === "sin-jornada" ? null : round, timestamps: [] };
    group.timestamps.push(timestamp);
    groups.set(round, group);
  });
  const rounds = [...groups.values()].map((group) => ({
    ...group,
    timestamp: Math.min(...group.timestamps),
    lastTimestamp: Math.max(...group.timestamps)
  }));
  const active = rounds
    .filter((round) => round.timestamp <= now && round.lastTimestamp >= now - 3 * 3600)
    .sort((left, right) => right.timestamp - left.timestamp)[0];
  if (active) return { known: true, timestamp: active.timestamp, round: active.round, active: true };
  const next = rounds.filter((round) => round.timestamp > now).sort((left, right) => left.timestamp - right.timestamp)[0];
  return next
    ? { known: true, timestamp: next.timestamp, round: next.round, active: false }
    : { known: false, timestamp: null, round: null, active: false };
};

const activeBidCommitmentTotal = () => {
  if (Array.isArray(state.biwengerOperations?.offers)) {
    return activeOwnBidOffers(state.biwengerOperations.offers).reduce((sum, offer) => sum + moneyAmount(offer.amount), 0);
  }
  const fallback = Number(state.finance?.bidTotal);
  return Number.isFinite(fallback) && fallback > 0 ? fallback : 0;
};

const preMatchdayLiquidityPlan = (targetAmount, player = null) => {
  const rawBalance = state.biwengerOperations?.finance?.balance ?? state.finance?.balance;
  const balance = rawBalance === null || rawBalance === undefined || rawBalance === "" ? null : Number(rawBalance);
  const deadline = protectedMatchdayStartContext();
  const bidResolution = nextBidResolutionContext();
  const hours = deadline.timestamp ? Math.max(0, (deadline.timestamp * 1000 - Date.now()) / 3600000) : 0;
  const days = hours / 24;
  const cycles = deadline.timestamp && !deadline.active && bidResolution.timestamp <= deadline.timestamp
    ? 1 + Math.floor((deadline.timestamp - bidResolution.timestamp) / 86400) : 0;
  const currentBid = Number(playerOwnBidAmount(player) || 0);
  const totalCommitted = activeBidCommitmentTotal();
  const otherCommitments = Math.max(0, totalCommitted - currentBid);
  const amount = Math.max(0, Number(targetAmount || 0));
  const projectedAfterBid = Number.isFinite(balance) ? balance - otherCommitments - amount : null;
  const players = state.teamPlayers.filter((candidate) => candidate.position !== "ENT");
  const selected = new Set();
  const sales = [];
  const offers = [];
  let recoverableIncome = 0;
  const incoming = bestIncomingOffersByPlayer(activeIncomingOffers());
  const firmByPlayer = new Map(incoming.map((offer) => [Number(offer.playerId || 0), offer]));
  const candidates = players.map((candidate) => ({ player: candidate, urgency: saleUrgencyForPlayer(candidate, { baseBalance: balance, balanceAfterRoundAndOffers: balance }) }))
    .sort((left, right) => right.urgency.score - left.urgency.score || right.urgency.value - left.urgency.value);
  const saleAmount = (row) => {
    const firm = firmByPlayer.get(Number(row.player.biwengerPlayerId || 0));
    const value = firm ? moneyAmount(firm.amount) : hours >= 48 && cycles >= 2 && row.urgency.score >= 40
      ? Math.floor(Math.max(0, teamPlayerBiwengerValue(row.player)) * 0.85 / 1000) * 1000 : 0;
    return { firm, value };
  };
  const capacitySelected = new Set();
  let potentialIncome = 0;
  for (const row of candidates) {
    if (activeSaleForPlayer(row.player) || !salePlanKeepsValidLineup(players, capacitySelected, row.player)) continue;
    const { value } = saleAmount(row);
    if (value <= 0) continue;
    capacitySelected.add(String(row.player.biwengerPlayerId || row.player.id || ""));
    potentialIncome += value;
  }
  for (const row of candidates) {
    if (Number.isFinite(projectedAfterBid) && projectedAfterBid + recoverableIncome >= 0) break;
    const candidate = row.player;
    const id = Number(candidate.biwengerPlayerId || 0);
    const firm = firmByPlayer.get(id);
    if (activeSaleForPlayer(candidate) || !salePlanKeepsValidLineup(players, selected, candidate)) continue;
    const amountFromSale = saleAmount(row).value;
    if (amountFromSale <= 0) continue;
    selected.add(String(candidate.biwengerPlayerId || candidate.id || ""));
    recoverableIncome += amountFromSale;
    (firm ? offers : sales).push({ player: candidate, amount: amountFromSale, offer: firm || null });
  }
  return { known: Number.isFinite(balance), balance, deadline, bidResolution, hours, days, cycles,
    totalCommitted, otherCommitments, projectedAfterBid, recoverableIncome, potentialIncome,
    projectedAtDeadline: Number.isFinite(projectedAfterBid) ? projectedAfterBid + recoverableIncome : null,
    sales, offers, confidence: offers.length && !sales.length ? "alta" : sales.length ? "conservadora" : "sin ingresos" };
};

const matchdaySolvencyGuard = (player, targetAmount = Number(player?.price || player?.biwengerValue || 0)) => {
  const plan = preMatchdayLiquidityPlan(targetAmount, player);
  const { balance, deadline, bidResolution, projectedAfterBid, recoverableIncome, projectedAtDeadline, hours, days, cycles, sales, offers } = plan;
  if (!plan.known) return { ...plan, blocksBid: false, projectedBalance: null, maxSafeBid: null };
  const amount = Math.max(0, Number(targetAmount || 0));
  const maximumBid = currentMaximumBid();
  const legalBlocked = maximumBid !== null && amount > maximumBid && !playerHasOwnBid(player);
  const timeBlocked = deadline.known && (deadline.active || cycles < 1);
  const deficit = Math.max(0, -projectedAtDeadline);
  const maxSafeBid = Math.max(0, Math.min(maximumBid ?? Infinity, balance - plan.otherCommitments + plan.potentialIncome));
  const blocksBid = legalBlocked || timeBlocked || deficit > 0;
  const settlesBeforeMatchday = cycles > 0;
  const deadlineText = deadline.timestamp
    ? new Date(deadline.timestamp * 1000).toLocaleString("es-ES", { dateStyle: "short", timeStyle: "short" })
    : "el inicio de la próxima jornada";
  const roundLabel = deadline.round
    ? (/jornada/i.test(deadline.round) ? deadline.round : `la jornada ${deadline.round}`)
    : "la próxima jornada";
  return {
    ...plan,
    blocksBid,
    projectedBalance: projectedAfterBid,
    maxSafeBid,
    deficit,
    settlesBeforeMatchday,
    message: legalBlocked ? `Bloqueado: supera la puja máxima Biwenger de ${formatFinanceMoney(maximumBid)}.`
      : timeBlocked ? `Bloqueado: ${deadline.active ? "jornada en curso" : "no hay un ciclo de mercado antes de la jornada"} (${deadlineText}).`
      : deficit > 0 ? `Bloqueado: faltan ${formatFinanceMoney(deficit)} para llegar con saldo a ${roundLabel} (${deadlineText}).`
      : projectedAfterBid < 0 ? `Puja viable con ajuste antes de ${deadlineText}: vender ${sales.map((row) => row.player.name).concat(offers.map((row) => `aceptar oferta por ${row.player.name}`)).join(", ")}; saldo previsto ${formatFinanceMoney(projectedAtDeadline)}.`
        : `Saldo protegido para ${roundLabel}: quedarían ${formatFinanceMoney(projectedAtDeadline)} el ${deadlineText}.`
  };
};

const TEAM_TRACKING_SOURCES = ["FutbolFantasy", "MARCA", "Diario AS"];

const renderTrackedTeamSourceFilter = () => {
  const target = qs("#team-tracking-source-filter");
  if (!target) return;
  const selected = new Set(state.trackedTeamSourceFilter.map((source) => normalize(source)));
  target.innerHTML = `<span class="muted-label">Fuentes</span>${TEAM_TRACKING_SOURCES.map((source) => {
    const active = !selected.size || selected.has(normalize(source));
    return `<button class="ghost-button team-tracking-filter-chip ${active ? "active" : ""}" type="button" data-team-tracking-source="${escapeHtml(source)}" aria-pressed="${active ? "true" : "false"}">${escapeHtml(source)}</button>`;
  }).join("")}`;
};

const playerExceedsMaximumBid = (player) => {
  if (playerHasOwnBid(player)) return false;
  const maximumBid = currentMaximumBid();
  const price = Number(player.price || player.biwengerValue || 0);
  return maximumBid !== null && maximumBid >= 0 && price > maximumBid;
};

const maximumBidGap = (player) => {
  const maximumBid = currentMaximumBid();
  const price = Number(player.price || player.biwengerValue || 0);
  return maximumBid !== null ? price - maximumBid : 0;
};

const maximumBidRecommendationCap = (player) => {
  const gap = maximumBidGap(player);
  const price = Number(player.price || player.biwengerValue || 0);
  if (!Number.isFinite(gap) || gap <= 0 || price <= 0) return 100;
  const gapRatio = gap / Math.max(price, 1);
  return Math.round(Math.max(18, 44 - Math.min(26, gapRatio * 78)));
};

const renderMaximumBidBadge = (player, compact = false) => {
  const maximumBid = currentMaximumBid();
  if (maximumBid === null || maximumBid < 0) {
    return `<span class="bid-limit-badge muted">${compact ? "Sin techo" : "Puja maxima sin dato"}</span>`;
  }
  if (playerHasOwnBid(player)) {
    return `<span class="bid-limit-badge active" title="Ya tienes una puja activa; el limite se revisa solo si cambias el importe">Ya pujando · ${formatFinanceMoney(maximumBid)}</span>`;
  }
  if (playerExceedsMaximumBid(player)) {
    return `<span class="bid-limit-badge blocked" title="Supera tu puja maxima actual en Biwenger">No pujable · ${formatFinanceMoney(maximumBid)}</span>`;
  }
  const margin = maximumBid - Number(player.price || 0);
  return `<span class="bid-limit-badge available" title="Margen respecto a tu puja maxima">${compact ? "Margen " : "Pujable · margen "}${formatFinanceMoney(margin)}</span>`;
};

const roundBidAmount = (value) => {
  const numeric = Number(value || 0);
  if (!Number.isFinite(numeric) || numeric <= 0) return 0;
  return Math.max(0, Math.ceil(numeric / 10000) * 10000);
};

const roundSaleAmount = (value) => {
  const numeric = Number(value || 0);
  if (!Number.isFinite(numeric) || numeric <= 0) return 0;
  return Math.max(0, Math.ceil(numeric / 10000) * 10000);
};

const decisionLabels = {
  buy: { label: "Fichar", className: "buy", short: "Fichar" },
  limited: { label: "Pujar con límite", className: "limited", short: "Límite" },
  watch: { label: "Mantener vigilado", className: "watch", short: "Vigilar" },
  avoid: { label: "Evitar", className: "avoid", short: "Evitar" }
};

const marketDecisionPriority = (player) => ({ buy: 4, limited: 3, watch: 2, avoid: 1 }[player?.marketDecision?.type] || 0);

const marketActionabilityGroup = (player) => (["buy", "limited"].includes(player?.marketDecision?.type) ? 2 : player?.marketDecision?.type === "watch" ? 1 : 0);

const compareMarketRecommendations = (a, b) => (
  marketActionabilityGroup(b) - marketActionabilityGroup(a)
  || Number(b?.squadFitScore || 0) - Number(a?.squadFitScore || 0)
  || marketDecisionPriority(b) - marketDecisionPriority(a)
  || Number(b?.recommendation || 0) - Number(a?.recommendation || 0)
);

const marketTopCandidates = (players, limit = 5) => players
  .filter((player) => ["buy", "limited"].includes(player?.marketDecision?.type))
  .filter((player) => !player?.recentForm?.noRecentMinutes)
  .sort(compareMarketRecommendations)
  .slice(0, limit);

const marketDecisionForPlayer = (player, score, intelligence, relative, maxBid) => {
  const price = Number(player.price || player.biwengerValue || 0);
  const maximumBid = currentMaximumBid();
  const hasMaximumBid = maximumBid !== null && maximumBid >= 0;
  const ownBid = playerHasOwnBid(player);
  const recent = player.recentForm || null;
  const competitionContext = competitionMarketContext();
  const budgetGuard = earlySeasonBudgetGuard(player, score, competitionContext);
  const solvencyGuard = matchdaySolvencyGuard(player, price);
  const unavailableBlocked = player.health?.status === "suspended"
    || player.health?.status === "injured"
    || intelligence.noNextMatch;
  const recentBlocked = Boolean(recent?.noRecentMinutes);
  const maximumBidBlocked = !ownBid && hasMaximumBid && price > maximumBid;
  const hardBlocked = unavailableBlocked || recentBlocked || maximumBidBlocked || competitionContext.biddingClosed || budgetGuard.blocksBid || solvencyGuard.blocksBid;
  let type = "watch";
  const reasons = [];

  if (
    hardBlocked
    || score < 50
    || intelligence.role === "Evitar por ahora"
    || relative?.cheapTrap
    || (state.preferences.riskAverse && recent?.cold && score < 62)
  ) {
    type = "avoid";
  } else if (score >= 80 && player.starter >= 68 && intelligence.contextualRisk < 32) {
    type = "buy";
  } else if (score >= 64 || relative?.scarceFit || intelligence.role === "Inversión") {
    type = "limited";
  }
  if (recent?.cold && type === "buy") type = "limited";
  if (recent?.cold && type === "limited" && player.starter < 64) type = "watch";
  if (budgetGuard.limitsBid && type === "buy") type = "limited";
  if (budgetGuard.limitsBid && type === "limited" && budgetGuard.budgetShare >= 0.18) type = "watch";
  if (recent?.hot && type === "watch" && score >= 60 && player.starter >= 58 && intelligence.contextualRisk < 45) {
    type = "limited";
  }

  if (ownBid && !competitionContext.biddingClosed && !budgetGuard.blocksBid && !solvencyGuard.blocksBid) {
    const canRecoverOwnBid = !unavailableBlocked && !recentBlocked && !relative?.cheapTrap && score >= 45;
    type = type === "avoid" && canRecoverOwnBid ? "limited" : type;
    reasons.push(`Ya tienes puja activa por ${formatFinanceMoney(playerOwnBidAmount(player))}.`);
  }
  if (competitionContext.biddingClosed) reasons.push(competitionContext.message);
  else if (solvencyGuard.blocksBid) reasons.push(solvencyGuard.message);
  else if (budgetGuard.blocksBid) reasons.push(`Operación top bloqueada: compromete ${Math.round(budgetGuard.budgetShare * 100)}% del presupuesto en las primeras jornadas.`);
  else if (budgetGuard.limitsBid) reasons.push(`Puja limitada: ${budgetGuard.message} Conviene reservar liquidez.`);
  if (!ownBid && hasMaximumBid && price > maximumBid) reasons.push(`No entra en tu puja máxima actual (${formatFinanceMoney(maximumBid)}).`);
  if (player.health?.status === "suspended") reasons.push("Sancionado: no debe ser prioritario.");
  if (player.health?.status === "injured") reasons.push("Lesionado: riesgo alto inmediato.");
  if (player.health?.status === "doubtful") reasons.push("Dudoso: limita la puja.");
  if (intelligence.noNextMatch) reasons.push("Sin próximo partido localizado.");
  if (recent?.noRecentMinutes) reasons.push("No ha jugado en los últimos partidos con datos.");
  else if (recent?.cold) reasons.push(`Racha fría: ${recent.playedCount}/${recent.matches} partidos recientes con minutos.`);
  else if (recent?.hot) reasons.push(`Racha fuerte: media ${recent.average.toLocaleString("es-ES", { maximumFractionDigits: 1 })} pts.`);
  if (player.starter >= 72) reasons.push(`${player.starter}% de titularidad.`);
  else if (player.starter < 45) reasons.push(`Titularidad baja (${player.starter}%).`);
  if (intelligence.expectedPoints >= 6) reasons.push(`${intelligence.expectedPoints.toLocaleString("es-ES")} puntos esperados.`);
  if (relative?.scarceFit) reasons.push(`Escasez en ${relative.position}.`);
  if (player.squadFitScore >= 85) reasons.push(`Necesidad prioritaria en ${POSITION_NAMES[player.position] || player.position}.`);
  else if (player.squadFitScore >= 70) reasons.push(`Cubre una carencia en ${POSITION_NAMES[player.position] || player.position}.`);
  if (relative?.overpayRisk) reasons.push("Precio alto frente a calidad relativa.");
  if (intelligence.revaluationScore >= 68) reasons.push(`Revalorización ${intelligence.revaluationScore}/100.`);
  if (!reasons.length) reasons.push("Perfil equilibrado, conviene controlar importe.");

  let recommendedBid = 0;
  if (type !== "avoid" && price > 0) {
    const demandBoost = Math.min(0.05, Number(player.bidCount || player.rivalBidCount || 0) * 0.012);
    const qualityBoost = clamp((score - 62) / 500, -0.035, 0.07);
    const scarcityBoost = relative?.scarceFit ? 0.025 : 0;
    const riskDiscount = intelligence.contextualRisk / 1400
      + (player.health?.status === "doubtful" ? 0.035 : 0)
      + (budgetGuard.limitsBid ? 0.05 : 0);
    const baseMultiplier = type === "buy" ? 1.06 : type === "limited" ? 1.015 : 1;
    recommendedBid = roundBidAmount(price * (baseMultiplier + demandBoost + qualityBoost + scarcityBoost - riskDiscount));
    recommendedBid = Math.max(price, recommendedBid);
  }
  let reasonableLimit = type === "avoid" ? 0 : roundBidAmount(Math.max(price, maxBid || recommendedBid || price));
  if (hasMaximumBid && !ownBid) {
    recommendedBid = Math.min(recommendedBid, maximumBid);
    reasonableLimit = Math.min(reasonableLimit, maximumBid);
  }
  if (solvencyGuard.known && Number.isFinite(solvencyGuard.maxSafeBid)) {
    recommendedBid = Math.min(recommendedBid, solvencyGuard.maxSafeBid);
    reasonableLimit = Math.min(reasonableLimit, solvencyGuard.maxSafeBid);
  }
  if (type === "watch") recommendedBid = 0;
  if (type === "avoid") {
    recommendedBid = 0;
    reasonableLimit = 0;
  }

  const sporting = [
    `${player.starter}% titular`,
    recent ? `${recent.label} (${recent.score}/100)` : null,
    `${intelligence.expectedPoints.toLocaleString("es-ES")} pts esperados`,
    `${intelligence.calendar.label} (${intelligence.calendar.score}/100)`
  ].filter(Boolean);
  const economy = [
    `Precio ${formatFinanceMoney(price)}`,
    type === "avoid" ? "No pujar ahora" : `Puja recomendada ${formatFinanceMoney(recommendedBid)}`,
    reasonableLimit ? `Tope ${formatFinanceMoney(reasonableLimit)}` : null,
    hasMaximumBid ? `Tu máximo ${formatFinanceMoney(maximumBid)}` : null,
    solvencyGuard.message || null,
    budgetGuard.message || null
  ].filter(Boolean);
  const fit = [
    `${squadFitLabel(player.squadFitScore)} (${player.squadFitScore}/100)`,
    `${POSITION_NAMES[player.position] || player.position}`,
    relative?.scarceFit ? "posición escasa" : null
  ].filter(Boolean);
  const risk = [
    riskLabel(player.risk),
    `${intelligence.contextualRisk}/100 contextual`,
    recent?.cold || recent?.noRecentMinutes ? recent.label : null,
    player.health?.label || healthMeta(player).label,
    relative?.cheapTrap ? "ganga trampa" : null
  ].filter(Boolean);

  return {
    ...decisionLabels[type],
    type,
    recommendedBid,
    reasonableLimit,
    competitionContext,
    budgetGuard,
    solvencyGuard,
    reasons: reasons.slice(0, 4),
    summary: reasons[0] || decisionLabels[type].label,
    sporting,
    economy,
    fit,
    risk
  };
};

const renderDecisionBadge = (player, compact = false) => {
  const decision = player.marketDecision;
  if (!decision) return "";
  const amount = decision.recommendedBid > 0 ? ` · ${formatFinanceMoney(decision.recommendedBid)}` : "";
  return `<span class="decision-badge ${decision.className}" title="${escapeHtml(decision.summary)}">${compact ? decision.short : decision.label}${compact ? "" : amount}</span>`;
};

const positionFromText = (text) => {
  const value = normalize(text);
  if (/\bent\b|entrenador|coach|manager|tecnico/.test(value)) return "ENT";
  if (/\bpor\b|\bpt\b|portero/.test(value)) return "POR";
  if (/\bdf\b|\bdef\b|defensa|central|lateral/.test(value)) return "DF";
  if (/\bmc\b|\bmd\b|\bmi\b|\bmed\b|medio|centro/.test(value)) return "MC";
  if (/\bdl\b|\bdc\b|delantero|extremo|punta/.test(value)) return "DL";
  return null;
};

const parsePrice = (text) => {
  const cleaned = String(text).replace(/\s/g, "");
  const match = cleaned.match(/(\d{1,3}(?:[.,]\d{3}){1,3}|\d+(?:[.,]\d+)?)\s*(m|M)?/);
  if (!match) return null;
  const raw = match[1];
  const hasMillionsSuffix = Boolean(match[2]);
  if (hasMillionsSuffix) {
    return Math.round(Number(raw.replace(",", ".")) * 1000000);
  }
  const digitsOnly = raw.replace(/[.,]/g, "");
  if (digitsOnly.length <= 3) return Number(digitsOnly) * 1000000;
  return Number(digitsOnly);
};

const isPriceLike = (text) => {
  const value = String(text || "");
  return /(?:\u20ac|eur|m\b|[0-9][0-9.,]{4,})/i.test(value) && Boolean(parsePrice(value));
};

const stripPriceText = (text) =>
  String(text || "")
    .replace(/(\d{1,3}(?:[.,]\d{3}){1,3}|\d+(?:[.,]\d+)?)\s*(?:m|M|eur|\u20ac)?/gi, "")
    .replace(/\b(?:eur|euro|euros)\b/gi, "")
    .replace(/\u20ac/g, "")
    .replace(/\s+/g, " ")
    .trim();

const isNoiseLine = (text) => {
  const value = normalize(text)
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (!value) return true;
  if (/^\d+$/.test(value)) return true;
  if (/^(por|pt|df|def|mc|md|mi|med|dl|dc)$/.test(value)) return true;
  if (Object.keys(currentTeamAliases()).some((alias) => value === normalize(alias))) return true;
  return MARKET_NOISE_PATTERNS.some((pattern) => value === pattern || value.includes(pattern));
};

const isLikelyNameLine = (text) => {
  const value = String(text || "").trim();
  const clean = normalize(value);
  if (!/[A-Za-z\u00C0-\u017F]/.test(value)) return false;
  if (isPriceLike(value) || isNoiseLine(value)) return false;
  if (clean.length < 3 || clean.length > 42) return false;
  if ((value.match(/\d/g) || []).length > 2) return false;
  return true;
};

const uniqueLines = (lines) => {
  const seen = new Set();
  return lines.filter((line) => {
    const key = normalize(line).replace(/\s+/g, " ");
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
};

const prepareMarketLines = (text) => {
  const rawLines = String(text || "")
    .replace(/\u20ac/g, " EUR ")
    .split(/\n+/)
    .map((line) => line.replace(/\s+/g, " ").trim())
    .filter(Boolean);

  const combined = [];
  const usedNameIndexes = new Set();

  rawLines.forEach((line, index) => {
    const known = window.FANTASY_PLAYERS.find((player) => normalize(line).includes(normalize(player.name)));
    if (known && !isPriceLike(line)) {
      const priceLine = rawLines.slice(index + 1, index + 7).find((candidate) => isPriceLike(candidate));
      combined.push(priceLine ? `${known.name} ${priceLine}` : known.name);
      usedNameIndexes.add(index);
      return;
    }

    if (!isPriceLike(line)) return;
    const lineWithoutPrice = stripPriceText(line);
    if (/[A-Za-z\u00C0-\u017F]/.test(lineWithoutPrice) && !isNoiseLine(lineWithoutPrice)) {
      combined.push(line);
      return;
    }

    for (let offset = 1; offset <= 6; offset += 1) {
      const candidateIndex = index - offset;
      if (candidateIndex < 0 || usedNameIndexes.has(candidateIndex)) continue;
      const candidate = rawLines[candidateIndex];
      if (!isLikelyNameLine(candidate)) continue;
      usedNameIndexes.add(candidateIndex);
      combined.push(`${candidate} ${line}`);
      return;
    }
  });

  if (combined.length) return uniqueLines(combined);

  return uniqueLines(
    rawLines.filter((line) => !isNoiseLine(line) && (isLikelyNameLine(line) || isPriceLike(line)))
  );
};

const teamFromText = (text) => {
  if (state.competition === "worldcup") {
    return selectionFromText(text) || competitionMeta().teamFallback;
  }

  const value = normalize(text);
  const entry = clubAliasEntries().find(([alias]) => value.includes(normalize(alias)));
  return entry ? entry[1] : competitionMeta().teamFallback;
};

const findKnowledgeBasePlayer = (name) => {
  const key = normalize(name);
  return window.FANTASY_PLAYERS.find((player) => normalize(player.name) === key)
    || window.FANTASY_PLAYERS.find((player) => normalize(player.name).includes(key) || key.includes(normalize(player.name)));
};

const fallbackPlayer = (line, index) => {
  const price = parsePrice(line);
  const team = teamFromText(line);
  const position = positionFromText(line) || "MC";
  const aliasesPattern = [
    ...Object.keys(window.TEAM_ALIASES || {}),
    ...Object.keys(window.NATIONAL_TEAM_ALIASES || {}),
    ...Object.values(window.NATIONAL_TEAM_ALIASES || {}),
    "sin seleccion"
  ]
    .sort((a, b) => b.length - a.length)
    .map(escapeRegExp)
    .join("|");
  const identityText = line
    .replace(/(\d{1,3}(?:[.,]\d{3}){1,3}|\d+(?:[.,]\d+)?)\s*(m|M)?/g, "")
    .replace(/\b(?:eur|euro|euros)\b/gi, "")
    .replace(/\u20ac/g, "")
    .replace(/\b(POR|PT|DF|DEF|MC|MD|MI|MED|DL|DC|ENT|ENTRENADOR)\b/gi, "");
  const identityParts = identityText.split(/\s[-,;|]\s|[,;|]/).map((part) => part.trim()).filter(Boolean);
  const nameSource = state.competition === "worldcup" && identityParts.length > 1
    ? identityParts[0]
    : identityText;
  const name = nameSource
    .replace(aliasesPattern ? new RegExp(aliasesPattern, "gi") : /$^/, "")
    .replace(/\bU\s*\d{1,2}\b/gi, "")
    .replace(/[-,;|]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  const baseline = {
    POR: { starter: 74, form: 62, asScore: 62, sofascore: 68, stats: 70 },
    DF: { starter: 72, form: 63, asScore: 63, sofascore: 66, stats: 67 },
    MC: { starter: 70, form: 64, asScore: 65, sofascore: 67, stats: 68 },
    DL: { starter: 68, form: 66, asScore: 66, sofascore: 68, stats: 70 },
    ENT: { starter: 92, form: 62, asScore: 62, sofascore: 62, stats: 62 }
  }[position];

  return {
    id: `manual-${index}`,
    name: name || `Jugador ${index + 1}`,
    team,
    position,
    price: price || 0,
    starter: baseline.starter,
    form: baseline.form,
    asScore: baseline.asScore,
    sofascore: baseline.sofascore,
    stats: baseline.stats,
    valueTrend: price && price < 5000000 ? 5 : 1,
    risk: "medium",
    sourceStatus: "manual",
    dataConfidence: 30,
    riskReasons: state.competition === "worldcup"
      ? ["Sin datos enriquecidos de seleccion todavia", "Conviene validar convocatoria, rol y once probable"]
      : ["Sin datos enriquecidos todavia", "Conviene validar noticias y once probable"],
    sources: [state.competition === "worldcup" ? "Entrada manual - seleccion" : "Entrada manual"],
    note: state.competition === "worldcup"
      ? "Jugador detectado desde la entrada. El motor aplica una estimacion conservadora para competicion de selecciones."
      : "Jugador detectado desde la entrada. El motor aplica una estimacion conservadora hasta conectar fuentes externas."
  };
};

const cleanWorldcupPlayerIdentity = (player) => {
  if (state.competition !== "worldcup") return player;

  const detectedSelection = player.nationalTeam
    || selectionFromText(`${player.name || ""} ${player.team || ""}`)
    || (isNationalTeamName(player.team) ? player.team : null)
    || COMPETITIONS.worldcup.teamFallback;
  const removePattern = [
    ...Object.keys(window.NATIONAL_TEAM_ALIASES || {}),
    ...Object.values(window.NATIONAL_TEAM_ALIASES || {}),
    "sin seleccion"
  ]
    .sort((a, b) => b.length - a.length)
    .map(escapeRegExp)
    .join("|");
  const cleanedName = String(player.name || "")
    .replace(removePattern ? new RegExp(removePattern, "gi") : /$^/, "")
    .replace(/[-,;|]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  return {
    ...player,
    name: cleanedName || player.name,
    team: detectedSelection,
    nationalTeam: detectedSelection === COMPETITIONS.worldcup.teamFallback ? player.nationalTeam : detectedSelection
  };
};

const parseMarketText = (text) => {
  const lines = prepareMarketLines(text);

  return lines.map((line, index) => {
    const known = window.FANTASY_PLAYERS.find((player) => normalize(line).includes(normalize(player.name)));
    if (known) {
      const detectedPrice = parsePrice(line);
      return cleanWorldcupPlayerIdentity({
        ...known,
        id: `${normalize(known.name).replace(/\s+/g, "-")}-${index}`,
        price: detectedPrice || known.price
      });
    }

    const parts = line.split(/\s[-,;|]\s|[,;|]/).map((part) => part.trim()).filter(Boolean);
    const possibleName = parts[0] || line;
    const byName = findKnowledgeBasePlayer(possibleName);
    if (byName) {
      const detectedPrice = parsePrice(line);
      return cleanWorldcupPlayerIdentity({
        ...byName,
        id: `${normalize(byName.name).replace(/\s+/g, "-")}-${index}`,
        price: detectedPrice || byName.price
      });
    }

    return cleanWorldcupPlayerIdentity(fallbackPlayer(line, index));
  });
};

const biwengerPlayersToText = (players) => players.map((player) =>
  `${player.name} - ${player.team || competitionMeta().teamFallback} - ${player.position || "MC"} - ${player.price || 0}`
).join("\n");

const hydrateImportedPlayers = (players) => (players || []).map((player, index) => cleanWorldcupPlayerIdentity({
  id: player.id || `biwenger-${index}`,
  biwengerPlayerId: player.biwengerPlayerId || null,
  marketOwnerId: Number(player.marketOwnerId || 0),
  marketOwnerName: player.marketOwnerName || "",
  marketSellerType: player.marketSellerType || (Number(player.marketOwnerId || 0) > 0 ? "rival" : "free"),
  marketSellerLabel: player.marketSellerLabel || "",
  offerId: Number(player.offerId || 0) || null,
  ownerId: Number(player.ownerId || 0) || null,
  clause: Number(player.clause || 0) || null,
  clausePayable: player.clausePayable === true,
  watchStatus: player.watchStatus && typeof player.watchStatus === "object" ? { ...player.watchStatus } : null,
  name: player.name,
  team: player.team || competitionMeta().teamFallback,
  nationalTeam: player.nationalTeam || null,
  clubTeam: player.clubTeam || null,
  baseTeam: player.baseTeam || player.team || competitionMeta().teamFallback,
  position: player.biwengerPosition || player.position || "MC",
  biwengerPosition: player.biwengerPosition || player.position || null,
  eligiblePositions: Array.isArray(player.eligiblePositions) && player.eligiblePositions.length ? player.eligiblePositions : [player.biwengerPosition || player.position || "MC"],
  multiPosition: Boolean(player.multiPosition || (Array.isArray(player.eligiblePositions) && player.eligiblePositions.length > 1)),
  price: Number(player.price || 0),
  salePrice: Number(player.salePrice || player.price || 0),
  biwengerValue: Number(player.biwengerValue || player.price || 0),
  biwengerDiff: Number(player.biwengerDiff || 0),
  bidAmount: Number.isFinite(player.bidAmount) ? player.bidAmount : null,
  bidCount: Number(player.bidCount || 0),
  bidCountSource: player.bidCountSource || "",
  bidStatus: player.bidStatus || null,
  hasBid: Boolean(player.hasBid),
  myBidAmount: Number.isFinite(player.myBidAmount) ? player.myBidAmount : (Number.isFinite(player.bidAmount) ? player.bidAmount : null),
  myBidStatus: player.myBidStatus || player.bidStatus || null,
  rivalBids: Array.isArray(player.rivalBids) ? player.rivalBids : [],
  rivalBidCount: Number(player.rivalBidCount || 0),
  highestRivalBid: Number.isFinite(player.highestRivalBid) ? player.highestRivalBid : null,
  rivalBidVisibility: player.rivalBidVisibility || "hidden",
  starter: Number.isFinite(player.starter) ? player.starter : 58,
  form: Number.isFinite(player.form) ? player.form : 56,
  asScore: Number.isFinite(player.asScore) ? player.asScore : 55,
  sofascore: Number.isFinite(player.sofascore) ? player.sofascore : 55,
  feeberseScore: Number.isFinite(player.feeberseScore) ? player.feeberseScore : (Number.isFinite(player.sofascore) ? player.sofascore : 55),
  stats: Number.isFinite(player.stats) ? player.stats : 54,
  competitionPoints: Number(player.competitionPoints || 0),
  pointsScoreId: Number(player.pointsScoreId || 0) || null,
  roundPoints: player.roundPoints !== null && player.roundPoints !== undefined && Number.isFinite(Number(player.roundPoints))
    ? Number(player.roundPoints)
    : null,
  roundPointsRoundId: player.roundPointsRoundId ?? null,
  roundPointsRoundName: player.roundPointsRoundName || "",
  roundPointsScoreId: Number(player.roundPointsScoreId || 0) || null,
  status: player.status || "ok",
  statusText: player.statusText || "",
  outOfCompetition: player.outOfCompetition === true,
  activeInCompetition: player.activeInCompetition !== false,
  valueTrend: Number.isFinite(player.valueTrend) ? player.valueTrend : 0,
  sourceStatus: player.sourceStatus || "seed",
  dataConfidence: Number.isFinite(player.dataConfidence) ? player.dataConfidence : 74,
  competitionScope: player.competitionScope || state.competition,
  health: player.health || { status: "unknown" },
  media: player.media || {},
  sourceLinks: player.sourceLinks || {},
  risk: player.risk || "medium",
  riskReasons: player.riskReasons || ["Importado desde Biwenger; pendiente de enriquecer con fuentes fantasy."],
  sources: player.sources || ["Biwenger directo"],
  sourceSummary: player.sourceSummary || {}
}));

const setOcrStatus = (message, mode = "") => {
  const status = qs("#ocr-status");
  status.className = `ocr-status ${mode}`.trim();
  status.querySelector("span:last-child").textContent = message;
};

const setSourceStatus = (message, mode = "") => {
  const status = qs("#source-status");
  if (!status) return;
  status.className = `ocr-status source-status ${mode}`.trim();
  status.querySelector("span:last-child").textContent = message;
};

const setTeamStatus = (message, mode = "") => {
  const status = qs("#team-status");
  if (!status) return;
  status.className = `ocr-status ${mode}`.trim();
  status.querySelector("span:last-child").textContent = message;
};

const setLeagueOperationStatus = (message, mode = "") => {
  const status = qs("#league-operation-status");
  if (!status) return;
  status.className = `ocr-status league-operation-status ${mode}`.trim();
  status.querySelector("span:last-child").textContent = message;
};

const setApiConfigStatus = (message, mode = "") => {
  const status = qs("#api-config-status");
  if (!status) return;
  status.className = `ocr-status ${mode}`.trim();
  status.querySelector("span:last-child").textContent = message;
};

const setBiwengerStatus = (message, mode = "") => {
  const status = qs("#biwenger-status");
  if (!status) return;
  status.className = `ocr-status ${mode}`.trim();
  status.querySelector("span:last-child").textContent = message;
};

const formatPlayerNewsDate = (value) => {
  const date = value ? new Date(value) : null;
  if (!date || Number.isNaN(date.getTime())) return "Fecha no disponible";
  return date.toLocaleDateString("es-ES", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    timeZone: "Europe/Madrid"
  });
};

const setBiwengerOnboardingStatus = (message, mode = "") => {
  const status = qs("#biwenger-onboarding-status");
  if (!status) return;
  status.className = `ocr-status ${mode}`.trim();
  const copy = status.querySelector("span:last-child");
  if (copy) copy.textContent = message;
};

const showBiwengerOnboarding = () => {
  if (!state.auth.authenticated || state.biwenger.authenticated) return;
  const modal = qs("#biwenger-onboarding");
  if (!modal) return;
  const email = qs("#biwenger-onboarding-email");
  if (email && !email.value) email.value = qs("#biwenger-email")?.value || "";
  const refresh = qs("#biwenger-onboarding-refresh");
  if (refresh) refresh.checked = state.preferences.startupSync !== false;
  modal.hidden = false;
  window.setTimeout(() => (email?.value ? qs("#biwenger-onboarding-password") : email)?.focus(), 0);
};

const hideBiwengerOnboarding = () => {
  const modal = qs("#biwenger-onboarding");
  if (modal) modal.hidden = true;
  const password = qs("#biwenger-onboarding-password");
  if (password) password.value = "";
};

const setBiwengerBusy = (busy, label = "Conectar") => {
  state.biwenger.importing = busy;
  const loginButton = qs("#biwenger-login");
  const marketButton = qs("#biwenger-import-market");
  const teamButton = qs("#biwenger-import-team");
  const logoutButton = qs("#biwenger-logout");
  const syncButton = qs("#sync-biwenger");
  const leagueSelect = qs("#league-select");
  if (loginButton) {
    loginButton.disabled = busy;
    loginButton.innerHTML = `
      <span class="icon icon-team" aria-hidden="true"></span>
      ${label}
    `;
  }
  [marketButton, teamButton].forEach((button) => {
    if (!button) return;
    button.disabled = busy || !state.biwenger.connected;
  });
  if (logoutButton) logoutButton.disabled = busy || !state.biwenger.authenticated;
  if (syncButton) syncButton.disabled = busy;
  if (leagueSelect) leagueSelect.disabled = busy;
  renderViewSync();
};

const setFutbolFantasyStatus = (message, mode = "") => {
  const status = qs("#ff-status");
  if (!status) return;
  status.className = `ocr-status ${mode}`.trim();
  status.querySelector("span:last-child").textContent = message;
};

const applyFutbolFantasySession = (payload = {}) => {
  if (payload?.mobileCredential?.cookie && window.RadarLocalFirst) {
    void window.RadarLocalFirst.setSecure(FUTBOL_FANTASY_SESSION_KEY, payload.mobileCredential).catch(() => null);
  }
  state.futbolFantasy.connected = Boolean(payload.connected);
  state.futbolFantasy.userName = payload.userName || "";
  state.futbolFantasy.trackingUrl = payload.trackingUrl || "https://www.futbolfantasy.com/seguimiento";
  state.futbolFantasy.authMode = payload.authMode || "";
  document.body.classList.toggle("ff-connected", state.futbolFantasy.connected);
  const loginButton = qs("#ff-login");
  const cookieButton = qs("#ff-cookie-login");
  const syncButton = qs("#ff-sync-team");
  const openButton = qs("#ff-open-tracking");
  const logoutButton = qs("#ff-logout");
  if (loginButton) loginButton.disabled = state.futbolFantasy.syncing;
  if (cookieButton) cookieButton.disabled = state.futbolFantasy.syncing;
  if (syncButton) syncButton.disabled = state.futbolFantasy.syncing || !state.futbolFantasy.connected || !state.teamPlayers.length;
  if (openButton) openButton.disabled = state.futbolFantasy.syncing;
  if (logoutButton) logoutButton.disabled = state.futbolFantasy.syncing || !state.futbolFantasy.connected;
};

const setFutbolFantasyBusy = (busy, label = "Conectar FF") => {
  state.futbolFantasy.syncing = busy;
  const loginButton = qs("#ff-login");
  const cookieButton = qs("#ff-cookie-login");
  const syncButton = qs("#ff-sync-team");
  const openButton = qs("#ff-open-tracking");
  const logoutButton = qs("#ff-logout");
  if (loginButton) {
    loginButton.disabled = busy;
    loginButton.innerHTML = `
      <span class="icon icon-team" aria-hidden="true"></span>
      ${label}
    `;
  }
  if (cookieButton) cookieButton.disabled = busy;
  if (syncButton) syncButton.disabled = busy || !state.futbolFantasy.connected || !state.teamPlayers.length;
  if (openButton) openButton.disabled = busy;
  if (logoutButton) logoutButton.disabled = busy || !state.futbolFantasy.connected;
};

const syncApiConfigUi = () => {
  const input = qs("#api-base-url");
  if (!input) return;
  input.value = configuredApiBase();
  if (configuredApiBase()) {
    setApiConfigStatus(`API activa: ${configuredApiBase()}`, "ready");
  } else {
    setApiConfigStatus(
      canUseRelativeApi
        ? "Sin configurar. Si esta web no publica /api, indica aqui la URL del backend."
        : "Sin configurar. En movil nativo necesitas una URL publica para las fuentes.",
      ""
    );
  }
};

const reportOcrStatus = (message, mode = "") => {
  if (state.ocrTarget === "team") {
    setTeamStatus(message, mode);
    return;
  }
  setOcrStatus(message, mode);
};

const setLeagueStatus = (message) => {
  const status = qs("#league-status");
  if (status) status.textContent = message;
};

let dataSyncDepth = 0;
let dataSyncShowTimer = null;
let dataSyncHideTimer = null;
let activeDataSyncController = null;
let dataSyncWasCancelled = false;
let backgroundDataSyncDepth = 0;
let visibleBackgroundDataSyncDepth = 0;
let dataSyncRunsSilently = false;
let dataSyncProgressStep = 0;
let dataSyncProgressTotal = 0;
let interactionWaitToken = 0;
let interactionWaitShowTimer = null;
let interactionWaitHideTimer = null;
let interactionWaitShownAt = 0;

const waitForNextPaint = () => new Promise((resolve) => {
  const raf = window.requestAnimationFrame || ((callback) => window.setTimeout(callback, 16));
  raf(() => raf(resolve));
});

const isPrimaryNavigationButton = (target) => {
  if (!target?.matches) return false;
  return target.matches(".nav-item[data-view]");
};

const resetWorkspaceScroll = () => {
  const workspace = qs(".workspace");
  if (workspace?.scrollIntoView) workspace.scrollIntoView({ block: "start", behavior: "auto" });
  window.scrollTo({ top: 0, left: 0, behavior: "auto" });
};

const hideInteractionWait = () => {
  window.clearTimeout(interactionWaitShowTimer);
  interactionWaitShowTimer = null;
  window.clearTimeout(interactionWaitHideTimer);
  interactionWaitHideTimer = null;
  const popup = qs("#interaction-wait-popup");
  interactionWaitShownAt = 0;
  if (popup) popup.hidden = true;
};

const beginInteractionWait = (message = "Preparando la siguiente vista...", { delay = 180 } = {}) => {
  const token = ++interactionWaitToken;
  const popup = qs("#interaction-wait-popup");
  const detail = qs("#interaction-wait-message");
  if (!popup || dataSyncDepth > 0) return token;
  if (detail) detail.textContent = message;
  window.clearTimeout(interactionWaitShowTimer);
  interactionWaitShowTimer = window.setTimeout(() => {
    interactionWaitShowTimer = null;
    if (token !== interactionWaitToken || dataSyncDepth > 0) return;
    if (detail) detail.textContent = message;
    interactionWaitShownAt = Date.now();
    popup.hidden = false;
  }, delay);
  return token;
};

const endInteractionWait = (token = interactionWaitToken, { minVisibleMs = 240 } = {}) => {
  if (token !== interactionWaitToken) return;
  interactionWaitToken += 1;
  const visibleFor = interactionWaitShownAt ? Date.now() - interactionWaitShownAt : 0;
  if (!interactionWaitShownAt || visibleFor >= minVisibleMs) {
    hideInteractionWait();
    return;
  }
  window.clearTimeout(interactionWaitHideTimer);
  interactionWaitHideTimer = window.setTimeout(() => hideInteractionWait(), minVisibleMs - visibleFor);
};

const withSilentDataSync = async (callback) => {
  backgroundDataSyncDepth += 1;
  try {
    return await callback();
  } finally {
    backgroundDataSyncDepth = Math.max(0, backgroundDataSyncDepth - 1);
  }
};

const isDataSyncCancellation = (error = null) => dataSyncWasCancelled || error?.name === "AbortError";
const throwIfDataSyncCancelled = () => {
  if (dataSyncWasCancelled) throw new DOMException("Carga detenida por el usuario.", "AbortError");
};

const cancelDataSync = () => {
  if (dataSyncDepth <= 0 || dataSyncWasCancelled) return;
  dataSyncWasCancelled = true;
  activeDataSyncController?.abort();
  const title = qs("#data-sync-popup-title");
  const detail = qs("#data-sync-popup-message");
  const button = qs("#cancel-data-sync");
  if (title) title.textContent = "Deteniendo carga";
  if (detail) detail.textContent = "Cancelando las consultas pendientes y conservando los últimos datos válidos...";
  if (button) button.disabled = true;
};

const updateDataSync = (message, mode = "busy") => {
  const popup = qs("#data-sync-popup");
  if (!popup) return;
  hideInteractionWait();
  const title = qs("#data-sync-popup-title");
  const detail = qs("#data-sync-popup-message");
  popup.dataset.mode = mode;
  if (title) title.textContent = mode === "error" ? "Actualización incompleta" : mode === "ready" ? "Datos actualizados" : "Actualizando en segundo plano";
  if (detail) detail.textContent = message || "Sincronizando la información más reciente...";
};

const withVisibleBackgroundDataSync = async (callback) => {
  backgroundDataSyncDepth += 1;
  visibleBackgroundDataSyncDepth += 1;
  try {
    return await callback();
  } finally {
    visibleBackgroundDataSyncDepth = Math.max(0, visibleBackgroundDataSyncDepth - 1);
    backgroundDataSyncDepth = Math.max(0, backgroundDataSyncDepth - 1);
  }
};

const updateDataSyncProgress = (step = 0, total = 0, label = "") => {
  dataSyncProgressStep = Math.max(0, Number(step) || 0);
  dataSyncProgressTotal = Math.max(0, Number(total) || 0);
  const bar = qs("#data-sync-progress-bar");
  const progressLabel = qs("#data-sync-progress-label");
  const percentage = dataSyncProgressTotal > 0
    ? Math.round(clamp(dataSyncProgressStep / dataSyncProgressTotal, 0, 1) * 100)
    : 0;
  if (bar) bar.style.width = `${percentage}%`;
  if (progressLabel) {
    progressLabel.textContent = label || (dataSyncProgressTotal > 0
      ? `Paso ${Math.min(dataSyncProgressStep, dataSyncProgressTotal)} de ${dataSyncProgressTotal}`
      : "Preparando actualización…");
  }
};

const beginDataSync = (message = "Sincronizando la información más reciente...") => {
  if (dataSyncDepth === 0) {
    activeDataSyncController = new AbortController();
    dataSyncWasCancelled = false;
    dataSyncRunsSilently = backgroundDataSyncDepth > visibleBackgroundDataSyncDepth;
    updateDataSyncProgress(0, 0, "Preparando actualización…");
    const cancelButton = qs("#cancel-data-sync");
    if (cancelButton) cancelButton.disabled = false;
  }
  dataSyncDepth += 1;
  if (dataSyncDepth === 1) renderViewSync();
  window.clearTimeout(dataSyncHideTimer);
  updateDataSync(message, "busy");
  if (dataSyncRunsSilently) {
    window.clearTimeout(dataSyncShowTimer);
    dataSyncShowTimer = null;
    const popup = qs("#data-sync-popup");
    if (popup) popup.hidden = true;
    return;
  }
  if (dataSyncShowTimer) return;
  dataSyncShowTimer = window.setTimeout(() => {
    dataSyncShowTimer = null;
    const popup = qs("#data-sync-popup");
    if (popup && dataSyncDepth > 0) popup.hidden = false;
  }, 250);
};

const endDataSync = ({ error = "" } = {}) => {
  dataSyncDepth = Math.max(0, dataSyncDepth - 1);
  if (dataSyncDepth > 0) return;
  renderViewSync();
  window.clearTimeout(dataSyncShowTimer);
  dataSyncShowTimer = null;
  const popup = qs("#data-sync-popup");
  activeDataSyncController = null;
  updateDataSyncProgress(dataSyncProgressTotal || 1, dataSyncProgressTotal || 1, error ? "Actualización incompleta" : "Actualización terminada");
  if (dataSyncRunsSilently) {
    dataSyncRunsSilently = false;
    dataSyncWasCancelled = false;
    if (popup) popup.hidden = true;
    return;
  }
  if (!popup) return;
  if (dataSyncWasCancelled) {
    updateDataSync("Carga detenida. Se mantienen los últimos datos válidos.", "error");
    const title = qs("#data-sync-popup-title");
    if (title) title.textContent = "Carga detenida";
    popup.hidden = false;
    dataSyncWasCancelled = false;
    dataSyncHideTimer = window.setTimeout(() => { popup.hidden = true; }, 2600);
    return;
  }
  if (error) {
    updateDataSync(error, "error");
    popup.hidden = false;
    dataSyncHideTimer = window.setTimeout(() => { popup.hidden = true; }, 3500);
    return;
  }
  if (popup.hidden) return;
  updateDataSync("La información visible ya está al día.", "ready");
  dataSyncHideTimer = window.setTimeout(() => { popup.hidden = true; }, 900);
};

const setAnalyzeBusy = (busy, label = "Recalcular") => {
  state.isAnalyzing = busy;
  const button = qs("#analyze-market");
  button.disabled = busy;
  button.innerHTML = `
    <span class="icon icon-search" aria-hidden="true"></span>
    ${label}
  `;
};

const setSourceBusy = (busy, label = "Actualizar fuentes") => {
  state.isEnriching = busy;
  const button = qs("#refresh-sources");
  if (!button) return;
  button.disabled = busy || !state.players.length;
  button.innerHTML = `
    <span class="icon icon-refresh" aria-hidden="true"></span>
    ${label}
  `;
};

const setTeamBusy = (busy, label = "Guardar equipo") => {
  state.isAnalyzingTeam = busy;
  const button = qs("#analyze-team");
  if (!button) return;
  button.disabled = busy;
  button.innerHTML = `
    <span class="icon icon-search" aria-hidden="true"></span>
    ${label}
  `;
};

const refreshOcrAvailability = () => {
  if (window.Tesseract) {
    setOcrStatus("OCR local disponible como respaldo. La via principal es Biwenger directo.", "ready");
  } else {
    setOcrStatus("OCR no cargado. No pasa nada si entras por Biwenger directo.", "error");
  }
};

const refreshSourceDbStatus = async () => {
  if (!canUseApi()) {
    setSourceStatus(apiUnavailableMessage(), "error");
    return;
  }

  try {
    const response = await apiFetch("/api/source-status");
    if (!response.ok) {
      throw new Error(describeApiError(response.status, "/api/source-status"));
    }
    const status = await response.json();
    const sofaNote = status.sofascore?.blocked
      ? " SofaScore está bloqueando peticiones automáticas (403); se usa FutbolFantasy + identidad Biwenger."
      : "";
    const apiFootballNote = status.apiFootball?.configured
      ? " API-Football activo como respaldo para minutos y sustituciones."
      : (status.feeberse?.available
        ? " API-Football queda como respaldo opcional."
        : " API-Football no está configurado: faltarán minutos y sustituciones fiables.");
    const feeberseNote = status.feeberse?.available
      ? " Feeberse activo para puntuación, calendario y minutos en ligas compatibles."
      : "";
    setSourceStatus(
      status.totalPlayers
        ? `Base local lista: ${status.freshPlayers}/${status.totalPlayers} jugadores frescos (caduca cada ${status.ttlHours} h).${sofaNote}${feeberseNote}${apiFootballNote}`
        : `Base local lista. Se llenara al analizar el primer mercado.${sofaNote}${feeberseNote}${apiFootballNote}`,
      status.apiFootball?.configured || status.feeberse?.available ? "ready" : "error"
    );
    setApiConfigStatus(`API conectada: ${apiUrl("/api/source-status").replace("/api/source-status", "") || window.location.origin}`, "ready");
  } catch (error) {
    const message = error.message || "No se pudo leer el estado de fuentes.";
    setSourceStatus(message, "error");
    setApiConfigStatus(message, "error");
  }
};

const biwengerCompetitionToLocal = (competition) => {
  const value = normalize(competition);
  if (/(world|mundial|selecc)/.test(value)) return "worldcup";
  return "club";
};

const normalizeRemoteImageUrl = (value, base = "https://cdn.biwenger.com") => {
  const raw = String(value || "").trim();
  if (!raw) return "";
  if (/^https?:\/\//i.test(raw)) return raw;
  if (raw.startsWith("//")) return `https:${raw}`;
  if (raw.startsWith("/")) return `${base}${raw}`;
  if (/^(img|images|media|uploads|assets|i)\//i.test(raw)) return `${base}/${raw.replace(/^\/+/, "")}`;
  return "";
};

const safeRemoteImageUrl = (value) => normalizeRemoteImageUrl(value);
const biwengerLeagueIconUrl = (leagueId) => {
  const id = Number(leagueId || 0);
  return id > 0 ? `https://cdn.biwenger.com/i/l/${id}.png` : "";
};
const biwengerDefaultUserIconUrl = "https://cdn.biwenger.com/img/user.svg";

const entityIconUrl = (entity = {}) => {
  const direct = safeRemoteImageUrl(
    entity.icon || entity.avatar || entity.avatarUrl || entity.photo || entity.photoUrl
      || entity.image || entity.imageUrl || entity.logo || entity.badge || entity.shield
      || entity.profileImage || entity.profileImageUrl || ""
  );
  if (direct) return direct;
  return "";
};

const renderEntityAvatar = (entity = {}, className = "") => {
  const name = String(entity.name || entity.leagueName || "Liga");
  const icon = entityIconUrl(entity);
  const fallback = safeRemoteImageUrl(entity.cover || entity.fallbackIcon || "");
  const classes = `entity-avatar ${className}`.trim();
  if (icon) {
    return `<span class="${escapeHtml(classes)}"><img src="${escapeHtml(icon)}" alt="${escapeHtml(name)}" loading="lazy"${fallback && fallback !== icon ? ` data-fallback-src="${escapeHtml(fallback)}"` : ""} onerror="if(this.dataset.fallbackSrc){const next=this.dataset.fallbackSrc;delete this.dataset.fallbackSrc;this.src=next;}else{this.hidden=true;this.nextElementSibling.hidden=false}" /><b hidden>${escapeHtml(initialsFor(name))}</b></span>`;
  }
  if (fallback) return renderEntityAvatar({ ...entity, icon: fallback, cover: "" }, className);
  return `<span class="${escapeHtml(classes)}"><b>${escapeHtml(initialsFor(name))}</b></span>`;
};

const activeLeagueVisual = () => {
  const leagueName = activeLeagueName() || state.biwenger.leagueName || "Mi liga";
  const localLeague = activeLeague() || {};
  const remoteName = normalize(state.biwenger.leagueName);
  const localName = normalize(leagueName);
  const localBiwengerId = Number(localLeague.biwengerLeagueId || 0);
  const remoteMatches = state.biwenger.connected && Boolean(remoteName) && Boolean(localName)
    && (remoteName === localName || remoteName.includes(localName) || localName.includes(remoteName));
  const visualMatch = (state.biwenger.availableLeagues || []).find((league) => {
    if (localBiwengerId > 0 && Number(league.id || 0) === localBiwengerId) return true;
    const name = normalize(league.name);
    return name && localName && (name === localName || name.includes(localName) || localName.includes(name));
  });
  const fallbackIcon = biwengerLeagueIconUrl(localBiwengerId || visualMatch?.id || (remoteMatches ? state.biwenger.leagueId : 0));
  const icon = safeRemoteImageUrl(visualMatch?.icon || state.leagueOverview?.leagueIcon || localLeague.icon || (remoteMatches ? state.biwenger.leagueIcon : "")) || fallbackIcon;
  const cover = safeRemoteImageUrl(visualMatch?.cover || state.leagueOverview?.leagueCover || localLeague.cover || (remoteMatches ? state.biwenger.leagueCover : "")) || fallbackIcon;
  return {
    name: leagueName,
    icon,
    cover,
    iconFallback: cover && cover !== icon ? cover : "",
    remoteMatches,
    visualMatch
  };
};

const renderLeagueIdentity = () => {
  const visual = activeLeagueVisual();
  const leagueName = visual.name;
  const fantasyProvider = leagueFantasyProvider(activeLeague());
  const providerMeta = FANTASY_PROVIDER_META[fantasyProvider] || FANTASY_PROVIDER_META.local;
  const icon = safeRemoteImageUrl(visual.icon);
  const cover = safeRemoteImageUrl(visual.cover);
  const iconElements = [qs("#active-league-icon"), qs("#league-select-icon"), qs("#mobile-league-icon"), qs("#topbar-league-icon")].filter(Boolean);
  iconElements.forEach((iconElement) => {
    iconElement.src = icon || "assets/app-icon.png?v=5";
    iconElement.alt = icon ? `Icono de ${leagueName}` : "";
    if (visual.iconFallback) iconElement.dataset.fallbackSrc = visual.iconFallback;
    else delete iconElement.dataset.fallbackSrc;
    iconElement.onerror = () => {
      const fallback = iconElement.dataset.fallbackSrc;
      if (fallback && fallback !== iconElement.src) {
        delete iconElement.dataset.fallbackSrc;
        iconElement.src = fallback;
        return;
      }
      iconElement.onerror = null;
      iconElement.src = "assets/app-icon.png?v=5";
    };
  });
  const title = qs("#active-league-title");
  const provider = qs("#active-league-provider");
  const mobileLeagueTitle = qs("#mobile-league-title");
  const mobileLeagueProvider = qs("#mobile-league-provider");
  const settingsLeague = qs("#settings-active-league-name");
  if (title) title.textContent = leagueName;
  if (mobileLeagueTitle) mobileLeagueTitle.textContent = leagueName;
  const topbarLeagueName = qs("#topbar-league-name");
  if (topbarLeagueName) topbarLeagueName.textContent = leagueName;
  if (settingsLeague) settingsLeague.textContent = leagueName;
  if (provider) {
    provider.textContent = `Plataforma: ${providerMeta.label}`;
    provider.dataset.provider = providerMeta.className;
  }
  if (mobileLeagueProvider) mobileLeagueProvider.textContent = providerMeta.label;
  const topbar = qs(".topbar");
  if (topbar) {
    topbar.style.setProperty("--league-cover", cover ? `url("${cover.replace(/["\\]/g, "\\$&")}")` : "none");
    topbar.classList.toggle("has-league-cover", Boolean(cover));
  }
  updateTopbarForView();
};

const applyBiwengerSession = (payload) => {
  if (payload?.mobileCredential && window.RadarLocalFirst) {
    void window.RadarLocalFirst.setSecure(BIWENGER_SESSION_KEY, payload.mobileCredential).catch(() => null);
  }
  const boundLeagueId = Number(activeLeague()?.biwengerLeagueId || 0);
  const remoteLeagueId = Number(payload?.leagueId || 0);
  const previousRemoteLeagueId = Number(state.biwenger.leagueId || 0);
  const previousMemberId = state.biwenger.userId;
  const wasAuthenticated = state.biwenger.authenticated;
  const selectedName = normalize(activeLeagueName());
  const remoteName = normalize(payload?.leagueName || "");
  const contextMatches = boundLeagueId > 0 && remoteLeagueId > 0
    ? boundLeagueId === remoteLeagueId
    : (!selectedName || !remoteName
      || selectedName === remoteName
      || selectedName.includes(remoteName)
      || remoteName.includes(selectedName));
  state.biwenger.authenticated = Boolean(payload?.connected);
  state.biwenger.connected = state.biwenger.authenticated && contextMatches;
  document.body.classList.toggle("biwenger-connected", state.biwenger.connected);
  state.biwenger.userId = Number(payload?.userId || payload?.id || 0) || null;
  const cachedMemberId = state.biwenger.connected
    ? Number(state.leagueOverview?.standings?.find((row) => row.isMe)?.userId || 0)
    : 0;
  const knownMemberId = cachedMemberId || (previousRemoteLeagueId === remoteLeagueId ? previousMemberId : 0);
  const changedMember = state.biwenger.authenticated && knownMemberId && state.biwenger.userId
    && knownMemberId !== state.biwenger.userId;
  if ((wasAuthenticated && !state.biwenger.authenticated) || changedMember) {
    state.biwenger.contextGeneration += 1;
    state.leagueOverview = null;
    state.leagueFixtures = null;
    const league = activeLeague();
    if (league) {
      league.leagueOverview = null;
      league.leagueFixtures = null;
    }
    resetLeagueCenter();
    if (!state.biwenger.authenticated) saveLocalLeagueSnapshot();
  }
  state.biwenger.userName = payload?.userName || "";
  state.biwenger.leagueName = payload?.leagueName || "";
  state.biwenger.leagueId = remoteLeagueId || null;
  state.biwenger.leagueIcon = payload?.leagueIcon || "";
  state.biwenger.leagueCover = payload?.leagueCover || "";
  state.biwenger.availableLeagues = Array.isArray(payload?.availableLeagues)
    ? payload.availableLeagues
    : (payload?.connected ? state.biwenger.availableLeagues : []);
  const knownFantasyModes = new Map(state.biwenger.availableLeagues
    .filter((league) => typeof league.fantasyMode === "boolean")
    .map((league) => [Number(league.id), league.fantasyMode]));
  const activeMode = payload?.fantasyMode ?? (payload?.marketMode === "fantasy" ? true : null);
  if (remoteLeagueId > 0 && typeof activeMode === "boolean") {
    knownFantasyModes.set(remoteLeagueId, activeMode);
  }
  state.leagues.forEach((league) => {
    const id = Number(league.biwengerLeagueId || 0);
    if (knownFantasyModes.has(id)) league.fantasyMode = knownFantasyModes.get(id);
  });
  state.biwenger.competition = payload?.competition || "";
  state.biwenger.scoreId = Number(payload?.scoreId || 0) || null;
  state.biwenger.leaguePremium = payload?.leaguePremium === true;
  state.biwenger.clauseEnabled = payload?.clauseEnabled === true;
  state.biwenger.clauseEditable = payload?.clauseEditable === true;
  state.biwenger.scoring = String(payload?.scoring || "");
  state.biwenger.scoreName = String(payload?.scoreName || "");
  state.biwenger.credits = payload?.credits !== null && payload?.credits !== undefined && Number.isFinite(Number(payload.credits))
    ? Number(payload.credits)
    : state.biwenger.credits;
  state.biwenger.bidCountFree = Boolean(payload?.bidCountFree);
  state.biwenger.marketShowBids = payload && Object.prototype.hasOwnProperty.call(payload, "marketShowBids")
    ? payload.marketShowBids
    : state.biwenger.marketShowBids;
  state.biwenger.marketMode = String(payload?.marketMode || state.biwenger.marketMode || "");
  state.biwenger.lineupMultiPos = payload && Object.prototype.hasOwnProperty.call(payload, "lineupMultiPos")
    ? payload.lineupMultiPos
    : state.biwenger.lineupMultiPos;
  state.biwenger.rewardSettings = payload?.rewardSettings && typeof payload.rewardSettings === "object"
    ? payload.rewardSettings
    : state.biwenger.rewardSettings;
  mergeFinance({
    balance: Number.isFinite(Number(payload?.balance)) ? Number(payload.balance) : state.finance.balance,
    teamValue: Number.isFinite(Number(payload?.teamValue)) ? Number(payload.teamValue) : state.finance.teamValue,
    maximumBid: Number.isFinite(Number(payload?.maximumBid)) ? Number(payload.maximumBid) : state.finance.maximumBid
  });
  if (state.biwenger.authenticated && activeLeague()) {
    const visual = activeLeagueVisual();
    const currentLeague = activeLeague();
    if (state.biwenger.connected && remoteLeagueId > 0) {
      currentLeague.biwengerLeagueId = remoteLeagueId;
      currentLeague.fantasyProvider = "biwenger";
      if (knownFantasyModes.has(remoteLeagueId)) currentLeague.fantasyMode = knownFantasyModes.get(remoteLeagueId);
      if (payload?.scoring) {
        state.scoring = String(payload.scoring);
        currentLeague.scoring = state.scoring;
        currentLeague.biwengerScoreId = state.biwenger.scoreId;
        currentLeague.scoreName = state.biwenger.scoreName;
        const scoringControl = qs("#scoring-system");
        if (scoringControl?.querySelector(`option[value="${CSS.escape(state.scoring)}"]`)) scoringControl.value = state.scoring;
      }
    }
    if (visual.icon) currentLeague.icon = safeRemoteImageUrl(visual.icon);
    if (visual.cover) currentLeague.cover = safeRemoteImageUrl(visual.cover);
    saveLocalLeagueSnapshot();
  }
  const loginButton = qs("#biwenger-login");
  const marketButton = qs("#biwenger-import-market");
  const teamButton = qs("#biwenger-import-team");
  const logoutButton = qs("#biwenger-logout");
  if (loginButton) loginButton.disabled = state.biwenger.importing;
  [marketButton, teamButton].forEach((button) => {
    if (button) button.disabled = state.biwenger.importing || !state.biwenger.connected;
  });
  if (logoutButton) logoutButton.disabled = state.biwenger.importing || !state.biwenger.authenticated;
  renderViewSync();
  updateLiveViewForLeague();
  renderLeagueIdentity();
  refreshFantasyLeaguePresentation();
  if (state.biwenger.authenticated) void refreshVisibleLeaguePanel();
};

const syncBiwengerLeagueCatalog = async (sessionPayload, { preserveSelection = false } = {}) => {
  if (!sessionPayload?.connected) return null;
  const contextGeneration = state.biwenger.contextGeneration;
  const accountId = String(state.auth.user?.id || "");
  const availableLeagues = Array.isArray(sessionPayload.availableLeagues) ? sessionPayload.availableLeagues : [];
  let remotePayload = { leagues: [], activeLeagueId: null };
  if (isNativeRuntime()) {
    const now = new Date().toISOString();
    remotePayload.leagues = availableLeagues.map((remote) => {
      const remoteId = Number(remote?.id || 0);
      return {
        id: `biwenger-${remoteId}`,
        name: String(remote?.name || "").trim() || `Liga Biwenger ${remoteId}`,
        fantasyProvider: "biwenger",
        biwengerLeagueId: remoteId,
        fantasyMode: remote?.fantasyMode ?? (remoteId === Number(sessionPayload.leagueId) ? sessionPayload.fantasyMode : null),
        icon: safeRemoteImageUrl(remote?.icon) || "",
        cover: safeRemoteImageUrl(remote?.cover || remote?.icon) || "",
        competition: remoteId === Number(sessionPayload.leagueId || 0) ? biwengerCompetitionToLocal(sessionPayload.competition) : "club",
        scoring: remote?.scoring || sessionPayload.scoring || state.scoring,
        biwengerScoreId: Number(remote?.scoreId || 0) || null,
        scoreName: remote?.scoreName || "",
        marketPlayers: [], teamPlayers: [], teamDepartures: [], favorites: [],
        finance: {}, weights: {}, filters: {}, preferences: mergeLeaguePreferences({}, {}),
        createdAt: now, updatedAt: now
      };
    }).filter((league) => Number(league.biwengerLeagueId || 0) > 0);
    remotePayload.activeLeagueId = `biwenger-${Number(sessionPayload.leagueId || 0)}`;
  } else {
    let response = await apiFetch("/api/leagues/import-biwenger", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({})
    });
    remotePayload = await response.json().catch(() => ({}));
    // The web keeps its own server-side catalogue; the APK never reads or writes it.
    if (!response.ok || !Array.isArray(remotePayload.leagues) || !remotePayload.leagues.length) {
      response = await apiFetch("/api/leagues");
      remotePayload = await response.json().catch(() => ({}));
    }
    if (!response.ok) throw new Error(remotePayload.error || "No se pudieron cargar las ligas de Biwenger.");
  }

  if (accountId !== String(state.auth.user?.id || "") || contextGeneration !== state.biwenger.contextGeneration) {
    return buildLocalLeaguePayload(ensureLocalLeagueDb());
  }

  const remoteByBiwengerId = new Map((remotePayload.leagues || []).map((league) => [
    Number(league.biwengerLeagueId || 0), league
  ]));
  const currentRemoteId = Number(sessionPayload.leagueId || 0);
  const catalogFallback = availableLeagues.map((remote) => {
    const remoteId = Number(remote?.id || 0);
    const existing = remoteByBiwengerId.get(remoteId);
    return existing || {
      id: `biwenger-${remoteId}`,
      name: String(remote?.name || "").trim() || `Liga Biwenger ${remoteId}`,
      fantasyProvider: "biwenger",
      biwengerLeagueId: remoteId,
      fantasyMode: remote?.fantasyMode ?? (remoteId === currentRemoteId ? sessionPayload.fantasyMode : null),
      icon: safeRemoteImageUrl(remote?.icon) || "",
      cover: safeRemoteImageUrl(remote?.cover || remote?.icon) || "",
      competition: remoteId === currentRemoteId ? biwengerCompetitionToLocal(sessionPayload.competition) : "club",
      scoring: remote?.scoring || (remoteId === currentRemoteId ? (sessionPayload.scoring || state.scoring) : state.scoring),
      biwengerScoreId: Number(remote?.scoreId || (remoteId === currentRemoteId ? sessionPayload.scoreId : 0)) || null,
      scoreName: remote?.scoreName || (remoteId === currentRemoteId ? sessionPayload.scoreName : ""),
      marketPlayers: [],
      teamPlayers: [],
      teamDepartures: [],
      favorites: [],
      finance: {},
      weights: {},
      filters: {},
      preferences: mergeLeaguePreferences({}, {}),
      updatedAt: new Date().toISOString()
    };
  }).filter((league) => Number(league.biwengerLeagueId || 0) > 0);
  const catalogueIds = new Set((remotePayload.leagues || []).map((league) => league.id));
  remotePayload.leagues = [
    ...(remotePayload.leagues || []),
    ...catalogFallback.filter((league) => !catalogueIds.has(league.id))
  ];
  const localPayload = buildLocalLeaguePayload(ensureLocalLeagueDb());
  const merged = mergeLeaguePayloads(localPayload, remotePayload);
  const fantasyModes = new Map(availableLeagues
    .filter((league) => typeof league.fantasyMode === "boolean")
    .map((league) => [Number(league.id), league.fantasyMode]));
  if (currentRemoteId > 0 && typeof sessionPayload.fantasyMode === "boolean") {
    fantasyModes.set(currentRemoteId, sessionPayload.fantasyMode);
  }
  merged.leagues.forEach((league) => {
    const id = Number(league.biwengerLeagueId || 0);
    if (fantasyModes.has(id)) league.fantasyMode = fantasyModes.get(id);
    const remote = availableLeagues.find((entry) => Number(entry.id) === id);
    if (id > 0 && (sessionPayload.availableLeaguesComplete === true || remote)) {
      league.biwengerUnavailable = !remote;
    }
    if (remote?.scoring) {
      league.scoring = remote.scoring;
      league.biwengerScoreId = Number(remote.scoreId || 0) || null;
      league.scoreName = remote.scoreName || "";
    }
  });
  const connectedLeague = merged.leagues.find((league) => Number(league.biwengerLeagueId || 0) === currentRemoteId);
  const selected = preserveSelection && merged.leagues.find((league) => league.id === state.activeLeagueId && league.biwengerLeagueId && !league.biwengerUnavailable);
  merged.activeLeagueId = selected?.id || connectedLeague?.id || remotePayload.activeLeagueId || merged.activeLeagueId;
  if (!merged.leagues.length) throw new Error("Biwenger se ha conectado, pero no ha devuelto ninguna liga seleccionable.");
  applyLeaguePayload(merged);
  merged.activeLeagueId = state.activeLeagueId;
  writeLocalLeagueDb({
    version: 1,
    activeLeagueId: merged.activeLeagueId,
    leagues: Object.fromEntries(merged.leagues.map((league) => [league.id, league]))
  });
  return merged;
};

const refreshBiwengerStatus = async (preferredMessage = "", options = {}) => {
  if (!canUseApi()) {
    setBiwengerStatus("Necesitas publicar la API PHP para usar la conexion con Biwenger.", "error");
    return;
  }
  try {
    const response = await apiFetch(options.refreshCatalog ? "/api/biwenger/status?refreshCatalog=1" : "/api/biwenger/status");
    if (!response.ok) {
      throw new Error(describeApiError(response.status, "/api/biwenger/status"));
    }
    const payload = await response.json();
    if (payload.connected && isNativeRuntime() && window.RadarLocalFirst) {
      const credential = await window.RadarLocalFirst.getSecure(BIWENGER_SESSION_KEY);
      if (credential?.token && Number(credential.leagueId) !== Number(payload.leagueId)) {
        await window.RadarLocalFirst.setSecure(BIWENGER_SESSION_KEY, { ...credential, leagueId: payload.leagueId });
      }
    }
    if (payload.connected) await syncBiwengerLeagueCatalog(payload, { preserveSelection: true });
    applyBiwengerSession(payload);
    if (payload.connected) {
      const localCompetition = biwengerCompetitionToLocal(payload.competition);
      if (localCompetition !== state.competition) {
        state.competition = localCompetition;
        qs("#competition-select").value = state.competition;
      }
      if (!isFantasyLeague() && state.teamPlayers.length) await loadCurrentRoundPoints(false);
      setBiwengerStatus(
        preferredMessage || `Conectado como ${payload.userName || "usuario"} en ${payload.leagueName || "tu liga"}.`,
        "ready"
      );
      if (options.refreshFixtures !== false && state.players.length && fixtureDataNeedsRefresh()) {
        await loadLeagueFixtures(false);
      }
    } else {
      const message = preferredMessage || "Biwenger no conectado. Introduce tus datos para cargar liga, mercado, equipo y próximos partidos.";
      setBiwengerStatus(message, "");
      if (!state.players.length) setOcrStatus(message, "error");
      showBiwengerOnboarding();
    }
  } catch (error) {
    setBiwengerStatus(error.message || "No se pudo leer la sesion de Biwenger.", "error");
  }
};

const restoreRememberedBiwengerAccount = async () => {
  await ensureDeviceKey();
  const accountEmailKey = platformStorageKey(REMEMBERED_BIWENGER_EMAIL_KEY);
  let email = readLocalValue(accountEmailKey);
  const preferences = nativePreferences();
  if (isNativeRuntime() && preferences) {
    try {
      email = String((await preferences.get({ key: accountEmailKey }))?.value || email);
    } catch (error) {
      // Keep the WebView fallback.
    }
  }
  if (email) {
    writeLocalValue(platformStorageKey(REMEMBERED_BIWENGER_EMAIL_KEY), email);
    const input = qs("#biwenger-email");
    if (input && !input.value) input.value = email;
  }
};

const rememberBiwengerAccount = async (email) => {
  const rememberedEmail = String(email || "").trim();
  if (!rememberedEmail) return;
  const accountEmailKey = platformStorageKey(REMEMBERED_BIWENGER_EMAIL_KEY);
  writeLocalValue(accountEmailKey, rememberedEmail);
  const preferences = nativePreferences();
  if (isNativeRuntime() && preferences) {
    try { await preferences.set({ key: accountEmailKey, value: rememberedEmail }); } catch (error) { /* local fallback kept */ }
  }
};

const activeLeague = () => state.leagues.find((league) => league.id === state.activeLeagueId) || null;
const activeLeagueName = () => activeLeague()?.name?.trim() || "";
const leagueCenterScope = () => {
  const accountId = state.auth.user?.id;
  const generation = state.biwenger.contextGeneration;
  const localLeagueId = state.activeLeagueId;
  const leagueId = Number(activeLeague()?.biwengerLeagueId || 0);
  return {
    leagueId,
    isCurrent: () => accountId === state.auth.user?.id
      && generation === state.biwenger.contextGeneration
      && localLeagueId === state.activeLeagueId
      && leagueId === Number(activeLeague()?.biwengerLeagueId || 0)
  };
};
const ensureLeagueCenterSession = async ({ leagueId, isCurrent }) => {
  await ensureBiwengerLeague();
  if (!isCurrent()) return false;
  if (!state.biwenger.connected || Number(state.biwenger.leagueId) !== leagueId) {
    throw new Error("Biwenger no ha seleccionado la liga activa.");
  }
  return true;
};
const leaguePayloadMatches = (payload, leagueId) => payload?.leagueId == null || Number(payload.leagueId) === leagueId;
const isFantasyLeague = (league = activeLeague()) => Boolean(
  Number(league?.biwengerLeagueId || 0) > 0 && league.fantasyMode === true
);
const fantasyMarketViews = new Set(["market", "compare", "favorites"]);
const fantasyMarketPanels = new Set(["assistant", "targets", "bids", "sales"]);

const refreshFantasyLeaguePresentation = () => {
  const fantasy = isFantasyLeague();
  document.body.classList.toggle("fantasy-league-mode", fantasy);
  const sidebarDescription = qs("#sidebar-league-description");
  if (sidebarDescription) sidebarDescription.textContent = fantasy ? "Alineación, jornadas y clasificación" : "Mercado, plantilla y decisión";
  qs("#fantasy-team")?.toggleAttribute("hidden", !fantasy);
  qs("#fantasy-home-action")?.toggleAttribute("hidden", !fantasy || !platformUserCanAccess("team"));
  const leaguePanel = qs(".league-tab.active")?.dataset.leagueTab;
  if (fantasy && fantasyMarketPanels.has(leaguePanel)) {
    qsa(".league-tab").forEach((tab) => tab.classList.toggle("active", tab.dataset.leagueTab === "league"));
    qsa(".league-workspace").forEach((panel) => panel.classList.toggle("active", panel.dataset.leaguePanel === "league"));
  }
  const view = activeViewName();
  if (fantasy && fantasyMarketViews.has(view)) openView(platformUserCanAccess("team") ? "team" : "home");
  else {
    updateTopbarForView(view);
    if (view === "home") renderHome();
    if (view === "team" && fantasy) void loadFantasyTeam();
  }
  if (fantasy) {
    closeBidCountPopup();
    closeTeamDetail();
  } else {
    closeFantasyPlayerPicker();
  }
};

const applyLeague = (league, previousLeague = activeLeague()) => {
  if (!league) return;
  const previousLeagueId = state.activeLeagueId;
  const remoteLeagueId = Number(league.biwengerLeagueId || 0);
  const changedContext = previousLeagueId !== league.id || Number(previousLeague?.biwengerLeagueId || 0) !== remoteLeagueId;
  if (changedContext) state.biwenger.contextGeneration += 1;
  state.activeLeagueId = league.id;
  if (changedContext) {
    qs("#own-clause-editor")?.close();
    invalidateCalculatedViews();
    ["team", "lineup", "favorites"].forEach((component) => renderedComponents.delete(component));
  }
  if (state.biwenger.authenticated) {
    state.biwenger.connected = remoteLeagueId > 0 && Number(state.biwenger.leagueId) === remoteLeagueId;
    document.body.classList.toggle("biwenger-connected", state.biwenger.connected);
  }
  state.competition = league.competition || state.competition;
  state.scoring = league.scoring || state.scoring;
  state.weights = { ...state.weights, ...(league.weights || {}) };
  state.filters = { ...state.filters, ...(league.filters || {}) };
  state.preferences = mergeLeaguePreferences({}, league.preferences || {});
  state.dailyPlanMode = state.preferences.planMode || "balanced";
  const savedAutoSync = readJsonStorage(AUTO_SYNC_KEY, {})[String(league.id)] || null;
  state.autoSync.lastAt = savedAutoSync?.completedAt || null;
  state.autoSync.status = savedAutoSync ? "fresh" : "pending";
  state.players = Array.isArray(league.marketPlayers)
    ? league.marketPlayers.map(cleanWorldcupPlayerIdentity)
    : [];
  state.teamPlayers = Array.isArray(league.teamPlayers)
    ? league.teamPlayers.map(cleanWorldcupPlayerIdentity)
    : [];
  state.teamDepartures = Array.isArray(league.teamDepartures)
    ? league.teamDepartures.map(cleanWorldcupPlayerIdentity)
    : [];
  state.teamNews = [];
  state.teamNewsUpdatedAt = null;
  const resolvedFavorites = resolveLeagueFavorites(league);
  state.favorites = resolvedFavorites.favorites;
  state.favoriteStateUpdatedAt = resolvedFavorites.updatedAt || (state.favorites.length ? new Date().toISOString() : null);
  if (state.favoriteStateUpdatedAt) {
    writeLeagueFavoritesCacheEntry(league.id, state.favorites, state.favoriteStateUpdatedAt);
  }
  state.favoriteCatalog = [];
  state.favoriteCatalogExtended = false;
  state.favoriteCatalogExtending = false;
  state.favoriteAlerts = [];
  state.favoriteClauseDataAvailable = false;
  state.players = removeTeamPlayersFromMarket(state.players, state.teamPlayers);
  state.finance = {
    balance: null,
    teamValue: null,
    maximumBid: null,
    activeBids: 0,
    bidTotal: 0,
    updatedAt: "",
    ...(league.finance || {}),
    activeBids: 0,
    bidTotal: 0
  };
  state.selectedPlayerId = null;
  state.targetPlayerIds = Array.isArray(league.targetPlayerIds)
    ? league.targetPlayerIds.map(String).filter(Boolean).slice(0, 2)
    : [];
  state.recommendedLineup = null;
  state.editableLineup = reconcileEditableLineup(league.editableLineup || null, state.teamPlayers);
  state.lineupRequested = Boolean(league.lineupRequested && state.editableLineup?.playerIds?.length);
  const savedOverview = league.leagueOverview;
  const overviewMatches = savedOverview?.leagueId == null && remoteLeagueId > 0
    ? normalize(savedOverview?.leagueName) === normalize(league.name)
    : leaguePayloadMatches(savedOverview, remoteLeagueId);
  const cachedOverview = overviewMatches ? savedOverview : null;
  const cachedFixtures = leaguePayloadMatches(league.leagueFixtures, remoteLeagueId) ? league.leagueFixtures : null;
  const hadOverview = !changedContext && Boolean(state.leagueOverview);
  state.leagueOverview = (!changedContext && state.leagueOverview) || cachedOverview || null;
  state.leagueFixtures = (!changedContext && state.leagueFixtures) || cachedFixtures || null;
  if (changedContext) resetLeagueCenter();
  else if (!hadOverview && state.leagueOverview) renderLeagueOverview();
  updateLiveViewForLeague();
  renderLeagueIdentity();
  applyVisibilityPreferences();
  refreshFantasyLeaguePresentation();

  qs("#competition-select").value = state.competition;
  syncCompetitionControl();
  qs("#scoring-system").value = state.scoring;
  syncSettingsControls();
  qs("#market-text").value = state.players.map((player) =>
    `${player.name} - ${player.team || ""} - ${player.position || ""} - ${player.price || ""}`.trim()
  ).join("\n");
  qs("#team-text").value = state.teamPlayers.map((player) =>
    `${player.name} - ${player.team || ""} - ${player.position || ""} - ${player.price || ""}`.trim()
  ).join("\n");

  qs("#last-updated").textContent = league.updatedAt
    ? new Date(league.updatedAt).toLocaleString("es-ES", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" })
    : "Sin datos recientes";
  setTeamStatus(
    state.teamPlayers.length
      ? `Equipo guardado: ${state.teamPlayers.length} jugadores en ${league.name}.`
      : "Equipo pendiente de cargar para esta liga.",
    state.teamPlayers.length ? "ready" : ""
  );
  renderTable();
  renderTeam();
  renderLineup();
  renderFavorites();
  if (changedContext) void refreshVisibleLeaguePanel();
};

const renderLeagueSelector = () => {
  const select = qs("#league-select");
  if (!select) return;
  select.innerHTML = state.leagues.filter((league) => !league.biwengerUnavailable).map((league) =>
    `<option value="${league.id}">${escapeHtml(league.name)} · ${escapeHtml((FANTASY_PROVIDER_META[leagueFantasyProvider(league)] || FANTASY_PROVIDER_META.local).label)}</option>`
  ).join("") || `<option value="">Sin ligas guardadas</option>`;
  select.value = state.activeLeagueId || "";
  const deleteButton = qs("#delete-league");
  if (deleteButton) deleteButton.disabled = !state.activeLeagueId;
  renderLeagueIdentity();
  renderViewSync();
};

const applyLeaguePayload = (payload) => {
  const previousLeague = activeLeague();
  state.leagues = payload.leagues || [];
  const selectable = state.leagues.filter((league) => !league.biwengerUnavailable);
  const selected = selectable.find((league) => league.id === payload.activeLeagueId) || selectable[0];
  if (selected) applyLeague(selected, previousLeague);
  else {
    state.activeLeagueId = null;
    state.biwenger.contextGeneration += 1;
    state.leagueOverview = null;
    state.leagueFixtures = null;
    state.biwenger.connected = false;
    document.body.classList.remove("biwenger-connected");
    resetLeagueCenter();
    refreshFantasyLeaguePresentation();
  }
  renderLeagueSelector();
};

const mergeLeaguePayloads = (localPayload, remotePayload) => {
  const merged = new Map();
  (remotePayload?.leagues || []).forEach((league) => merged.set(league.id, league));
  (localPayload?.leagues || []).forEach((league) => {
    const remote = merged.get(league.id);
    const localUpdatedAt = Date.parse(league.updatedAt || 0) || 0;
    const remoteUpdatedAt = Date.parse(remote?.updatedAt || 0) || 0;
    const useLocalSnapshot = localUpdatedAt >= remoteUpdatedAt;
    const freshest = (localValue, remoteValue) => useLocalSnapshot
      ? (localValue ?? remoteValue)
      : (remoteValue ?? localValue);
    const functional = (localValue, remoteValue, fallback) => {
      const hasData = (value) => Array.isArray(value) ? value.length > 0 : (value && typeof value === "object" ? Object.keys(value).length > 0 : value != null);
      if (hasData(localValue) && !hasData(remoteValue)) return localValue;
      if (!hasData(localValue) && hasData(remoteValue)) return remoteValue;
      return freshest(localValue, remoteValue) ?? fallback;
    };
    merged.set(league.id, remote ? {
      ...remote,
      ...league,
      marketPlayers: functional(league.marketPlayers, remote.marketPlayers, []),
      teamPlayers: functional(league.teamPlayers, remote.teamPlayers, []),
      teamDepartures: functional(league.teamDepartures, remote.teamDepartures, []),
      finance: functional(league.finance, remote.finance, {}) || {},
      weights: { ...(remote.weights || {}), ...(league.weights || {}) },
      filters: { ...(remote.filters || {}), ...(league.filters || {}) },
      preferences: mergeLeaguePreferences(remote.preferences || {}, league.preferences || {}),
      icon: safeRemoteImageUrl(league.icon) || safeRemoteImageUrl(remote.icon) || null,
      cover: safeRemoteImageUrl(league.cover) || safeRemoteImageUrl(remote.cover) || null,
      biwengerLeagueId: league.biwengerLeagueId || remote.biwengerLeagueId || null,
      fantasyMode: remote.fantasyMode ?? league.fantasyMode ?? null,
      fantasyProvider: (league.biwengerLeagueId || remote.biwengerLeagueId)
        ? "biwenger"
        : normalizedFantasyProvider(league.fantasyProvider || remote.fantasyProvider),
      leagueFixtures: functional(league.leagueFixtures, remote.leagueFixtures, null),
      leagueFixturesSavedAt: freshest(league.leagueFixturesSavedAt, remote.leagueFixturesSavedAt) || null,
      leagueOverview: functional(league.leagueOverview, remote.leagueOverview, null),
      targetPlayerIds: freshest(league.targetPlayerIds, remote.targetPlayerIds) || [],
      favorites: (() => {
        const localFavoritesUpdatedAt = Date.parse(league.favoritesUpdatedAt || league.updatedAt || 0) || 0;
        const remoteFavoritesUpdatedAt = Date.parse(remote.favoritesUpdatedAt || remote.updatedAt || 0) || 0;
        return localFavoritesUpdatedAt >= remoteFavoritesUpdatedAt ? (league.favorites || []) : (remote.favorites || []);
      })(),
      favoritesUpdatedAt: (() => {
        const localFavoritesUpdatedAt = Date.parse(league.favoritesUpdatedAt || league.updatedAt || 0) || 0;
        const remoteFavoritesUpdatedAt = Date.parse(remote.favoritesUpdatedAt || remote.updatedAt || 0) || 0;
        return localFavoritesUpdatedAt >= remoteFavoritesUpdatedAt
          ? (league.favoritesUpdatedAt || league.updatedAt || null)
          : (remote.favoritesUpdatedAt || remote.updatedAt || null);
      })()
    } : league);
  });
  const localActive = localPayload?.activeLeagueId;
  const remoteActive = remotePayload?.activeLeagueId;
  return {
    leagues: Array.from(merged.values()),
    activeLeagueId: localActive && merged.has(localActive)
      ? localActive
      : (remoteActive && merged.has(remoteActive) ? remoteActive : merged.keys().next().value || null)
  };
};

const loadLocalLeagues = () => {
  const localPayload = buildLocalLeaguePayload(ensureLocalLeagueDb());
  applyLeaguePayload(localPayload);
  setLeagueStatus("Ligas guardadas cargadas. Usa Actualizar cuando quieras consultar datos nuevos.");
  return localPayload;
};

const syncLeaguesFromServer = async (localPayload) => {
  if (!canUseApi() || isNativeRuntime()) {
    setLeagueStatus("Guardado local en este dispositivo.");
    return localPayload;
  }

  try {
    const response = await apiFetch("/api/leagues");
    if (!response.ok) throw new Error("No se pudo cargar ligas");
    const payload = await response.json();
    const currentLocalPayload = buildLocalLeaguePayload(ensureLocalLeagueDb());
    const mergedPayload = mergeLeaguePayloads(currentLocalPayload, payload);
    const remoteIds = new Set((payload.leagues || []).map((league) => league.id));
    const seenEmptyLocalNames = new Set();
    mergedPayload.leagues = [...mergedPayload.leagues]
      .sort((left, right) => Number(remoteIds.has(right.id)) - Number(remoteIds.has(left.id)))
      .filter((league) => {
        const isEmptyLocal = leagueFantasyProvider(league) === "local"
          && !(league.marketPlayers || []).length && !(league.teamPlayers || []).length;
        if (!isEmptyLocal) return true;
        const key = normalize(league.name);
        if (seenEmptyLocalNames.has(key)) return false;
        seenEmptyLocalNames.add(key);
        return true;
      });
    if (!mergedPayload.leagues.some((league) => league.id === mergedPayload.activeLeagueId)) {
      mergedPayload.activeLeagueId = payload.activeLeagueId || mergedPayload.leagues[0]?.id || null;
    }
    applyLeaguePayload(mergedPayload);
    writeLocalLeagueDb({
      version: 1,
      activeLeagueId: mergedPayload.activeLeagueId,
      leagues: Object.fromEntries(mergedPayload.leagues.map((league) => [league.id, league]))
    });
    setLeagueStatus("Ligas locales y servidor sincronizados.");
    return mergedPayload;
  } catch (error) {
    setLeagueStatus("Sin API remota. Usando ligas guardadas en este dispositivo.");
    return localPayload;
  }
};

const saveActiveLeagueNow = async () => {
  if (!state.activeLeagueId) return;
  if (!canUseApi() || isNativeRuntime()) {
    await checkpointLocalDatabase().catch(() => null);
    setLeagueStatus(`Guardado en dispositivo: ${new Date().toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" })}`);
    return;
  }
  try {
    const response = await apiFetch("/api/leagues/save", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        leagueId: state.activeLeagueId,
        name: activeLeagueName() || "Mi liga",
        competition: state.competition,
        scoring: state.scoring,
        marketPlayers: state.players,
        teamPlayers: state.teamPlayers,
        teamDepartures: state.teamDepartures,
        favorites: state.favorites,
        finance: state.finance,
        weights: state.weights,
        filters: state.filters,
        preferences: state.preferences,
        icon: activeLeague()?.icon || activeLeagueVisual().icon || null,
        cover: activeLeague()?.cover || activeLeagueVisual().cover || null,
        biwengerLeagueId: activeLeague()?.biwengerLeagueId || null,
        fantasyMode: activeLeague()?.fantasyMode ?? null,
        fantasyProvider: leagueFantasyProvider(activeLeague()),
        editableLineup: state.editableLineup,
        favoritesUpdatedAt: state.favoriteStateUpdatedAt,
        leagueOverview: state.leagueOverview,
        leagueFixtures: state.leagueFixtures,
        targetPlayerIds: state.targetPlayerIds.slice(0, 2)
      })
    });
    if (!response.ok) throw new Error("No se pudo guardar");
    setLeagueStatus(`Guardado: ${new Date().toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" })}`);
  } catch (error) {
    setLeagueStatus("Guardado en dispositivo. API remota no disponible.");
  }
};

let activeLeagueSaveTimer = null;
let activeLeagueSaveInFlight = null;
const saveActiveLeague = () => {
  if (!state.activeLeagueId) return Promise.resolve();
  saveLocalLeagueSnapshot();
  window.clearTimeout(activeLeagueSaveTimer);
  activeLeagueSaveTimer = window.setTimeout(() => {
    activeLeagueSaveTimer = null;
    activeLeagueSaveInFlight = saveActiveLeagueNow().finally(() => {
      activeLeagueSaveInFlight = null;
    });
  }, 900);
  return Promise.resolve();
};

const flushActiveLeagueSave = async () => {
  if (!state.activeLeagueId) return;
  saveLocalLeagueSnapshot();
  window.clearTimeout(activeLeagueSaveTimer);
  activeLeagueSaveTimer = null;
  if (activeLeagueSaveInFlight) await activeLeagueSaveInFlight;
  activeLeagueSaveInFlight = saveActiveLeagueNow().finally(() => {
    activeLeagueSaveInFlight = null;
  });
  await activeLeagueSaveInFlight;
};

let leagueSettingsSaveTimer = null;
const persistLeagueSettings = () => {
  window.clearTimeout(leagueSettingsSaveTimer);
  leagueSettingsSaveTimer = window.setTimeout(() => {
    void saveActiveLeague();
  }, 750);
};

const createLeagueFromInput = async () => {
  const nameInput = qs("#league-name");
  const button = qs("#create-league");
  const name = nameInput?.value.trim() || "";
  if (!name) {
    setLeagueStatus("Escribe un nombre para crear la liga.");
    nameInput?.focus();
    return;
  }

  const localPayload = createLocalLeague(name);
  applyLeaguePayload(localPayload);
  const localLeagueId = state.activeLeagueId;
  if (nameInput) nameInput.value = "";
  setLeagueStatus(`Liga creada en este dispositivo: ${name}.`);

  if (!canUseApi() || isNativeRuntime()) return;

  if (button) button.disabled = true;
  try {
    const response = await apiFetch("/api/leagues", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, competition: state.competition, scoring: state.scoring, fantasyProvider: "local" })
    });
    if (!response.ok) {
      const payload = await response.json().catch(() => ({}));
      throw new Error(payload.error || `API no disponible para crear ligas (${response.status}).`);
    }
    const payload = await response.json();
    const mergedPayload = mergeLeaguePayloads(buildLocalLeaguePayload(ensureLocalLeagueDb()), payload);
    if (payload.activeLeagueId && payload.activeLeagueId !== localLeagueId) {
      mergedPayload.leagues = (mergedPayload.leagues || []).filter((league) => league.id !== localLeagueId);
    }
    mergedPayload.activeLeagueId = payload.activeLeagueId || state.activeLeagueId || mergedPayload.activeLeagueId;
    applyLeaguePayload(mergedPayload);
    writeLocalLeagueDb({
      version: 1,
      activeLeagueId: state.activeLeagueId,
      leagues: Object.fromEntries(state.leagues.map((league) => [league.id, league]))
    });
    setLeagueStatus(`Liga creada y sincronizada: ${name}.`);
  } catch (error) {
    setLeagueStatus(`Liga creada localmente. No se pudo sincronizar: ${error.message || "API no disponible"}.`);
  } finally {
    if (button) button.disabled = false;
  }
};

const deleteActiveLeague = async () => {
  if (!state.activeLeagueId) return;
  const league = activeLeague();
  const leagueName = league?.name || "esta liga";
  if (!window.confirm(`Se eliminara ${leagueName} de la app. Esta accion no toca tu cuenta de Biwenger. Continuar?`)) {
    return;
  }

  if (!canUseApi() || isNativeRuntime()) {
    applyLeaguePayload(deleteLocalLeague(state.activeLeagueId));
    setLeagueStatus(`Liga eliminada en este dispositivo: ${leagueName}.`);
    renderTable();
    renderTeam();
    renderLineup();
    return;
  }

  try {
    const response = await apiFetch("/api/leagues/delete", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ leagueId: state.activeLeagueId })
    });
    if (!response.ok) throw new Error("No se pudo eliminar la liga");
    const payload = await response.json();
    const localAfterDelete = deleteLocalLeague(state.activeLeagueId);
    applyLeaguePayload(mergeLeaguePayloads(localAfterDelete, payload));
    writeLocalLeagueDb({
      version: 1,
      activeLeagueId: state.activeLeagueId,
      leagues: Object.fromEntries(state.leagues.map((item) => [item.id, item]))
    });
    setLeagueStatus(`Liga eliminada: ${leagueName}.`);
    renderTable();
    renderTeam();
    renderLineup();
  } catch (error) {
    setLeagueStatus(error.message || "No se pudo eliminar la liga.");
  }
};

const mergeSourceSummaries = (localSummary = {}, sourceSummary = {}) => {
  const exact = (rows) => (Array.isArray(rows) ? rows : []).filter((match) => match?.scoreScope === "match" && match?.matchKey?.startsWith("biwenger:"));
  const localRecent = exact(localSummary.recentMatches);
  const sourceRecent = exact(sourceSummary.recentMatches);
  return {
    ...localSummary,
    ...sourceSummary,
    biwenger: { ...(localSummary.biwenger || {}), ...(sourceSummary.biwenger || {}) },
    fantasy: { ...(localSummary.fantasy || {}), ...(sourceSummary.fantasy || {}) },
    identity: sourceSummary.identity || localSummary.identity || null,
    biwengerRecentMatches: sourceRecent.length ? sourceRecent : localRecent,
    sourceRecentMatches: Array.isArray(sourceSummary.sourceRecentMatches) ? sourceSummary.sourceRecentMatches : (localSummary.sourceRecentMatches || []),
    recentMatches: sourceRecent.length ? sourceRecent : localRecent,
    biwengerHistoryLoaded: Boolean(sourceSummary.biwengerHistoryLoaded || localSummary.biwengerHistoryLoaded),
    biwengerHistorySeasonId: sourceSummary.biwengerHistorySeasonId || localSummary.biwengerHistorySeasonId || null
  };
};

const hasUsefulFantasySignals = (summary = {}) => {
  const fantasy = summary?.fantasy;
  if (!fantasy || typeof fantasy !== "object") return false;
  return Boolean(
    Number.isFinite(Number(fantasy.nextStarterProbability))
    || Number.isFinite(Number(fantasy.seasonStartRate))
    || Number.isFinite(Number(fantasy.teamLineupProbability))
    || Number.isFinite(Number(fantasy.seasonMinutesRate))
    || Object.values(fantasy.points || {}).some((value) => Number.isFinite(Number(value)))
    || fantasy.usedForStarter
    || fantasy.calledUp
  );
};

const mergeSourceLinks = (localLinks = {}, sourceLinks = {}) => ({
  ...(localLinks || {}),
  ...Object.fromEntries(Object.entries(sourceLinks || {}).filter(([, value]) => Boolean(value)))
});

const mergePlayerMedia = (localMedia = {}, sourceMedia = {}) => ({
  ...Object.fromEntries(Object.entries(sourceMedia || {}).filter(([, value]) => Boolean(value))),
  ...Object.fromEntries(Object.entries(localMedia || {}).filter(([, value]) => Boolean(value)))
});

const mergeSourcePlayer = (localPlayer, sourcePlayer) => {
  if (!sourcePlayer || sourcePlayer.sourceStatus !== "live") {
    const sourceError = sourcePlayer?.error;
    return sourceError
      ? {
        ...localPlayer,
        riskReasons: Array.from(new Set([...(localPlayer.riskReasons || []), sourceError])),
        sources: Array.from(new Set([...(localPlayer.sources || []), "SofaScore sin coincidencia fiable"]))
      }
      : localPlayer;
  }

  const sourceReasons = sourcePlayer.riskReasons || [];
  const sourceSources = sourcePlayer.sources || [];
  const preserveFantasySignals = hasUsefulFantasySignals(localPlayer.sourceSummary)
    && !hasUsefulFantasySignals(sourcePlayer.sourceSummary);

  const merged = {
    ...localPlayer,
    ...sourcePlayer,
    id: localPlayer.id,
    position: localPlayer.biwengerPosition || sourcePlayer.position || localPlayer.position,
    biwengerPosition: localPlayer.biwengerPosition || null,
    competitionPoints: Number(localPlayer.competitionPoints || 0),
    roundPoints: localPlayer.roundPoints ?? sourcePlayer.roundPoints ?? null,
    roundPointsRoundId: localPlayer.roundPointsRoundId ?? sourcePlayer.roundPointsRoundId ?? null,
    roundPointsRoundName: localPlayer.roundPointsRoundName || sourcePlayer.roundPointsRoundName || "",
    price: localPlayer.price || sourcePlayer.price || 0,
    salePrice: localPlayer.salePrice || localPlayer.price || 0,
    biwengerPlayerId: localPlayer.biwengerPlayerId || sourcePlayer.biwengerPlayerId || null,
    marketOwnerId: Number(localPlayer.marketOwnerId || 0),
    marketOwnerName: localPlayer.marketOwnerName || sourcePlayer.marketOwnerName || "",
    marketSellerType: localPlayer.marketSellerType || sourcePlayer.marketSellerType || "free",
    marketSellerLabel: localPlayer.marketSellerLabel || sourcePlayer.marketSellerLabel || "",
    offerId: localPlayer.offerId || sourcePlayer.offerId || null,
    biwengerValue: localPlayer.biwengerValue || sourcePlayer.biwengerValue || localPlayer.price || 0,
    biwengerDiff: Number.isFinite(sourcePlayer.biwengerDiff) ? sourcePlayer.biwengerDiff : localPlayer.biwengerDiff,
    bidAmount: localPlayer.bidAmount ?? null,
    bidCount: localPlayer.bidCount || 0,
    bidCountSource: localPlayer.bidCountSource || sourcePlayer.bidCountSource || "",
    bidStatus: localPlayer.bidStatus || null,
    hasBid: Boolean(localPlayer.hasBid),
    myBidAmount: localPlayer.myBidAmount ?? localPlayer.bidAmount ?? null,
    myBidStatus: localPlayer.myBidStatus || localPlayer.bidStatus || null,
    rivalBids: localPlayer.rivalBids || [],
    rivalBidCount: localPlayer.rivalBidCount || 0,
    highestRivalBid: localPlayer.highestRivalBid ?? null,
    rivalBidVisibility: localPlayer.rivalBidVisibility || "hidden",
    originalName: localPlayer.name,
    sources: Array.from(new Set([...(localPlayer.sources || []), ...sourceSources])),
    riskReasons: Array.from(new Set(sourceReasons)),
    sourceLinks: mergeSourceLinks(localPlayer.sourceLinks, sourcePlayer.sourceLinks),
    sourceSummary: mergeSourceSummaries(localPlayer.sourceSummary, sourcePlayer.sourceSummary),
    media: mergePlayerMedia(localPlayer.media, sourcePlayer.media),
    referenceValue: sourcePlayer.referenceValue || null
  };

  if (!preserveFantasySignals) return merged;

  return {
    ...merged,
    starter: localPlayer.starter,
    form: localPlayer.form,
    asScore: localPlayer.asScore,
    sofascore: localPlayer.sofascore,
    feeberseScore: localPlayer.feeberseScore,
    stats: localPlayer.stats,
    risk: localPlayer.risk || merged.risk,
    riskReasons: Array.from(new Set([
      ...(localPlayer.riskReasons || []),
      "Se conserva titularidad FutbolFantasy previa: el refresco no devolvio una señal FF mejor"
    ])),
    dataConfidence: Math.max(Number(localPlayer.dataConfidence || 0), Number(merged.dataConfidence || 0)),
    note: localPlayer.note || merged.note,
    sources: Array.from(new Set([...(merged.sources || []), "FutbolFantasy conservado"]))
  };
};

const playerMergeKey = (player) => {
  const biwengerId = Number(player.biwengerPlayerId || 0);
  if (biwengerId > 0) return `bw:${biwengerId}`;
  return `txt:${normalize(player.name)}:${normalize(player.team)}:${player.position || ""}`;
};

const normalizedPlayerName = (player) => normalize(player?.name || "")
  .replace(/[^a-z0-9\s]/g, " ")
  .replace(/\s+/g, " ")
  .trim();

const playerPositionMatches = (left, right) => {
  const leftPosition = String(left?.biwengerPosition || left?.position || "").toUpperCase();
  const rightPosition = String(right?.biwengerPosition || right?.position || "").toUpperCase();
  return !leftPosition || !rightPosition || leftPosition === rightPosition;
};

const meaningfulPlayerTeams = (player) => [player?.team, player?.nationalTeam, player?.clubTeam, player?.baseTeam]
  .filter(Boolean)
  .filter((team) => !/^sin (seleccion|equipo|club)$/i.test(normalize(team)));

const playerTeamMatches = (left, right) => {
  const leftTeams = meaningfulPlayerTeams(left);
  const rightTeams = meaningfulPlayerTeams(right);
  if (!leftTeams.length || !rightTeams.length) return true;
  return leftTeams.some((leftTeam) => rightTeams.some((rightTeam) => teamNameMatchScore(leftTeam, rightTeam) >= 68));
};

const playerIdentityMatches = (left, right) => {
  const leftId = Number(left?.biwengerPlayerId || 0);
  const rightId = Number(right?.biwengerPlayerId || 0);
  if (leftId > 0 && rightId > 0) return leftId === rightId;

  const leftName = normalizedPlayerName(left);
  const rightName = normalizedPlayerName(right);
  if (!leftName || !rightName) return false;
  if (leftName === rightName) return true;
  if (!playerPositionMatches(left, right) || !playerTeamMatches(left, right)) return false;

  const leftLongEnough = leftName.length >= 5;
  const rightLongEnough = rightName.length >= 5;
  if (leftLongEnough && rightLongEnough && (leftName.includes(rightName) || rightName.includes(leftName))) return true;

  const leftTokens = new Set(leftName.split(" ").filter((token) => token.length >= 5));
  const rightTokens = new Set(rightName.split(" ").filter((token) => token.length >= 5));
  return [...leftTokens].some((token) => rightTokens.has(token));
};

const teamPlayerForMarketPlayer = (player, teamPlayers = state.teamPlayers) =>
  (teamPlayers || []).find((teamPlayer) => playerIdentityMatches(player, teamPlayer)) || null;

const playerIsAlreadyInTeam = (player) => Boolean(teamPlayerForMarketPlayer(player));

const removeTeamPlayersFromMarket = (marketPlayers = state.players, teamPlayers = state.teamPlayers) =>
  (marketPlayers || []).filter((player) => !teamPlayerForMarketPlayer(player, teamPlayers));

const mergePlayerHealth = (previousHealth = {}, freshHealth = {}) => {
  const freshStatus = String(freshHealth?.status || "").toLowerCase();
  const previousStatus = String(previousHealth?.status || "").toLowerCase();
  if (freshStatus && freshStatus !== "unknown") {
    return freshStatus === previousStatus
      ? { ...previousHealth, ...Object.fromEntries(Object.entries(freshHealth).filter(([, value]) => value !== null && value !== "")) }
      : { ...freshHealth };
  }
  return previousHealth?.status ? previousHealth : freshHealth;
};

const mergeFreshBiwengerPlayers = (freshPlayers, previousPlayers = state.players, { preserveBids = false } = {}) => {
  const previousByKey = new Map((previousPlayers || []).map((player) => [playerMergeKey(player), player]));
  const bidFields = ["offerId", "hasBid", "bidAmount", "myBidAmount", "bidStatus", "myBidStatus"];
  return freshPlayers.map((fresh) => {
    const previous = previousByKey.get(playerMergeKey(fresh));
    if (!previous) return fresh;
    const previousHasFantasy = hasUsefulFantasySignals(previous.sourceSummary);
    const previousIsLive = previous.sourceStatus === "live";
    return {
      ...previous,
      ...fresh,
      ...(preserveBids ? Object.fromEntries(bidFields.map((field) => [field, previous[field]])) : {}),
      media: mergePlayerMedia(previous.media, fresh.media),
      sourceLinks: { ...(fresh.sourceLinks || {}), ...(previous.sourceLinks || {}) },
      sourceSummary: mergeSourceSummaries(previous.sourceSummary, fresh.sourceSummary),
      sourceStatus: previousIsLive ? "live" : (fresh.sourceStatus || previous.sourceStatus),
      dataConfidence: Math.max(Number(previous.dataConfidence || 0), Number(fresh.dataConfidence || 0)),
      starter: previousHasFantasy ? previous.starter : (previous.starter ?? fresh.starter),
      form: previousHasFantasy ? previous.form : (previous.form ?? fresh.form),
      asScore: previousHasFantasy ? previous.asScore : (previous.asScore ?? fresh.asScore),
      sofascore: previousHasFantasy ? previous.sofascore : (previous.sofascore ?? fresh.sofascore),
      feeberseScore: previousHasFantasy ? previous.feeberseScore : (previous.feeberseScore ?? fresh.feeberseScore ?? previous.sofascore ?? fresh.sofascore),
      stats: previousHasFantasy ? previous.stats : (previous.stats ?? fresh.stats),
      risk: previousIsLive ? previous.risk : (fresh.risk || previous.risk),
      riskReasons: previousIsLive ? previous.riskReasons : (fresh.riskReasons || previous.riskReasons),
      sources: Array.from(new Set([...(previous.sources || []), ...(fresh.sources || [])])),
      health: mergePlayerHealth(previous.health, fresh.health),
      note: previousIsLive ? previous.note : (fresh.note || previous.note)
    };
  });
};

const enrichPlayerList = async (players, forceRefresh = false, signal = null) => {
  const response = await apiFetch("/api/enrich", {
    method: "POST",
    signal,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      competition: state.competition,
      forceRefresh,
      players: players.map((player) => ({
        id: player.id,
        biwengerPlayerId: player.biwengerPlayerId,
        name: player.name,
        team: player.team,
        clubTeam: player.clubTeam,
        position: player.position,
        price: player.price,
        nationalTeam: player.nationalTeam,
        media: player.media,
        sourceLinks: player.sourceLinks
      }))
    })
  });

  if (!response.ok) {
    throw new Error(describeApiError(response.status, "/api/enrich"));
  }

  const payload = await response.json();
  const sourceById = new Map((payload.enriched || []).map((player) => [player.clientId, player]));
  return {
    payload,
    players: players.map((player) => mergeSourcePlayer(player, sourceById.get(player.id)))
  };
};

const enrichPlayerListBatched = async (players, forceRefresh = false, onProgress = null, shouldContinue = null, signal = null) => {
  const passthrough = players.filter((player) => player.position === "ENT");
  const candidates = players.filter((player) => player.position !== "ENT");
  const enrichedById = new Map(passthrough.map((player) => [player.id, player]));
  const totals = { cacheHits: 0, refreshed: 0, liveCount: 0, failedBatches: 0, errors: [] };
  const batchSize = 12;

  for (let index = 0; index < candidates.length; index += batchSize) {
    await waitForInterfaceIdle();
    if (shouldContinue && !shouldContinue()) break;
    throwIfDataSyncCancelled();
    const batch = candidates.slice(index, index + batchSize);
    try {
      const result = await enrichPlayerList(batch, forceRefresh, signal);
      result.players.forEach((player) => enrichedById.set(player.id, player));
      totals.cacheHits += Number(result.payload.cacheHits || 0);
      totals.refreshed += Number(result.payload.refreshed || 0);
      totals.liveCount += Number(result.payload.liveCount || 0);
    } catch (error) {
      if (isDataSyncCancellation(error)) throw error;
      totals.failedBatches += 1;
      totals.errors.push(error.message || "Lote sin actualizar");
      batch.forEach((player) => enrichedById.set(player.id, player));
    }
    if (shouldContinue && !shouldContinue()) break;
    if (onProgress) onProgress(Math.min(index + batch.length, candidates.length), candidates.length);
    await yieldToInterface();
  }

  return {
    payload: totals,
    players: players.map((player) => enrichedById.get(player.id) || player)
  };
};

let teamAlertRefreshPromise = null;
const refreshTeamAlertSources = async () => {
  if (!state.teamPlayers.length || !canUseApi()) {
    renderTeamAlerts();
    return false;
  }
  if (teamAlertRefreshPromise) return teamAlertRefreshPromise;
  teamAlertRefreshPromise = (async () => {
    setTeamStatus("Revisando noticias e incidencias de tu plantilla...", "busy");
    try {
      const { players, payload } = await enrichPlayerListBatched(state.teamPlayers, false, (done, total) => {
        setTeamStatus(`Revisando alertas de plantilla: ${done}/${total}...`, "busy");
      });
      state.teamPlayers = players;
      state.players = removeTeamPlayersFromMarket(state.players, state.teamPlayers);
      renderTeam();
      renderLineup();
      renderTable();
      await saveActiveLeague();
      const alertCount = buildTeamAlerts().length;
      setTeamStatus(alertCount
        ? `Plantilla revisada: ${alertCount} aviso${alertCount === 1 ? "" : "s"} importante${alertCount === 1 ? "" : "s"}.`
        : "Plantilla revisada: sin incidencias importantes.", "ready");
      return payload.failedBatches === 0;
    } catch (error) {
      renderTeamAlerts();
      setTeamStatus("No se pudieron actualizar las alertas; se muestran los ultimos datos guardados.", "error");
      return false;
    } finally {
      teamAlertRefreshPromise = null;
    }
  })();
  return teamAlertRefreshPromise;
};

const enrichCurrentMarket = async (forceRefresh = false, { signal = null } = {}) => {
  if (isFantasyLeague()) return false;
  const scope = leagueCenterScope();
  const isCurrent = () => scope.isCurrent() && !signal?.aborted && !isFantasyLeague();
  if (!state.players.length || state.isEnriching) return;
  if (!canUseApi()) {
    setSourceStatus(apiUnavailableMessage(), "error");
    return;
  }

  if (!signal) beginDataSync(forceRefresh ? "Actualizando mercado y fuentes..." : "Consultando fuentes y datos de jugadores...");
  setSourceBusy(true, forceRefresh ? "Actualizando" : "Consultando");
  setSourceStatus(
    forceRefresh
      ? "Actualizando fuentes sin borrar datos buenos previos..."
      : "Consultando base local diaria y fuentes si falta algun dato...",
    "busy"
  );

  try {
    if (forceRefresh && state.biwenger.connected) {
      try {
        setSourceStatus("Releyendo mercado real de Biwenger antes de consultar fuentes...", "busy");
        const importResponse = await apiFetch("/api/biwenger/import", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ kind: "market" })
        });
        const importPayload = await importResponse.json().catch(() => ({}));
        if (!isCurrent()) return false;
        if (importResponse.ok && Array.isArray(importPayload.players) && importPayload.players.length) {
          const freshPlayers = hydrateImportedPlayers(importPayload.players || []);
          state.players = removeTeamPlayersFromMarket(mergeFreshBiwengerPlayers(freshPlayers, state.players), state.teamPlayers);
          mergeFinance(importPayload.finance || {});
          qs("#market-text").value = biwengerPlayersToText(state.players);
          renderFinance();
        } else if (!importResponse.ok) {
          setSourceStatus("No se pudo releer Biwenger; se refrescan fuentes sobre el mercado actual.", "busy");
        }
      } catch (error) {
        if (!isCurrent()) return false;
        setSourceStatus("Biwenger no respondió al releer mercado; se refrescan fuentes sobre el mercado actual.", "busy");
      }
    }

    const { payload, players } = await enrichPlayerListBatched(state.players, forceRefresh, (done, total) => {
      if (!signal) updateDataSync(`Actualizando fuentes: ${done}/${total} jugadores...`);
      setSourceStatus(`Actualizando fuentes por lotes: ${done}/${total} jugadores...`, "busy");
    }, isCurrent, signal);
    if (!isCurrent()) return false;
    state.players = removeTeamPlayersFromMarket(players, state.teamPlayers);
    const liveCount = state.players.filter((player) => player.sourceStatus === "live").length;
    const cacheHits = payload.cacheHits || 0;
    const refreshed = payload.refreshed || 0;
    const failedBatches = payload.failedBatches || 0;

    setSourceStatus(
      liveCount
        ? `Fuentes aplicadas: ${liveCount}/${state.players.length}. Cache: ${cacheHits}; actualizados: ${refreshed}.${failedBatches ? ` ${failedBatches} lote(s) conservan datos anteriores.` : ""}`
        : "No se han encontrado coincidencias fiables; se mantiene estimacion conservadora.",
      liveCount ? "ready" : "error"
    );
    if (forceRefresh && state.biwenger.connected) {
      try {
        await loadLeagueFixtures(false);
        if (!isCurrent()) return false;
      } catch (error) {
        if (!isCurrent()) return false;
        setLeagueOperationStatus("Fuentes actualizadas, pero no se pudo refrescar el calendario.", "error");
      }
    }
    if (forceRefresh || signal) {
      invalidateMarketAnalysisCache();
      renderedComponents.delete("market");
      renderedComponents.delete("daily-plan");
    }
    renderTable();
    await saveActiveLeague();
  } catch (error) {
    if (!isCurrent()) return false;
    if (isDataSyncCancellation(error)) {
      setSourceStatus("Actualización detenida. Se mantienen los datos anteriores.", "");
    } else {
      setSourceStatus(`${error.message || "No se pudieron consultar fuentes"}. Se mantiene estimacion local.`, "error");
    }
  } finally {
    setSourceBusy(false);
    if (!signal) endDataSync();
  }
};

const connectBiwenger = async ({ email, password, refreshAll = state.preferences.startupSync !== false, onboarding = false } = {}) => {
  if (!email || !password) {
    const message = "Necesito email y contrasena para conectar con Biwenger.";
    setBiwengerStatus(message, "error");
    if (onboarding) setBiwengerOnboardingStatus(message, "error");
    return false;
  }
  setBiwengerBusy(true, "Conectando");
  setBiwengerStatus("Abriendo sesion con Biwenger...", "busy");
  if (onboarding) setBiwengerOnboardingStatus("Abriendo sesión con Biwenger...", "busy");
  try {
    const response = await apiFetch("/api/biwenger/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email,
        password
      })
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(payload.error || describeApiError(response.status, "/api/biwenger/login"));
    }
    await syncBiwengerLeagueCatalog(payload);
    applyBiwengerSession(payload);
    await rememberBiwengerAccount(email);
    if (payload.competition) {
      state.competition = biwengerCompetitionToLocal(payload.competition);
      qs("#competition-select").value = state.competition;
    }
    const passwordInput = qs("#biwenger-password");
    if (passwordInput) passwordInput.value = "";
    await saveActiveLeague();
    setBiwengerStatus(`Sesion conectada y guardada: ${payload.userName || "usuario"} en ${payload.leagueName || "tu liga"}.`, "ready");
    hideBiwengerOnboarding();
    if (refreshAll) {
      startupSyncWaitingForLeagueSelection = true;
      startupSyncCompletedForSession = false;
      const refreshed = await runStartupFullRefreshIfReady();
      if (!refreshed) throw new Error("Biwenger se ha conectado, pero no se pudieron actualizar todos los datos.");
    }
    return true;
  } catch (error) {
    setBiwengerStatus(error.message || "No se pudo iniciar sesion en Biwenger.", "error");
    if (onboarding) {
      showBiwengerOnboarding();
      setBiwengerOnboardingStatus(error.message || "No se pudo iniciar sesión en Biwenger.", "error");
    }
    return false;
  } finally {
    setBiwengerBusy(false);
  }
};

const biwengerLogin = () => connectBiwenger({
  email: qs("#biwenger-email")?.value.trim(),
  password: qs("#biwenger-password")?.value || "",
  refreshAll: state.preferences.startupSync !== false
});

const refreshFutbolFantasyStatus = async () => {
  if (!canUseApi()) {
    setFutbolFantasyStatus("Necesitas publicar la API PHP para conectar Futbol Fantasy.", "error");
    return;
  }
  try {
    const response = await apiFetch("/api/futbolfantasy/status");
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(payload.error || describeApiError(response.status, "/api/futbolfantasy/status"));
    applyFutbolFantasySession(payload);
    if (!payload.connected && payload.loginBlocked) {
      const until = payload.loginBlockedUntil
        ? new Date(payload.loginBlockedUntil).toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" })
        : "";
      setFutbolFantasyStatus(
        `Futbol Fantasy esta limitando el login automatico${until ? ` hasta ${until}` : ""}. Mientras tanto se mantienen fuentes publicas y fallback API-Football.`,
        "error"
      );
      return;
    }
    const modeText = payload.authMode === "manual-cookie" ? "con cookie de sesion" : `como ${payload.userName || "usuario"}`;
    setFutbolFantasyStatus(
      payload.connected
        ? `Futbol Fantasy conectado ${modeText}. Minutos y sustituciones se consultaran ahi primero.`
        : "FF privado no conectado. La app usara fuentes publicas de FutbolFantasy, Biwenger y API-Football; la conexion privada queda como opcion avanzada de escritorio.",
      payload.connected ? "ready" : ""
    );
  } catch (error) {
    setFutbolFantasyStatus(error.message || "No se pudo leer la sesion de Futbol Fantasy.", "error");
  }
};

const futbolFantasyLogin = async () => {
  const email = qs("#ff-email")?.value.trim();
  const password = qs("#ff-password")?.value || "";
  if (!email || !password) {
    setFutbolFantasyStatus("Necesito email y contrasena para conectar con Futbol Fantasy.", "error");
    return;
  }
  setFutbolFantasyBusy(true, "Conectando");
  setFutbolFantasyStatus("Abriendo sesion con Futbol Fantasy...", "busy");
  try {
    const response = await apiFetch("/api/futbolfantasy/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password })
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(payload.error || describeApiError(response.status, "/api/futbolfantasy/login"));
    }
    const passwordInput = qs("#ff-password");
    if (passwordInput) passwordInput.value = "";
    applyFutbolFantasySession(payload);
    setFutbolFantasyStatus(`Futbol Fantasy conectado: ${payload.userName || "usuario"}.`, "ready");
  } catch (error) {
    const message = String(error.message || "");
    setFutbolFantasyStatus(
      /captcha|validacion manual|no ha aceptado la sesion/i.test(message)
        ? "Futbol Fantasy bloquea el login automatico. Inicia sesion en FF desde el navegador, copia la cabecera Cookie y pulsa Usar cookie."
        : (message || "No se pudo iniciar sesion en Futbol Fantasy."),
      "error"
    );
  } finally {
    setFutbolFantasyBusy(false);
  }
};

const futbolFantasyCookieLogin = async () => {
  const cookie = qs("#ff-session-cookie")?.value.trim() || "";
  if (!cookie) {
    setFutbolFantasyStatus("Pega la cookie de sesion de Futbol Fantasy para validarla.", "error");
    return;
  }
  setFutbolFantasyBusy(true, "Validando");
  setFutbolFantasyStatus("Validando cookie de Futbol Fantasy contra Seguimiento...", "busy");
  try {
    const response = await apiFetch("/api/futbolfantasy/session-cookie", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ cookie, competition: state.competition })
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(payload.error || describeApiError(response.status, "/api/futbolfantasy/session-cookie"));
    }
    const cookieInput = qs("#ff-session-cookie");
    if (cookieInput) cookieInput.value = "";
    applyFutbolFantasySession(payload);
    setFutbolFantasyStatus("Futbol Fantasy conectado con cookie de sesion. Seguimiento queda disponible como fuente.", "ready");
  } catch (error) {
    setFutbolFantasyStatus(error.message || "No se pudo validar la cookie de Futbol Fantasy.", "error");
  } finally {
    setFutbolFantasyBusy(false);
  }
};

const futbolFantasyLogout = async () => {
  setFutbolFantasyBusy(true, "Cerrando");
  try {
    const response = await apiFetch("/api/futbolfantasy/logout", { method: "POST" });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(payload.error || describeApiError(response.status, "/api/futbolfantasy/logout"));
    const passwordInput = qs("#ff-password");
    if (passwordInput) passwordInput.value = "";
    if (window.RadarLocalFirst) await window.RadarLocalFirst.removeSecure(FUTBOL_FANTASY_SESSION_KEY).catch(() => null);
    applyFutbolFantasySession({ connected: false });
    setFutbolFantasyStatus("Sesion de Futbol Fantasy cerrada.", "ready");
  } catch (error) {
    setFutbolFantasyStatus(error.message || "No se pudo cerrar Futbol Fantasy.", "error");
  } finally {
    setFutbolFantasyBusy(false);
  }
};

const openFutbolFantasyTracking = () => {
  window.open(state.futbolFantasy.trackingUrl || "https://www.futbolfantasy.com/seguimiento", "_blank", "noopener");
};

const syncSnapshotHash = (value) => {
  let hash = 2166136261;
  const text = JSON.stringify(value);
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(36);
};

const biwengerImportSignature = (kind, payload = {}) => {
  const players = (payload.players || []).map((player) => ({
    id: Number(player.biwengerPlayerId || player.playerId || player.id || 0),
    price: Number(player.price || player.biwengerValue || player.marketValue || 0),
    owner: Number(player.ownerId || player.userId || player.owner?.id || 0),
    bidCount: Number(player.bidCount || player.rivalBidCount || 0),
    ownBid: Number(player.myBidAmount || player.ownBidAmount || 0),
    team: String(player.team || player.teamId || ""),
    position: String(player.position || player.biwengerPosition || ""),
    roundPoints: player.roundPoints !== null && player.roundPoints !== undefined && Number.isFinite(Number(player.roundPoints))
      ? Number(player.roundPoints)
      : null,
    roundPointsRoundId: player.roundPointsRoundId ?? null
  })).sort((left, right) => left.id - right.id || left.price - right.price);
  const lineup = kind === "team" ? {
    type: String(payload.lineup?.type || ""),
    players: [...(payload.lineup?.playersID || [])].map(Number),
    reserves: [...(payload.lineup?.reservesID || payload.lineup?.substitutesID || [])].map(Number),
    captain: Number(payload.lineup?.captain || 0),
    striker: Number(payload.lineup?.striker || 0)
  } : null;
  return syncSnapshotHash({ kind, players, lineup });
};

const syncTeamToFutbolFantasy = async () => {
  if (!state.futbolFantasy.connected) {
    setFutbolFantasyStatus("Conecta Futbol Fantasy desde Ajustes antes de enviar el equipo.", "error");
    return;
  }
  if (!state.teamPlayers.length) {
    setFutbolFantasyStatus("No hay plantilla cargada para enviar a Futbol Fantasy.", "error");
    return;
  }
  setFutbolFantasyBusy(true, "Enviando");
  setFutbolFantasyStatus("Preparando tu plantilla para Seguimiento de Futbol Fantasy...", "busy");
  try {
    const response = await apiFetch("/api/futbolfantasy/sync-team", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        competition: state.competition,
        scoring: state.scoring,
        players: state.teamPlayers.map((player) => ({
          name: player.name,
          team: player.team,
          position: player.position,
          biwengerPlayerId: player.biwengerPlayerId || null
        }))
      })
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(payload.error || describeApiError(response.status, "/api/futbolfantasy/sync-team"));
    }
    applyFutbolFantasySession(payload);
    setFutbolFantasyStatus(payload.message || "Equipo enviado/preparado en Futbol Fantasy.", "ready");
  } catch (error) {
    setFutbolFantasyStatus(error.message || "No se pudo preparar el equipo en Futbol Fantasy.", "error");
  } finally {
    setFutbolFantasyBusy(false);
  }
};

const importFromBiwenger = async (kind, options = {}) => {
  if (isFantasyLeague()) {
    const success = kind === "team" ? await loadFantasyTeam({ force: true }) : false;
    return options.returnMeta ? { success, changed: success, signature: "" } : success;
  }
  if (!state.biwenger.connected) {
    setBiwengerStatus("Primero conecta tu cuenta de Biwenger.", "error");
    return options.returnMeta ? { success: false, changed: false, signature: "" } : false;
  }
  const scope = leagueCenterScope();
  const { signal = null } = options;
  const isCurrent = () => scope.isCurrent() && !signal?.aborted && !isFantasyLeague();
  const failed = options.returnMeta ? { success: false, changed: false, signature: "" } : false;
  const label = kind === "team" ? "Trayendo equipo" : "Trayendo mercado";
  if (!signal) {
    beginDataSync(kind === "team" ? "Importando y revisando tu plantilla..." : "Importando el mercado de Biwenger...");
    setBiwengerBusy(true, label);
  }
  setBiwengerStatus(kind === "team" ? "Importando tu plantilla real..." : "Importando el mercado real...", "busy");
  try {
    const knownTeamPlayers = kind === "team"
      ? [...state.teamPlayers, ...state.teamDepartures].map((player) => ({
          id: player.id,
          biwengerPlayerId: player.biwengerPlayerId,
          name: player.name,
          team: player.team,
          position: player.position,
          biwengerPosition: player.biwengerPosition,
          eligiblePositions: player.eligiblePositions,
          multiPosition: player.multiPosition,
          price: player.price,
          competitionPoints: player.competitionPoints,
          media: player.media,
          sourceLinks: player.sourceLinks,
          sourceSummary: player.sourceSummary
        }))
      : [];
    const response = await apiFetch("/api/biwenger/import", {
      method: "POST",
      signal,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind, knownTeamPlayers })
    });
    const payload = await response.json().catch(() => ({}));
    if (!isCurrent()) return failed;
    throwIfDataSyncCancelled();
    if (!response.ok) {
      throw new Error(payload.error || describeApiError(response.status, "/api/biwenger/import"));
    }
    if (!Array.isArray(payload.players) || !leaguePayloadMatches(payload, scope.leagueId)) {
      throw new Error("Biwenger no devolvió datos válidos para la liga activa.");
    }
    const offersPartial = kind === "market" && payload.marketStatus === "partial";
    if (kind === "market") {
      const raw = Number(payload.marketCounts?.raw);
      const normalized = Number(payload.marketCounts?.normalized);
      if (!["ready", "empty", "partial"].includes(payload.marketStatus)
        || !Number.isFinite(raw) || !Number.isFinite(normalized)
        || raw < 0 || normalized < 0 || (raw > 0 && normalized === 0)) {
        throw new Error("El mercado de Biwenger no tiene un formato válido. Se conservan los jugadores guardados.");
      }
    }
    const finance = { ...payload.finance };
    if (offersPartial) {
      delete finance.activeBids;
      delete finance.bidTotal;
    }

    const signature = biwengerImportSignature(kind, payload);
    const unchanged = Boolean(options.previousSignature && options.previousSignature === signature);
    if (unchanged && options.incremental) {
      mergeFinance(finance);
      renderFinance();
      updateDataSync(`${kind === "team" ? "Plantilla" : "Mercado"} sin cambios. Se reutilizan los datos guardados.`, "ready");
      setBiwengerStatus(`${kind === "team" ? "Plantilla" : "Mercado"} sin cambios desde la última revisión.`, "ready");
      return options.returnMeta ? { success: true, changed: false, signature } : true;
    }

    const importedPlayers = hydrateImportedPlayers(payload.players || []);
    mergeFinance(finance);
    if (payload.competition) {
      state.competition = biwengerCompetitionToLocal(payload.competition);
      qs("#competition-select").value = state.competition;
    }

    if (kind === "team") {
      const previousEditableLineup = state.editableLineup;
      const previousLineupRequested = state.lineupRequested;
      state.teamPlayers = importedPlayers;
      if (!signal) {
        state.teamNews = [];
        state.teamNewsUpdatedAt = null;
      }
      state.recommendedLineup = null;
      const importedEditableLineup = reconcileEditableLineup(
        editableLineupFromBiwengerPayload(payload.lineup, state.teamPlayers),
        state.teamPlayers
      );
      const preservedEditableLineup = reconcileEditableLineup(previousEditableLineup, state.teamPlayers);
      state.editableLineup = importedEditableLineup || preservedEditableLineup || null;
      state.lineupRequested = Boolean(state.editableLineup?.playerIds?.length && (importedEditableLineup || previousLineupRequested));
      state.teamDepartures = hydrateImportedPlayers(payload.departedPlayers || []);
      state.players = removeTeamPlayersFromMarket(state.players, state.teamPlayers);
      invalidateCalculatedViews();
      renderedComponents.delete("team");
      renderedComponents.delete("lineup");
      qs("#team-text").value = biwengerPlayersToText(importedPlayers);
      qs("#market-text").value = biwengerPlayersToText(state.players);
      renderTeam();
      if (state.lineupRequested) renderLineup();
      else renderLineupPlaceholder("Plantilla importada. Pulsa \"Once ideal\" si quieres generar la alineación recomendada.");
      renderTable();
      setTeamStatus(`Plantilla y alineación actual importadas desde Biwenger: ${importedPlayers.length} jugadores.`, importedPlayers.length ? "ready" : "error");
      if (importedPlayers.length && canUseApi() && !options.skipEnrichment) {
        const { players: enriched } = await enrichPlayerListBatched(importedPlayers, false, (done, total) => {
          if (!signal) updateDataSync(`Enriqueciendo plantilla: ${done}/${total} jugadores...`);
          setTeamStatus(`Enriqueciendo plantilla: ${done}/${total} jugadores...`, "busy");
        }, isCurrent, signal);
        if (!isCurrent()) return failed;
        throwIfDataSyncCancelled();
        state.teamPlayers = enriched;
        state.editableLineup = reconcileEditableLineup(state.editableLineup, state.teamPlayers);
        state.lineupRequested = Boolean(state.editableLineup?.playerIds?.length && state.lineupRequested);
        state.players = removeTeamPlayersFromMarket(state.players, state.teamPlayers);
        invalidateCalculatedViews();
        renderedComponents.delete("team");
        renderedComponents.delete("lineup");
        qs("#market-text").value = biwengerPlayersToText(state.players);
        renderTeam();
        if (state.lineupRequested) renderLineup();
        else renderLineupPlaceholder("Plantilla enriquecida. Pulsa \"Once ideal\" si quieres recalcular la alineación recomendada.");
        renderTable();
        setTeamStatus(`Plantilla importada y enriquecida: ${state.teamPlayers.length} jugadores.`, "ready");
      }
    } else {
      state.players = removeTeamPlayersFromMarket(
        mergeFreshBiwengerPlayers(importedPlayers, state.players, { preserveBids: offersPartial }),
        state.teamPlayers
      );
      if (!signal || !state.players.some((player) => player.id === state.selectedPlayerId)) state.selectedPlayerId = null;
      invalidateCalculatedViews();
      qs("#market-text").value = biwengerPlayersToText(state.players);
      qs("#last-updated").textContent = new Date().toLocaleString("es-ES", {
        day: "2-digit",
        month: "2-digit",
        hour: "2-digit",
        minute: "2-digit"
      });
      renderTable();
      setOcrStatus(`Mercado importado desde Biwenger: ${importedPlayers.length} jugadores.`, importedPlayers.length ? "ready" : "error");
      if (importedPlayers.length && !options.skipEnrichment) {
        await enrichCurrentMarket(false, { signal });
        if (!isCurrent()) return failed;
        throwIfDataSyncCancelled();
        if (!options.deferFollowUp) {
          await loadLeagueFixtures(false);
          if (!isCurrent()) return failed;
          throwIfDataSyncCancelled();
          await loadBiwengerOperations(false);
          if (!isCurrent()) return failed;
        }
      }
    }

    renderFinance();
    await saveActiveLeague();
    if (!isCurrent()) return failed;
    if (signal) {
      setBiwengerStatus(kind === "team" ? "Plantilla actualizada." : "Mercado actualizado.", "ready");
    }
    if (!options.deferFollowUp) {
      await refreshBiwengerStatus(
        kind === "team"
          ? `Equipo importado desde ${payload.leagueName || state.biwenger.leagueName || "Biwenger"}.`
          : `Mercado importado desde ${payload.leagueName || state.biwenger.leagueName || "Biwenger"}.`
      );
      if (!isCurrent()) return failed;
      if (kind === "market" && state.favorites.length) await refreshFavoritesAll({ force: true });
      if (kind === "team") {
        await notifyDailyPlanIfNeeded();
        if (!isCurrent()) return failed;
        if (isViewActive("team")) await refreshTeamNews({ silent: true });
      }
    }
    return options.returnMeta ? { success: true, changed: true, signature } : true;
  } catch (error) {
    if (!isCurrent()) return failed;
    const message = isDataSyncCancellation(error) ? "Carga detenida; se mantienen los datos ya disponibles." : (error.message || "No se pudo importar desde Biwenger.");
    if (kind === "team") {
      setTeamStatus(message, "error");
    } else {
      setOcrStatus(message, "error");
    }
    setBiwengerStatus(message, "error");
    return options.returnMeta ? { ...failed, error: message } : failed;
  } finally {
    if (!signal) {
      setBiwengerBusy(false);
      endDataSync();
    }
  }
};

let biwengerLeagueSwitch = null;
const ensureBiwengerLeague = ({ force = false } = {}) => {
  const leagueId = Number(activeLeague()?.biwengerLeagueId || 0);
  const generation = state.biwenger.contextGeneration;
  const accountId = state.auth.user?.id;
  const stillCurrent = () => generation === state.biwenger.contextGeneration
    && accountId === state.auth.user?.id && state.biwenger.authenticated;
  if (!leagueId || !stillCurrent()) return Promise.resolve(null);
  const previous = biwengerLeagueSwitch;
  if (previous?.generation === generation && previous.leagueId === leagueId) return previous.promise;
  if (!previous && !force && state.biwenger.connected && Number(state.biwenger.leagueId) === leagueId) return Promise.resolve(null);
  const pending = { generation, leagueId };
  pending.promise = (async () => {
    if (previous) await previous.promise.catch(() => null);
    if (!stillCurrent()) return null;
    const response = await apiFetch("/api/biwenger/switch-league", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ preferredLeagueId: leagueId })
    });
    const payload = await response.json().catch(() => ({}));
    if (!stillCurrent()) return null;
    if (!response.ok) throw new Error(payload.error || "No se pudo seleccionar la liga activa de Biwenger.");
    if (Number(payload.leagueId) !== leagueId) throw new Error("Biwenger ha seleccionado otra liga.");
    if (isNativeRuntime() && window.RadarLocalFirst && payload.mobileCredential) {
      await window.RadarLocalFirst.setSecure(BIWENGER_SESSION_KEY, payload.mobileCredential);
    }
    if (!stillCurrent()) return null;
    applyBiwengerSession(payload);
    return payload;
  })().finally(() => {
    if (biwengerLeagueSwitch === pending) biwengerLeagueSwitch = null;
  });
  biwengerLeagueSwitch = pending;
  return pending.promise;
};

const syncSelectedLeagueWithBiwenger = async (options = {}) => {
  if (!state.biwenger.authenticated || !activeLeagueName()) return false;
  const leagueName = activeLeagueName();
  const generation = state.biwenger.contextGeneration;
  setBiwengerBusy(true, "Actualizando liga");
  setBiwengerStatus(`Actualizando ${leagueName}...`, "busy");
  setLeagueStatus(`Sincronizando ${leagueName} con Biwenger...`);
  try {
    const preferredLeagueId = Number(activeLeague()?.biwengerLeagueId || 0);
    const currentLeagueId = Number(state.biwenger.leagueId || 0);
    const alreadySelected = preferredLeagueId > 0
      ? preferredLeagueId === currentLeagueId
      : normalize(state.biwenger.leagueName) === normalize(leagueName);
    let payload = { leagueName };
    if (preferredLeagueId > 0 && (!alreadySelected || !state.biwenger.connected || biwengerLeagueSwitch)) {
      const selected = await ensureBiwengerLeague();
      if (!selected || state.biwenger.contextGeneration !== generation) return false;
      payload = selected;
    } else if (!alreadySelected) {
      const response = await apiFetch("/api/biwenger/switch-league", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ preferredLeagueName: leagueName, preferredLeagueId })
      });
      payload = await response.json().catch(() => ({}));
      if (state.biwenger.contextGeneration !== generation) return false;
      throwIfDataSyncCancelled();
      if (!response.ok) throw new Error(payload.error || "No se pudo cambiar la liga activa de Biwenger.");
      applyBiwengerSession(payload);
      if (isNativeRuntime() && window.RadarLocalFirst && payload.mobileCredential) {
        await window.RadarLocalFirst.setSecure(BIWENGER_SESSION_KEY, payload.mobileCredential);
      }
    }
    if (payload.competition) {
      state.competition = biwengerCompetitionToLocal(payload.competition);
      if (activeLeague()) activeLeague().competition = state.competition;
      if (qs("#competition-select")) qs("#competition-select").value = state.competition;
      syncCompetitionControl();
    }
    if (isFantasyLeague()) {
      const success = await loadFantasyTeam({ force: true });
      if (!success) throw new Error("No se pudo actualizar la alineación Fantasy.");
      const message = `${payload.leagueName || leagueName}: alineación disponible.`;
      setBiwengerStatus(message, "ready");
      setLeagueStatus(message);
      return { success: true, unchanged: false, changed: true, signatures: {} };
    }
    const importPart = (kind) => importFromBiwenger(kind, {
      deferFollowUp: true,
      skipEnrichment: Boolean(options.skipEnrichment),
      incremental: Boolean(options.incremental && !options.fullSync),
      previousSignature: options.previousSignatures?.[kind] || "",
      returnMeta: true
    });
    let teamImported = null;
    if (options.teamFirst) {
      teamImported = await importPart("team");
      throwIfDataSyncCancelled();
      if (!teamImported.success) {
        throw new Error(`No se pudo cargar primero la plantilla de ${payload.leagueName || leagueName}.`);
      }
      await yieldToInterface();
    }
    const marketImported = await importPart("market");
    throwIfDataSyncCancelled();
    if (!marketImported.success) throw new Error("No se pudo comprobar el mercado de Biwenger.");
    if (!teamImported && options.incremental && !options.fullSync && !marketImported.changed && !options.checkTeamWhenMarketUnchanged) {
      const message = `${payload.leagueName || leagueName}: mercado sin cambios; se omite el resto de la descarga.`;
      setBiwengerStatus(message, "ready");
      setLeagueStatus(message);
      return {
        success: true,
        unchanged: true,
        changed: false,
        signatures: { ...(options.previousSignatures || {}), market: marketImported.signature }
      };
    }
    if (!teamImported) {
      teamImported = await importPart("team");
      throwIfDataSyncCancelled();
    }
    if (!options.skipOperations) await loadBiwengerOperations(false);
    if (!teamImported.success) {
      throw new Error(`Liga cambiada a ${payload.leagueName || leagueName}, pero no se pudieron actualizar todos sus datos.`);
    }
    const changedParts = [teamImported.changed ? "equipo" : null, marketImported.changed ? "mercado" : null].filter(Boolean);
    const message = changedParts.length
      ? `${payload.leagueName || leagueName}: ${changedParts.join(" y ")} actualizados.`
      : `${payload.leagueName || leagueName}: datos sin cambios.`;
    setBiwengerStatus(message, "ready");
    setLeagueStatus(message);
    return {
      success: true,
      unchanged: !marketImported.changed && !teamImported.changed,
      changed: marketImported.changed || teamImported.changed,
      signatures: { market: marketImported.signature, team: teamImported.signature }
    };
  } catch (error) {
    const message = error.message || "No se pudo sincronizar la liga seleccionada con Biwenger.";
    if (isDataSyncCancellation(error)) {
      setBiwengerStatus("Carga detenida; la sesión de Biwenger sigue conectada.", "");
      setLeagueStatus("Carga detenida. Se conservan los últimos datos válidos.");
      return { success: false, unchanged: false, changed: false, signatures: options.previousSignatures || {} };
    }
    if (isBiwengerAuthenticationError(error)) {
      state.biwenger.connected = false;
      document.body.classList.remove("biwenger-connected");
      setBiwengerStatus("La sesión de Biwenger ha caducado. Vuelve a conectarla desde Ajustes.", "error");
      setLeagueStatus("La sesión de Biwenger necesita volver a conectarse.");
    } else {
      setBiwengerStatus(isBiwengerRateLimitError(error)
        ? friendlyBiwengerError(error)
        : isBiwengerStaleEntityError(error)
          ? "Biwenger ya no encuentra uno de los datos anteriores. La conexión sigue activa; actualiza de nuevo para usar el estado actual."
          : `${message} La conexión sigue activa y se conservan los últimos datos válidos.`, "error");
      setLeagueStatus("Sincronización incompleta. Conexión conservada y últimos datos válidos disponibles.");
    }
    return { success: false, unchanged: false, changed: false, signatures: options.previousSignatures || {} };
  } finally {
    setBiwengerBusy(false);
  }
};

const autoSyncRecord = () => {
  const records = readJsonStorage(AUTO_SYNC_KEY, {});
  return records[String(state.activeLeagueId || "local")] || null;
};

const saveAutoSyncRecord = (record) => {
  const records = readJsonStorage(AUTO_SYNC_KEY, {});
  records[String(state.activeLeagueId || "local")] = record;
  writeJsonStorage(AUTO_SYNC_KEY, records);
};

let deferredSourceRefreshPromise = null;
const refreshDeferredSourcesInBackground = ({ enrich = false } = {}) => {
  if (deferredSourceRefreshPromise) return deferredSourceRefreshPromise;
  deferredSourceRefreshPromise = withSilentDataSync(async () => {
    beginDataSync("Completando análisis y alertas en segundo plano. La aplicación sigue disponible.");
    try {
      await refreshFutbolFantasyStatus();
      await refreshSourceDbStatus();
      if (enrich && state.players.length) await enrichCurrentMarket(false);
      if (enrich && state.teamPlayers.length) await refreshTeamAlertSources();
      if (enrich && state.favorites.length) await refreshFavoritesAll({ force: true });
    } finally {
      state.autoSync.deferredSources = false;
      endDataSync();
      deferredSourceRefreshPromise = null;
    }
  });
  return deferredSourceRefreshPromise;
};

const runAutomaticSync = async ({ force = false, reason = "auto" } = {}) => {
  if (state.autoSync.running) return false;
  const fastStartup = reason === "startup";
  state.autoSync.deferredSources = false;
  const previous = autoSyncRecord();
  const previousTime = new Date(previous?.completedAt || 0).getTime();
  // La APK conserva la caché algo más de tiempo: evita repetir toda la cadena
  // de red cada vez que el WebView vuelve a primer plano.
  const freshnessWindow = isNativeRuntime() ? 45 * 60 * 1000 : 20 * 60 * 1000;
  const freshEnough = Number.isFinite(previousTime) && Date.now() - previousTime < freshnessWindow;
  const previousFullSyncTime = new Date(previous?.fullSyncAt || 0).getTime();
  const fullSyncDue = force || !Number.isFinite(previousFullSyncTime) || Date.now() - previousFullSyncTime >= 60 * 60 * 1000;
  const periodicDisabled = reason === "periodic" && !state.preferences.autoSync;
  if (!force && (periodicDisabled || freshEnough)) {
    state.autoSync.lastAt = previous?.completedAt || state.autoSync.lastAt;
    state.autoSync.status = freshEnough ? "fresh" : "disabled";
    renderDailyPlanIfVisible();
    return true;
  }
  state.autoSync.running = true;
  state.autoSync.status = "running";
  beginDataSync(reason === "startup" ? "Cargando los datos de la liga..." : "Sincronizando los datos de la liga...");
  updateDataSyncProgress(1, 4, isFantasyLeague() ? "1 de 4 · Comprobando alineación" : "1 de 4 · Comprobando plantilla y mercado");
  renderDailyPlanIfVisible();
  let success = false;
  let syncResult = null;
  try {
    if (state.biwenger.authenticated) {
      syncResult = await syncSelectedLeagueWithBiwenger({
        skipEnrichment: fastStartup,
        skipOperations: true,
        teamFirst: fastStartup,
        incremental: true,
        fullSync: fullSyncDue,
        checkTeamWhenMarketUnchanged: reason === "startup",
        previousSignatures: previous?.signatures || {}
      });
      success = Boolean(syncResult?.success);
      throwIfDataSyncCancelled();
      if (success && (!syncResult.unchanged || fullSyncDue)) {
        updateDataSync("Actualizando la jornada…");
        updateDataSyncProgress(2, 4, "2 de 4 · Actualizando próximos partidos");
        await loadLeagueFixtures(false);
        throwIfDataSyncCancelled();
        if (!fastStartup) {
          updateDataSync("Actualizando clasificación…");
          updateDataSyncProgress(3, 4, "3 de 4 · Actualizando el centro de liga");
          await loadLeagueOverview();
          throwIfDataSyncCancelled();
          await waitForBiwengerSpacing();
          if (!isFantasyLeague()) await ensureLiveRoundForFinance(false);
        }
      }
    } else {
      if (fastStartup) {
        state.autoSync.deferredSources = Boolean(state.players.length || state.teamPlayers.length);
      } else {
        if (state.players.length) await enrichCurrentMarket(false);
        throwIfDataSyncCancelled();
        await refreshTeamAlertSources();
        throwIfDataSyncCancelled();
      }
      success = true;
    }
    if (!success) throw new Error("La sincronización no pudo completar todos los datos.");
    const completedAt = new Date().toISOString();
    state.autoSync.lastAt = completedAt;
    state.autoSync.status = syncResult?.unchanged ? "unchanged" : "ready";
    updateDataSyncProgress(4, 4, "4 de 4 · Guardando y preparando recomendaciones");
    if (fastStartup && state.biwenger.authenticated && (!syncResult?.unchanged || fullSyncDue)) {
      state.autoSync.deferredSources = Boolean(state.players.length || state.teamPlayers.length);
    }
    saveAutoSyncRecord({
      completedAt,
      fullSyncAt: fullSyncDue ? completedAt : (previous?.fullSyncAt || completedAt),
      reason,
      leagueId: state.activeLeagueId,
      playerCount: state.players.length,
      teamCount: state.teamPlayers.length,
      signatures: syncResult?.signatures || previous?.signatures || {}
    });
    renderDailyPlanIfVisible();
    if (!fastStartup && !isFantasyLeague() && state.favorites.length && (!syncResult?.unchanged || fullSyncDue)) {
      await refreshFavoritesAll({ force: true });
    }
    await notifyDailyPlanIfNeeded();
    return true;
  } catch (error) {
    state.autoSync.status = isDataSyncCancellation(error) ? "cancelled" : "error";
    const target = qs("#daily-plan-status");
    if (target) target.textContent = isDataSyncCancellation(error)
      ? "Carga detenida. Se mantienen los últimos datos válidos."
      : `${error.message || "Sincronización incompleta"} Se mantienen los últimos datos válidos.`;
    return false;
  } finally {
    state.autoSync.running = false;
    renderViewSync();
    renderDailyPlanIfVisible();
    endDataSync({ error: state.autoSync.status === "error" ? "No se pudieron actualizar todos los datos; se mantienen los últimos valores válidos." : "" });
  }
};

const placeBiwengerBid = async (form, options = {}) => {
  if (isFantasyLeague()) return false;
  const playerId = Number(form.dataset.bidPlayerId || 0);
  const toUserId = Number(form.dataset.bidOwnerId || 0);
  const amountInput = form.querySelector(".bid-amount-input");
  const amount = parseCurrencyInput(amountInput?.value);
  const minimum = Number(form.dataset.minimumBid || 1);
  const button = options.button || form.querySelector(".place-bid-button");
  const idleText = options.buttonText || "Enviar a Biwenger";
  if (!playerId || amount < minimum) {
    const message = `La puja minima para este jugador es ${formatFinanceMoney(minimum)}.`;
    setOcrStatus(message, "error");
    setLeagueOperationStatus(message, "error");
    amountInput?.focus();
    return;
  }
  const maximumBid = currentMaximumBid();
  if (maximumBid !== null && maximumBid >= 0 && amount > maximumBid) {
    const message = `Tu puja maxima actual es ${formatFinanceMoney(maximumBid)}. Acepta ofertas, vende jugadores o baja el importe.`;
    setOcrStatus(message, "error");
    setLeagueOperationStatus(message, "error");
    amountInput?.focus();
    return;
  }
  if (button) {
    button.disabled = true;
    button.textContent = "Enviando...";
  }
  setOcrStatus(`Enviando puja de ${formatFinanceMoney(amount)}...`, "busy");
  setLeagueOperationStatus(`Enviando puja de ${formatFinanceMoney(amount)}...`, "busy");
  try {
    const response = await apiFetch("/api/biwenger/bid", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ playerId, amount, toUserId })
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(payload.error || "No se pudo enviar la puja");
    if (payload.operations) state.biwengerOperations = payload.operations;
    state.players = removeTeamPlayersFromMarket(
      mergeFreshBiwengerPlayers(hydrateImportedPlayers(payload.market?.players || state.players), state.players),
      state.teamPlayers
    );
    mergeFinance(payload.market?.finance || {});
    renderTable();
    await saveActiveLeague();
    await loadBiwengerOperations(false);
    const message = payload.confirmed
      ? `Puja de ${formatFinanceMoney(amount)} enviada y confirmada por Biwenger.`
      : `Biwenger acepto la puja de ${formatFinanceMoney(amount)}, pero aun no aparece en sus ofertas activas. Actualiza el centro en unos segundos.`;
    setBiwengerStatus(message, payload.confirmed ? "ready" : "");
    setOcrStatus(message, payload.confirmed ? "ready" : "");
    setLeagueOperationStatus(message, payload.confirmed ? "ready" : "");
  } catch (error) {
    const message = error.message || "No se pudo enviar la puja.";
    setBiwengerStatus(message, "error");
    setOcrStatus(message, "error");
    setLeagueOperationStatus(message, "error");
  } finally {
    if (button) {
      button.disabled = false;
      button.textContent = idleText;
    }
  }
};

const biwengerOperation = async (path, payload = {}, successMessage = "Operacion completada correctamente.") => {
  if (isFantasyLeague()) throw new Error("Esta operación no está disponible en una liga Fantasy.");
  const { isCurrent } = leagueCenterScope();
  setLeagueOperationStatus("Procesando operacion en Biwenger...", "busy");
  const response = await apiFetch(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
  const result = await response.json().catch(() => ({}));
  if (!isCurrent()) return null;
  if (result.operations) applyBiwengerOperations(result.operations);
  if (!response.ok) {
    const operationError = new Error(result.error || "Biwenger no ha aceptado la operacion");
    if (isBiwengerStaleEntityError(operationError)) {
      if (!result.operations) await loadBiwengerOperations(false);
      throw new Error("La operación ya no estaba disponible en Biwenger. Hemos actualizado pujas y ofertas; la conexión sigue activa.");
    }
    throw operationError;
  }
  setLeagueOperationStatus(successMessage, "ready");
  return result;
};

const applyBiwengerOperations = (payload) => {
  state.biwengerOperations = payload;
  const activeOffers = activeOwnBidOffers(payload.offers || []);
  const activeOfferMap = new Map(activeOffers.map((offer) => [Number(offer.playerId || 0), offer]));
  mergeFinance({
    ...(payload.finance || {}),
    activeBids: activeOffers.length,
    bidTotal: activeOffers.reduce((sum, offer) => sum + moneyAmount(offer.amount), 0)
  });
  const countMap = payload.marketBidCounts || {};
  const rivalCountMap = payload.marketRivalBidCounts || {};
  const countSourceMap = payload.marketBidCountSources || {};
  state.players = state.players.map((player) => {
    const playerId = Number(player.biwengerPlayerId || 0);
    const count = countMap[playerId];
    const rivalCount = rivalCountMap[playerId];
    const ownOffer = activeOfferMap.get(Number(player.biwengerPlayerId || 0));
    return {
      ...player,
      hasBid: Boolean(ownOffer),
      offerId: ownOffer?.offerId || null,
      myBidAmount: ownOffer ? moneyAmount(ownOffer.amount) : null,
      bidAmount: ownOffer ? moneyAmount(ownOffer.amount) : null,
      bidCount: count === null || count === undefined ? player.bidCount : Number(count || 0),
      bidCountSource: countSourceMap[playerId] || player.bidCountSource || "",
      myBidStatus: ownOffer?.status || null,
      bidStatus: ownOffer?.status || null,
      rivalBidCount: rivalCount === null || rivalCount === undefined
        ? (count === null || count === undefined ? player.rivalBidCount : Math.max(0, Number(count || 0) - (ownOffer ? 1 : 0)))
        : Number(rivalCount || 0),
      rivalBidVisibility: count === null || count === undefined ? player.rivalBidVisibility : "count"
    };
  });
  state.players = removeTeamPlayersFromMarket(state.players, state.teamPlayers);
  invalidateMarketAnalysisCache();
  renderFinance();
  renderTable();
  renderBiwengerOperations();
  if (qs('[data-league-panel="targets"]')?.classList.contains("active")) renderTargetPlayerPlan();
};

const operationPlayerData = (entry) => {
  const playerId = Number(entry.playerId || 0);
  const local = [...state.players, ...state.teamPlayers, ...(state.rivalTeam?.players || [])].find((player) => Number(player.biwengerPlayerId || 0) === playerId) || {};
  return {
    ...local,
    name: entry.playerName || local.name || "Jugador",
    position: entry.position || local.position || "MC",
    biwengerPosition: entry.position || local.biwengerPosition || null,
    competitionPoints: Number(entry.points ?? local.competitionPoints ?? 0),
    team: local.team || "",
    price: Number(entry.playerValue ?? entry.value ?? local.biwengerValue ?? local.price ?? 0),
    biwengerValue: Number(entry.playerValue ?? entry.value ?? local.biwengerValue ?? local.price ?? 0),
    media: { ...(entry.media || {}), ...(local.media || {}) },
    sourceLinks: { ...(entry.sourceLinks || {}), ...(local.sourceLinks || {}) },
    sourceSummary: { ...(entry.sourceSummary || {}), ...(local.sourceSummary || {}) }
  };
};

const renderOperationIdentity = (entry) => {
  const player = operationPlayerData(entry);
  const url = playerProfileUrl(player);
  const name = url
    ? `<a class="operation-player-link" href="${escapeHtml(url)}" target="_blank" rel="noopener">${escapeHtml(player.name)}</a>`
    : `<strong>${escapeHtml(player.name)}</strong>`;
  return `
    <div class="operation-player">
      ${renderPlayerMedia(player, "sm")}
      <div>
        <div class="player-name-line">${name}${renderRecentFormDots(player)}</div>
        <span>${renderPositionBadge(player.position)} ${renderScoringBadge(player)}</span>
      </div>
    </div>
  `;
};

const activityPlayerFromEntry = (entry = {}) => {
  const payload = entry.player || {};
  return operationPlayerData({
    ...payload,
    playerId: entry.playerId || payload.biwengerPlayerId || payload.id,
    playerName: entry.playerName || payload.name,
    playerValue: payload.biwengerValue || payload.price,
    points: payload.competitionPoints ?? payload.points,
    media: payload.media,
    sourceSummary: payload.sourceSummary
  });
};

const renderActivityActor = (actor = {}, label = "") => {
  const name = String(actor.name || "");
  if (!name || actor.isMarket) return "";
  return `<span class="activity-actor">${renderEntityAvatar(actor, "xs")}<b>${escapeHtml(label ? `${label}: ${name}` : name)}</b></span>`;
};

const renderLeagueActivityEntry = (entry = {}) => {
  const player = activityPlayerFromEntry(entry);
  const date = formatActivityDate(entry.date);
  const directionLabel = {
    listed: "Puesto en venta",
    "sold-to-market": "Vendido al mercado",
    "bought-from-market": "Fichaje del mercado",
    transfer: "Traspaso entre rivales",
    clause: "Cláusula",
    bought: "Compra",
    sold: "Venta"
  }[entry.direction] || entry.type || "Actividad";
  return `
    <article class="activity-row activity-${escapeHtml(entry.direction || entry.type || "event")}">
      ${renderPlayerMedia(player, "sm", { overlay: "points" })}
      <div class="activity-main">
        <strong>${escapeHtml(entry.message || "Actividad de liga")}</strong>
        <div class="activity-player-line">
          <span>${renderPositionIcon(player.position)} ${escapeHtml(player.name)}</span>
          ${renderRecentFormDots(player)}
        </div>
        <div class="activity-actors">
          ${renderActivityActor(entry.from, "Sale")}
          ${renderActivityActor(entry.to, "Entra")}
        </div>
      </div>
      <div class="activity-meta">
        <b>${escapeHtml(directionLabel)}</b>
        ${moneyAmount(entry.amount) > 0 ? `<span>${formatFinanceMoney(moneyAmount(entry.amount))}</span>` : ""}
        <small>${escapeHtml(date || "")}</small>
      </div>
    </article>
  `;
};

const teamPlayerBiwengerValue = (player) => Number(
  player.biwengerValue || player.price || player.referenceValue || 0
);

const saleListingPrice = (sale = {}) => {
  const value = moneyAmount(sale.value);
  const source = normalize(sale.priceSource || "");
  if (source === "amount" && value > 0) return value;
  return moneyAmount(sale.price) || value;
};

const operationCurrentValue = (entry) => {
  const player = operationPlayerData(entry);
  return Number(entry.playerValue || player.biwengerValue || player.price || 0);
};

const renderBidValueComparison = (offer) => {
  const amount = moneyAmount(offer.amount);
  const value = operationCurrentValue(offer);
  const difference = amount - value;
  const differenceLabel = difference > 0
    ? `Sobrepuja ${formatFinanceMoney(difference)}`
    : (difference < 0 ? `Por debajo ${formatFinanceMoney(Math.abs(difference))}` : "Igual al valor");
  return `
    <div class="operation-comparison">
      <span>Tu puja activa</span>
      <strong>${formatFinanceMoney(amount)}</strong>
      <small>Valor actual ${formatFinanceMoney(value)} · <b class="${difference > 0 ? "negative" : "positive"}">${differenceLabel}</b></small>
    </div>
  `;
};

const terminalOfferStatuses = new Set(["accepted", "rejected", "cancelled", "canceled", "expired", "completed", "closed"]);

const operationPlayerQuality = (entry) => {
  const player = operationPlayerData(entry);
  const recommendation = Number(player.recommendation);
  if (Number.isFinite(recommendation) && recommendation > 0) return clamp(recommendation);
  const points = Number(player.competitionPoints ?? player.points ?? 0);
  const starter = Number(player.starter ?? 55);
  const form = Number(player.form ?? 55);
  return clamp(starter * 0.35 + form * 0.2 + Math.min(30, points * 2.1) + Number(player.biwengerValue || player.price || 0) / 1000000);
};

const offerSportCost = (offer) => {
  const player = operationPlayerData(offer);
  const amount = moneyAmount(offer.amount);
  const value = operationCurrentValue(offer);
  const overValue = amount - value;
  const quality = operationPlayerQuality(offer);
  const position = player.position || "MC";
  const positionCount = state.teamPlayers.filter((item) => item.position === position).length;
  const target = SQUAD_TARGETS[position] || 3;
  const scarcityPenalty = positionCount <= target ? 22 : (positionCount === target + 1 ? 10 : 0);
  const availabilityDiscount = ["injured", "suspended"].includes(player.health?.status || player.status) ? 22 : (player.health?.status === "doubtful" ? 10 : 0);
  const pricePremium = clamp(overValue / 180000, -18, 24);
  const amountRelief = clamp(amount / 850000, 0, 22);
  const cost = clamp(quality + scarcityPenalty - availabilityDiscount - pricePremium - amountRelief, 0, 120);
  return {
    cost,
    quality,
    overValue,
    position,
    positionCount,
    scarcityPenalty,
    label: cost <= 35 ? "coste bajo" : cost <= 62 ? "coste medio" : "coste alto"
  };
};

const chooseRecommendedOfferSet = (incoming, targetAmount) => {
  if (!incoming.length || targetAmount <= 0) return [];
  const decorated = bestIncomingOffersByPlayer(incoming)
    .map((offer) => ({ offer, metrics: offerSportCost(offer), amount: moneyAmount(offer.amount) }));
  if (decorated.length <= 14) {
    let best = null;
    const totalMasks = 1 << decorated.length;
    for (let mask = 1; mask < totalMasks; mask += 1) {
      const chosen = [];
      let amount = 0;
      let cost = 0;
      let quality = 0;
      for (let index = 0; index < decorated.length; index += 1) {
        if (!(mask & (1 << index))) continue;
        const item = decorated[index];
        chosen.push(item.offer);
        amount += item.amount;
        cost += item.metrics.cost;
        quality += item.metrics.quality;
      }
      if (amount < targetAmount) continue;
      const excess = amount - targetAmount;
      const rank = cost * 1000000 + excess * 0.002 + chosen.length * 250000 + quality * 1000;
      if (!best || rank < best.rank) best = { chosen, rank };
    }
    if (best) return best.chosen;
  }
  const greedy = decorated
    .sort((a, b) => (a.metrics.cost / Math.max(a.amount, 1)) - (b.metrics.cost / Math.max(b.amount, 1)));
  const chosen = [];
  let amount = 0;
  for (const item of greedy) {
    chosen.push(item.offer);
    amount += item.amount;
    if (amount >= targetAmount) break;
  }
  return amount >= targetAmount ? chosen : [];
};

const renderOfferSimulation = (incoming, myOffers) => {
  if (!incoming.length) return "";
  const validIds = new Set(incoming.map(offerIdKey));
  state.offerSimulation.selectedOfferIds = state.offerSimulation.selectedOfferIds.filter((id) => validIds.has(id));
  const selectedOffers = bestIncomingOffersByPlayer(incoming.filter((offer) => state.offerSimulation.selectedOfferIds.includes(offerIdKey(offer))));
  state.offerSimulation.selectedOfferIds = selectedOffers.map(offerIdKey);
  const selectedIds = new Set(state.offerSimulation.selectedOfferIds);
  const selectedAmount = selectedOffers.reduce((sum, offer) => sum + moneyAmount(offer.amount), 0);
  const committed = myOffers.reduce((sum, offer) => sum + moneyAmount(offer.amount), 0);
  const balance = Number(state.biwengerOperations?.finance?.balance ?? state.finance.balance);
  const maximumBid = Number(state.biwengerOperations?.finance?.maximumBid ?? state.finance.maximumBid);
  const simulatedBalance = Number.isFinite(balance) ? balance + selectedAmount : null;
  const simulatedProjected = Number.isFinite(balance) ? balance + selectedAmount - committed : null;
  const simulatedMaximumBid = Number.isFinite(maximumBid) ? maximumBid + selectedAmount : null;
  const incomingSummary = incomingOfferSummary(incoming);
  const roundReward = estimatedRoundReward();
  const simulatedRoundBalance = Number.isFinite(simulatedProjected) ? simulatedProjected + roundReward.amount : null;
  const adjustedBalance = Number.isFinite(balance) ? balance + roundReward.amount : balance;
  const targetAmount = Number.isFinite(adjustedBalance) ? Math.max(0, -adjustedBalance, -(adjustedBalance - committed)) : 0;
  const recommended = chooseRecommendedOfferSet(incoming, targetAmount);
  const recommendedIds = new Set(recommended.map(offerIdKey));
  const recommendedAmount = recommended.reduce((sum, offer) => sum + moneyAmount(offer.amount), 0);
  const selectedCost = selectedOffers.reduce((sum, offer) => sum + offerSportCost(offer).cost, 0);
  const recommendedCost = recommended.reduce((sum, offer) => sum + offerSportCost(offer).cost, 0);
  const recommendationText = targetAmount <= 0
    ? "Con saldo, pujas y jornada estimada no necesitas aceptar ofertas para evitar negativo. Si quieres generar margen, prioriza ofertas por encima de valor y coste deportivo bajo."
    : recommended.length
      ? `Propuesta: aceptar ${recommended.length} oferta${recommended.length === 1 ? "" : "s"} por ${formatFinanceMoney(recommendedAmount)}. Objetivo tras jornada: cubrir ${formatFinanceMoney(targetAmount)} con el menor coste deportivo estimado.`
      : `Ni aceptando las ofertas actuales se cubre el objetivo conservador tras jornada de ${formatFinanceMoney(targetAmount)}.`;

  return `
    <section class="offer-simulator">
      <div class="offer-simulator-header">
        <div>
          <p class="eyebrow">Simulador</p>
          <h4>¿Qué ofertas aceptar?</h4>
        </div>
        <div class="offer-simulator-actions">
          <button class="ghost-button offer-sim-recommend" type="button" ${recommended.length ? "" : "disabled"}>Usar propuesta</button>
          <button class="ghost-button offer-sim-clear" type="button" ${selectedOffers.length ? "" : "disabled"}>Limpiar</button>
        </div>
      </div>
      <div class="operation-metrics offer-simulation-metrics">
        <div><span>Total ofertas</span><strong>${incoming.length} · máximo aplicable ${formatFinanceMoney(incomingSummary.total)}</strong></div>
        <div class="${incomingSummary.balanceAfterAll < 0 ? "danger" : ""}"><span>Mejor por jugador</span><strong>${formatFinanceMoney(incomingSummary.balanceAfterAll)}</strong></div>
        <div><span>Seleccionado</span><strong>${formatFinanceMoney(selectedAmount)}</strong></div>
        <div class="${simulatedBalance < 0 ? "danger" : ""}"><span>Saldo simulado</span><strong>${formatFinanceMoney(simulatedBalance)}</strong></div>
        <div class="${simulatedProjected < 0 ? "danger" : ""}"><span>Saldo con pujas</span><strong>${formatFinanceMoney(simulatedProjected)}</strong></div>
        <div class="${simulatedRoundBalance < 0 ? "danger" : ""}"><span>Fin jornada sim.</span><strong>${formatFinanceMoney(simulatedRoundBalance)}</strong><small>${escapeHtml(renderRoundRewardDetail(roundReward, { compact: true }))}</small></div>
        <div><span>Puja max. si aceptas</span><strong>${formatFinanceMoney(simulatedMaximumBid)}</strong><small>Ahora ${formatFinanceMoney(maximumBid)}${selectedAmount > 0 ? ` · +${formatFinanceMoney(selectedAmount)}` : ""}</small></div>
      </div>
      <div class="offer-simulator-advice ${targetAmount > 0 && recommended.length ? "ready" : ""}">
        <strong>${recommendationText}</strong>
        <small>Coste deportivo selección: ${Math.round(selectedCost)} · propuesta: ${Math.round(recommendedCost)} · puja máxima estimada ${formatFinanceMoney(simulatedMaximumBid)}. Es una simulación: no acepta nada en Biwenger hasta que uses los botones de cada oferta.</small>
      </div>
      <div class="offer-simulation-list">
        ${incoming.map((offer) => {
          const id = offerIdKey(offer);
          const metrics = offerSportCost(offer);
          const selected = selectedIds.has(id);
          return `
            <label class="offer-simulation-row ${selected ? "selected" : ""} ${recommendedIds.has(id) ? "recommended" : ""}">
              <input class="offer-sim-checkbox" type="checkbox" value="${escapeHtml(id)}" ${selected ? "checked" : ""} />
              ${renderOperationIdentity(offer)}
              <span class="offer-simulation-copy">
                <small>${formatFinanceMoney(moneyAmount(offer.amount))} · ${metrics.overValue >= 0 ? "sobre valor" : "bajo valor"} ${formatSignedMoney(metrics.overValue)} · ${POSITION_NAMES[metrics.position] || metrics.position} · ${metrics.label}${recommendedIds.has(id) ? " · propuesta" : ""}</small>
              </span>
            </label>
          `;
        }).join("")}
      </div>
    </section>
  `;
};

const renderBiwengerOperations = () => {
  const bidsTarget = qs("#bid-center");
  const salesTarget = qs("#sales-center");
  const activityTarget = qs("#league-activity");
  if (!bidsTarget || !salesTarget || !activityTarget) {
    renderBidSaleAssistant();
    return;
  }
  const operations = state.biwengerOperations || {};
  if (["error", "partial"].includes(operations.status)) {
    const message = operations.status === "partial"
      ? "Biwenger ha entregado datos parciales; las pujas y ofertas no están confirmadas. Reintenta la actualización."
      : (operations.diagnostics?.error || "No se pudieron comprobar las pujas y ofertas. Reintenta la actualización.");
    bidsTarget.innerHTML = `<p class="muted-empty">${escapeHtml(message)}</p>`;
    salesTarget.innerHTML = `<p class="muted-empty">${escapeHtml(message)}</p>`;
    activityTarget.innerHTML = `<p class="muted-empty">${escapeHtml(message)}</p>`;
    renderBidSaleAssistant();
    return;
  }
  const offers = operations.offers || [];
  const myOffers = activeOwnBidOffers(offers);
  const incoming = activeIncomingOffers(offers);
  const committed = myOffers.reduce((sum, offer) => sum + moneyAmount(offer.amount), 0);
  const balance = Number(operations.finance?.balance ?? state.finance.balance);
  const future = Number.isFinite(balance) ? balance - committed : null;
  const incomingSummary = incomingOfferSummary(incoming);
  const roundReward = estimatedRoundReward();
  const futureWithRound = Number.isFinite(future) ? future + roundReward.amount : null;
  const futureWithAllOffersAndRound = Number.isFinite(balance)
    ? balance + incomingSummary.total - committed + roundReward.amount
    : null;

  bidsTarget.innerHTML = `
    <div class="operation-metrics">
      <div><span>Saldo actual</span><strong>${formatFinanceMoney(balance)}</strong></div>
      <div><span>Pujado</span><strong>${formatFinanceMoney(committed)}</strong></div>
      <div><span>Ofertas recibidas</span><strong>${incoming.length} · máximo aplicable ${formatFinanceMoney(incomingSummary.total)}</strong></div>
      <div class="${incomingSummary.balanceAfterAll < 0 ? "danger" : ""}"><span>Mejor por jugador</span><strong>${formatFinanceMoney(incomingSummary.balanceAfterAll)}</strong></div>
      <div class="${future < 0 ? "danger" : ""}"><span>Saldo si ganas todo</span><strong>${formatFinanceMoney(future)}</strong></div>
      <div><span>Recompensa jornada</span><strong>${formatFinanceMoney(roundReward.amount)}</strong><small>${escapeHtml(renderRoundRewardDetail(roundReward, { compact: true }))}</small></div>
      <div class="${futureWithRound < 0 ? "danger" : ""}"><span>Saldo fin jornada</span><strong>${formatFinanceMoney(futureWithRound)}</strong></div>
      <div class="${futureWithAllOffersAndRound < 0 ? "danger" : ""}"><span>Ofertas + jornada</span><strong>${formatFinanceMoney(futureWithAllOffersAndRound)}</strong><small>Mejor oferta por jugador y ganando pujas</small></div>
    </div>
    ${myOffers.length ? myOffers.map((offer) => `
      <form class="operation-row bid-edit-form" data-offer-id="${offer.offerId}" data-player-id="${offer.playerId}" data-owner-id="${offer.toId}">
        ${renderOperationIdentity(offer)}
        ${renderBidValueComparison(offer)}
        <input class="operation-amount currency-input" type="text" inputmode="numeric" value="${formatCurrencyInput(offer.amount)}" aria-label="Importe de puja" />
        ${Number(offer.offerId || 0) > 0
          ? `<button class="ghost-button" type="submit">Actualizar</button><button class="danger-button cancel-bid" type="button">Cancelar</button>`
          : `<span class="operation-readonly-note">Puja detectada. Gestionala desde Biwenger.</span>`}
      </form>
    `).join("") : `<p class="muted-empty">No tienes pujas activas.</p>`}
    ${renderOfferSimulation(incoming, myOffers)}
    ${incoming.length ? `<div class="operations-subheading"><strong>Ofertas recibidas</strong></div>${incoming.map((offer) => `
      <div class="operation-row" data-player-id="${offer.playerId}">
        ${renderOperationIdentity(offer)}
        <div class="operation-comparison">
          <span>${escapeHtml(offer.fromName || "Rival")} ofrece</span>
          <strong>${formatFinanceMoney(moneyAmount(offer.amount))}</strong>
          ${(() => {
            const amount = moneyAmount(offer.amount);
            const value = operationCurrentValue(offer);
            const diff = amount - value;
            return `<small>Valor actual ${formatFinanceMoney(value)} · <b class="${diff >= 0 ? "positive" : "negative"}">${diff > 0 ? `Sobre valor ${formatFinanceMoney(diff)}` : (diff < 0 ? `Bajo valor ${formatFinanceMoney(Math.abs(diff))}` : "Igual al valor")}</b></small>`;
          })()}
        </div>
        <label class="offer-row-sim"><input class="offer-sim-checkbox" type="checkbox" value="${escapeHtml(offerIdKey(offer))}" ${state.offerSimulation.selectedOfferIds.includes(offerIdKey(offer)) ? "checked" : ""} /> Simular</label>
        <button class="ghost-button offer-response" type="button" data-offer-id="${offer.offerId}" data-offer-player-id="${offer.playerId || 0}" data-offer-from-id="${offer.fromId || 0}" data-offer-amount="${moneyAmount(offer.amount)}" data-status="accepted">Aceptar</button>
        <button class="danger-button offer-response" type="button" data-offer-id="${offer.offerId}" data-offer-player-id="${offer.playerId || 0}" data-offer-from-id="${offer.fromId || 0}" data-offer-amount="${moneyAmount(offer.amount)}" data-status="rejected">Rechazar</button>
      </div>
    `).join("")}` : ""}
  `;

  const sales = operations.sales || [];
  const soldIds = new Set(sales.map((sale) => Number(sale.playerId)));
  const availableToSell = state.teamPlayers.filter((player) => Number(player.biwengerPlayerId || 0) > 0 && !soldIds.has(Number(player.biwengerPlayerId)));
  salesTarget.innerHTML = `
    ${sales.length ? sales.map((sale) => `
      <div class="operation-row">
        ${renderOperationIdentity(sale)}
        <div class="operation-comparison" title="Precio solicitado leído de Biwenger (${escapeHtml(sale.priceSource || "price")})"><span>Precio de venta</span><strong>${formatFinanceMoney(saleListingPrice(sale))}</strong><small>Valor ${formatFinanceMoney(sale.value)} · <b class="${saleListingPrice(sale) - sale.value >= 0 ? "positive" : "negative"}">${formatSignedMoney(saleListingPrice(sale) - sale.value)}</b></small></div>
        <button class="danger-button remove-sale" type="button" data-player-id="${sale.playerId}">Retirar</button>
      </div>
    `).join("") : `<p class="muted-empty">No tienes jugadores puestos a la venta.</p>`}
    ${availableToSell.length ? `
      <div class="operations-subheading"><strong>Poner a la venta</strong></div>
      ${availableToSell.map((player) => {
        const officialValue = teamPlayerBiwengerValue(player);
        return `
        <form class="operation-row sale-form" data-player-id="${player.biwengerPlayerId}">
          ${renderOperationIdentity({ playerId: player.biwengerPlayerId, playerName: player.name, value: officialValue })}
          <div class="operation-value"><span>Valor Biwenger</span><strong>${formatFinanceMoney(officialValue)}</strong></div>
          <input class="operation-amount currency-input" type="text" inputmode="numeric" value="${formatCurrencyInput(officialValue)}" aria-label="Precio de venta" />
          <button class="ghost-button" type="submit">Vender</button>
        </form>
      `; }).join("")}
    ` : ""}
  `;

  const activity = operations.activity || [];
  activityTarget.innerHTML = activity.length
    ? activity.map(renderLeagueActivityEntry).join("")
    : `<p class="muted-empty">Biwenger no expone actividad visible para esta liga.</p>`;
  bindCurrencyInputs(bidsTarget);
  bindCurrencyInputs(salesTarget);

  bidsTarget.querySelectorAll(".bid-edit-form").forEach((form) => form.addEventListener("submit", async (event) => {
    event.preventDefault();
    try {
      const amount = parseCurrencyInput(form.querySelector(".operation-amount").value);
      if (amount <= 0) throw new Error("Introduce un importe de puja valido.");
      await biwengerOperation("/api/biwenger/bid-update", {
        offerId: Number(form.dataset.offerId),
        playerId: Number(form.dataset.playerId),
        toUserId: Number(form.dataset.ownerId),
        amount
      }, `Puja actualizada a ${formatFinanceMoney(amount)}.`);
    } catch (error) { setLeagueOperationStatus(error.message, "error"); }
  }));
  bidsTarget.querySelectorAll(".cancel-bid").forEach((button) => button.addEventListener("click", async () => {
    try { await biwengerOperation("/api/biwenger/bid-cancel", { offerId: Number(button.closest("form").dataset.offerId) }, "Puja cancelada correctamente."); }
    catch (error) { setLeagueOperationStatus(error.message, "error"); }
  }));
  bidsTarget.querySelectorAll(".offer-response").forEach((button) => button.addEventListener("click", async () => {
    try {
      await biwengerOperation("/api/biwenger/offer-status", {
        offerId: Number(button.dataset.offerId),
        playerId: Number(button.dataset.offerPlayerId || 0),
        fromId: Number(button.dataset.offerFromId || 0),
        amount: Number(button.dataset.offerAmount || 0),
        status: button.dataset.status
      }, button.dataset.status === "accepted" ? "Oferta aceptada correctamente. Puja maxima y saldo actualizados." : "Oferta rechazada correctamente.");
      if (button.dataset.status === "accepted") {
        await refreshBiwengerStatus("Oferta aceptada. Finanzas sincronizadas con Biwenger.");
        renderFinance();
        renderTable();
      }
    }
    catch (error) { setLeagueOperationStatus(error.message, "error"); }
  }));
  bidsTarget.querySelectorAll(".offer-sim-checkbox").forEach((checkbox) => checkbox.addEventListener("change", () => {
    const selected = new Set(state.offerSimulation.selectedOfferIds);
    if (checkbox.checked) {
      const selectedOffer = incoming.find((offer) => offerIdKey(offer) === checkbox.value);
      const playerKey = selectedOffer ? incomingOfferPlayerKey(selectedOffer) : "";
      if (playerKey) incoming.forEach((offer) => {
        if (incomingOfferPlayerKey(offer) === playerKey) selected.delete(offerIdKey(offer));
      });
      selected.add(checkbox.value);
    }
    else selected.delete(checkbox.value);
    state.offerSimulation.selectedOfferIds = [...selected];
    renderBiwengerOperations();
  }));
  bidsTarget.querySelector(".offer-sim-recommend")?.addEventListener("click", () => {
    const incomingNow = activeIncomingOffers(state.biwengerOperations?.offers || []);
    const myOffersNow = activeOwnBidOffers(state.biwengerOperations?.offers || []);
    const balance = Number(state.biwengerOperations?.finance?.balance ?? state.finance.balance);
    const committed = myOffersNow.reduce((sum, offer) => sum + moneyAmount(offer.amount), 0);
    const reward = estimatedRoundReward().amount;
    const targetAmount = Number.isFinite(balance) ? Math.max(0, -(balance + reward), -(balance + reward - committed)) : 0;
    state.offerSimulation.selectedOfferIds = chooseRecommendedOfferSet(incomingNow, targetAmount).map(offerIdKey);
    renderBiwengerOperations();
  });
  bidsTarget.querySelector(".offer-sim-clear")?.addEventListener("click", () => {
  state.offerSimulation.selectedOfferIds = [];
    renderBiwengerOperations();
  });
  salesTarget.querySelectorAll(".sale-form").forEach((form) => form.addEventListener("submit", async (event) => {
    event.preventDefault();
    try {
      const price = parseCurrencyInput(form.querySelector(".operation-amount").value);
      if (price <= 0) throw new Error("Introduce un precio de venta valido.");
      await biwengerOperation("/api/biwenger/sale", { playerId: Number(form.dataset.playerId), price }, `Jugador puesto a la venta por ${formatFinanceMoney(price)}.`);
    } catch (error) { setLeagueOperationStatus(error.message, "error"); }
  }));
  salesTarget.querySelectorAll(".remove-sale").forEach((button) => button.addEventListener("click", async () => {
    try { await biwengerOperation("/api/biwenger/sale-remove", { playerId: Number(button.dataset.playerId) }, "Jugador retirado del mercado."); }
    catch (error) { setLeagueOperationStatus(error.message, "error"); }
  }));
  renderBidSaleAssistant();
};

const loadBiwengerOperations = async (showFeedback = true, { signal = null } = {}) => {
  if (isFantasyLeague() || !state.biwenger.connected) return false;
  const scope = leagueCenterScope();
  const { leagueId } = scope;
  const isCurrent = () => scope.isCurrent() && !signal?.aborted;
  if (!leagueId) return false;
  if (showFeedback) setLeagueOperationStatus("Actualizando datos operativos desde Biwenger...", "busy");
  try {
    const response = await apiFetch(`/api/biwenger/operations?leagueId=${leagueId}`, { signal });
    const payload = await response.json().catch(() => ({}));
    if (!isCurrent()) return false;
    if (!response.ok) throw new Error(operationalErrorMessage(response.status, payload));
    if (!leaguePayloadMatches(payload, leagueId)) throw new Error("Biwenger ha devuelto los datos operativos de otra liga.");
    if (!Array.isArray(payload.offers) || !Array.isArray(payload.sales) || !payload.diagnostics || !["complete", "partial", "empty"].includes(payload.status)) {
      throw new Error("Biwenger ha devuelto un formato de datos incompleto. Se conservan los últimos datos.");
    }
    if (signal && payload.status === "partial") {
      setLeagueOperationStatus("Biwenger ha devuelto pujas y ventas parciales. Se conservan los últimos datos guardados.", "error");
      return payload;
    }
    if (payload.status === "partial" && state.biwengerOperations) {
      payload.offers = payload.diagnostics.stages?.offers === "error" && payload.diagnostics.stages?.owner === "error"
        ? state.biwengerOperations.offers : payload.offers;
      payload.sales = payload.diagnostics.stages?.market === "error" ? state.biwengerOperations.sales : payload.sales;
    }
    applyBiwengerOperations(payload);
    if (showFeedback) {
      const diagnostics = payload.diagnostics || {};
      const summary = Number.isFinite(diagnostics.ownBids)
        ? ` ${diagnostics.ownBids} pujas propias, ${diagnostics.receivedOffers} ofertas recibidas, ${diagnostics.sales} ventas y ${diagnostics.visibleBidCounts || 0} contadores rivales visibles.`
        : "";
      setLeagueOperationStatus(`${payload.status === "partial" ? "Datos parciales de Biwenger" : "Centro operativo actualizado"}.${summary}`, payload.status === "partial" ? "error" : "ready");
    }
    return payload;
  } catch (error) {
    if (!isCurrent()) return false;
    const hadSavedOperations = Boolean(state.biwengerOperations);
    const message = friendlyBiwengerError(error, "No se pudo actualizar el centro operativo.");
    if (signal && hadSavedOperations) {
      setLeagueOperationStatus(message, "error");
      return false;
    }
    state.biwengerOperations = {
      ...(state.biwengerOperations || {}),
      status: "error",
      stale: true,
      diagnostics: { ...(state.biwengerOperations?.diagnostics || {}), refreshFailed: true, error: error.message || "operations-error" }
    };
    renderFinance();
    renderBidSaleAssistant();
    if (!hadSavedOperations) qs("#bid-center").innerHTML = `<p class="muted-empty">${escapeHtml(message)}</p>`;
    setLeagueOperationStatus(message, "error");
    return false;
  }
};

const biwengerLogout = async () => {
  setBiwengerBusy(true, "Cerrando");
  try {
    await apiFetch("/api/biwenger/logout", { method: "POST" });
    if (window.RadarLocalFirst) await window.RadarLocalFirst.removeSecure(BIWENGER_SESSION_KEY).catch(() => null);
    state.biwenger.connected = false;
    state.biwenger.userName = "";
    state.biwenger.leagueName = "";
    state.biwenger.competition = "";
    const passwordInput = qs("#biwenger-password");
    if (passwordInput) passwordInput.value = "";
    applyBiwengerSession({ connected: false });
    setBiwengerStatus("Sesion de Biwenger cerrada.", "ready");
  } catch (error) {
    setBiwengerStatus(error.message || "No se pudo cerrar la sesion de Biwenger.", "error");
  } finally {
    setBiwengerBusy(false);
  }
};

let leagueOverviewRequest = null;
let rivalTeamRequest = null;

const resetRivalTeam = () => {
  rivalTeamRequest = null;
  state.rivalTeam = null;
  const intelligence = qs("#rival-intelligence");
  if (intelligence) intelligence.innerHTML = "";
  const roster = qs("#rival-team");
  if (roster) roster.innerHTML = '<p class="muted-empty">Selecciona un rival para consultar su plantilla visible.</p>';
};

const resetLeagueCenter = () => {
  state.biwengerOperations = null;
  state.fixtureLoadError = "";
  state.liveRound = null;
  state.liveRoundDebug = null;
  state.liveRoundFetchedAt = 0;
  state.liveRoundLoading = null;
  state.currentRoundPoints = null;
  state.currentRoundPointsFetchedAt = 0;
  state.currentRoundPointsLoading = null;
  state.selectedLiveRoundUserId = null;
  state.rivalProfiles = {};
  const rivalSelect = qs("#rival-select");
  if (rivalSelect) rivalSelect.value = "";
  resetRivalTeam();
  renderLeagueOverview();
  renderLeagueFixtures();
  renderLiveRound();
  renderBiwengerOperations();
  setLeagueOperationStatus("Centro de liga listo.");
};

const renderLeagueOverview = () => {
  const standings = qs("#league-standings");
  const summary = qs("#league-standings-summary");
  const rivalSelect = qs("#rival-select");
  if (!standings || !rivalSelect) return;
  const rows = (state.leagueOverview?.standings || [])
    .slice()
    .sort((a, b) =>
      Number(b.points || 0) - Number(a.points || 0)
      || Number(a.position || 999) - Number(b.position || 999)
      || Number(b.teamValue || 0) - Number(a.teamValue || 0)
      || String(a.name || "").localeCompare(String(b.name || ""), "es")
    )
    .map((row, index) => ({ ...row, position: index + 1 }));
  const leader = rows[0] || null;
  const myRow = rows.find((row) => row.isMe) || null;
  const updatedAt = state.leagueOverview?.updatedAt ? formatActivityDate(state.leagueOverview.updatedAt) : "";
  const leagueVisual = activeLeagueVisual();
  const fantasy = isFantasyLeague();
  if (summary) {
    summary.innerHTML = rows.length ? `
      <div class="league-summary-brand">
        ${renderEntityAvatar({ name: leagueVisual.name, icon: leagueVisual.icon, cover: leagueVisual.iconFallback }, "lg")}
        <span>Liga activa</span>
        <strong>${escapeHtml(leagueVisual.name)}</strong>
        <small>${leagueVisual.icon ? "Icono Biwenger" : "Icono local"}</small>
      </div>
      <div>
        <span>Líder</span>
        <strong>${escapeHtml(leader?.name || "S/D")}</strong>
        <small>${Number(leader?.points || 0).toLocaleString("es-ES")} pts</small>
      </div>
      <div class="${myRow ? "is-me" : ""}">
        <span>Tu posición</span>
        <strong>${myRow ? `#${myRow.position}` : "S/D"}</strong>
        <small>${myRow ? `${Number(myRow.points || 0).toLocaleString("es-ES")} pts${leader && !myRow.isMe ? ` · a ${Number(leader.points || 0) - Number(myRow.points || 0)} del líder` : ""}` : "No localizado"}</small>
      </div>
      <div>
        <span>Participantes</span>
        <strong>${rows.length}</strong>
        <small>${updatedAt ? `Actualizado ${updatedAt}` : "Datos Biwenger"}</small>
      </div>
    ` : "";
  }
  const emptyMessage = state.leagueOverview
    ? "Biwenger no ha devuelto una clasificación visible."
    : state.biwenger.authenticated && Number(activeLeague()?.biwengerLeagueId || 0) > 0
      ? "Clasificación pendiente de cargar."
      : "Conecta Biwenger para cargar la clasificación.";
  standings.innerHTML = rows.length ? rows.map((row) => `
    <button class="standing-row ${row.isMe ? "is-me" : ""}" type="button" data-standing-action="${row.isMe ? "team" : "rival"}" data-rival-id="${row.isMe ? "" : row.userId}">
      <strong class="standing-rank">#${row.position}</strong>
      ${renderEntityAvatar(row, "sm standing-avatar")}
      <span class="standing-main">
        <b>${escapeHtml(row.name)}${row.isMe ? " (tú)" : ""}</b>
        ${fantasy ? "" : `<small>
          ${Number.isFinite(Number(row.teamValue)) && Number(row.teamValue) > 0 ? `Valor ${formatFinanceMoney(Number(row.teamValue))}` : "Valor oculto"}
          ${Number.isFinite(Number(row.cash)) ? ` · Caja ${formatFinanceMoney(Number(row.cash))}` : ""}
          ${Number.isFinite(Number(row.dailyIncrease)) && Number(row.dailyIncrease) !== 0 ? ` · Reval. ${formatFinanceMoney(Number(row.dailyIncrease))}` : ""}
        </small>`}
      </span>
      <span class="standing-points">
        <b>${Number(row.points || 0).toLocaleString("es-ES")} pts</b>
        <small>${leader && row.userId !== leader.userId ? `-${Math.max(0, Number(leader.points || 0) - Number(row.points || 0)).toLocaleString("es-ES")} pts` : "Líder"}</small>
      </span>
      <span class="standing-action">${row.isMe ? "Tu equipo" : "Ver rival"}</span>
    </button>
  `).join("") : `<p class="muted-empty">${emptyMessage}</p>`;
  const selectedRival = rivalSelect.value;
  rivalSelect.innerHTML = `<option value="">Selecciona un rival</option>${rows.filter((rival) => !rival.isMe).map((rival) =>
    `<option value="${rival.userId}">${escapeHtml(rival.name)}</option>`
  ).join("")}`;
  if (rows.some((row) => !row.isMe && String(row.userId) === selectedRival)) rivalSelect.value = selectedRival;
  else if (selectedRival) resetRivalTeam();
  standings.querySelectorAll("[data-standing-action]").forEach((button) => {
    button.addEventListener("click", () => {
      if (button.dataset.standingAction === "team") {
        openView("team");
        if (state.biwenger.connected) loadBiwengerOperations(false);
        return;
      }
      if (!button.dataset.rivalId) return;
      rivalSelect.value = button.dataset.rivalId;
      openLeaguePanel("rivals");
      loadRivalTeam(button.dataset.rivalId);
    });
  });
};

const renderLeagueFixtures = () => {
  const target = qs("#league-fixtures");
  if (!target) return;
  const payload = filterFixturePayloadByCompetition(state.leagueFixtures);
  const events = (payload?.events || []).filter((event) => fixtureIsUpcoming(event));
  if (!events.length) {
    target.innerHTML = `<p class="muted-empty">${escapeHtml(state.fixtureLoadError || "No hay próximos partidos confirmados para la jornada actual.")}</p>`;
    renderLiveLeagueFixtures();
    return;
  }
  const now = Date.now();
  const visibleEvents = events.filter((event) => Number(event.timestamp || 0) * 1000 >= now - (36 * 60 * 60 * 1000));
  const videoCount = visibleEvents.filter((event) => event.videoUrl || event.videoEmbedUrl).length;
  const groupedEvents = visibleEvents.reduce((groups, event) => {
    const label = event.round || "Jornada actual";
    (groups[label] ||= []).push(event);
    return groups;
  }, {});
  target.innerHTML = `
    <div class="fixtures-heading">
      <strong>${escapeHtml(payload.competition || "Competicion")}</strong>
      ${payload.stale ? `<span>Datos obsoletos · ${escapeHtml(state.fixtureLoadError || "pendiente de actualización")}</span>` : ""}
      <span>${visibleEvents.length} partidos actuales y próximos · ${videoCount} vídeos disponibles</span>
      ${payload.playerCoverage?.total ? `<span>${payload.playerCoverage.covered}/${payload.playerCoverage.total} jugadores con próximo rival${payload.coverageStatus === "partial" ? ` · Pendiente de enlazar: ${escapeHtml((payload.playerCoverage.unmatchedTeams || []).slice(0, 3).join(", "))}${(payload.playerCoverage.unmatchedTeams || []).length > 3 ? ` y ${(payload.playerCoverage.unmatchedTeams || []).length - 3} más` : ""}` : ""}</span>` : ""}
    </div>
    ${Object.entries(groupedEvents).map(([round, roundEvents]) => `
      <section class="fixture-round-group">
        <h4>${escapeHtml(round)}</h4>
        ${roundEvents.map((event) => {
      const date = new Date(Number(event.timestamp || 0) * 1000);
      const dateText = Number.isNaN(date.getTime()) ? "" : date.toLocaleDateString("es-ES", { weekday: "short", day: "2-digit", month: "2-digit", timeZone: "Europe/Madrid" });
      const timeText = Number.isNaN(date.getTime()) ? "" : date.toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Madrid" });
      const hasScore = Number.isFinite(event.homeScore) && Number.isFinite(event.awayScore);
      return `
        <article class="fixture-row ${hasScore ? "finished" : ""}">
          <div class="fixture-date"><strong>${escapeHtml(dateText)}</strong><span>${escapeHtml(timeText)}</span></div>
          <div class="fixture-team home"><strong>${escapeHtml(event.home?.name || "Local")}</strong>${event.home?.image ? `<img src="${escapeHtml(event.home.image)}" alt="" loading="lazy" />` : ""}</div>
          <div class="fixture-score">${hasScore ? `<strong>${event.homeScore} - ${event.awayScore}</strong>` : `<strong>${escapeHtml(event.statusText || "Próximo")}</strong>`}</div>
          <div class="fixture-team away">${event.away?.image ? `<img src="${escapeHtml(event.away.image)}" alt="" loading="lazy" />` : ""}<strong>${escapeHtml(event.away?.name || "Visitante")}</strong></div>
          <div class="fixture-actions">
            ${event.sofascoreUrl || event.feeberseUrl || event.detailUrl ? `<a class="ghost-button fixture-link" href="${escapeHtml(event.sofascoreUrl || event.feeberseUrl || event.detailUrl)}" target="_blank" rel="noopener">${event.sofascoreUrl ? "SofaScore" : (event.feeberseUrl ? "Feeberse" : "Ver partido")}</a>` : ""}
            ${event.videoEmbedUrl
              ? `<button class="ghost-button fixture-link video play-fixture-video" type="button" data-video-url="${escapeHtml(event.videoEmbedUrl)}" data-video-title="${escapeHtml(event.videoTitle || `${event.home?.name || "Local"} - ${event.away?.name || "Visitante"}`)}">Ver vídeo</button>`
              : (event.videoUrl
                ? `<a class="ghost-button fixture-link video" href="${escapeHtml(event.videoUrl)}" target="_blank" rel="noopener">Ver vídeo</a>`
                : `<button class="ghost-button fixture-link video pending open-videos-view" type="button">Vídeos</button>`)}
            <button class="ghost-button fixture-link live-search" type="button" data-home="${escapeHtml(event.home?.name || "Local")}" data-away="${escapeHtml(event.away?.name || "Visitante")}" data-date="${escapeHtml(dateText)}" data-time="${escapeHtml(timeText)}">Buscar directo</button>
          </div>
        </article>
      `;
        }).join("")}
      </section>
    `).join("")}
  `;
  bindFixtureActions(target);
  renderLiveLeagueFixtures();
};

const bindFixtureActions = (target) => {
  if (!target) return;
  target.querySelectorAll(".play-fixture-video").forEach((button) => button.addEventListener("click", () => {
    openFixtureVideo(button.dataset.videoUrl, button.dataset.videoTitle || "Resumen del partido");
  }));
  target.querySelectorAll(".open-videos-view").forEach((button) => button.addEventListener("click", () => openView("videos")));
  target.querySelectorAll(".fixture-link.live-search").forEach((button) => button.addEventListener("click", () => {
    openFixtureLiveSearch({
      home: button.dataset.home || "Local",
      away: button.dataset.away || "Visitante",
      date: button.dataset.date || "",
      time: button.dataset.time || ""
    });
  }));
};

const isWorldCupLeague = () => state.competition === "worldcup"
  || /world|mundial|copa del mundo|selecciones/i.test(String(state.biwenger.competition || ""));

const updateLiveViewForLeague = () => {
  const worldCup = isWorldCupLeague();
  const label = worldCup ? "Mundial en vivo" : "La liga en vivo";
  const navLabel = qs("#live-view-nav-label");
  const view = qs("#videos-view");
  const worldCupPanel = qs("#worldcup-live-panel");
  const leaguePanel = qs("#league-live-panel");
  if (navLabel) navLabel.textContent = label;
  if (view) view.setAttribute("aria-label", label);
  if (worldCupPanel) worldCupPanel.hidden = !worldCup;
  if (leaguePanel) leaguePanel.hidden = worldCup;
  if (worldCup) initScorebatWidget();
  else renderLiveLeagueFixtures();
  if (isViewActive("videos")) updateTopbarForView("videos");
};

const renderLiveLeagueFixtures = () => {
  if (isWorldCupLeague()) return;
  const target = qs("#live-league-fixtures");
  if (!target) return;
  const source = qs("#league-fixtures");
  const rawCompetitionName = String(state.leagueFixtures?.competition || state.biwenger.competition || activeLeagueName() || "la competición");
  const competitionKey = normalize(rawCompetitionName);
  const competitionName = competitionKey === "la liga" || competitionKey === "laliga"
    ? "LaLiga"
    : rawCompetitionName.replace(/[-_]+/g, " ").replace(/\b\p{L}/gu, (letter) => letter.toUpperCase());
  const title = qs("#league-live-title");
  const note = qs("#league-live-note");
  if (title) title.textContent = `${competitionName} en vivo`;
  if (note) note.textContent = `Partidos actuales y próximos de ${competitionName}, según la competición de la liga Biwenger seleccionada.`;
  if (!state.leagueFixtures?.events?.length) {
    target.innerHTML = `<p class="muted-empty">Todavía no hay partidos cargados para ${escapeHtml(competitionName)}.</p>`;
    return;
  }
  if (source) {
    target.innerHTML = source.innerHTML;
    bindFixtureActions(target);
  }
};

const openFixtureVideo = (url, title = "Resumen del partido") => {
  if (!url) {
    openView("videos");
    return;
  }
  const modal = qs("#fixture-video-modal");
  const frame = qs("#fixture-video-frame");
  const titleEl = qs("#fixture-video-title");
  const eyebrow = qs("#fixture-video-eyebrow");
  const external = qs("#fixture-video-external");
  if (!modal || !frame) {
    window.open(url, "_blank", "noopener");
    return;
  }
  if (titleEl) titleEl.textContent = title || "Resumen del partido";
  if (eyebrow) eyebrow.textContent = "Video resumen";
  frame.removeAttribute("srcdoc");
  frame.src = url;
  if (external) {
    external.href = url;
    external.textContent = "Abrir fuera";
  }
  modal.classList.remove("live-search-mode");
  modal.hidden = false;
  document.body.classList.add("modal-open");
};

const fixtureLiveSearchSources = ({ home, away }) => {
  const teams = `${home} ${away}`.replace(/\s+/g, " ").trim();
  const liveQuery = `${teams} en directo oficial fútbol`;
  const highlightQuery = `${teams} live official football`;
  return [
    {
      label: "YouTube directo",
      description: "Busca directos y canales oficiales relacionados con el partido.",
      url: `https://www.youtube.com/results?search_query=${encodeURIComponent(liveQuery)}`
    },
    {
      label: "YouTube oficial",
      description: "Consulta resultados con foco en fuentes oficiales y emisiones verificadas.",
      url: `https://www.youtube.com/results?search_query=${encodeURIComponent(`${highlightQuery} official live`)}`
    },
    {
      label: "Vimeo",
      description: "Alternativa para vídeos publicados o retransmisiones autorizadas.",
      url: `https://vimeo.com/search?q=${encodeURIComponent(liveQuery)}`
    },
    {
      label: "Twitch",
      description: "Busca canales en directo relacionados con el encuentro.",
      url: `https://www.twitch.tv/search?term=${encodeURIComponent(liveQuery)}`
    }
  ];
};

const fixtureLiveSearchHtml = (fixture) => {
  const title = `${fixture.home} - ${fixture.away}`;
  const sources = fixtureLiveSearchSources(fixture);
  return `<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <style>
    :root { color-scheme: dark; font-family: Inter, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; background: #061f21; color: #effffb; }
    body { margin: 0; padding: 22px; background: radial-gradient(circle at top left, rgba(37,201,197,.18), transparent 34%), #061f21; }
    main { display: grid; gap: 16px; max-width: 920px; margin: 0 auto; }
    h1 { margin: 0; font-size: clamp(22px, 5vw, 34px); color: #fff3c4; }
    p { margin: 0; color: #b9d3d0; line-height: 1.45; }
    .match { display: grid; gap: 6px; padding: 16px; border: 1px solid rgba(255,190,63,.28); border-radius: 12px; background: rgba(255,255,255,.055); }
    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 12px; }
    a { display: grid; gap: 8px; min-height: 112px; padding: 14px; border: 1px solid rgba(37,201,197,.34); border-radius: 12px; color: #effffb; text-decoration: none; background: rgba(2, 35, 38, .76); }
    a:hover { border-color: rgba(255,190,63,.72); transform: translateY(-1px); }
    b { color: #80fff2; font-size: 15px; }
    small { color: #bdd9d6; line-height: 1.35; }
    .note { padding: 12px 14px; border-left: 4px solid #ffbe3f; border-radius: 8px; background: rgba(255,190,63,.1); color: #ffe8aa; }
  </style>
</head>
<body>
  <main>
    <section class="match">
      <p>Buscar retransmisiones o vídeos autorizados</p>
      <h1>${escapeHtml(title)}</h1>
      <p>${escapeHtml([fixture.date, fixture.time].filter(Boolean).join(" · "))}</p>
    </section>
    <p class="note">YouTube, Vimeo y Twitch suelen bloquear sus resultados dentro de iframes. Por eso estos accesos abren la búsqueda fuera del popup. Revisa siempre que la fuente sea oficial o autorizada.</p>
    <section class="grid">
      ${sources.map((source) => `
        <a href="${escapeHtml(source.url)}" target="_blank" rel="noopener">
          <b>${escapeHtml(source.label)}</b>
          <small>${escapeHtml(source.description)}</small>
        </a>
      `).join("")}
    </section>
  </main>
</body>
</html>`;
};

const openFixtureLiveSearch = (fixture) => {
  const modal = qs("#fixture-video-modal");
  const frame = qs("#fixture-video-frame");
  const titleEl = qs("#fixture-video-title");
  const eyebrow = qs("#fixture-video-eyebrow");
  const external = qs("#fixture-video-external");
  const sources = fixtureLiveSearchSources(fixture);
  if (!modal || !frame) {
    window.open(sources[0]?.url || "https://www.youtube.com/", "_blank", "noopener");
    return;
  }
  if (titleEl) titleEl.textContent = `${fixture.home} - ${fixture.away}`;
  if (eyebrow) eyebrow.textContent = "Buscar directo";
  if (external) {
    external.href = sources[0]?.url || "https://www.youtube.com/";
    external.textContent = "Abrir YouTube";
  }
  frame.src = "about:blank";
  frame.srcdoc = fixtureLiveSearchHtml(fixture);
  modal.classList.add("live-search-mode");
  modal.hidden = false;
  document.body.classList.add("modal-open");
};

const closeFixtureVideo = () => {
  const modal = qs("#fixture-video-modal");
  const frame = qs("#fixture-video-frame");
  const eyebrow = qs("#fixture-video-eyebrow");
  const external = qs("#fixture-video-external");
  if (frame) {
    frame.removeAttribute("srcdoc");
    frame.src = "about:blank";
  }
  if (eyebrow) eyebrow.textContent = "Video resumen";
  if (external) {
    external.href = "https://www.scorebat.com/";
    external.textContent = "Abrir fuera";
  }
  if (modal) {
    modal.hidden = true;
    modal.classList.remove("live-search-mode");
  }
  document.body.classList.remove("modal-open");
};

const initScorebatWidget = () => {
  const frame = qs("#scorebat-worldcup-frame");
  if (!frame || !isWorldCupLeague() || frame.src !== "about:blank") return;
  const fallback = "https://www.scorebat.com/embed/league/fifa-world-cup/?pref=%7B%22nomaxwidth%22%3Atrue%2C%22language%22%3A%22es%22%7D";
  frame.src = APP_CONFIG.scorebatWorldCupEmbedUrl || fallback;
};

const closeRecentFormPopover = () => {
  const popover = qs("#recent-form-popover");
  if (!popover) return;
  popover.hidden = true;
  popover.innerHTML = "";
};

const renderRecentPopoverRow = (row) => {
  const type = row.startsWith("↑") ? "in" : (row.startsWith("↓") ? "out" : "");
  const contribution = (goals, assists) => {
    const goalCount = Number(goals);
    const goalText = goals === undefined ? "" : goals === "sin dato" ? "Goles: sin dato" : goals === "0" ? "Goles: 0" : goalCount <= 4 ? `Goles: ${"⚽".repeat(goalCount)}` : `Goles: ⚽ × ${goalCount}`;
    const assistText = assists === undefined ? "" : assists === "sin dato" ? `${goals === undefined ? "" : " · "}Asistencias: sin dato` : `${goals === undefined ? "" : " · "}👟 ${assists}`;
    const label = `${goals === undefined ? "" : goals === "sin dato" ? "Goles: sin dato" : `${goals} goles`}${assists === undefined ? "" : assists === "sin dato" ? ", asistencias: sin dato" : `, ${assists} asistencias`}`;
    return `<span class="recent-contributions" aria-label="${escapeHtml(label)}" title="${escapeHtml(label)}">${goalText}${assistText}</span>`;
  };
  const safe = escapeHtml(row).replace(/Goles: (\d+|sin dato)(?: · Asistencias: (\d+|sin dato))?|Asistencias: (\d+|sin dato)/g,
    (_, goals, assists, soloAssists) => soloAssists === undefined ? contribution(goals, assists) : contribution(undefined, soloAssists));
  return `<span class="${type ? `sub-minute ${type}` : ""}">${safe}</span>`;
};

const openRecentFormPopover = (button) => {
  const popover = qs("#recent-form-popover");
  if (!popover) return;
  let detail = null;
  try {
    detail = JSON.parse(decodeURIComponent(button.dataset.recentDetail || ""));
  } catch (error) {
    detail = { title: "Detalle", rows: [button.getAttribute("title") || "Sin dato"] };
  }
  const rect = button.getBoundingClientRect();
  popover.innerHTML = `
    <strong>${escapeHtml(detail.title || "Detalle")}</strong>
    <div>${(detail.rows || []).map(renderRecentPopoverRow).join("")}</div>
  `;
  popover.dataset.recentMatchKey = button.dataset.recentMatchKey || "";
  popover.hidden = false;
  const popoverRect = popover.getBoundingClientRect();
  const left = Math.min(window.innerWidth - popoverRect.width - 10, Math.max(10, rect.left + rect.width / 2 - popoverRect.width / 2));
  const top = Math.min(window.innerHeight - popoverRect.height - 10, Math.max(10, rect.bottom + 10));
  popover.style.left = `${left}px`;
  popover.style.top = `${top}px`;
  hydrateRecentFormButton(button);
};

const recentPlayerKey = (player) => {
  const context = activeFixtureContext();
  return [state.activeLeagueId, context.biwengerLeagueId, context.exactCompetitionSlug,
    state.auth.user?.id || "", state.biwenger.contextGeneration, state.biwenger.scoreId, player?.biwengerPlayerId || player?.id || normalize(player?.name || ""),
    "biwenger-player-history-v1"].join(":");
};

const recentHistoryQueue = [];
const recentHistoryQueued = new Set();
let recentHistoryRunning = 0;
const preloadRecentHistory = (player) => {
  if (!player?.biwengerPlayerId || !canUseApi()) return;
  const key = recentPlayerKey(player);
  if (player.sourceSummary?.biwengerHistoryContext === key && player.sourceSummary?.biwengerHistoryFetchedAt > Date.now() - 600000) return;
  const cached = state.recentDetailsCache[key];
  if (cached?.expiresAt > Date.now() && cached.payload) {
    applyRecentDetailsToPlayer(player, cached.payload);
    rerenderRecentFormForPlayer(player);
    return;
  }
  if (recentHistoryQueued.has(key) || cached?.pending || cached?.retryAt > Date.now()) return;
  recentHistoryQueued.add(key);
  recentHistoryQueue.push({ player, key, generation: state.biwenger.contextGeneration, competition: activeFixtureContext().exactCompetitionSlug, scoreId: state.biwenger.scoreId });
  void drainRecentHistoryQueue();
};

const drainRecentHistoryQueue = async () => {
  while (recentHistoryRunning < 3 && recentHistoryQueue.length) {
    const task = recentHistoryQueue.shift();
    if (task.generation !== state.biwenger.contextGeneration || task.key !== recentPlayerKey(task.player)) { recentHistoryQueued.delete(task.key); continue; }
    recentHistoryRunning++;
    void (async () => {
      const controller = new AbortController();
      let timeout;
      try {
        const request = (async () => {
        const response = await apiFetch("/api/player/recent-details", {
          method: "POST", headers: { "Content-Type": "application/json" },
          signal: controller.signal,
          body: JSON.stringify({ competition: task.competition, officialOnly: true,
            seasonId: "", scoreId: task.scoreId,
            player: { biwengerPlayerId: task.player.biwengerPlayerId, name: task.player.name } })
        });
        const payload = await response.json();
        if (!response.ok || !payload.ok || payload.provider !== "biwenger") throw new Error(payload.error || "Historial oficial no disponible");
        return payload;
        })();
        const payload = await Promise.race([request, new Promise((_, reject) => {
          timeout = setTimeout(() => { controller.abort(); reject(new Error("La consulta del historial ha tardado demasiado")); }, 18000);
        })]);
        if (task.generation !== state.biwenger.contextGeneration || task.key !== recentPlayerKey(task.player)) return;
        state.recentDetailsCache[task.key] = { payload, expiresAt: Date.now() + 600000 };
        applyRecentDetailsToPlayer(task.player, payload);
        rerenderRecentFormForPlayer(task.player);
      } catch (error) {
        if (task.generation === state.biwenger.contextGeneration && task.key === recentPlayerKey(task.player)) {
          state.recentDetailsCache[task.key] = { retryAt: Date.now() + 45000, error: error.message };
          rerenderRecentFormForPlayer(task.player);
        }
      } finally {
        clearTimeout(timeout);
        recentHistoryQueued.delete(task.key);
        recentHistoryRunning--;
        void drainRecentHistoryQueue();
      }
    })();
  }
};

const ensureRecentHistoryForPlayer = async (player, signal) => {
  if (!player?.biwengerPlayerId || !canUseApi()) return false;
  const key = recentPlayerKey(player);
  preloadRecentHistory(player);
  const deadline = Date.now() + 20000;
  while (Date.now() < deadline) {
    if (signal?.aborted || key !== recentPlayerKey(player)) return false;
    const cached = state.recentDetailsCache[key];
    if (cached?.payload && cached.expiresAt > Date.now()) {
      if (player.sourceSummary?.biwengerHistoryContext !== key) applyRecentDetailsToPlayer(player, cached.payload);
      return true;
    }
    if (player.sourceSummary?.biwengerHistoryContext === key && player.sourceSummary?.biwengerHistoryFetchedAt > Date.now() - 600000) return true;
    if (state.recentDetailsCache[key]?.error) return false;
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  return false;
};

const scanVisibleRecentHistory = () => {
  const seen = new Set();
  for (const group of document.querySelectorAll(".recent-form-dots")) {
    const dot = group.querySelector(".recent-dot[data-recent-biwenger-id]");
    if (!dot) continue;
    const rect = dot.getBoundingClientRect();
    if (!rect.width || !rect.height || rect.bottom < 0 || rect.top > window.innerHeight || rect.right < 0 || rect.left > window.innerWidth) continue;
    // A scrollable picker may contain many cards below its visible viewport.
    let clipped = false;
    for (let parent = dot.parentElement; parent && parent !== document.body; parent = parent.parentElement) {
      const style = getComputedStyle(parent);
      const bounds = parent.getBoundingClientRect();
      if ((/(auto|scroll|hidden|clip)/.test(style.overflowY) && (rect.bottom <= bounds.top || rect.top >= bounds.bottom))
        || (/(auto|scroll|hidden|clip)/.test(style.overflowX) && (rect.right <= bounds.left || rect.left >= bounds.right))) {
        clipped = true;
        break;
      }
    }
    if (clipped) continue;
    const player = findRecentPlayer(dot);
    if (player && !seen.has(player.biwengerPlayerId)) { seen.add(player.biwengerPlayerId); preloadRecentHistory(player); }
  }
};
let recentScanScheduled = false;
const scheduleRecentHistoryScan = () => {
  if (recentScanScheduled) return;
  recentScanScheduled = true;
  requestAnimationFrame(() => { recentScanScheduled = false; scanVisibleRecentHistory(); });
};

const findRecentPlayer = (button) => {
  const clientId = button.dataset.recentPlayerId || "";
  const biwengerId = Number(button.dataset.recentBiwengerId || 0);
  const collections = [fantasyCurrentContext()?.players || [], state.players, state.teamPlayers, state.rivalTeam?.players || [], state.favoriteCatalog || []];
  for (const collection of collections) {
    const found = collection.find((player) => player.id === clientId || (biwengerId > 0 && Number(player.biwengerPlayerId || 0) === biwengerId));
    if (found) return found;
  }
  return null;
};

const mergeRecentMatchArrays = (current = [], fresh = []) => {
  const rows = Array.isArray(current) ? current.slice() : [];
  for (const match of Array.isArray(fresh) ? fresh : []) {
    if (!match || ["postponed", "cancelled", "canceled", "abandoned"].includes(String(match.status || "").toLowerCase())) continue;
    const key = recentMatchKey(match);
    const index = rows.findIndex((old) => {
      if (key.startsWith("provider:")) return key === recentMatchKey(old);
      const date = recentMatchDate(match);
      const oldDate = recentMatchDate(old);
      if (!date || !oldDate || date !== oldDate || !match.opponent || !old?.opponent
        || teamNameMatchScore(match.opponent, old.opponent) < 70) return false;
      for (const field of ["seasonId", "seasonName", "round", "competition", "tournamentName"]) {
        if (match[field] && old[field] && normalize(String(match[field])) !== normalize(String(old[field]))) return false;
      }
      return true;
    });
    if (index < 0) { rows.push(match); continue; }
    const old = rows[index];
    const oldOfficial = old.scoreProvenance === "official-exact";
    const freshOfficial = match.scoreProvenance === "official-exact";
    const points = { ...(old.points || {}) };
    for (const [system, value] of Object.entries(match.points || {})) {
      if (value === null || value === undefined || value === "") continue;
      if (system === "biwenger" && !freshOfficial) continue;
      if (points[system] === null || points[system] === undefined || points[system] === "" || (system === "biwenger" && freshOfficial)) points[system] = value;
    }
    rows[index] = {
      ...old,
      ...Object.fromEntries(Object.entries(match).filter(([field, value]) => value !== null && value !== undefined && value !== "" && field !== "points" && field !== "goals" && field !== "scoreProvenance")),
      goals: old.goals === null || old.goals === undefined ? match.goals ?? null : old.goals,
      points,
      matchKey: recentMatchKey(old),
      scoreProvenance: oldOfficial || freshOfficial ? "official-exact" : old.scoreProvenance || match.scoreProvenance || null
    };
  }
  return recentMatchesNewestFirst(rows).slice(0, 5);
};

const recentProviderLabel = (provider) => ({
  feeberse: "Feeberse Score",
  futbolfantasy: "FutbolFantasy",
  "api-football": "API-Football"
}[provider] || "Fuente de minutos");

const replaceRecentPlayer = (target, recentMatches, payload = {}) => ({
  ...target,
  media: {
    ...(target.media || {}),
    ...Object.fromEntries(Object.entries(payload.media || {}).filter(([, value]) => Boolean(value)))
  },
  health: payload.health?.status && payload.health.status !== "unknown" ? payload.health : target.health,
  sourceSummary: {
    ...(target.sourceSummary || {}),
    recentMatches,
    apiFootball: payload.apiFootball || target.sourceSummary?.apiFootball || null,
    feeberse: payload.feeberse || target.sourceSummary?.feeberse || null
  },
  sources: Array.from(new Set([...(target.sources || []), recentProviderLabel(payload.provider)]))
});

const applyRecentDetailsToPlayer = (player, payload) => {
  const recentMatches = (payload.recentMatches || []).filter((match) => match?.scoreScope === "match" && match?.matchKey?.startsWith("biwenger:"));
  const sourceRecentMatches = player.sourceSummary?.sourceRecentMatches || [];
  const matchesPlayer = (item) => item.id === player.id || (player.biwengerPlayerId && Number(item.biwengerPlayerId || 0) === Number(player.biwengerPlayerId));
  const historyContext = recentPlayerKey(player);
  const historyFetchedAt = Date.now();
  const replace = (item) => ({ ...replaceRecentPlayer(item, recentMatches, payload), sourceSummary: { ...replaceRecentPlayer(item, recentMatches, payload).sourceSummary, sourceRecentMatches, biwengerHistoryLoaded: true, biwengerHistorySeasonId: payload.seasonId, biwengerHistoryContext: historyContext, biwengerHistoryFetchedAt: historyFetchedAt } });
  state.players = state.players.map((item) => matchesPlayer(item) ? replace(item) : item);
  state.teamPlayers = state.teamPlayers.map((item) => matchesPlayer(item) ? replace(item) : item);
  if (state.rivalTeam?.players) {
    state.rivalTeam = {
      ...state.rivalTeam,
      players: state.rivalTeam.players.map((item) => matchesPlayer(item) ? replace(item) : item)
    };
  }
  player.sourceSummary = {
    ...(player.sourceSummary || {}),
    recentMatches,
    sourceRecentMatches,
    biwengerHistoryLoaded: true,
    biwengerHistorySeasonId: payload.seasonId,
    biwengerHistoryContext: historyContext,
    biwengerHistoryFetchedAt: historyFetchedAt,
    apiFootball: payload.apiFootball || player.sourceSummary?.apiFootball || null,
    feeberse: payload.feeberse || player.sourceSummary?.feeberse || null
  };
  return recentMatches;
};

const enrichRivalRecentDetails = async (players, options = {}) => {
  if (!canUseApi() || !state.biwenger.connected || !players.length) {
    return { players, checked: 0, enriched: 0, failed: 0, errors: [] };
  }
  const limit = Number(options.limit || 8);
  const onProgress = typeof options.onProgress === "function" ? options.onProgress : null;
  const byId = new Map(players.map((player) => [player.id, player]));
  const candidates = [...players]
    .filter((player) => player.position !== "ENT")
    .sort((a, b) =>
      Number(b.competitionPoints || b.points || 0) - Number(a.competitionPoints || a.points || 0)
      || Number(b.biwengerValue || b.price || 0) - Number(a.biwengerValue || a.price || 0)
    )
    .slice(0, limit);
  const result = { checked: candidates.length, enriched: 0, failed: 0, errors: [] };

  for (const [index, player] of candidates.entries()) {
    if (options.shouldContinue && !options.shouldContinue()) break;
    if (onProgress) onProgress(index + 1, candidates.length, player);
    try {
      const key = `${recentPlayerKey(player)}:quick`;
      let payload = state.recentDetailsCache[key];
      if (payload && payload.ok === false) throw new Error(payload.error || "Fuentes de minutos no disponibles");
      if (!payload) {
        const response = await apiFetch("/api/player/recent-details", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            competition: state.competition,
            includeSubstitutions: false,
            player: {
              id: player.id,
              biwengerPlayerId: player.biwengerPlayerId,
              name: player.name,
              team: player.team,
              clubTeam: player.clubTeam,
              nationalTeam: player.nationalTeam,
              position: player.position
            }
          })
        });
        payload = await response.json().catch(() => ({}));
        if (options.shouldContinue && !options.shouldContinue()) break;
        if (!response.ok || !payload.ok) throw new Error(payload.error || "API-Football sin dato reciente");
        state.recentDetailsCache[key] = payload;
      }
      const current = byId.get(player.id) || player;
      const recentMatches = mergeRecentMatchArrays(current.sourceSummary?.recentMatches || [], payload.recentMatches || []);
      byId.set(player.id, replaceRecentPlayer(current, recentMatches, payload));
      result.enriched += 1;
    } catch (error) {
      if (options.shouldContinue && !options.shouldContinue()) break;
      result.failed += 1;
      result.errors.push(`${player.name}: ${error.message || "sin datos"}`);
      state.recentDetailsCache[recentPlayerKey(player)] = { ok: false, error: error.message || "Fuentes de minutos no disponibles" };
    }
  }

  return {
    ...result,
    players: players.map((player) => byId.get(player.id) || player)
  };
};

const updateRecentButtonDetail = (button, match) => {
  if (!match) return;
  const score = selectedRecentScore(match);
  const played = recentMatchWasPlayed(match, score);
  const player = findRecentPlayer(button);
  const detail = recentMatchDetail(match, score, played, player?.sourceSummary?.sourceRecentMatches || []);
  const label = recentMatchTitle(detail);
  button.dataset.recentDetail = encodeURIComponent(JSON.stringify(detail));
  button.dataset.recentNeedsHydration = recentMatchNeedsHydration(match, score) ? "true" : "false";
  button.title = label;
  button.setAttribute("aria-label", label);
  if (!qs("#recent-form-popover")?.hidden) openRecentFormPopover(button);
};

const rerenderRecentFormForPlayer = (player, selectedMatchKey = "") => {
  const groups = [...document.querySelectorAll(".recent-form-dots")].filter((group) => {
    const dot = group.querySelector(".recent-dot[data-recent-player-id]");
    return dot && (dot.dataset.recentPlayerId === String(player.id || "")
      || (Number(player.biwengerPlayerId || 0) > 0 && Number(dot.dataset.recentBiwengerId || 0) === Number(player.biwengerPlayerId)));
  });
  const popover = qs("#recent-form-popover");
  const wasOpen = !popover?.hidden && popover?.dataset.recentMatchKey === selectedMatchKey;
  let replacement = null;
  for (const group of groups) {
    group.outerHTML = renderRecentFormDots(player, { passive: group.dataset.recentPassive === "true" });
  }
  if (selectedMatchKey) {
    replacement = [...document.querySelectorAll(".recent-dot[data-recent-match-key]")].find((dot) =>
      dot.dataset.recentMatchKey === selectedMatchKey && (dot.dataset.recentPlayerId === String(player.id || "")
        || (Number(player.biwengerPlayerId || 0) > 0 && Number(dot.dataset.recentBiwengerId || 0) === Number(player.biwengerPlayerId))));
  }
  if (wasOpen && replacement) {
    replacement.dataset.recentHydrated = "true";
    openRecentFormPopover(replacement);
  } else if (wasOpen && selectedMatchKey) {
    closeRecentFormPopover();
  }
};

const hydrateRecentFormButton = async (button) => {
  const player = findRecentPlayer(button);
  if (player) preloadRecentHistory(player);
};
const handleRecentDotInteraction = (event) => {
  const button = event.target.closest?.(".recent-dot");
  if (!button) {
    if (!event.target.closest?.("#recent-form-popover")) closeRecentFormPopover();
    return;
  }
  if (button.closest("[data-recent-passive]")) return;
  event.preventDefault();
  event.stopPropagation();
  if (!button.dataset.recentDetail) { const player = findRecentPlayer(button); if (player) preloadRecentHistory(player); return; }
  openRecentFormPopover(button);
};

const handleRecentDotHover = (event) => {
  const button = event.target.closest?.(".recent-dot");
  if (!button) return;
  if (button.closest("[data-recent-passive]")) { hydrateRecentFormButton(button); return; }
  if (!button.dataset.recentDetail) { const player = findRecentPlayer(button); if (player) preloadRecentHistory(player); return; }
  openRecentFormPopover(button);
};

let leagueFixturesRequest = null;
const loadLeagueFixtures = (showFeedback = true, options = {}) => {
  const { isCurrent } = leagueCenterScope();
  const forceRefresh = options.forceRefresh ?? showFeedback;
  if (leagueFixturesRequest?.isCurrent()) {
    if (!forceRefresh || leagueFixturesRequest.forceRefresh) return leagueFixturesRequest.promise;
    return leagueFixturesRequest.promise.then(() => isCurrent() && loadLeagueFixtures(showFeedback, options));
  }
  const request = { isCurrent, forceRefresh };
  request.promise = fetchLeagueFixtures(showFeedback, forceRefresh, options.signal).finally(() => {
    if (leagueFixturesRequest === request) leagueFixturesRequest = null;
  });
  leagueFixturesRequest = request;
  return request.promise;
};

const fetchLeagueFixtures = async (showFeedback, forceRefresh, signal = null) => {
  const target = qs("#league-fixtures");
  const previousFixtures = state.leagueFixtures;
  const context = activeFixtureContext();
  const scope = leagueCenterScope();
  const stillCurrent = () => {
    const current = activeFixtureContext();
    return scope.isCurrent() && !signal?.aborted && context.exactCompetitionSlug === current.exactCompetitionSlug;
  };
  if (!signal) beginDataSync("Actualizando próximos partidos y resultados...");
  if (showFeedback) setLeagueOperationStatus("Consultando partidos de la jornada...", "busy");
  if (target && !previousFixtures?.events?.length) target.innerHTML = `<p class="muted-empty">Cargando partidos y resultados...</p>`;
  try {
    const { biwengerLeagueId, exactCompetitionSlug } = context;
    if (!exactCompetitionSlug || !fixtureCompetitionFamily(exactCompetitionSlug)) {
      throw new Error("Biwenger no ha identificado la competición de esta liga. Actualiza la conexión.");
    }
    let endpoint = "/api/fixtures";
    const params = new URLSearchParams({ competition: exactCompetitionSlug });
    if (state.biwenger.authenticated && biwengerLeagueId > 0) {
      const needsCompetition = fixtureCompetitionFamily(state.biwenger.competition) !== fixtureCompetitionFamily(exactCompetitionSlug);
      await ensureBiwengerLeague({ force: needsCompetition });
      if (!stillCurrent()) return false;
      if (Number(state.biwenger.leagueId || 0) !== biwengerLeagueId
        || fixtureCompetitionFamily(state.biwenger.competition) !== fixtureCompetitionFamily(exactCompetitionSlug)) {
        throw new Error("Biwenger ha seleccionado otra liga o competición.");
      }
      endpoint = "/api/biwenger/fixtures";
      params.delete("competition");
      params.set("leagueId", biwengerLeagueId);
    }
    if (forceRefresh) params.set("refresh", "1");
    const response = await apiFetch(`${endpoint}?${params}`, { signal });
    let payload = await response.json().catch(() => ({}));
    if (!stillCurrent()) return false;
    if (!response.ok && (response.status === 401 || response.status === 429 || !state.biwenger.authenticated)) {
      throw new Error(response.status === 401 ? "Conecta de nuevo Biwenger para consultar los partidos." : response.status === 429 ? "El proveedor limita las consultas. Espera antes de actualizar." : payload.message || payload.error || "No se pudo cargar la jornada actual");
    }
    if (!response.ok) payload = {};
    if (!leaguePayloadMatches(payload, biwengerLeagueId)) throw new Error("Biwenger ha devuelto el calendario de otra liga.");
    payload = filterFixturePayloadByCompetition(payload, exactCompetitionSlug);
    let coverage = fixturePlayerCoverage(payload);
    if (state.biwenger.authenticated && (!fixturePayloadMatchesCompetition(payload, exactCompetitionSlug)
      || !hasUpcomingFixtureEvents(payload)
      || (coverage.total > 0 && coverage.covered < coverage.total))) {
      const fallbackResponse = await apiFetch(`/api/fixtures?competition=${encodeURIComponent(exactCompetitionSlug)}${forceRefresh ? "&refresh=1" : ""}`, { signal });
      const fallbackPayload = filterFixturePayloadByCompetition(await fallbackResponse.json().catch(() => ({})), exactCompetitionSlug);
      if (!stillCurrent()) return false;
      if (fallbackResponse.ok && fixturePayloadMatchesCompetition(fallbackPayload, exactCompetitionSlug) && hasUpcomingFixtureEvents(fallbackPayload)) {
        payload = fixturePayloadMatchesCompetition(payload, exactCompetitionSlug) && hasUpcomingFixtureEvents(payload)
          ? mergeFixturePayloads(payload, fallbackPayload) : fallbackPayload;
        coverage = fixturePlayerCoverage(payload);
      }
    }
    if (!fixturePayloadMatchesCompetition(payload, exactCompetitionSlug)) {
      throw new Error(`El proveedor devolvió ${payload.competition || "otra competición"} en vez de la competición seleccionada.`);
    }
    if (!hasUpcomingFixtureEvents(payload)) throw new Error("Las fuentes no han devuelto próximos partidos de la competición seleccionada.");
    if (coverage.total > 0 && coverage.covered === 0) {
      throw new Error("El calendario recibido no coincide con los equipos de los jugadores de esta liga.");
    }
    payload.playerCoverage = coverage;
    payload.coverageStatus = coverage.total === 0 ? "unknown" : coverage.covered === coverage.total ? "complete" : "partial";
    state.leagueFixtures = payload;
    state.fixtureLoadError = "";
    invalidateMarketAnalysisCache();
    saveLocalLeagueSnapshot();
    renderLeagueFixtures();
    updateLiveViewForLeague();
    renderTable();
    if (showFeedback) setLeagueOperationStatus(`Jornada ${payload.round || "actual"} actualizada: ${(payload.events || []).length} partidos y ${coverage.covered}/${coverage.total || coverage.covered} jugadores con próximo rival.`, "ready");
    return true;
  } catch (error) {
    if (!stillCurrent()) return false;
    const previousMatchesCompetition = fixturePayloadMatchesCompetition(previousFixtures, context.exactCompetitionSlug);
    state.leagueFixtures = previousMatchesCompetition && hasUpcomingFixtureEvents(previousFixtures) ? { ...previousFixtures, stale: true } : null;
    state.fixtureLoadError = error.message || "No se pudo cargar la jornada actual.";
    if (state.leagueFixtures?.events?.length) renderLeagueFixtures();
    else if (target) target.innerHTML = `<p class="muted-empty">${escapeHtml(error.message || "No se pudo cargar la jornada actual.")}</p>`;
    if (showFeedback) setLeagueOperationStatus(error.message || "No se pudo cargar la jornada actual.", "error");
    return false;
  } finally {
    if (!signal) endDataSync();
  }
};

const renderLiveRound = () => {
  const target = qs("#live-round-ranking");
  if (!target) return;
  const teams = state.liveRound?.teams || [];
  if (!teams.length) {
    const debug = state.liveRoundDebug?.teams || [];
    target.innerHTML = `<p class="muted-empty">Biwenger no ha devuelto alineaciones visibles para esta jornada.</p>${debug.length ? `<pre class="debug-panel">${escapeHtml(JSON.stringify(debug, null, 2))}</pre>` : ""}`;
    return;
  }
  const selectedId = state.selectedLiveRoundUserId && teams.some((team) => Number(team.userId) === Number(state.selectedLiveRoundUserId))
    ? Number(state.selectedLiveRoundUserId)
    : Number(teams[0].userId);
  state.selectedLiveRoundUserId = selectedId;
  const selectedTeam = teams.find((team) => Number(team.userId) === selectedId) || teams[0];
  const groups = (selectedTeam.players || []).reduce((result, player) => {
    (result[player.position] ||= []).push(player);
    return result;
  }, {});
  const hasReliablePoints = Boolean(state.liveRound?.hasReliablePoints);
  const liveRoundPointsText = (team, fallback = "Pts no expuestos") => {
    if (team.pointsReliable && Number.isFinite(Number(team.points))) return `${Number(team.points || 0)} pts`;
    const derived = Array.isArray(team.players)
      ? team.players.reduce((sum, player) => sum + (Number.isFinite(Number(player.roundPoints)) ? Number(player.roundPoints) : 0), 0)
      : 0;
    if (derived > 0) return `${Math.round(derived)} pts*`;
    return fallback;
  };
  target.innerHTML = `
    <div class="live-round-layout">
      <div class="live-round-table">
        ${state.liveRound?.standingsImageUrl ? `
          <a class="official-round-link" href="${escapeHtml(state.liveRound.standingsImageUrl)}" target="_blank" rel="noopener">Ver clasificación oficial de la jornada</a>
          ${!hasReliablePoints ? `<img class="official-round-image" src="${escapeHtml(state.liveRound.standingsImageUrl)}" alt="Clasificación oficial de la jornada" loading="lazy" />` : ""}
        ` : ""}
        ${teams.map((team) => `
          <button class="live-round-row ${Number(team.userId) === selectedId ? "selected" : ""} ${team.isMe ? "is-me" : ""}" type="button" data-live-round-user="${team.userId}">
            <span class="live-rank">#${team.provisionalRank}</span>
            <strong>${escapeHtml(team.name)}</strong>
            <b>${liveRoundPointsText(team, "Ver imagen")}</b>
          </button>
        `).join("")}
      </div>
      <article class="live-team-card ${selectedTeam.isMe ? "is-me" : ""}">
        <header><span class="live-rank">#${selectedTeam.provisionalRank}</span><strong>${escapeHtml(selectedTeam.name)}</strong><b>${liveRoundPointsText(selectedTeam, "Pts en imagen")}</b></header>
        ${(selectedTeam.players || []).length
          ? renderLineupPitch(groups, { label: `Alineacion de ${selectedTeam.name}`, scoreKey: "roundPoints" })
          : `<div class="live-lineup-unavailable">
              <strong>Alineación oficial de Biwenger</strong>
              ${selectedTeam.lineupImageUrl ? `<img src="${escapeHtml(selectedTeam.lineupImageUrl)}" alt="Alineación y puntos de ${escapeHtml(selectedTeam.name)}" loading="lazy" />` : ""}
              <span>${escapeHtml(selectedTeam.visibilityMessage || "Biwenger no expone esta alineación durante la jornada en curso.")}</span>
            </div>`}
      </article>
    </div>
  `;
  target.querySelectorAll("[data-live-round-user]").forEach((button) => button.addEventListener("click", () => {
    state.selectedLiveRoundUserId = Number(button.dataset.liveRoundUser || 0);
    renderLiveRound();
  }));
};

const loadLiveRound = (showFeedback = true) => {
  const target = qs("#live-round-ranking");
  const scope = leagueCenterScope();
  if (!shouldShowExperimentalLiveRound()) {
    if (target) target.innerHTML = `<p class="muted-empty">La jornada fantasy experimental está oculta porque Biwenger no ofrece datos suficientemente fiables en todas las ligas.</p>`;
    return Promise.resolve(null);
  }
  if (!state.biwenger.authenticated || !scope.leagueId) {
    if (target) target.innerHTML = `<p class="muted-empty">Conecta Biwenger para consultar la jornada fantasy.</p>`;
    return Promise.resolve(null);
  }
  if (state.liveRoundLoading) return state.liveRoundLoading;
  const pending = fetchLiveRound(scope, showFeedback).finally(() => {
    if (state.liveRoundLoading === pending) state.liveRoundLoading = null;
  });
  state.liveRoundLoading = pending;
  return pending;
};

const fetchLiveRound = async (scope, showFeedback) => {
  const target = qs("#live-round-ranking");
  const isCurrent = () => scope.isCurrent() && shouldShowExperimentalLiveRound();
  if (showFeedback) setLeagueOperationStatus("Consultando alineaciones y puntos actuales...", "busy");
  if (target) target.innerHTML = `<p class="muted-empty">Cargando jornada fantasy...</p>`;
  try {
    if (!await ensureLeagueCenterSession(scope) || !isCurrent()) return null;
    const response = await apiFetch(`/api/biwenger/live-round?leagueId=${scope.leagueId}`);
    const payload = await response.json().catch(() => ({}));
    if (!isCurrent()) return null;
    if (!response.ok) throw new Error(payload.error || "No se pudo cargar la jornada fantasy");
    if (!leaguePayloadMatches(payload, scope.leagueId)) throw new Error("Biwenger ha devuelto la jornada de otra liga.");
    state.liveRound = payload;
    state.liveRoundFetchedAt = Date.now();
    state.selectedLiveRoundUserId = Number((payload.teams || [])[0]?.userId || 0);
    state.liveRoundDebug = null;
    renderLiveRound();
    renderLineup();
    renderBidSaleAssistant();
    if (state.biwengerOperations) renderBiwengerOperations();
    if (showFeedback) {
      const pointsText = payload.hasReliablePoints
        ? `${payload.reliablePointsTeams || 0} equipos con puntos confirmados`
        : "Biwenger no expone los puntos de rivales en JSON; se muestra la clasificacion oficial";
      setLeagueOperationStatus(`Ranking provisional actualizado: ${(payload.teams || []).length} equipos, ${payload.lineupsVisible || 0} onces visibles, ${pointsText}.`, "ready");
    }
    return payload;
  } catch (error) {
    if (!isCurrent()) return null;
    if (target) target.innerHTML = `<p class="muted-empty">${escapeHtml(error.message)}</p>`;
    if (showFeedback) setLeagueOperationStatus(error.message, "error");
    return null;
  }
};

const ensureLiveRoundForFinance = async (showFeedback = false) => {
  if (!shouldShowExperimentalLiveRound()) return null;
  if (!state.biwenger.connected) return null;
  if (state.liveRound && Date.now() - Number(state.liveRoundFetchedAt || 0) < 90 * 1000) return state.liveRound;
  return loadLiveRound(showFeedback);
};

const waitForBiwengerSpacing = (milliseconds = 700) => new Promise((resolve) => window.setTimeout(resolve, milliseconds));
let biwengerContextRefreshPromise = null;
let biwengerContextRefreshKey = "";
const refreshBiwengerOperationalContext = ({ operations = true, liveRound = true, feedback = false } = {}) => {
  const key = `${state.activeLeagueId}:${state.biwenger.contextGeneration}`;
  if (biwengerContextRefreshPromise && biwengerContextRefreshKey === key) return biwengerContextRefreshPromise;
  biwengerContextRefreshKey = key;
  biwengerContextRefreshPromise = (async () => {
    const allowLiveRound = liveRound && shouldShowExperimentalLiveRound();
    const result = operations ? await loadBiwengerOperations(feedback) : true;
    if (`${state.activeLeagueId}:${state.biwenger.contextGeneration}` !== key) return false;
    if (operations && allowLiveRound) await waitForBiwengerSpacing();
    if (`${state.activeLeagueId}:${state.biwenger.contextGeneration}` !== key) return false;
    if (allowLiveRound) await ensureLiveRoundForFinance(feedback);
    return true;
  })().finally(() => {
    if (biwengerContextRefreshKey === key) {
      biwengerContextRefreshPromise = null;
      biwengerContextRefreshKey = "";
    }
  });
  return biwengerContextRefreshPromise;
};

const loadLeagueOverview = ({ refreshOperations = true, showFeedback = true, signal = null } = {}) => {
  const standings = qs("#league-standings");
  const scope = leagueCenterScope();
  if (!state.biwenger.authenticated || !scope.leagueId) {
    renderLeagueOverview();
    return Promise.resolve(false);
  }
  if (leagueOverviewRequest?.isCurrent()) {
    leagueOverviewRequest.refreshOperations ||= refreshOperations;
    leagueOverviewRequest.showFeedback ||= showFeedback;
    return leagueOverviewRequest.promise;
  }
  const request = { ...scope, isCurrent: () => scope.isCurrent() && !signal?.aborted, refreshOperations, showFeedback, signal };
  if (showFeedback) setLeagueOperationStatus("Actualizando clasificación…", "busy");
  if (standings && !state.leagueOverview) standings.innerHTML = `<p class="muted-empty">Cargando clasificación...</p>`;
  request.promise = fetchLeagueOverview(request).finally(() => {
    if (leagueOverviewRequest === request) leagueOverviewRequest = null;
  });
  leagueOverviewRequest = request;
  return request.promise;
};

const fetchLeagueOverview = async (request) => {
  const { leagueId, isCurrent } = request;
  try {
    if (!await ensureLeagueCenterSession(request) || !isCurrent()) return false;
    const response = await apiFetch(`/api/biwenger/league?leagueId=${leagueId}`, { signal: request.signal });
    const payload = await response.json().catch(() => ({}));
    if (!isCurrent()) return false;
    if (!response.ok) throw new Error(payload.error || "No se pudo cargar la clasificación");
    if (!leaguePayloadMatches(payload, leagueId)) throw new Error("Biwenger ha devuelto la clasificación de otra liga.");
    state.leagueOverview = { ...payload, leagueId };
    if (activeLeague()) {
      const currentLeague = activeLeague();
      if (payload.leagueIcon) currentLeague.icon = safeRemoteImageUrl(payload.leagueIcon);
      if (payload.leagueCover) currentLeague.cover = safeRemoteImageUrl(payload.leagueCover);
      saveLocalLeagueSnapshot();
      renderLeagueIdentity();
    }
    renderLeagueOverview();
    if (request.refreshOperations && !isFantasyLeague()) {
      await waitForBiwengerSpacing();
      if (!isCurrent()) return false;
      const operations = await loadBiwengerOperations(false);
      if (!isCurrent()) return false;
      if (!operations) return true;
    }
    if (request.showFeedback) setLeagueOperationStatus("Clasificación actualizada.", "ready");
    return true;
  } catch (error) {
    if (!isCurrent()) return false;
    const standings = qs("#league-standings");
    if (standings && !state.leagueOverview) standings.innerHTML = `<p class="muted-empty">${escapeHtml(error.message)}</p>`;
    setLeagueOperationStatus(error.message || "No se pudo actualizar la liga.", "error");
    return false;
  }
};

const loadRivalTeam = async (userId) => {
  const target = qs("#rival-team");
  resetRivalTeam();
  if (!userId) {
    setLeagueOperationStatus("Centro de liga listo.");
    return;
  }
  const scope = leagueCenterScope();
  if (!state.biwenger.authenticated || !scope.leagueId) {
    if (target) target.innerHTML = '<p class="muted-empty">Conecta Biwenger para consultar la plantilla rival.</p>';
    return;
  }
  const request = {};
  rivalTeamRequest = request;
  const isCurrent = () => rivalTeamRequest === request && scope.isCurrent();
  const fantasy = isFantasyLeague();
  setLeagueOperationStatus(fantasy ? "Cargando la alineación visible del rival…" : "Cargando plantilla, puntuaciones y clausulas del rival...", "busy");
  target.innerHTML = `<p class="muted-empty">Cargando plantilla rival...</p>`;
  try {
    if (!await ensureLeagueCenterSession(scope) || !isCurrent()) return;
    const response = await apiFetch("/api/biwenger/rival-team", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ leagueId: scope.leagueId, userId: Number(userId) })
    });
    const payload = await response.json().catch(() => ({}));
    if (!isCurrent()) return;
    if (!response.ok) throw new Error(payload.error || "No se pudo cargar la plantilla rival");
    if (!leaguePayloadMatches(payload, scope.leagueId)) throw new Error("Biwenger ha devuelto la plantilla de otra liga.");
    let players = hydrateImportedPlayers(payload.players || []);
    const sourceDiagnostics = {
      ...(payload.sourceDiagnostics || {}),
      enrichment: null,
      recent: null,
      warning: null
    };
    if (players.length && canUseApi()) {
      try {
        setLeagueOperationStatus("Enriqueciendo rival con FutbolFantasy y fuentes publicas...", "busy");
        const enriched = await enrichPlayerListBatched(players, false, (done, total) => {
          if (isCurrent()) setLeagueOperationStatus(`Enriqueciendo rival: ${done}/${total} jugadores...`, "busy");
        }, isCurrent);
        players = enriched.players;
        sourceDiagnostics.enrichment = enriched.payload;
      } catch (error) {
        sourceDiagnostics.warning = error.message || "No se pudieron aplicar fuentes publicas al rival";
      }
      if (!isCurrent()) return;
      if (payload.sourceDiagnostics?.apiFootball?.configured !== false) {
        const recent = await enrichRivalRecentDetails(players, {
          limit: 8,
          shouldContinue: isCurrent,
          onProgress: (done, total, player) => {
            if (isCurrent()) setLeagueOperationStatus(`Consultando API-Football para forma rival: ${done}/${total} (${player.name})...`, "busy");
          }
        });
        players = recent.players;
        sourceDiagnostics.recent = {
          checked: recent.checked,
          enriched: recent.enriched,
          failed: recent.failed,
          errors: recent.errors.slice(0, 4)
        };
      }
    }
    if (!isCurrent()) return;
    players = players.sort((a, b) =>
      (POSITION_ORDER[a.position] ?? 99) - (POSITION_ORDER[b.position] ?? 99) || Number(b.biwengerValue || b.price) - Number(a.biwengerValue || a.price)
    );
    state.rivalTeam = { ...payload, players, sourceDiagnostics };
    const counts = players.reduce((result, player) => {
      result[player.position] = (result[player.position] || 0) + 1;
      return result;
    }, {});
    const weakest = Object.entries(SQUAD_TARGETS)
      .map(([position, targetCount]) => ({ position, gap: targetCount - (counts[position] || 0) }))
      .sort((a, b) => b.gap - a.gap)[0];
    const analysis = buildRivalAnalysis(players, payload.teamValue, weakest, { ...payload, sourceDiagnostics });
    state.rivalProfiles[String(payload.userId || userId)] = { ...analysis, name: payload.name || "Rival", updatedAt: new Date().toISOString(), weakestPosition: weakest?.position || null };
    qs("#rival-intelligence").innerHTML = fantasy ? "" : renderRivalAnalysis(analysis);
    target.innerHTML = players.length ? players.map((player) => `
      <div class="mini-player-row rival-player-row">
        ${renderPlayerMedia(player, "sm")}
        <div><div class="player-name-line"><strong>${escapeHtml(player.name)}</strong>${renderRecentFormDots(player)}</div><span>${renderPositionIcon(player.position)} ${renderScoringBadge(player)} ${escapeHtml(player.team)} · ${formatMoney(player.price)}</span></div>
        <div class="mini-player-actions">
          ${state.biwenger.leaguePremium && state.biwenger.clauseEnabled && Number(player.clause) > 0
            ? `<span class="clause-badge">Cláusula ${formatFinanceMoney(player.clause)}</span>${player.clausePayable
              ? `<button class="danger-button pay-clause" type="button" data-player-id="${player.biwengerPlayerId}" data-owner-id="${payload.userId}" data-amount="${player.clause}" data-player-name="${escapeHtml(player.name)}">Pagar cláusula</button>`
              : '<span class="bid-badge muted">Pago no disponible</span>'}` : ""}
          ${renderProfileLink(player)}
        </div>
      </div>
    `).join("") : `<p class="muted-empty">La plantilla de este rival no es visible.</p>`;
    target.querySelectorAll(".pay-clause").forEach((button) => button.addEventListener("click", async () => {
      if (!isCurrent()) return;
      const amount = Number(button.dataset.amount || 0);
      const playerName = button.dataset.playerName || "este jugador";
      if (!window.confirm(`¿Pagar la cláusula de ${playerName} por ${formatFinanceMoney(amount)} en Biwenger?`)) return;
      button.disabled = true;
      try {
        const result = await biwengerOperation("/api/biwenger/clause", {
          leagueId: scope.leagueId,
          playerId: Number(button.dataset.playerId),
          ownerId: Number(button.dataset.ownerId),
          amount
        }, `Biwenger ha aceptado el pago de la cláusula de ${playerName}.`);
        if (result && isCurrent()) {
          await refreshVisibleSections("team");
          if (isCurrent()) await loadRivalTeam(userId);
        }
      } catch (error) {
        if (isCurrent()) setLeagueOperationStatus(error.message || "No se pudo pagar la clausula.", "error");
      } finally {
        button.disabled = false;
      }
    }));
    setLeagueOperationStatus(`Plantilla de ${payload.name || "rival"} cargada.`, "ready");
  } catch (error) {
    if (!isCurrent()) return;
    target.innerHTML = `<p class="muted-empty">${escapeHtml(error.message)}</p>`;
    setLeagueOperationStatus(error.message || "No se pudo cargar el rival.", "error");
  }
};

const buildRivalAnalysis = (players, teamValue, weakest, payload = {}) => {
  const clamp = (value) => Math.max(0, Math.min(100, Math.round(value)));
  const nullableNumber = (value) => (value === null || value === undefined || value === "" ? null : Number(value));
  const finance = payload.finance || {};
  const tradeSummary = payload.tradeSummary || {};
  const normalizedTeamValue = nullableNumber(finance.teamValue ?? teamValue) ?? 0;
  const cash = nullableNumber(finance.cash);
  const maximumBid = nullableNumber(finance.maximumBid);
  const dailyIncrease = nullableNumber(finance.dailyIncrease);
  const healthText = (player) => String(player.health?.status || player.status || player.fitness || "").toLowerCase();
  const available = players.filter((player) => !["injured", "suspended"].includes(healthText(player)));
  const doubtful = players.filter((player) => /doubt|dud|question/i.test(healthText(player))).length;
  const recentScoresOf = (player) => (Array.isArray(player.sourceSummary?.recentMatches) ? player.sourceSummary.recentMatches : [])
    .map((match) => selectedRecentScore(match))
    .filter((value) => Number.isFinite(Number(value)));
  const recentAverageOf = (player) => {
    const scores = recentScoresOf(player);
    return scores.length ? scores.reduce((sum, value) => sum + Number(value), 0) / scores.length : null;
  };
  const scoreOf = (player) => {
    const direct = Number(player.competitionPoints ?? player.points ?? player.score);
    if (Number.isFinite(direct) && direct > 0) return direct;
    const recentAverage = recentAverageOf(player);
    return Number.isFinite(recentAverage) ? Math.round(recentAverage * 5) : 0;
  };
  const formOf = (player) => {
    const direct = Number(player.form ?? player.formScore ?? player.recommendation);
    if (Number.isFinite(direct) && direct > 0) return direct;
    const recentAverage = recentAverageOf(player);
    return Number.isFinite(recentAverage) ? clamp(45 + recentAverage * 6) : 50;
  };
  const starters = [...players].sort((a, b) => scoreOf(b) - scoreOf(a) || Number(b.price || 0) - Number(a.price || 0)).slice(0, 11);
  const totalPoints = players.reduce((sum, player) => sum + scoreOf(player), 0);
  const starterPoints = starters.reduce((sum, player) => sum + scoreOf(player), 0);
  const averageForm = players.length ? players.reduce((sum, player) => sum + formOf(player), 0) / players.length : 0;
  const valueScore = clamp(Math.log10(Math.max(1, normalizedTeamValue)) * 15 - 60);
  const availability = clamp(players.length ? available.length / players.length * 100 - doubtful * 2 : 0);
  const depth = clamp(players.length / 18 * 72 + Math.min(...Object.keys(SQUAD_TARGETS).map((position) => (players.filter((p) => p.position === position).length / SQUAD_TARGETS[position]) * 28)));
  const performance = clamp(players.length ? totalPoints / players.length * 7 : 0);
  const form = clamp(averageForm);
  const liquidity = Number.isFinite(maximumBid) && maximumBid >= 0
    ? clamp(Math.log10(maximumBid) * 18 - 78)
    : (Number.isFinite(cash) ? clamp(Math.log10(Math.max(1, Math.abs(cash))) * 16 - 70 + (cash > 0 ? 14 : -18)) : null);
  const marketActivity = clamp(Number(tradeSummary.activityCount || 0) * 14 + (Number.isFinite(dailyIncrease) ? Math.min(22, Math.max(-16, dailyIncrease / 100000)) : 0));
  const tradingEdge = Number.isFinite(Number(tradeSummary.netBalance))
    ? clamp(50 + Number(tradeSummary.netBalance) / 250000)
    : null;
  const visibleOverbids = (tradeSummary.transactions || [])
    .map((trade) => Number(trade.overbid))
    .filter(Number.isFinite);
  const averageOverbid = visibleOverbids.length
    ? Math.round(visibleOverbids.reduce((sum, value) => sum + value, 0) / visibleOverbids.length)
    : null;
  const sourceDiagnostics = payload.sourceDiagnostics || {};
  const sourceSummary = {
    totalPlayers: players.length,
    livePlayers: players.filter((player) => player.sourceStatus === "live").length,
    apiFootballPlayers: players.filter((player) =>
      player.sourceSummary?.apiFootball
      || (player.sourceSummary?.recentMatches || []).some((match) => match?.provider === "api-football")
    ).length,
    futbolFantasyPlayers: players.filter((player) =>
      player.sourceLinks?.futbolFantasy
      || player.sourceLinks?.futbolFantasyPublic
      || (player.sources || []).some((source) => /futbolfantasy/i.test(String(source)))
    ).length,
    apiFootballConfigured: sourceDiagnostics.apiFootball?.configured ?? null,
    recentChecked: Number(sourceDiagnostics.recent?.checked || 0),
    recentEnriched: Number(sourceDiagnostics.recent?.enriched || 0),
    recentFailed: Number(sourceDiagnostics.recent?.failed || 0),
    warnings: [
      sourceDiagnostics.warning,
      ...(sourceDiagnostics.recent?.errors || [])
    ].filter(Boolean)
  };
  const threat = clamp(
    valueScore * .18
    + availability * .2
    + depth * .14
    + performance * .22
    + form * .13
    + (liquidity ?? 50) * .08
    + marketActivity * .05
  );
  const ownValue = state.teamPlayers.reduce((sum, player) => sum + Number(player.biwengerValue || player.price || 0), 0);
  const valueDiff = normalizedTeamValue - ownValue;
  const strengths = [];
  const risks = [];
  if (availability >= 85) strengths.push("Tiene casi toda la plantilla disponible.");
  if (performance >= 70) strengths.push("Su rendimiento acumulado es alto.");
  if (depth >= 75) strengths.push("Dispone de buena profundidad para cubrir bajas.");
  if (Number.isFinite(maximumBid) && maximumBid >= 0) strengths.push(`Puede pujar hasta ${formatFinanceMoney(maximumBid)} si Biwenger expone bien su límite.`);
  if (Number.isFinite(dailyIncrease) && dailyIncrease > 0) strengths.push(`Su plantilla se ha revalorizado ${formatFinanceMoney(dailyIncrease)} en el último tramo visible.`);
  if (Number(tradeSummary.boughtCount || 0) > 2) strengths.push("Está activo fichando: conviene vigilar sus movimientos antes del cierre.");
  if (valueDiff > 0) strengths.push(`Su plantilla vale ${formatFinanceMoney(valueDiff)} más que la tuya.`);
  if (availability < 75) risks.push(`Tiene ${players.length - available.length} bajas o jugadores no disponibles.`);
  if (doubtful) risks.push(`${doubtful} jugador${doubtful === 1 ? "" : "es"} aparece${doubtful === 1 ? "" : "n"} como dudoso${doubtful === 1 ? "" : "s"}.`);
  if (weakest?.gap > 0) risks.push(`Su punto débil probable es ${POSITION_NAMES[weakest.position]}.`);
  if (depth < 60) risks.push("Una baja importante puede afectar mucho a su once.");
  if (Number.isFinite(cash) && cash < 0) risks.push(`Saldo visible negativo: ${formatFinanceMoney(cash)}.`);
  if (Number.isFinite(dailyIncrease) && dailyIncrease < 0) risks.push(`Su equipo pierde valor: ${formatFinanceMoney(dailyIncrease)}.`);
  if (Number(tradeSummary.soldCount || 0) > Number(tradeSummary.boughtCount || 0) + 1) risks.push("Ha vendido más de lo que ha comprado en el historial visible.");
  const verdict = threat >= 80 ? "Rival muy peligroso" : threat >= 65 ? "Rival fuerte" : threat >= 48 ? "Rival competitivo" : "Rival vulnerable";
  return {
    threat,
    availability,
    depth,
    performance,
    form,
    valueScore,
    liquidity,
    marketActivity,
    tradingEdge,
    averageOverbid,
    teamValue: normalizedTeamValue,
    cash: Number.isFinite(cash) ? cash : null,
    maximumBid: Number.isFinite(maximumBid) ? maximumBid : null,
    dailyIncrease: Number.isFinite(dailyIncrease) ? dailyIncrease : null,
    lastAccess: finance.lastAccess || null,
    tradeSummary,
    totalPoints,
    starterPoints,
    verdict,
    strengths,
    sourceSummary,
    risks
  };
};

const renderRivalSourceStatus = (summary = {}) => {
  const total = Number(summary.totalPlayers || 0);
  const apiFootball = summary.apiFootballConfigured === false
    ? "API-Football no configurada"
    : `API-Football ${Number(summary.apiFootballPlayers || 0)}/${total}`;
  const recent = Number(summary.recentChecked || 0) > 0
    ? `forma reciente ${Number(summary.recentEnriched || 0)}/${Number(summary.recentChecked || 0)}`
    : "forma reciente sin consulta";
  const warnings = (summary.warnings || []).slice(0, 2);
  return `
    <div class="rival-source-status">
      <strong>Fuentes deportivas</strong>
      <span>Enriquecidos ${Number(summary.livePlayers || 0)}/${total} · ${apiFootball} · FF ${Number(summary.futbolFantasyPlayers || 0)}/${total} · ${recent}</span>
      ${warnings.length ? `<small>${warnings.map((item) => escapeHtml(item)).join(" · ")}</small>` : ""}
    </div>
  `;
};

const renderRivalAnalysis = (analysis) => `
  <section class="rival-report">
    <div class="rival-verdict">
      <div class="rival-threat-score">${analysis.threat}</div>
      <div><span>Amenaza global</span><strong>${analysis.verdict}</strong><small>Índice explicable, no una predicción inventada</small></div>
    </div>
    ${renderRivalSourceStatus(analysis.sourceSummary)}
    <div class="rival-metrics">
      ${[
        ["Disponibilidad", analysis.availability],
        ["Rendimiento", analysis.performance],
        ["Profundidad", analysis.depth],
        ["Forma", analysis.form],
        ["Valor", analysis.valueScore],
        ["Liquidez", analysis.liquidity],
        ["Mercado", analysis.marketActivity]
      ].map(([label, value]) => {
        const numeric = Number.isFinite(Number(value)) ? Number(value) : null;
        return `<div class="rival-metric"><span>${label}</span><strong>${numeric === null ? "Sin dato" : numeric}</strong><i><b style="width:${numeric === null ? 0 : numeric}%"></b></i></div>`;
      }).join("")}
    </div>
    <div class="rival-facts">
      <div><span>Valor plantilla</span><strong>${formatFinanceMoney(analysis.teamValue)}</strong></div>
      <div><span>Caja visible</span><strong>${analysis.cash === null ? "Oculto" : formatFinanceMoney(analysis.cash)}</strong></div>
      <div><span>Puja max.</span><strong>${analysis.maximumBid === null ? "Oculto" : formatFinanceMoney(analysis.maximumBid)}</strong></div>
      <div><span>Reval. diaria</span><strong>${analysis.dailyIncrease === null ? "Sin dato" : formatFinanceMoney(analysis.dailyIncrease)}</strong></div>
      <div><span>Último acceso</span><strong>${analysis.lastAccess ? formatActivityDate(analysis.lastAccess) : "Oculto"}</strong></div>
      <div><span>Puntos visibles</span><strong>${analysis.totalPoints}</strong></div>
      <div><span>Potencial mejor once</span><strong>${analysis.starterPoints}</strong></div>
      <div><span>Compras / ventas</span><strong>${Number(analysis.tradeSummary?.boughtCount || 0)} / ${Number(analysis.tradeSummary?.soldCount || 0)}</strong></div>
      <div><span>Balance mercado</span><strong>${formatFinanceMoney(Number(analysis.tradeSummary?.netBalance || 0))}</strong></div>
      <div><span>Sobrepuja media</span><strong>${analysis.averageOverbid === null ? "Sin dato" : formatFinanceMoney(analysis.averageOverbid)}</strong></div>
    </div>
    ${Array.isArray(analysis.tradeSummary?.transactions) && analysis.tradeSummary.transactions.length ? `
      <div class="rival-trades">
        <strong>Movimientos visibles</strong>
        ${analysis.tradeSummary.transactions.slice(0, 5).map((trade) => `
          <span>
            ${trade.direction === "buy" ? "Compra" : "Venta"} · ${escapeHtml(trade.playerName || "Jugador")}
            <b>${formatFinanceMoney(moneyAmount(trade.amount))}</b>
            ${Number.isFinite(Number(trade.overbid)) ? `<em>${Number(trade.overbid) >= 0 ? "+" : ""}${formatFinanceMoney(Number(trade.overbid))} vs valor</em>` : ""}
          </span>
        `).join("")}
      </div>
    ` : ""}
    <div class="rival-conclusions">
      <div><strong>Fortalezas</strong><ul>${(analysis.strengths.length ? analysis.strengths : ["No destaca claramente en los indicadores disponibles."]).map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul></div>
      <div><strong>Cómo atacarle</strong><ul>${(analysis.risks.length ? analysis.risks : ["Plantilla equilibrada: vigila sus movimientos de mercado."]).map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul></div>
    </div>
  </section>
`;

const loadImageElement = (file) => new Promise((resolve, reject) => {
  const img = new Image();
  img.onload = () => resolve(img);
  img.onerror = () => reject(new Error("No se pudo leer la imagen"));
  img.src = URL.createObjectURL(file);
});

const prepareImageForOcr = async (file) => {
  const img = await loadImageElement(file);
  const maxWidth = 1800;
  const scale = Math.min(2, maxWidth / img.naturalWidth || 1);
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(img.naturalWidth * scale);
  canvas.height = Math.round(img.naturalHeight * scale);
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

  const image = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const { data } = image;
  for (let i = 0; i < data.length; i += 4) {
    const gray = data[i] * 0.299 + data[i + 1] * 0.587 + data[i + 2] * 0.114;
    const boosted = gray > 156 ? 255 : gray < 92 ? 0 : gray * 1.08;
    data[i] = boosted;
    data[i + 1] = boosted;
    data[i + 2] = boosted;
  }
  ctx.putImageData(image, 0, 0);
  URL.revokeObjectURL(img.src);
  return canvas;
};

const BIWENGER_MARKET_GRID = {
  kind: "market",
  positions: ["POR", "DF", "MC", "DL"],
  rowYs: [0.354, 0.544, 0.734, 0.919],
  colXsByRow: [
    [0.018, 0.118, 0.218, 0.318, 0.425, 0.525],
    [0.018, 0.118, 0.218, 0.318, 0.425, 0.525, 0.635, 0.735],
    [0.018, 0.118, 0.218, 0.318, 0.425, 0.525, 0.635, 0.735],
    [0.018, 0.118, 0.218, 0.318, 0.425, 0.525, 0.635, 0.735]
  ],
  cardW: 0.105,
  cardH: 0.048,
  minCards: 8
};

const BIWENGER_MARKET_GRID_WIDE = {
  kind: "market",
  positions: ["POR", "DF", "MC", "DL"],
  rowYs: [0.354, 0.544, 0.734, 0.919],
  colXsByRow: [
    [0.016, 0.116, 0.216, 0.316, 0.423, 0.523],
    [0.016, 0.116, 0.216, 0.316, 0.423, 0.523, 0.633, 0.733],
    [0.016, 0.116, 0.216, 0.316, 0.423, 0.523, 0.633, 0.733],
    [0.016, 0.116, 0.216, 0.316, 0.423, 0.523, 0.633, 0.733]
  ],
  cardW: 0.112,
  cardH: 0.052,
  minCards: 8
};

const BIWENGER_SQUAD_GRID = {
  kind: "squad",
  positions: ["POR", "DF", "MC", "DL", "ENT"],
  rowYs: [0.354, 0.544, 0.642, 0.734, 0.928],
  colXs: [0.018, 0.118, 0.218, 0.318],
  cardW: 0.13,
  cardH: 0.055,
  priceYOffset: 0.024,
  priceH: 0.032,
  minCards: 2
};

const BIWENGER_SQUAD_GRID_COMPACT = {
  kind: "squad",
  positions: ["POR", "DF", "MC", "DL", "ENT"],
  rowYs: [0.354, 0.544, 0.642, 0.734, 0.928],
  colXs: [0.02, 0.12, 0.22],
  cardW: 0.145,
  cardH: 0.06,
  priceYOffset: 0.024,
  priceH: 0.032,
  minCards: 2
};

const BIWENGER_SQUAD_GRID_TIGHT = {
  kind: "squad",
  positions: ["POR", "DF", "MC", "DL", "ENT"],
  rowYs: [0.352, 0.542, 0.642, 0.734, 0.928],
  colXs: [0.015, 0.115, 0.215],
  cardW: 0.14,
  cardH: 0.058,
  priceYOffset: 0.024,
  priceH: 0.03,
  minCards: 2
};

const OCR_NAME_CORRECTIONS = {
  "adem arous": "Adem Arous",
  "bekhruz karimov": "Bekhruz Karimov",
  "brown": "Brown",
  "christie": "Christie",
  "de arrascaeta": "De Arrascaeta",
  "elanga": "Anthony Elanga",
  "fernandez pardo": "Matias Fernandez-Pardo",
  "fernandezpardo": "Matias Fernandez-Pardo",
  "gravenberch": "Gravenberch",
  "hugo broos": "Hugo Broos",
  "husam abu dahab": "Husam Abu Dahab",
  "pickford": "Pickford",
  "jordan ayew": "Jordan Ayew",
  "jalal hassan": "Jalal Hassan",
  "jalalhassan": "Jalal Hassan",
  "jean duverne": "Jean Duverne",
  "j quinones": "Julian Quinones",
  "jeremy arevalo": "Jeremy Arevalo",
  "jeremy ar evalo": "Jeremy Arevalo",
  "jeremy ar evalo mera": "Jeremy Arevalo",
  "josue duvergigi": "Josue Duverger",
  "josue duverger": "Josue Duverger",
  "k alizhonov": "K. Alizhonov",
  "kakuta": "Gael Kakuta",
  "lafont": "Lafont",
  "luisromo": "Luis Romo",
  "luis romo": "Luis Romo",
  "matthieu epolo": "Matthieu Epolo",
  "matias galarza": "Matias Galarza",
  "mattias svanberg": "Mattias Svanberg",
  "marc guehi": "Marc Guehi",
  "marc pubill": "Marc Pubill",
  "maignan": "Maignan",
  "merih demiral": "Merih Demiral",
  "meshaal barsham": "Meshaal Barsham",
  "min jae kim": "Min-jae Kim",
  "min jaekim": "Min-jae Kim",
  "minjae kim": "Min-jae Kim",
  "nikola vasilj": "Nikola Vasilj",
  "otamendi": "Otamendi",
  "mudau": "Mudau",
  "orjan nyland": "Orjan Nyland",
  "ozbeh cheshmi": "Roozbeh Cheshmi",
  "patrick berg": "Patrick Berg",
  "provod": "Provod",
  "rafaelledao": "Rafael Leao",
  "rafael ledao": "Rafael Leao",
  "rafael leao": "Rafael Leao",
  "ricardo velho": "Ricardo Velho",
  "robin risser": "Robin Risser",
  "roozbeh cheshmi": "Roozbeh Cheshmi",
  "salem al dawsari": "Salem Al-Dawsari",
  "salem al-dawsari": "Salem Al-Dawsari",
  "samba": "Samba",
  "s. tounekti": "Sebastian Tounekti",
  "s tounekti": "Sebastian Tounekti",
  "santiago arias": "Santiago Arias",
  "scally": "Scally",
  "charles pickel": "Charles Pickel",
  "cristiano ronaldo": "Cristiano Ronaldo",
  "du queiroz": "Du Queiroz",
  "gabriel gudmundsson": "Gabriel Gudmundsson",
  "gabriel gudmundsso": "Gabriel Gudmundsson",
  "joao felix": "Joao Felix",
  "lukebakio": "Lukebakio",
  "matheus cunha": "Matheus Cunha",
  "ahmed al-kassar": "Ahmed Al-Kassar",
  "ahmed alkassar": "Ahmed Al-Kassar",
  "akaydin": "Akaydin",
  "brown": "Brown",
  "cesar montes": "Cesar Montes",
  "carl sainte": "Carl Sainte",
  "thiago almada": "Thiago Almada",
  "toni fruk": "Toni Fruk",
  "trafford": "Trafford"
};

const BIWENGER_OCR_WHITELIST = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz\u00C0\u00C1\u00C2\u00C4\u00C3\u00C5\u00C6\u00C7\u00C8\u00C9\u00CA\u00CB\u00CC\u00CD\u00CE\u00CF\u00D1\u00D2\u00D3\u00D4\u00D6\u00D5\u00D8\u00D9\u00DA\u00DB\u00DC\u00DD\u00E0\u00E1\u00E2\u00E4\u00E3\u00E5\u00E6\u00E7\u00E8\u00E9\u00EA\u00EB\u00EC\u00ED\u00EE\u00EF\u00F1\u00F2\u00F3\u00F4\u00F6\u00F5\u00F8\u00F9\u00FA\u00FB\u00FC\u00FD0123456789. -\u20ac";

const looksLikeBiwengerPoster = (img) => {
  const ratio = img.naturalWidth / img.naturalHeight;
  return img.naturalWidth >= 1100 && img.naturalHeight >= 700 && ratio > 1.35 && ratio < 1.75;
};

const detectCompetitionFromOcrText = (text) => {
  const value = normalize(text);
  if (/\bmundial\b|\bselecciones\b|\bseleccion\b|world cup|worldcup|copa del mundo/.test(value)) {
    return "worldcup";
  }
  if (/\bliga\b|\bclubes\b|\bprimera\b|\blaliga\b/.test(value)) {
    return "club";
  }
  return null;
};

const detectBiwengerPosterKind = (text) => {
  const value = normalize(text);
  if (/\bplantilla\b|\bmi equipo\b/.test(value)) return "squad";
  if (/\bmercado\b/.test(value)) return "market";
  return null;
};

const applyCompetitionHint = (competition, reason = "OCR") => {
  if (!competition || competition === state.competition) return false;
  state.competition = competition;
  const select = qs("#competition-select");
  if (select) select.value = competition;
  setLeagueStatus(`${reason}: competicion cambiada a ${competitionMeta().label}.`);
  return true;
};

const prepareHeaderTextCrop = (img) => {
  const canvas = document.createElement("canvas");
  const crop = {
    x: Math.round(img.naturalWidth * 0.015),
    y: Math.round(img.naturalHeight * 0.035),
    w: Math.round(img.naturalWidth * 0.58),
    h: Math.round(img.naturalHeight * 0.17)
  };
  const scale = 2.5;
  canvas.width = Math.round(crop.w * scale);
  canvas.height = Math.round(crop.h * scale);
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  ctx.drawImage(img, crop.x, crop.y, crop.w, crop.h, 0, 0, canvas.width, canvas.height);
  const image = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const { data } = image;
  for (let i = 0; i < data.length; i += 4) {
    const gray = data[i] * 0.299 + data[i + 1] * 0.587 + data[i + 2] * 0.114;
    const value = gray > 128 ? 0 : 255;
    data[i] = value;
    data[i + 1] = value;
    data[i + 2] = value;
  }
  ctx.putImageData(image, 0, 0);
  return canvas;
};

const biwengerGridCrop = (img, grid, row, col) => {
  const colXs = Array.isArray(grid.colXsByRow?.[row]) ? grid.colXsByRow[row] : grid.colXs;
  const cardW = Array.isArray(grid.cardWByRow) ? (grid.cardWByRow[row] || grid.cardW) : grid.cardW;
  const cardH = Array.isArray(grid.cardHByRow) ? (grid.cardHByRow[row] || grid.cardH) : grid.cardH;
  return {
    x: Math.round(img.naturalWidth * colXs[col]),
    y: Math.round(img.naturalHeight * grid.rowYs[row]),
    w: Math.round(img.naturalWidth * cardW),
    h: Math.round(img.naturalHeight * cardH)
  };
};

const detectBiwengerRowCrops = (img, grid, row) => {
  const fallbackColXs = Array.isArray(grid.colXsByRow?.[row]) ? grid.colXsByRow[row] : grid.colXs;
  const fallbackCardW = Array.isArray(grid.cardWByRow) ? (grid.cardWByRow[row] || grid.cardW) : grid.cardW;
  const fallbackCardH = Array.isArray(grid.cardHByRow) ? (grid.cardHByRow[row] || grid.cardH) : grid.cardH;
  const defaultCrops = fallbackColXs.map((_, col) => biwengerGridCrop(img, grid, row, col));

  const scanWidth = img.naturalWidth;
  const scanY = Math.max(0, Math.round(img.naturalHeight * (grid.rowYs[row] - 0.006)));
  const scanH = Math.max(12, Math.round(img.naturalHeight * Math.max(fallbackCardH * 0.52, 0.026)));
  const canvas = document.createElement("canvas");
  canvas.width = scanWidth;
  canvas.height = scanH;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  ctx.drawImage(img, 0, scanY, scanWidth, scanH, 0, 0, scanWidth, scanH);
  const { data } = ctx.getImageData(0, 0, scanWidth, scanH);
  const density = new Array(scanWidth).fill(0);

  for (let x = 0; x < scanWidth; x += 1) {
    let dark = 0;
    for (let y = 0; y < scanH; y += 1) {
      const index = (y * scanWidth + x) * 4;
      const r = data[index];
      const g = data[index + 1];
      const b = data[index + 2];
      const brightness = r * 0.299 + g * 0.587 + b * 0.114;
      if (brightness < 88) dark += 1;
    }
    density[x] = dark / scanH;
  }

  const smoothed = density.map((_, x) => {
    let total = 0;
    let count = 0;
    for (let offset = -4; offset <= 4; offset += 1) {
      const sample = density[x + offset];
      if (sample === undefined) continue;
      total += sample;
      count += 1;
    }
    return count ? total / count : 0;
  });

  const minWidth = Math.round(img.naturalWidth * (grid.kind === "squad" ? 0.045 : 0.04));
  const segments = [];
  let start = null;
  for (let x = 0; x < smoothed.length; x += 1) {
    if (smoothed[x] >= 0.28) {
      if (start === null) start = x;
    } else if (start !== null) {
      if (x - start >= minWidth) segments.push([start, x - 1]);
      start = null;
    }
  }
  if (start !== null && smoothed.length - start >= minWidth) {
    segments.push([start, smoothed.length - 1]);
  }

  const filtered = segments.filter(([left]) => left > Math.round(img.naturalWidth * 0.01));
  if (filtered.length < Math.min(defaultCrops.length, grid.kind === "squad" ? 2 : 4)) {
    return defaultCrops;
  }

  return filtered.map(([left, right]) => {
    const width = right - left + 1;
    const padX = Math.round(width * 0.08);
    const x = Math.max(0, left - padX);
    const w = Math.min(img.naturalWidth - x, Math.round(width + padX * 2));
    return {
      x,
      y: Math.round(img.naturalHeight * grid.rowYs[row]),
      w,
      h: Math.round(img.naturalHeight * fallbackCardH)
    };
  });
};

const biwengerPriceCrop = (img, grid, row, col, cropOverride = null) => {
  const crop = cropOverride || biwengerGridCrop(img, grid, row, col);
  return {
    x: crop.x,
    y: crop.y + Math.round(img.naturalHeight * (grid.priceYOffset || 0.025)),
    w: crop.w,
    h: Math.round(img.naturalHeight * (grid.priceH || 0.024))
  };
};

const prepareWhiteTextCrop = (img, crop, scale = 5) => {
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(crop.w * scale);
  canvas.height = Math.round(crop.h * scale);
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(img, crop.x, crop.y, crop.w, crop.h, 0, 0, canvas.width, canvas.height);

  const image = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const { data } = image;
  for (let i = 0; i < data.length; i += 4) {
    const isWhiteText = data[i] > 150 && data[i + 1] > 150 && data[i + 2] > 150;
    const value = isWhiteText ? 0 : 255;
    data[i] = value;
    data[i + 1] = value;
    data[i + 2] = value;
  }
  ctx.putImageData(image, 0, 0);
  return canvas;
};

const recognizeBiwengerCrop = async (canvas, whitelist = BIWENGER_OCR_WHITELIST) => {
  const result = await window.Tesseract.recognize(canvas, "eng", {
    ...OCR_ENGINE_OPTIONS,
    tessedit_pageseg_mode: "6",
    tessedit_char_whitelist: whitelist
  });
  return result?.data?.text || "";
};

const parseOcrPriceCandidate = (rawCandidate) => {
  if (!rawCandidate) return null;

  let raw = String(rawCandidate)
    .replace(/[OoUuVv]/g, "0")
    .replace(/[Il]/g, "1")
    .replace(/[\u00a3\u00a2]/g, "\u20ac")
    .replace(/\s+/g, "")
    .replace(/,/g, ".")
    .replace(/[^0-9.]/g, "");

  if (!raw || !/\d/.test(raw)) return null;

  let digits;
  if (raw.includes(".")) {
    const groups = raw.split(".").filter(Boolean);
    if (groups.length > 1 && groups[groups.length - 1].length === 2) {
      groups[groups.length - 1] += "0";
    }
    digits = groups.join("");
  } else {
    digits = raw.replace(/\D/g, "");
    if (digits.length === 5) digits += "0";
    if (digits.length === 4) digits += "00";
  }

  let price = Number(digits);
  if (!Number.isFinite(price)) return null;

  if (price >= 100000) {
    price = Math.round(price / 10000) * 10000;
  }

  if (price < 50000 || price > 50000000) return null;
  return price;
};

const extractOcrPrice = (...texts) => {
  for (const text of texts) {
    const normalized = String(text || "").replace(/[\u00a3\u00a2]/g, "\u20ac");
    const candidates = normalized.match(/[0-9OoUuVvIl][0-9OoUuVvIl.,\s]{3,}[0-9OoUuVvIl]/g) || [];
    for (const candidate of candidates) {
      const price = parseOcrPriceCandidate(candidate);
      if (price) return price;
    }
  }
  return null;
};

const cleanBiwengerOcrName = (rawText) => {
  let name = String(rawText || "")
    .replace(/\s+/g, " ")
    .split(/\s+(?:0|O|\u00a9|\[0\]|\(0\))\b/)[0];

  name = stripPriceText(name)
    .replace(/[^A-Za-z\u00C0-\u017F.\-\s]/g, " ")
    .replace(/\b(?:AEE|EEE|ACE|CN|VK|PYRE|PD|ZEN|BEN|LJ|Et|cE|pv|rr|JEN|Cc|Eo|EN)\b/gi, " ")
    .replace(/\s+/g, " ")
    .trim();

  name = name
    .replace(/([a-z\u00E0-\u00FF])([A-Z\u00C0-\u017F])/g, "$1 $2")
    .replace(/\b([A-Z])\.\s*/g, "$1. ")
    .replace(/\s+/g, " ")
    .trim();

  const tokens = name.split(" ").filter(Boolean);
  while (
    tokens.length > 1
    && !/^[A-Z\u00C0-\u017F]\.$/.test(tokens[0])
    && tokens[0].length <= 3
    && !/[a-z\u00E0-\u00FF]/.test(tokens[0])
  ) {
    tokens.shift();
  }

  name = tokens.join(" ").trim();
  const normalizedKey = normalize(name).replace(/[^\w\s.]/g, "").replace(/\s+/g, " ").trim();
  const corrected = OCR_NAME_CORRECTIONS[normalizedKey] || OCR_NAME_CORRECTIONS[normalizedKey.replace(/\./g, "")];
  return corrected || name;
};

const isTrustedOcrPlayerName = (name) => {
  const key = normalize(name).replace(/[^\w\s.]/g, "").replace(/\s+/g, " ").trim();
  if (!key) return false;
  const correctionKeys = Object.keys(OCR_NAME_CORRECTIONS);
  const correctionValues = Object.values(OCR_NAME_CORRECTIONS).map((value) => normalize(value));
  return correctionKeys.includes(key)
    || correctionValues.includes(key)
    || window.FANTASY_PLAYERS.some((player) => normalize(player.name) === key);
};

const parseBiwengerCardOcr = (text, priceText, position, options = {}) => {
  const name = cleanBiwengerOcrName(text);
  const price = extractOcrPrice(text, priceText);

  if (!name || name.length < 3) return null;
  if (options.requirePrice && !price) return null;
  if (options.requireTrustedName && !isTrustedOcrPlayerName(name)) return null;

  return {
    line: `${name} - ${position}${price ? ` - ${price}` : ""}`,
    name,
    position,
    price
  };
};

const scoreBiwengerCardLines = (lines) => lines.reduce((score, line) => {
  const [name = "", position = "", priceText = ""] = String(line).split(/\s+-\s+/);
  const trusted = isTrustedOcrPlayerName(name) ? 3 : 0;
  const priced = parsePrice(priceText) ? 2 : 0;
  const pos = /^(POR|DF|MC|DL|ENT)$/.test(position) ? 1 : 0;
  return score + trusted + priced + pos;
}, 0);

const extractBiwengerCardsFromGrid = async (img, grid, options = {}) => {
  const cards = [];
  let current = 0;
  const rowCrops = grid.positions.map((_, row) => detectBiwengerRowCrops(img, grid, row));
  const total = rowCrops.reduce((sum, crops) => sum + crops.length, 0);

  for (let row = 0; row < grid.positions.length; row += 1) {
    const crops = rowCrops[row];
    for (let col = 0; col < crops.length; col += 1) {
      current += 1;
      reportOcrStatus(`Cartel Biwenger: leyendo tarjeta ${current}/${total}`, "busy");

      const crop = crops[col];
      const cardCanvas = prepareWhiteTextCrop(img, crop, 5);
      const cardText = await recognizeBiwengerCrop(cardCanvas);
      let priceText = "";
      if (!extractOcrPrice(cardText)) {
        const priceCanvas = prepareWhiteTextCrop(img, biwengerPriceCrop(img, grid, row, col, crop), 9);
        priceText = await recognizeBiwengerCrop(priceCanvas, "0123456789.\u20ac ");
      }

      const parsed = parseBiwengerCardOcr(cardText, priceText, grid.positions[row], {
        requirePrice: grid.kind !== "squad",
        requireTrustedName: options.requireTrustedName || grid.kind === "squad"
      });
      if (parsed) cards.push(parsed.line);
    }
  }

  return [...new Set(cards)];
};

const extractBiwengerPosterTextFromImage = async (file) => {
  const img = await loadImageElement(file);
  if (!looksLikeBiwengerPoster(img)) return null;

  let grid = state.ocrTarget === "team" ? BIWENGER_SQUAD_GRID_COMPACT : BIWENGER_MARKET_GRID;
  state.lastOcrHints.posterKind = grid.kind;
  try {
    reportOcrStatus("Cartel Biwenger: leyendo cabecera...", "busy");
    const headerText = await recognizeBiwengerCrop(
      prepareHeaderTextCrop(img),
      "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz\u00C0\u00C1\u00C2\u00C4\u00C3\u00C7\u00C8\u00C9\u00CA\u00CB\u00CD\u00CE\u00D1\u00D3\u00D4\u00D6\u00DA\u00DC\u00E1\u00E9\u00ED\u00F3\u00FA\u00F1 .-"
    );
    state.lastOcrHints.competition = detectCompetitionFromOcrText(headerText);
    state.lastOcrHints.posterKind = detectBiwengerPosterKind(headerText) || state.lastOcrHints.posterKind;
    if (state.lastOcrHints.posterKind === "squad") {
      grid = BIWENGER_SQUAD_GRID_COMPACT;
    }
  } catch (error) {
    state.lastOcrHints.competition = null;
  }

  const grids = grid.kind === "squad"
    ? [BIWENGER_SQUAD_GRID_COMPACT, BIWENGER_SQUAD_GRID_TIGHT, BIWENGER_SQUAD_GRID]
    : [BIWENGER_MARKET_GRID, BIWENGER_MARKET_GRID_WIDE];
  const attempts = [];
  for (const candidateGrid of grids) {
    const strictCards = await extractBiwengerCardsFromGrid(img, candidateGrid, { requireTrustedName: grid.kind === "market" });
    attempts.push({ grid: candidateGrid, cards: strictCards, score: scoreBiwengerCardLines(strictCards), mode: "strict" });
    if (grid.kind !== "market") {
      continue;
    }
    const looseCards = await extractBiwengerCardsFromGrid(img, candidateGrid);
    attempts.push({ grid: candidateGrid, cards: looseCards, score: scoreBiwengerCardLines(looseCards), mode: "loose" });
  }
  attempts.sort((left, right) => {
    if (right.score !== left.score) return right.score - left.score;
    return right.cards.length - left.cards.length;
  });
  const best = attempts[0];
  if (!best || !best.cards.length) return null;

  if (best.cards.length >= best.grid.minCards) {
    return best.cards.join("\n");
  }

  if (grid.kind === "market" && best.score >= 12 && best.cards.length >= 2) {
    return best.cards.join("\n");
  }

  if (grid.kind === "squad" && best.score >= 10 && best.cards.length >= 2) {
    return best.cards.join("\n");
  }

  return null;
};

const extractTextFromImage = async (file) => {
  if (!window.Tesseract) {
    throw new Error("No se ha podido cargar el motor OCR. Revisa la conexion a internet y recarga la pagina.");
  }

  state.lastOcrHints = {};
  const posterText = await extractBiwengerPosterTextFromImage(file);
  if (posterText) return posterText;
  if (state.lastOcrHints.posterKind === "market") {
    throw new Error("He detectado el cartel del mercado, pero no suficientes tarjetas fiables. Prueba otra vez con la captura completa y nítida.");
  }

  const image = await prepareImageForOcr(file);
  const result = await window.Tesseract.recognize(image, "spa+eng", {
    ...OCR_ENGINE_OPTIONS,
    logger: (message) => {
      if (message.status === "recognizing text") {
        const pct = Math.round((message.progress || 0) * 100);
        reportOcrStatus(`Leyendo captura... ${pct}%`, "busy");
      } else if (message.status) {
        reportOcrStatus(`Preparando OCR: ${message.status}`, "busy");
      }
    }
  });

  const text = result?.data?.text || "";
  state.lastOcrHints.competition = detectCompetitionFromOcrText(text);
  return text;
};

const playerUnavailableForSquadPlanning = (player) => (
  player.outOfCompetition === true
  || player.activeInCompetition === false
  || playerIsEliminatedFromCompetition(player)
  || ["injured", "suspended"].includes(String(player.health?.status || "").toLowerCase())
);

const teamPositionCounts = ({ availableOnly = false } = {}) => state.teamPlayers
  .map(playerForCompetition)
  .filter((player) => !availableOnly || !playerUnavailableForSquadPlanning(player))
  .reduce((counts, player) => {
    const position = player.position || "MC";
    counts[position] = (counts[position] || 0) + 1;
    return counts;
  }, { POR: 0, DF: 0, MC: 0, DL: 0, ENT: 0 });

const squadFitScore = (player) => {
  if (!state.teamPlayers.length) return 58;
  const counts = teamPositionCounts({ availableOnly: true });
  const position = player.position || "MC";
  const target = SQUAD_TARGETS[position] || 4;
  const current = counts[position] || 0;
  const deficit = target - current;

  if (deficit >= 3) return 96;
  if (deficit === 2) return 88;
  if (deficit === 1) return 76;
  if (current >= target + 3) return 28;
  if (current >= target + 1) return 42;
  return 58;
};

const squadFitLabel = (score) => {
  if (score >= 85) return "necesidad alta";
  if (score >= 70) return "cubre carencia";
  if (score <= 35) return "posicion saturada";
  if (score <= 45) return "poca prioridad por plantilla";
  return "encaje neutro";
};

const analyzePlayer = (player, allPlayers) => {
  const totalWeight = Object.values(state.weights).reduce((sum, value) => sum + value, 0) || 1;
  const system = systemScore(player, state.scoring);
  const price = priceScore(player, allPlayers);
  const fit = squadFitScore(player);
  const intelligence = marketIntelligenceForPlayer(player, system, price, fit);
  const relative = marketRelativeProfile(player, allPlayers, intelligence, state.scoring);
  const recent = recentFormProfile(player);
  let score = (
    player.starter * state.weights.starter +
    system * state.weights.system +
    price * state.weights.price +
    player.form * state.weights.form +
    fit * state.weights.fit
  ) / totalWeight;

  score -= riskPenalty(player.risk);
  score += (intelligence.calendar.score - 50) * 0.08;
  score += (intelligence.revaluationScore - 50) * 0.035;
  score += Math.min(3.5, intelligence.pointsPerMillion * 1.5);
  score -= intelligence.contextualRisk * 0.12;
  score += (recent.score - 50) * 0.46;
  score += (fit - 58) * 0.35;
  score += learnedDecisionAdjustment(player, "bid");
  if (recent.hot) score += recent.average >= 8 ? 10 : 7;
  if (recent.cold) {
    score = Math.min(score - (state.preferences.riskAverse ? 24 : 18), state.preferences.riskAverse ? 44 : 52);
  }
  if (recent.noRecentMinutes) {
    score = Math.min(score - (state.preferences.riskAverse ? 38 : 30), state.preferences.riskAverse ? 24 : 32);
  }
  score += (relative.valueScore - 50) * 0.09;
  score += (relative.scarcityScore - 50) * (player.starter >= 60 ? 0.055 : 0.018);
  if (intelligence.role === "Cubre una carencia") score += 2;
  if (relative.scarceFit) score += 2.5;
  if (relative.valueScore >= 72 && player.starter >= 65) score += 2;
  if (relative.overpayRisk) score -= Math.min(8, Math.max(3, (relative.pricePercentile - relative.qualityPercentile) * 0.1));
  if (relative.cheapTrap) {
    score = Math.min(score - (player.starter < 30 ? 22 : 14), player.starter < 30 ? 38 : 50);
  }

  const fantasyAverage = fantasyAveragePointsForScoring(player);
  if (Number.isFinite(fantasyAverage)) {
    score += (fantasyPointScore(player) - 50) * 0.12;
    if (player.starter >= 72 && fantasyAverage >= 8) score += 6;
    else if (player.starter >= 65 && fantasyAverage >= 6) score += 3.5;
    if (fantasyAverage <= 1 && player.starter < 65) score -= 4;
  }

  if (state.preferences.riskAverse && player.risk !== "low") score -= player.risk === "high" ? 10 : 5;
  if (state.preferences.investmentMode) {
    score += Math.min(9, Math.max(-6, player.valueTrend));
    score += (intelligence.revaluationScore - 50) * 0.12;
  }

  if (player.sourceStatus === "manual") {
    score = Math.min(score, state.competition === "worldcup" ? 56 : 60);
  } else if (player.sourceStatus === "seed") {
    score = Math.min(score, 82);
  } else if (player.sourceStatus === "live" && (player.dataConfidence || 0) < 58) {
    score = Math.min(score, 76);
  }

  if (player.health?.status === "suspended") {
    score = Math.min(score - 42, 24);
  } else if (player.health?.status === "injured") {
    score = Math.min(score - 30, 36);
  } else if (player.health?.status === "doubtful") {
    score = Math.min(score - 12, 66);
  }
  if (intelligence.noNextMatch) {
    score = Math.min(score - 28, 42);
  }

  if (player.sourceStatus === "live" && player.starter < 45) {
    score = Math.min(score, 58);
  } else if (player.sourceStatus === "live" && player.starter < 60) {
    score = Math.min(score, 68);
  }

  const fantasyStarter = player.sourceSummary?.fantasy?.nextStarterProbability;
  const fantasyStarterUsed = player.sourceSummary?.fantasy?.usedForStarter;
  if (fantasyStarterUsed && Number.isFinite(fantasyStarter)) {
    if (fantasyStarter <= 10) {
      score = Math.min(score - 36, 22);
    } else if (fantasyStarter <= 20) {
      score = Math.min(score - 18, 40);
    } else if (fantasyStarter <= 30) {
      score = Math.min(score - 12, 50);
    } else if (fantasyStarter <= 40) {
      score = Math.min(score - 6, 58);
    }
  }

  const budget = state.filters.budget;
  const overBudget = budget && player.price > budget;
  if (overBudget && state.preferences.strictBudget) score -= 18;
  const exceedsMaximumBid = playerExceedsMaximumBid(player);
  const maximumBidCap = exceedsMaximumBid ? maximumBidRecommendationCap(player) : null;
  if (exceedsMaximumBid) {
    const gap = maximumBidGap(player);
    const gapRatio = gap / Math.max(Number(player.price || 1), 1);
    score = Math.min(score - 30 - Math.min(26, gapRatio * 78), maximumBidCap);
  }

  const intelligenceBidAdjustment = clamp(
    (intelligence.calendar.score - 50) / 500
    + (intelligence.revaluationScore - 50) / 600
    + (relative.valueScore - 50) / 650
    + (relative.scarceFit ? 0.025 : 0)
    - (relative.cheapTrap ? 0.07 : 0)
    - intelligence.contextualRisk / 900,
    -0.1,
    0.11
  );
  const maxBidMultiplier = (score >= 82 ? 1.14 : score >= 72 ? 1.08 : score >= 62 ? 1.02 : 0.94) + intelligenceBidAdjustment;
  const maxBid = player.price ? Math.round(player.price * maxBidMultiplier / 100000) * 100000 : 0;
  const decision = marketDecisionForPlayer({ ...player, squadFitScore: Math.round(fit), recentForm: recent }, score, intelligence, relative, maxBid);
  if (decision.type === "avoid") {
    score = Math.min(score, maximumBidCap ?? 48);
  } else if (decision.type === "watch") {
    score = Math.min(score, 68);
  } else if (decision.type === "buy") {
    score += 1.5;
  }

  return {
    ...player,
    systemScore: system,
    priceScore: Math.round(price),
    squadFitScore: Math.round(fit),
    recentForm: recent,
    marketIntelligence: intelligence,
    marketRelative: relative,
    recommendation: Math.round(clamp(score)),
    marketDecision: decision,
    maxBid,
    dataConfidence: player.dataConfidence ?? (player.sourceStatus === "manual" ? 30 : 62),
    label: recommendationLabel(score),
    overBudget,
    exceedsMaximumBid,
    maximumBidGap: exceedsMaximumBid ? maximumBidGap(player) : 0
  };
};

const marketAnalysisCache = new Map();
const activeMarketAnalysisKey = () => String(state.activeLeagueId || "local");
const invalidateMarketAnalysisCache = () => marketAnalysisCache.delete(activeMarketAnalysisKey());
const invalidateCalculatedViews = () => {
  invalidateMarketAnalysisCache();
  renderedComponents.delete("market");
  renderedComponents.delete("daily-plan");
  loadedViews.delete("compare");
};

const filteredPlayers = ({ force = false } = {}) => {
  const cacheKey = activeMarketAnalysisKey();
  let analyzed = !force ? marketAnalysisCache.get(cacheKey) : null;
  if (!analyzed) {
    const competitionPlayers = state.players.map(playerForCompetition);
    analyzed = competitionPlayers
      .map((player) => analyzePlayer(player, competitionPlayers))
      .sort(compareMarketRecommendations);
    marketAnalysisCache.set(cacheKey, analyzed);
  }

  return analyzed.filter((player) => {
    const notInTeam = !playerIsAlreadyInTeam(player);
    const positionOk = state.filters.position === "all" || player.position === state.filters.position;
    const budgetOk = !state.filters.budget || !state.preferences.strictBudget || player.price <= state.filters.budget;
    return notInTeam && positionOk && budgetOk;
  });
};

const syncMarketPositionFilter = () => {
  const value = state.filters.position || "all";
  const select = qs("#position-filter");
  if (select && select.value !== value) select.value = value;
  qsa("[data-market-position]").forEach((button) => {
    const active = button.dataset.marketPosition === value;
    button.classList.toggle("active", active);
    button.setAttribute("aria-pressed", String(active));
  });
};

const syncSettingsControls = () => {
  const weightMap = {
    "#weight-start": "starter",
    "#weight-system": "system",
    "#weight-price": "price",
    "#weight-form": "form",
    "#weight-fit": "fit"
  };
  Object.entries(weightMap).forEach(([selector, key]) => {
    const input = qs(selector);
    if (input) input.value = String(state.weights[key]);
  });
  const budget = qs("#budget-filter");
  if (budget) budget.value = state.filters.budget || "";
  const strictBudget = qs("#strict-budget");
  if (strictBudget) strictBudget.checked = Boolean(state.preferences.strictBudget);
  const riskAverse = qs("#risk-averse");
  if (riskAverse) riskAverse.checked = Boolean(state.preferences.riskAverse);
  const investmentMode = qs("#investment-mode");
  if (investmentMode) investmentMode.checked = Boolean(state.preferences.investmentMode);
  const showImageUpload = Boolean(state.preferences.showImageUpload);
  const showImageUploadInput = qs("#show-image-upload");
  if (showImageUploadInput) showImageUploadInput.checked = Boolean(state.preferences.showImageUpload);
  [qs("#market-manual-entry"), qs("#team-manual-entry")].filter(Boolean).forEach((entry) => {
    entry.hidden = !showImageUpload;
  });
  qs("#market-view .input-band")?.classList.toggle("manual-entry-hidden", !showImageUpload);
  const manualCopy = {
      marketKicker: "Entrada", marketTitle: "Mercado y respaldo manual", marketLabel: "Respaldo manual",
      marketImageTitle: "Captura del mercado", marketImageCopy: "Plan B manual. Si Biwenger directo no esta disponible, prueba aqui.",
      teamKicker: "Plantilla", teamTitle: "Tu plantilla actual",
      teamImageTitle: "Captura de tu equipo", teamImageCopy: "Solo como respaldo manual si no puedes importar la plantilla."
  };
  const copyTargets = {
    "#market-manual-kicker": manualCopy.marketKicker, "#market-manual-title": manualCopy.marketTitle,
    "#market-manual-label": manualCopy.marketLabel, "#market-image-title": manualCopy.marketImageTitle,
    "#market-image-copy": manualCopy.marketImageCopy, "#team-manual-kicker": manualCopy.teamKicker,
    "#team-manual-title": manualCopy.teamTitle, "#team-image-title": manualCopy.teamImageTitle,
    "#team-image-copy": manualCopy.teamImageCopy
  };
  Object.entries(copyTargets).forEach(([selector, text]) => {
    const target = qs(selector);
    if (target) target.textContent = text;
  });
  if (!showImageUpload) {
    const marketPreview = qs("#image-preview");
    const teamPreview = qs("#team-image-preview");
    if (marketPreview) marketPreview.hidden = true;
    if (teamPreview) teamPreview.hidden = true;
  }
  refreshOcrAvailability();
  const showMarketAnalysis = qs("#show-market-analysis");
  if (showMarketAnalysis) showMarketAnalysis.checked = Boolean(state.preferences.showMarketAnalysis);
  const showSportDirector = qs("#show-sport-director");
  if (showSportDirector) showSportDirector.checked = state.preferences.showSportDirector !== false;
  const showExperimentalLiveRound = qs("#show-live-round");
  if (showExperimentalLiveRound) showExperimentalLiveRound.checked = Boolean(state.preferences.showExperimentalLiveRound);
  const showFutbolFantasySettings = qs("#show-futbolfantasy-settings");
  if (showFutbolFantasySettings) showFutbolFantasySettings.checked = Boolean(state.preferences.showFutbolFantasySettings);
  const showApiConfig = qs("#show-api-config");
  if (showApiConfig) showApiConfig.checked = Boolean(state.preferences.showApiConfig);
  qs("#futbolfantasy-settings-card")?.toggleAttribute("hidden", !state.preferences.showFutbolFantasySettings);
  qs("#api-config-card")?.toggleAttribute("hidden", !state.preferences.showApiConfig);
  const appearanceMode = qs("#appearance-mode");
  if (appearanceMode && appearanceMode.value !== appThemeMode) appearanceMode.value = appThemeMode;
  const autoSync = qs("#auto-sync-enabled");
  if (autoSync) {
    autoSync.checked = Boolean(state.preferences.autoSync);
    autoSync.disabled = true;
  }
  const startupSync = qs("#startup-sync-enabled");
  if (startupSync) {
    startupSync.checked = state.preferences.startupSync !== false;
    startupSync.disabled = false;
  }
  const notifications = qs("#notifications-enabled");
  if (notifications) notifications.checked = Boolean(state.preferences.notifications);
  const noticePolicy = notificationPolicy();
  ["minimum", "quietStart", "quietEnd", "groupMinutes"].forEach((key) => {
    const input = qs(`#notice-${key}`);
    if (input) input.value = noticePolicy[key];
  });
  state.dailyPlanMode = state.preferences.planMode || state.dailyPlanMode || "balanced";
  updateNotificationStatus();
  const rewards = normalizedRewardPreferences();
  const rewardInputs = {
    "#reward-point-value": rewards.pointValue,
    "#reward-fixed": rewards.fixed,
    "#reward-goal": rewards.goal,
    "#reward-ideal-lineup": rewards.idealLineup,
    "#reward-game-mvp": rewards.gameMvp,
    "#reward-round-rank-1": rewards.roundRank1,
    "#reward-round-rank-2": rewards.roundRank2,
    "#reward-round-rank-3": rewards.roundRank3,
    "#reward-league-rank-1": rewards.leagueRank1,
    "#reward-league-rank-2": rewards.leagueRank2,
    "#reward-league-rank-3": rewards.leagueRank3
  };
  Object.entries(rewardInputs).forEach(([selector, value]) => {
    const input = qs(selector);
    if (input) input.value = value ? formatCurrencyInput(value) : "";
  });
  updateWeightLabels();
  syncMarketPositionFilter();
  applyVisibilityPreferences();
};

const shouldShowMarketAnalysis = () => Boolean(state.preferences.showMarketAnalysis);
const shouldShowSportDirector = () => state.preferences.showSportDirector !== false;
const shouldShowExperimentalLiveRound = () => Boolean(state.preferences.showExperimentalLiveRound);

const applyVisibilityPreferences = () => {
  qs("#daily-command-center")?.toggleAttribute("hidden", !shouldShowSportDirector());
  qs("#market-analysis-center")?.toggleAttribute("hidden", !shouldShowMarketAnalysis());
  qs("#market-decision-center")?.toggleAttribute("hidden", !shouldShowMarketAnalysis());
  const liveRoundTab = qs('[data-league-tab="live-round"]');
  const liveRoundPanel = qs('[data-league-panel="live-round"]');
  if (liveRoundTab) liveRoundTab.hidden = !shouldShowExperimentalLiveRound();
  if (liveRoundPanel) liveRoundPanel.hidden = !shouldShowExperimentalLiveRound();
  if (!shouldShowExperimentalLiveRound() && qs('.league-tab.active')?.dataset.leagueTab === "live-round") {
    openLeaguePanel("fixtures");
  }
};

const updateWeightLabels = () => {
  Object.entries(state.weights).forEach(([key, value]) => {
    const el = qs(`#weight-${key === "starter" ? "start" : key}-value`);
    if (el) el.textContent = `${value}%`;
  });
};

const renderSummary = (players, { includeStrategic = true } = {}) => {
  marketAIController?.refresh();
  qs("#metric-count").textContent = String(players.length);
  qs("#metric-best").textContent = marketTopCandidates(players, 1)[0]?.name || "Sin fichajes recomendables";
  const averageValue = players.length
    ? players.reduce((sum, player) => sum + (player.price || 0), 0) / players.length
    : 0;
  qs("#metric-value").textContent = formatMoney(averageValue);
  qs("#metric-risk").textContent = String(players.filter((player) => player.risk === "high").length);
  renderMarketDecisionCenter(players);
  renderTopFiveRecommendations(players);
  if (includeStrategic && shouldShowMarketAnalysis()) renderStrategicMarket(players);
  renderFinance();
};

const renderMarketOrderSummary = (players) => {
  const actionableCount = players.filter((player) => ["buy", "limited"].includes(player?.marketDecision?.type)).length;
  const kicker = qs("#market-order-kicker");
  const title = qs("#market-order-title");
  const description = qs("#market-order-description");
  if (actionableCount > 0) {
    if (kicker) kicker.textContent = "Prioridad real";
    if (title) title.textContent = "Candidatos primero";
    if (description) description.textContent = `${actionableCount} opción${actionableCount === 1 ? "" : "es"} pujable${actionableCount === 1 ? "" : "s"}. Los perfiles descartados aparecen después.`;
    return;
  }
  if (kicker) kicker.textContent = "Mercado sin opciones";
  if (title) title.textContent = "No hay fichajes recomendables";
  if (description) description.textContent = "Los jugadores mostrados debajo están descartados y se ordenan solo para poder analizarlos.";
};

const renderFinance = () => {
  const authoritativeOffers = Array.isArray(state.biwengerOperations?.offers)
    ? activeOwnBidOffers(state.biwengerOperations.offers)
    : null;
  const ownBids = authoritativeOffers || state.players.filter((player) => playerHasOwnBid(player));
  const activeBids = ownBids.length;
  const bidTotal = authoritativeOffers
    ? authoritativeOffers.reduce((sum, offer) => sum + moneyAmount(offer.amount), 0)
    : ownBids.reduce((sum, player) => sum + Number(playerOwnBidAmount(player) || 0), 0);
  const futureBalance = Number.isFinite(state.finance.balance) ? state.finance.balance - bidTotal : null;
  const teamRevaluation = state.teamPlayers.reduce((sum, player) => {
    const amount = Number(player.biwengerDiff ?? player.sourceSummary?.fantasy?.biwengerDiff);
    return sum + (Number.isFinite(amount) ? amount : 0);
  }, 0);
  const values = {
    "#metric-balance": formatFinanceMoney(state.finance.balance),
    "#metric-team-value": formatFinanceMoney(state.finance.teamValue),
    "#metric-maximum-bid": formatFinanceMoney(state.finance.maximumBid),
    "#metric-bids": String(activeBids),
    "#metric-future-balance": formatFinanceMoney(futureBalance),
    "#team-finance-balance": formatFinanceMoney(state.finance.balance),
    "#team-finance-value": formatFinanceMoney(state.finance.teamValue),
    "#team-finance-revaluation": state.teamPlayers.length ? formatSignedMoney(teamRevaluation) : "S/D",
    "#team-biwenger-credits": state.biwenger.credits !== null && Number.isFinite(Number(state.biwenger.credits))
      ? Number(state.biwenger.credits).toLocaleString("es-ES")
      : "S/D"
  };
  Object.entries(values).forEach(([selector, value]) => {
    const node = qs(selector);
    if (node) node.textContent = value;
  });
  const teamBalance = qs("#team-finance-balance");
  if (teamBalance) {
    const balance = Number(state.finance.balance);
    teamBalance.classList.toggle("finance-negative", Number.isFinite(balance) && balance < 0);
    teamBalance.classList.toggle("finance-positive", Number.isFinite(balance) && balance >= 0);
  }
  const teamRevaluationEl = qs("#team-finance-revaluation");
  if (teamRevaluationEl) {
    teamRevaluationEl.classList.toggle("finance-negative", teamRevaluation < 0);
    teamRevaluationEl.classList.toggle("finance-positive", teamRevaluation > 0);
  }
  const analysis = qs("#bid-analysis");
  if (analysis) {
    analysis.className = `bid-analysis ${Number.isFinite(futureBalance) && futureBalance < 0 ? "danger" : ""}`.trim();
    analysis.textContent = Number.isFinite(state.finance.balance)
      ? `${activeBids} puja${activeBids === 1 ? "" : "s"} activa${activeBids === 1 ? "" : "s"} · ${formatFinanceMoney(bidTotal)} comprometidos · saldo proyectado ${formatFinanceMoney(futureBalance)}${futureBalance < 0 ? " · Riesgo: quedarías en negativo si ganas todas." : ""}`
      : "Conecta Biwenger para analizar el impacto de tus pujas.";
  }
};

const renderBid = (player) => {
  const amount = playerOwnBidAmount(player);
  if (!playerHasOwnBid(player) || amount === null) {
    return `<span class="bid-badge muted">Sin puja</span>`;
  }
  return `<span class="bid-badge active" title="${escapeHtml(player.myBidStatus || player.bidStatus || "Puja activa")}">${formatFinanceMoney(amount)}</span>`;
};

const renderRivalBids = (player, queryable = false) => {
  const totalVisible = Number(player.bidCount || 0);
  const ownText = playerHasOwnBid(player) ? " · incluye tu puja" : "";
  const sourceText = player.bidCountSource ? ` · ${player.bidCountSource}` : "";
  const asBadge = (content, className, title) => queryable
    ? `<button class="bid-badge ${className} query-player-bid-count" type="button" data-query-bid-player="${escapeHtml(player.id)}" title="${escapeHtml(title)}">${content}</button>`
    : `<span class="bid-badge ${className}" title="${escapeHtml(title)}">${content}</span>`;
  if (player.rivalBidVisibility === "amounts" && Number.isFinite(player.highestRivalBid)) {
    return asBadge(`Máx. ${formatFinanceMoney(player.highestRivalBid)}`, "rival", `${totalVisible || player.rivalBidCount} pujas visibles${ownText}${sourceText}`);
  }
  if (totalVisible > 0) {
    return asBadge(`${totalVisible} puja${totalVisible === 1 ? "" : "s"}`, "rival", `${player.rivalBidCount || 0} de rivales${ownText}${sourceText}`);
  }
  if (player.rivalBidVisibility === "count") return asBadge("0 pujas", "muted", sourceText ? sourceText.slice(3) : "Contador consultado");
  if (state.biwenger.marketShowBids === false) {
    return '<span class="bid-badge muted" title="La configuración de esta liga no permite ver el contador">No disponible</span>';
  }
  return asBadge("Consultar", "muted", "Consultar el contador visible de Biwenger");
};

const closeBidCountPopup = () => {
  const popup = qs("#bid-count-popup");
  if (popup) popup.hidden = true;
};

const showBidCountPopup = (title, message, mode = "ready") => {
  const popup = qs("#bid-count-popup");
  if (!popup) return;
  const titleNode = qs("#bid-count-popup-title");
  const messageNode = qs("#bid-count-popup-message");
  const dialog = popup.querySelector(".bid-count-dialog");
  if (titleNode) titleNode.textContent = title;
  if (messageNode) messageNode.textContent = message;
  if (dialog) dialog.dataset.mode = mode;
  popup.hidden = false;
  qs("#close-bid-count-popup")?.focus();
};

const queryPlayerBidCount = async (player, button) => {
  if (!state.biwenger.connected || !player?.biwengerPlayerId) {
    showBidCountPopup("Pujas rivales", "Conecta Biwenger para consultar las pujas visibles de este jugador.", "error");
    return;
  }
  button.disabled = true;
  showBidCountPopup(`Pujas de ${player.name}`, "Consultando la información visible en Biwenger...", "busy");
  try {
    const requestBidCount = async (confirmedCreditCost = false) => {
      const response = await apiFetch("/api/biwenger/bid-count", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          playerId: Number(player.biwengerPlayerId),
          ownerId: Number(player.marketOwnerId || 0),
          confirmedCreditCost
        })
      });
      const payload = await response.json().catch(() => ({}));
      return { response, payload };
    };
    let { response, payload } = await requestBidCount();
    if (response.status === 402 && payload.requiresConfirmation) {
      const accepted = window.confirm("Biwenger cobra 1 moneda por consultar el número de pujas en cuentas básicas. ¿Quieres continuar?");
      if (!accepted) {
        showBidCountPopup(`Pujas de ${player.name}`, "Consulta cancelada. No se ha gastado ninguna moneda.", "ready");
        return;
      }
      ({ response, payload } = await requestBidCount(true));
    }
    if (!response.ok) throw new Error(payload.error || "Biwenger no ha mostrado las pujas de este jugador.");
    const totalCount = Math.max(0, Number(payload.count || 0));
    const rivalCount = Number.isFinite(Number(payload.rivalCount))
      ? Math.max(0, Number(payload.rivalCount || 0))
      : Math.max(0, totalCount - (payload.hasOwnBid || playerHasOwnBid(player) ? 1 : 0));
    state.players = state.players.map((item) => item.id === player.id ? {
      ...item,
      bidCount: totalCount,
      bidCountSource: payload.source || item.bidCountSource || "",
      rivalBidCount: rivalCount,
      rivalBidVisibility: "count"
    } : item);
    invalidateMarketAnalysisCache();
    await saveActiveLeague();
    const message = totalCount > 0
      ? `${totalCount} puja${totalCount === 1 ? "" : "s"} visible${totalCount === 1 ? "" : "s"}${rivalCount !== totalCount ? `; ${rivalCount} de rivales` : ""}.`
      : "No tiene pujas visibles ahora mismo.";
    showBidCountPopup(`Pujas de ${player.name}`, message, "ready");
    renderTable();
  } catch (error) {
    showBidCountPopup(`Pujas de ${player.name}`, error.message || "No se pudieron consultar las pujas.", "error");
  } finally {
    button.disabled = false;
  }
};

const marketSellerInfo = (player) => {
  const type = player.marketSellerType || (Number(player.marketOwnerId || 0) > 0 ? "rival" : "free");
  const name = String(player.marketOwnerName || "").trim();
  return {
    type,
    name: name || (type === "rival" ? "Rival" : "Biwenger"),
    label: player.marketSellerLabel || (type === "rival" ? `Vende ${name || "Rival"}` : "Libre")
  };
};

const renderMarketSellerBadge = (player, compact = false) => {
  const seller = marketSellerInfo(player);
  if (seller.type === "rival") {
    return `<span class="seller-badge rival" title="Jugador puesto en venta por un rival">${compact ? "" : "Rival · "}${escapeHtml(seller.name)}</span>`;
  }
  return `<span class="seller-badge free" title="Jugador libre del mercado Biwenger">${compact ? "" : "Libre · "}Biwenger</span>`;
};

const renderTable = ({ includeStrategic = true } = {}) => {
  if (shouldSkipComponentRender("market", "market")) return;
  const body = qs("#results-body");
  const cards = qs("#results-cards");
  const players = filteredPlayers();
  syncMarketPositionFilter();
  renderSummary(players, { includeStrategic });
  renderMarketOrderSummary(players);
  renderCompareOptions(players);

  if (!players.length) {
    body.innerHTML = `<tr class="empty-row"><td colspan="16">No hay jugadores que cumplan los filtros.</td></tr>`;
    if (cards) {
      cards.innerHTML = `
        <article class="market-card empty">
          <p>No hay jugadores que cumplan los filtros.</p>
        </article>
      `;
    }
    renderEmptyDetail();
    return;
  }

  body.innerHTML = players.map((player) => `
    <tr data-player-id="${player.id}" class="${player.id === state.selectedPlayerId ? "selected" : ""} ${Number(player.bidCount || player.rivalBidCount || 0) > 0 ? "has-rival-bids" : ""} ${marketSellerInfo(player).type === "rival" ? "has-rival-sale" : ""} ${player.exceedsMaximumBid ? "over-maximum-bid" : ""}">
      <td>
        <div class="player-cell">
          ${renderPlayerMedia(player, "sm")}
          <div>
            <div class="player-name-line"><strong>${player.name}</strong>${renderRecentFormDots(player, { showScores: true, showBars: true })}${renderFavoriteButton(player, true)}</div>
            <span>${player.team} - ${player.contextLabel} - ${player.label} ${renderScoringBadge(player)}</span>
            ${player.exceedsMaximumBid ? `<span class="market-warning">Supera tu puja maxima por ${formatFinanceMoney(player.maximumBidGap)}</span>` : ""}
            ${renderMarketSignals(player)}
          </div>
        </div>
      </td>
      <td>${renderPositionBadge(player.position)}</td>
      <td>${renderNextMatch(player)}</td>
      <td>
        <div class="price-cell">
          <strong>${formatMoney(player.price)}</strong>
          ${renderValueTrend(player)}
        </div>
      </td>
      <td>${renderMarketSellerBadge(player)}</td>
      <td>${renderDecisionBadge(player)}</td>
      <td>${renderMaximumBidBadge(player)}</td>
      <td>${renderBid(player)}</td>
      <td>${renderRivalBids(player, true)}</td>
      <td>${player.starter}%</td>
      <td>${player.form}%</td>
      <td>${renderHealthBadge(player)}</td>
      <td><span class="risk-badge ${player.risk}">${riskLabel(player.risk)}</span></td>
      <td><span class="data-badge ${player.sourceStatus || "manual"}">${sourceStatusLabel(player.sourceStatus)}</span></td>
      <td>${renderProfileLink(player)}</td>
      <td>
        <div class="score-meter">
          <strong>${player.recommendation}</strong>${renderPlayerAIButton(player, "market")}
          <div class="bar"><span style="--width: ${player.recommendation}%"></span></div>
        </div>
      </td>
    </tr>
  `).join("");

  if (cards) {
    cards.innerHTML = players.map((player) => `
      <article data-player-id="${player.id}" class="market-card ${player.id === state.selectedPlayerId ? "selected" : ""} ${Number(player.bidCount || player.rivalBidCount || 0) > 0 ? "has-rival-bids" : ""} ${marketSellerInfo(player).type === "rival" ? "has-rival-sale" : ""} ${player.exceedsMaximumBid ? "over-maximum-bid" : ""}">
        <div class="market-card-head">
          <div class="market-card-identity">
            <div class="market-card-copy">
              <div class="player-name-line"><strong>${escapeHtml(player.name)}</strong></div>
              <span class="market-card-team">${renderPositionBadge(player.position)} ${escapeHtml(player.team)}</span>
              <span class="market-card-context">${escapeHtml(player.contextLabel || "")} · ${escapeHtml(player.label || "")}</span>
            </div>
            ${renderPlayerMedia(player, "sm")}
            <div class="market-card-favorite">${renderFavoriteButton(player, true)}</div>
          </div>
        </div>
        <div class="market-card-highlights">
          <span><small>PRECIO</small><strong>${player.price != null && Number.isFinite(Number(player.price)) ? formatMoney(player.price) : "—"}</strong>${renderValueTrend(player)}</span>
          <span><small>PTS TEMPORADA</small><strong>${(player.competitionPoints ?? player.points) != null && Number.isFinite(Number(player.competitionPoints ?? player.points)) ? Number(player.competitionPoints ?? player.points).toLocaleString("es-ES") : "—"}</strong></span>
          <span><small>MEDIA / J.</small><strong>${fantasyAveragePointsForScoring(player) === null ? "—" : Number(fantasyAveragePointsForScoring(player)).toLocaleString("es-ES", { maximumFractionDigits: 1 })}</strong></span>
        </div>
        <div class="market-card-form-row">
          <div class="market-card-form"><span class="market-card-kicker">Últimas jornadas</span>${renderRecentFormDots(player, { showScores: true, showBars: true })}</div>
          <div class="market-card-fixture"><span class="market-card-kicker">Próximo partido</span>${renderNextMatch(player, true)}</div>
        </div>
        <div class="market-card-strip">
          ${renderHealthBadge(player)}
          ${player.overBudget ? `<span class="market-budget-note">Fuera del presupuesto configurado</span>` : player.marketDecision?.budgetGuard?.message ? `<span class="market-budget-note">${escapeHtml(player.marketDecision.budgetGuard.message)}</span>` : ""}
          ${player.exceedsMaximumBid ? `<span class="market-warning">No pujable con tu puja máxima actual</span>` : ""}
        </div>
        <div class="market-card-decision">
          <span class="market-card-ring" aria-label="Análisis ${player.recommendation} de 100">${player.recommendation}</span>
          <div><span class="market-card-kicker">ANÁLISIS · DECISIÓN</span><strong>${renderDecisionBadge(player)}</strong><small>${escapeHtml(player.marketDecision.summary)}</small></div>
        </div>
        <div class="market-card-bids">
          <div><span>VENDEDOR</span><strong>${renderMarketSellerBadge(player, true)}</strong></div>
          <div><span>MI PUJA</span><strong>${renderBid(player)}</strong></div>
          <div><span>TOPE</span><strong>${renderMaximumBidBadge(player, true)}</strong></div>
        </div>
        <div class="market-card-actions">
          ${renderPlayerAIButton(player, "market")}
          <button type="button" class="market-card-compare" data-market-compare="${escapeHtml(player.id)}"><span class="icon icon-compare" aria-hidden="true"></span> Comparar</button>
          <button type="button" class="market-card-detail" data-market-detail="${escapeHtml(player.id)}">Ficha completa</button>
        </div>
        <details class="market-card-more">
          <summary><span class="icon icon-image" aria-hidden="true"></span> Más datos y análisis</summary>
          ${renderMarketSignals(player)}
          <div class="market-card-grid">
          <div class="market-card-stat">
            <span>Rivales</span>
            <strong>${renderRivalBids(player, true)}</strong>
          </div>
          <div class="market-card-stat">
            <span>Titular</span>
            <strong>${player.starter}%</strong>
          </div>
          <div class="market-card-stat">
            <span>Forma</span>
            <strong>${player.form}%</strong>
          </div>
          <div class="market-card-stat">
            <span>Puntos esperados</span>
            <strong>${player.marketIntelligence.expectedPoints.toLocaleString("es-ES")} pts</strong>
          </div>
          <div class="market-card-stat">
            <span>Potencial valor</span>
            <strong>${player.marketIntelligence.revaluationScore}/100</strong>
          </div>
          <div class="market-card-stat">
            <span>Valor relativo</span>
            <strong>${player.marketRelative.valueScore}/100</strong>
          </div>
          <div class="market-card-stat">
            <span>Escasez</span>
            <strong>${player.marketRelative.viableCount}/${player.marketRelative.positionCount} fiables</strong>
          </div>
          <div class="market-card-stat">
            <span>Estado</span>
            <strong>${renderHealthBadge(player)}</strong>
          </div>
          <div class="market-card-stat">
            <span>Riesgo</span>
            <strong><span class="risk-badge ${player.risk}">${riskLabel(player.risk)}</span></strong>
          </div>
          <div class="market-card-stat">
            <span>Datos</span>
            <strong><span class="data-badge ${player.sourceStatus || "manual"}">${sourceStatusLabel(player.sourceStatus)}</span></strong>
          </div>
          <div class="market-card-stat">
            <span>Ficha</span>
            <strong>${renderProfileLink(player)}</strong>
          </div>
          </div>
        </details>
      </article>
    `).join("");
  }

  [body, cards].filter(Boolean).forEach((container) => {
    container.querySelectorAll("[data-market-compare]").forEach((button) => button.addEventListener("click", (event) => {
      event.stopPropagation();
      openView("compare");
      const select = qs("#compare-a");
      if (select) select.value = button.dataset.marketCompare;
      runCompare();
    }));
    container.querySelectorAll("[data-market-detail]").forEach((button) => button.addEventListener("click", (event) => {
      event.stopPropagation();
      state.selectedPlayerId = button.dataset.marketDetail;
      state.pendingMobileDetailOpen = true;
      renderTable();
    }));
    container.querySelectorAll(".query-player-bid-count").forEach((button) => {
      button.addEventListener("click", (event) => {
        event.preventDefault();
        event.stopPropagation();
        const player = players.find((item) => item.id === button.dataset.queryBidPlayer);
        if (player) queryPlayerBidCount(player, button);
      });
    });
    container.querySelectorAll("[data-player-id]").forEach((node) => {
      node.addEventListener("click", (event) => {
        if (event.target.closest(".market-card-more")) return;
        if (event.target.closest(".market-card-actions, .market-card-favorite, .recent-form-dots, .next-match")) return;
        state.selectedPlayerId = node.dataset.playerId;
        state.pendingMobileDetailOpen = true;
        renderTable();
      });
    });
  });

  const shouldOpenMobileDetail = state.pendingMobileDetailOpen;
  state.pendingMobileDetailOpen = false;
  if (!state.selectedPlayerId || !players.some((player) => player.id === state.selectedPlayerId)) {
    const firstCandidate = marketTopCandidates(players, 1)[0];
    if (!firstCandidate) {
      state.selectedPlayerId = null;
      renderEmptyDetail(
        "Sin fichajes recomendables",
        "Todos los jugadores del listado están descartados ahora mismo. Puedes abrir cualquiera para consultar el motivo, pero el sistema no recomienda pujar."
      );
      return;
    }
    state.selectedPlayerId = firstCandidate.id;
    renderDetail(firstCandidate, { openSheet: false });
  } else {
    renderDetail(players.find((player) => player.id === state.selectedPlayerId), { openSheet: shouldOpenMobileDetail });
  }
};

const detailEmptyMarkup = (title = "Selecciona un jugador", description = "Veras la lectura de titularidad, encaje por sistema, precio objetivo y argumentos de fichaje.") => `
  <div class="pitch-visual" aria-hidden="true"><span></span><span></span><span></span></div>
  <h3>${escapeHtml(title)}</h3>
  <p>${escapeHtml(description)}</p>
`;

const buildDetailMarkup = (player) => {
  const sourceSummary = player.sourceSummary || {};
  const health = player.health || {};
  const intelligence = player.marketIntelligence || marketIntelligenceForPlayer(player, player.systemScore || systemScore(player, state.scoring), player.priceScore || 50, player.squadFitScore || squadFitScore(player));
  const relative = player.marketRelative || marketRelativeProfile(player, state.players.map(playerForCompetition), intelligence, state.scoring);
  const recent = player.recentForm || recentFormProfile(player);
  const confidence = analysisConfidence(player);
  const bidPlan = smartBidPlan(player);
  const recentAverage = Number.isFinite(recent.average)
    ? `${recent.average.toLocaleString("es-ES", { maximumFractionDigits: 1 })} pts de media`
    : "sin media fiable";
  const recentCoverage = recent.matches
    ? `${recent.playedCount}/${recent.matches} partidos con minutos`
    : "sin partidos recientes fiables";
  const profileUrl = playerProfileUrl(player);
  const medicalUrl = health.medicalUrl || profileUrl;
  const sourceEvidence = [
    recent.usesPreviousSeason
      ? `Primera jornada sin histórico actual: se usan los últimos datos de ${recent.seasonLabel || "la temporada anterior"}.`
      : null,
    sourceSummary.sampleSize
      ? `Muestra fuente: ${sourceSummary.sampleSize} partidos (${sourceSummary.starts || 0} titularidades, ${sourceSummary.played || 0} con minutos).`
      : null,
    sourceSummary.avgRating ? `Rating medio SofaScore: ${sourceSummary.avgRating}.` : null,
    sourceSummary.fantasy?.seasonStartRate !== null && sourceSummary.fantasy?.seasonStartRate !== undefined && sourceSummary.fantasy?.seasonMatches > 0
      ? `FutbolFantasy temporada: ${sourceSummary.fantasy.seasonStartRate}% titularidades.`
      : null,
    sourceSummary.fantasy?.seasonMinutesRate !== null && sourceSummary.fantasy?.seasonMinutesRate !== undefined
      ? `FutbolFantasy minutos temporada: ${sourceSummary.fantasy.seasonMinutesRate}%.`
      : null,
    sourceSummary.fantasy?.lastThreeMinutes !== null && sourceSummary.fantasy?.lastThreeMinutes !== undefined
      ? `FutbolFantasy media ultimos 3 partidos: ${sourceSummary.fantasy.lastThreeMinutes} minutos.`
      : null,
    Number.isFinite(fantasyAveragePointsForScoring(player))
      ? `FutbolFantasy puntos ${scoringLabel()}: ${fantasyAveragePointsForScoring(player).toLocaleString("es-ES", { maximumFractionDigits: 1 })} por partido.`
      : null,
    sourceSummary.fantasy?.usedForStarter && Number.isFinite(sourceSummary.fantasy?.nextStarterProbability)
      ? `FutbolFantasy proximo once: ${sourceSummary.fantasy.nextStarterProbability}% titular.`
      : null
  ].filter(Boolean);
  const rivalBidDetails = (player.rivalBids || []).map((bid) =>
    `${escapeHtml(bid.userName || "Rival")}: ${Number.isFinite(bid.amount) ? formatFinanceMoney(bid.amount) : "importe oculto"}`
  );
  const argumentsList = [
    `Contexto: ${competitionMeta().label}.`,
    `Calidad de datos: ${sourceStatusLabel(player.sourceStatus)} (${player.dataConfidence || 0}/100); confianza del análisis ${confidence.label} (${confidence.score}/100).`,
    `Titularidad estimada: ${player.starter}%.`,
    `${recent.usesPreviousSeason ? "Referencia de temporada anterior" : "Racha reciente"}: ${recent.label} (${recent.score}/100), ${recentCoverage}, ${recentAverage}.`,
    `Encaje en ${qs("#scoring-system").selectedOptions[0].textContent}: ${player.systemScore}/100.`,
    `Encaje con tu plantilla: ${player.squadFitScore}/100 (${squadFitLabel(player.squadFitScore)}).`,
    `Rol recomendado: ${intelligence.role}.`,
    `Puntos esperados: ${intelligence.expectedPoints.toLocaleString("es-ES")} (${intelligence.pointsPerMillion.toLocaleString("es-ES")} por millón invertido).`,
    `Próximos partidos: ${intelligence.calendar.label} (${intelligence.calendar.score}/100).`,
    `Potencial de revalorización: ${intelligence.revaluationScore}/100.`,
    `Valor relativo de mercado: ${relative.valueScore}/100 (${relative.label}); precio percentil ${relative.pricePercentile} y calidad percentil ${relative.qualityPercentile} entre ${POSITION_NAMES[relative.position] || relative.position}.`,
    `Escasez de posición: ${relative.scarcityScore}/100; ${relative.viableCount} de ${relative.positionCount} perfiles de ${relative.position} parecen fiables en este mercado.`,
    relative.cheapTrap ? "Alerta de ganga trampa: el precio parece bajo, pero no compensa si la titularidad o puntos esperados no acompañan." : null,
    relative.overpayRisk ? "Riesgo de sobreprecio: está caro para la calidad relativa que ofrece frente a jugadores de su posición." : null,
    intelligence.contextualReasons.length ? `Riesgo contextual: ${intelligence.contextualRisk}/100 por ${intelligence.contextualReasons.join(", ")}.` : `Riesgo contextual: ${intelligence.contextualRisk}/100.`,
    `Precio objetivo: hasta ${formatMoney(player.maxBid)} segun riesgo y puntuacion.`,
    bidPlan.recommendedBid ? `Puja inteligente: sugerida ${formatFinanceMoney(bidPlan.recommendedBid)}, tope racional ${formatFinanceMoney(bidPlan.rationalMax)} y agresiva ${formatFinanceMoney(bidPlan.aggressiveBid)}.` : "Puja inteligente: no comprometer saldo ahora.",
    player.exceedsMaximumBid
      ? `Puja maxima Biwenger: ${formatFinanceMoney(currentMaximumBid())}. No puedes pujar salvo que aumentes saldo o vendas por al menos ${formatFinanceMoney(player.maximumBidGap)}.`
      : currentMaximumBid() !== null && currentMaximumBid() >= 0
        ? `Puja maxima Biwenger: ${formatFinanceMoney(currentMaximumBid())}.`
        : null,
    health.status && health.status !== "available" && health.status !== "unknown"
      ? `Estado medico: ${health.label}${health.expectedReturn ? ` (${health.expectedReturn})` : ""}.`
      : null,
    player.note
  ].filter(Boolean);

  return `
    <div class="detail-header">
      <div class="detail-title">
        ${renderPlayerMedia(player, "lg")}
        <div>
          <div class="detail-title-line"><h3>${escapeHtml(player.name)}</h3>${renderRecentFormDots(player)}</div>
          <p>${escapeHtml(player.team)} - ${escapeHtml(player.contextLabel)} - ${renderPositionBadge(player.position)} ${renderScoringBadge(player)}</p>
        </div>
      </div>
      <div class="score-ring" style="--score: ${player.recommendation}">
        <span>${player.recommendation}</span>
      </div>
    </div>
    ${renderPlayerAIButton(player, "market")}
    ${renderDecisionDetail(player)}
    <p class="decision-evidence">${escapeHtml(decisionEvidence({ player, type: "bid" }))} ${renderProfileLink(player)}</p>
    <section class="smart-bid-detail">
      <div class="section-heading compact-heading">
        <div><p class="eyebrow">Puja inteligente</p><h3>${escapeHtml(playerDecisionSentence(player))}</h3></div>
        ${renderConfidenceBadge(player)}
      </div>
      ${renderSmartBidSummary(player)}
    </section>
    <div class="detail-grid">
      <div class="detail-stat"><span>Precio</span><strong>${formatMoney(player.price)}</strong></div>
      <div class="detail-stat"><span>Vendedor</span><strong>${renderMarketSellerBadge(player)}</strong></div>
      <div class="detail-stat"><span>Decisión</span><strong>${renderDecisionBadge(player)}</strong></div>
      <div class="detail-stat"><span>Puja recomendada</span><strong>${player.marketDecision?.recommendedBid ? formatFinanceMoney(player.marketDecision.recommendedBid) : "No pujar"}</strong></div>
      <div class="detail-stat"><span>Tu puja</span><strong>${playerHasOwnBid(player) ? formatFinanceMoney(playerOwnBidAmount(player)) : "Sin puja"}</strong></div>
      <div class="detail-stat"><span>Pujas rivales</span><strong>${renderRivalBids(player)}</strong></div>
      <div class="detail-stat"><span>Oferta max.</span><strong>${formatMoney(player.maxBid)}</strong></div>
      <div class="detail-stat ${player.exceedsMaximumBid ? "danger" : ""}"><span>Puja max. Biwenger</span><strong>${renderMaximumBidBadge(player)}</strong></div>
      <div class="detail-stat"><span>Riesgo</span><strong>${riskLabel(player.risk)}</strong></div>
      <div class="detail-stat ${recent.cold || recent.noRecentMinutes ? "danger" : ""}"><span>Racha reciente</span><strong>${escapeHtml(recent.label)} · ${recent.score}/100</strong></div>
      <div class="detail-stat"><span>Contexto</span><strong>${player.contextLabel}</strong></div>
      <div class="detail-stat"><span>Datos</span><strong>${sourceStatusLabel(player.sourceStatus)}</strong></div>
      <div class="detail-stat"><span>Confianza</span><strong>${confidence.label} · ${confidence.score}/100</strong></div>
      <div class="detail-stat"><span>Estado</span><strong>${healthMeta(player).label}</strong></div>
      <div class="detail-stat"><span>Plantilla</span><strong>${player.squadFitScore}/100</strong></div>
      <div class="detail-stat"><span>Tendencia</span><strong>${player.valueTrend > 0 ? "+" : ""}${player.valueTrend}%</strong></div>
      <div class="detail-stat"><span>Rol sugerido</span><strong>${escapeHtml(intelligence.role)}</strong></div>
      <div class="detail-stat"><span>Puntos esperados</span><strong>${intelligence.expectedPoints.toLocaleString("es-ES")} pts</strong></div>
      <div class="detail-stat"><span>Valor esperado</span><strong>${intelligence.pointsPerMillion.toLocaleString("es-ES")} pts/M</strong></div>
      <div class="detail-stat"><span>Valor relativo</span><strong>${relative.valueScore}/100</strong></div>
      <div class="detail-stat"><span>Escasez posición</span><strong>${relative.scarcityScore}/100</strong></div>
      <div class="detail-stat"><span>Precio pos.</span><strong>P${relative.pricePercentile}</strong></div>
      <div class="detail-stat"><span>Calidad pos.</span><strong>P${relative.qualityPercentile}</strong></div>
      <div class="detail-stat"><span>Calendario</span><strong>${intelligence.calendar.score}/100</strong></div>
      <div class="detail-stat"><span>Revalorización</span><strong>${intelligence.revaluationScore}/100</strong></div>
      <div class="detail-stat"><span>Riesgo contextual</span><strong>${intelligence.contextualRisk}/100</strong></div>
      <div class="detail-stat"><span>Tope racional</span><strong>${bidPlan.rationalMax ? formatFinanceMoney(bidPlan.rationalMax) : "S/D"}</strong></div>
      <div class="detail-stat"><span>Modo agresivo</span><strong>${bidPlan.aggressiveBid ? formatFinanceMoney(bidPlan.aggressiveBid) : "S/D"}</strong></div>
      ${player.referenceValue ? `<div class="detail-stat"><span>Valor ref.</span><strong>${formatMoney(player.referenceValue)}</strong></div>` : ""}
    </div>
    <section class="market-intelligence-detail">
      <div class="section-heading compact-heading">
        <div><p class="eyebrow">Próximas 3 jornadas</p><h3>${escapeHtml(intelligence.calendar.label)}</h3></div>
      </div>
      ${renderUpcomingCalendar(player)}
    </section>
    <form class="bid-form" data-bid-player-id="${player.biwengerPlayerId || ""}" data-bid-owner-id="${player.marketOwnerId || ""}" data-minimum-bid="${Math.max(1, player.price || 1)}">
      <label>
        Nueva puja
        <input class="bid-amount-input currency-input" type="text" inputmode="numeric" value="${formatCurrencyInput(Math.max(player.price || 0, playerOwnBidAmount(player) || 0, player.marketDecision?.recommendedBid || 0))}" />
      </label>
      <button class="primary-button place-bid-button" type="submit" ${!state.biwenger.connected || !player.biwengerPlayerId || player.exceedsMaximumBid ? "disabled" : ""}>${player.exceedsMaximumBid ? "Supera puja maxima" : "Enviar a Biwenger"}</button>
      <small>${player.exceedsMaximumBid ? `Tu puja maxima actual es ${formatFinanceMoney(state.finance.maximumBid)} y el precio minimo supera ese limite.` : (player.rivalBidCount ? "Se muestran solo las pujas rivales que Biwenger revela." : "Biwenger puede ocultar las pujas rivales hasta el cierre.")}</small>
    </form>
    ${rivalBidDetails.length ? `<div class="rival-bid-list"><strong>Pujas rivales visibles</strong>${rivalBidDetails.map((bid) => `<span>${bid}</span>`).join("")}</div>` : ""}
    <div class="recommendation-box">
      <strong>${player.label}</strong><br />
      ${player.overBudget ? "Supera tu presupuesto configurado. " : ""}${player.exceedsMaximumBid ? "No es pujable con tu puja maxima actual. " : ""}${buildRecommendationCopy(player)}
    </div>
    <ul class="argument-list">
      ${argumentsList.map((item) => `<li>${item}</li>`).join("")}
      ${health.detail ? `<li>Parte medico: ${escapeHtml(health.detail)}${health.expectedReturn ? ` - ${escapeHtml(health.expectedReturn)}` : ""}.</li>` : ""}
      ${medicalUrl ? `<li>Ficha/parte: <a href="${medicalUrl}" target="_blank" rel="noopener">${health.medicalUrl ? "Parte medico" : (player.sourceLinks?.futbolFantasy ? "FutbolFantasy" : "Jornada Perfecta")}</a>.</li>` : ""}
      ${sourceEvidence.map((item) => `<li>${item}</li>`).join("")}
      <li>${player.sourceStatus === "live" ? "Fuentes usadas" : "Referencias pendientes de conectar"}: ${(player.sources || []).join(", ")}.</li>
      ${(player.riskReasons || []).map((item) => `<li>${item}.</li>`).join("")}
    </ul>
  `;
};

const closeMobileDetail = () => {
  const sheet = qs("#market-detail-sheet");
  if (!sheet) return;
  sheet.hidden = true;
  document.body.classList.remove("sheet-open");
};

const openMobileDetail = () => {
  const sheet = qs("#market-detail-sheet");
  if (!sheet) return;
  sheet.hidden = false;
  document.body.classList.add("sheet-open");
  window.setTimeout(() => qs("#close-market-detail")?.focus(), 0);
};

const closeTeamDetail = () => {
  const sheet = qs("#team-detail-sheet");
  if (!sheet) return;
  sheet.hidden = true;
  document.body.classList.remove("sheet-open");
};

const openTeamDetail = () => {
  const sheet = qs("#team-detail-sheet");
  if (!sheet) return;
  sheet.hidden = false;
  document.body.classList.add("sheet-open");
  window.setTimeout(() => qs("#close-team-detail")?.focus(), 0);
};

const renderEmptyDetail = (title, description) => {
  const mobileDetail = qs("#mobile-player-detail");
  if (mobileDetail) {
    mobileDetail.className = "detail-empty";
    mobileDetail.innerHTML = detailEmptyMarkup(title, description);
  }
  closeMobileDetail();
};

const renderDetail = (player, options = {}) => {
  if (!player) {
    renderEmptyDetail();
    return;
  }

  const markup = buildDetailMarkup(player);
  const mobileDetail = qs("#mobile-player-detail");
  const title = qs("#market-detail-title");
  if (mobileDetail) {
    mobileDetail.className = "";
    mobileDetail.innerHTML = markup;
  }
  if (title) title.textContent = player.name;
  qsa(".bid-form").forEach((form) => {
    bindCurrencyInputs(form);
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      placeBiwengerBid(form);
    });
  });
  if (options.openSheet) {
    openMobileDetail();
  }
};

const ownClauseVisible = (player) => state.biwenger.connected
  && state.biwenger.leaguePremium && state.biwenger.clauseEnabled
  && Number(state.biwenger.leagueId) === Number(activeLeague()?.biwengerLeagueId)
  && Number(player.clause) > 0;

let ownClauseRequest = 0;
const editOwnClause = async (player) => {
  const dialog = qs("#own-clause-editor");
  if (!dialog || dialog.open || !ownClauseVisible(player) || !state.biwenger.clauseEditable) return;
  const scope = leagueCenterScope();
  const playerId = Number(player.biwengerPlayerId);
  if (!playerId) return;
  const request = ++ownClauseRequest;
  const form = dialog.querySelector("form");
  const input = form.elements.investment;
  const status = form.querySelector("[data-clause-status]");
  const preview = form.querySelector("[data-clause-preview]");
  const current = form.querySelector("[data-clause-current]");
  const submit = form.querySelector('[type="submit"]');
  const close = form.querySelector("[data-clause-close]");
  const isCurrent = () => scope.isCurrent() && dialog.open && request === ownClauseRequest;
  close.onclick = () => dialog.close();
  dialog.oncancel = null;
  close.disabled = false;
  input.disabled = submit.disabled = true;
  form.onsubmit = (event) => event.preventDefault();
  input.oninput = null;
  qs("#own-clause-title").textContent = `Cláusula de ${player.name}`;
  current.textContent = preview.textContent = "";
  status.textContent = "Consultando cláusula y saldo en Biwenger…";
  dialog.showModal();
  try {
    const response = await apiFetch(`/api/biwenger/own-clause?leagueId=${scope.leagueId}&playerId=${playerId}`);
    const quote = await response.json().catch(() => ({}));
    if (!isCurrent()) return;
    if (!response.ok || Number(quote.leagueId) !== scope.leagueId || Number(quote.playerId) !== playerId) {
      throw new Error(quote.error || "No se pudo confirmar la cláusula.");
    }
    current.textContent = `Cláusula actual ${formatFinanceMoney(quote.clause)} · Saldo ${formatFinanceMoney(quote.balance)}`;
    status.textContent = "";
    input.disabled = false;
    input.max = String(quote.maximumInvestment);
    input.value = String(quote.investment);
    const updatePreview = () => {
      const amount = input.valueAsNumber;
      const valid = input.validity.valid && Number.isInteger(amount);
      submit.disabled = !valid || amount === quote.investment;
      const delta = amount - quote.investment;
      preview.textContent = valid
        ? `Cláusula estimada ${formatFinanceMoney(Math.round(quote.clause + delta * quote.increment))} · Saldo previsto ${formatFinanceMoney(quote.balance - delta)}`
        : `Inversión máxima ${formatFinanceMoney(quote.maximumInvestment)}.`;
    };
    input.oninput = updatePreview;
    updatePreview();
    form.onsubmit = async (event) => {
      event.preventDefault();
      if (!isCurrent() || submit.disabled) return;
      const amount = input.valueAsNumber;
      input.disabled = submit.disabled = close.disabled = true;
      dialog.oncancel = (cancel) => cancel.preventDefault();
      status.textContent = "Guardando en Biwenger…";
      try {
        const update = await apiFetch("/api/biwenger/own-clause", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ leagueId: scope.leagueId, playerId, amount, expectedInvestment: quote.investment, expectedClause: quote.clause })
        });
        const result = await update.json().catch(() => ({}));
        if (!isCurrent()) return;
        if (!update.ok || result.ok !== true) throw new Error(result.error || "Biwenger no confirmó el resultado.");
        status.textContent = "Biwenger ha guardado la cláusula. Actualizando plantilla y saldo…";
        await refreshVisibleSections("team");
        if (isCurrent()) status.textContent = "Cláusula guardada en Biwenger.";
      } catch (error) {
        if (isCurrent()) status.textContent = error.message || "No se pudo ajustar la cláusula.";
      } finally {
        if (isCurrent()) {
          close.disabled = false;
          dialog.oncancel = null;
        }
      }
    };
  } catch (error) {
    if (isCurrent()) status.textContent = error.message || "No se pudo consultar la cláusula.";
  }
};

const buildTeamPlayerDetailMarkup = (player) => {
  const intelligence = player.marketIntelligence || marketIntelligenceForPlayer(player, systemScore(player, state.scoring), player.priceScore || 50, player.squadFitScore || squadFitScore(player));
  const recent = player.recentForm || recentFormProfile(player);
  const confidence = analysisConfidence(player);
  const health = healthMeta(player);
  const points = playerAccumulatedPoints(player, { allowMissing: true });
  const lineupScore = lineupPlayerScore(player);
  return `
    <div class="team-detail-card">
      <div class="team-detail-hero">
        ${renderPlayerMedia(player, "lg")}
        <div>
          <p class="eyebrow">Mi equipo</p>
          <div class="player-name-line"><h3>${escapeHtml(player.name)}</h3>${renderRecentFormDots(player)}</div>
          <p>${renderPositionIcon(player.position)} ${renderScoringBadge(player)} ${escapeHtml(player.team || "Sin equipo")}</p>
        </div>
      </div>
      <div class="detail-grid">
        <div class="detail-stat"><span>Puntos · ${escapeHtml(scoringLabel())}</span><strong>${points === null ? "S/D" : `${points.toLocaleString("es-ES")} pts`}</strong></div>
        ${ownClauseVisible(player)
          ? `<div class="detail-stat"><span>Cláusula</span><strong>${formatFinanceMoney(player.clause)}</strong>${state.biwenger.clauseEditable
            ? '<button type="button" class="ghost-button" data-edit-own-clause>Ajustar cláusula</button>' : ""}</div>` : ""}
        <div class="detail-stat"><span>Titularidad</span><strong>${player.starter}%</strong></div>
        <div class="detail-stat"><span>Once ideal</span><strong>${lineupScore}/100</strong></div>
        <div class="detail-stat"><span>Estado</span><strong>${health.label}</strong></div>
        <div class="detail-stat"><span>Racha</span><strong>${escapeHtml(recent.label)} · ${recent.score}/100</strong></div>
        <div class="detail-stat"><span>Confianza</span><strong>${confidence.label} · ${confidence.score}/100</strong></div>
        <div class="detail-stat"><span>Precio</span><strong>${formatMoney(player.price)}</strong></div>
        <div class="detail-stat"><span>Rol esperado</span><strong>${escapeHtml(intelligence.role)}</strong></div>
      </div>
      <div class="team-detail-actions">
        ${renderPlayerAIButton(player, "squad")}
        ${renderFavoriteButton(player, true)}
        ${renderHealthBadge(player)}
        ${renderValueTrend(player, { compact: true })}
        ${renderProfileLink(player)}
      </div>
      <div class="recommendation-box">
        <strong>${escapeHtml(player.name)}</strong><br />
        ${health.detail ? `${escapeHtml(health.detail)}. ` : ""}${intelligence.summary || "Sin incidencias críticas con los datos guardados."}
      </div>
      ${renderUpcomingCalendar(player)}
    </div>
  `;
};

const renderTeamPlayerDetail = (player, { openSheet = false } = {}) => {
  const target = qs("#mobile-team-detail");
  const title = qs("#team-detail-title");
  if (!target || !player) return;
  target.className = "";
  target.innerHTML = buildTeamPlayerDetailMarkup(player);
  target.querySelector("[data-edit-own-clause]")?.addEventListener("click", () => void editOwnClause(player));
  if (title) title.textContent = player.name;
  target.querySelectorAll("[data-favorite-player]").forEach((button) => button.addEventListener("click", (event) => {
    event.preventDefault();
    event.stopPropagation();
    const favorite = favoritePlayerFromKey(button.dataset.favoritePlayer);
    if (favorite) toggleFavoritePlayer(favorite);
  }));
  if (openSheet && isCompactTeamLayout()) {
    openTeamDetail();
  }
};

const buildRecommendationCopy = (player) => {
  if (player.marketDecision?.type === "buy") {
    return `Accion recomendada: fichar. Puja sugerida ${formatFinanceMoney(player.marketDecision.recommendedBid)} y tope razonable ${formatFinanceMoney(player.marketDecision.reasonableLimit)}. ${player.marketDecision.reasons.join(" ")}`;
  }
  if (player.marketDecision?.type === "limited") {
    return `Accion recomendada: pujar con limite. No pasaría de ${formatFinanceMoney(player.marketDecision.reasonableLimit)}. ${player.marketDecision.reasons.join(" ")}`;
  }
  if (player.marketDecision?.type === "watch") {
    return `Accion recomendada: vigilar. Esperaría a mejor precio o más datos antes de comprometer saldo. ${player.marketDecision.reasons.join(" ")}`;
  }
  if (player.marketDecision?.type === "avoid") {
    return `Accion recomendada: evitar por ahora. ${player.marketDecision.reasons.join(" ")}`;
  }
  if (player.exceedsMaximumBid) {
    return `Necesitas liberar al menos ${formatFinanceMoney(player.maximumBidGap)} para poder pujar. Aunque guste deportivamente, ahora debe bajar en prioridad frente a opciones pujables.`;
  }
  const intelligence = player.marketIntelligence;
  const relative = player.marketRelative;
  if (relative?.cheapTrap) {
    return `Parece barato frente a su posicion, pero es una ganga trampa: titularidad baja o pocos puntos esperados. Solo entraría si buscas especulación muy barata.`;
  }
  if (relative?.overpayRisk && player.recommendation < 72) {
    return `El precio está por encima de su calidad relativa en ${POSITION_NAMES[relative.position] || relative.position}. No sobrepujes salvo necesidad clara de plantilla.`;
  }
  if (intelligence?.role === "Evitar por ahora") {
    return `No conviene pujar ahora: ${intelligence.contextualReasons.join(", ") || "el riesgo supera el retorno esperado"}.`;
  }
  if (relative?.scarceFit && relative.valueScore >= 65) {
    return `Sube en prioridad porque combina buen valor relativo con escasez en ${POSITION_NAMES[relative.position] || relative.position}: hay ${relative.viableCount} perfiles fiables de ${relative.position} en el mercado.`;
  }
  if (intelligence?.role === "Inversión") {
    return `Interesante para invertir: potencial de valor ${intelligence.revaluationScore}/100 y ${intelligence.pointsPerMillion.toLocaleString("es-ES")} puntos esperados por millón.`;
  }
  if (intelligence?.role === "Cubre una carencia") {
    return `Priorízalo para equilibrar tu plantilla; cubre una necesidad y ofrece ${intelligence.expectedPoints.toLocaleString("es-ES")} puntos esperados.`;
  }
  if (player.recommendation >= 82) {
    return `Merece puja decidida como ${String(intelligence?.role || "titular").toLowerCase()} si no rompe tu estructura salarial.`;
  }
  if (player.recommendation >= 72) {
    return "Buena compra si el mercado no se calienta demasiado.";
  }
  if (player.recommendation >= 62) {
    return "Interesante como oportunidad, pero controla la sobrepuja.";
  }
  return "Compra solo si necesitas cubrir posicion o especular barato.";
};

const currentOwnTeamRoundPoints = () => {
  const snapshot = state.currentRoundPoints;
  const own = snapshot?.ownTeamRound;
  const context = decisionContextKey();
  const issue = state.currentRoundPointsIssue;
  const round = snapshot?.contextKey === context ? String(snapshot.name || "") : "";
  const reasons = {
    pending: "Sin puntuaciones confirmadas para tu alineación",
    "no-lineup": "Biwenger no devolvió tu alineación para esta jornada",
    "provider-error": "No se pudieron consultar tus puntos en Biwenger"
  };
  const reason = issue?.contextKey === context && issue.generation === state.biwenger.contextGeneration
    ? reasons["provider-error"]
    : snapshot?.contextKey === context ? reasons[snapshot.ownRoundStatus] : "";
  const missing = { total: null, reliable: false, label: [round, reason || "Sin total oficial disponible para la jornada actual"].filter(Boolean).join(" · ") };
  if (!snapshot || !own || snapshot.contextKey !== decisionContextKey()) return missing;
  if (snapshot.id === null || snapshot.id === undefined || String(own.roundId) !== String(snapshot.id)) return missing;
  const userId = Number(state.biwenger.userId || 0), scoreId = Number(state.biwenger.scoreId || 0);
  if (!(userId > 0) || Number(own.userId) !== userId || !(scoreId > 0)
    || Number(snapshot.scoreId) !== scoreId || Number(own.scoreId) !== scoreId) return missing;
  const raw = own.total;
  if (raw === null || raw === undefined || raw === "" || !Number.isFinite(Number(raw))) return missing;
  const total = Number(raw), known = Math.max(0, Number(own.known || 0)), count = Math.max(0, Number(own.count || 0));
  const roundName = round || own.roundName || "Jornada actual";
  const score = String(snapshot.scoreName || state.biwenger.scoreName || "");
  const updated = new Date(own.updatedAt || 0);
  const timestamp = updated.getTime() > 0 ? updated.toLocaleString("es-ES", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }) : "sin hora confirmada";
  if (own.totalReliable === true) return { total, reliable: true, label: `${roundName}${score ? ` · ${score}` : ""} · Total oficial · ${timestamp}` };
  if (known > 0 && count > 0) return { total, reliable: false, label: `${roundName}${score ? ` · ${score}` : ""} · Subtotal del once oficial (${known}/${count}) · ${timestamp}` };
  return missing;
};

const renderTeam = () => {
  if (shouldSkipComponentRender("team", "team")) return;
  const roster = qs("#team-roster");
  const countsEl = qs("#team-position-counts");
  if (!roster || !countsEl) return;
  renderFinance();
  const roundPoints = currentOwnTeamRoundPoints();
  const roundPointsEl = qs("#team-squad-points");
  if (roundPointsEl) {
    roundPointsEl.textContent = roundPoints.total === null ? "S/D" : `${roundPoints.total.toLocaleString("es-ES")} pts${roundPoints.reliable ? "" : " (subtotal)"}`;
    roundPointsEl.title = roundPoints.label;
    qs("#team-squad-points-status").textContent = roundPoints.label;
  }
  applyFutbolFantasySession(state.futbolFantasy);
  const incomingOffers = activeIncomingOffers(state.biwengerOperations?.offers || []);

  const counts = teamPositionCounts();
  countsEl.innerHTML = Object.entries(SQUAD_TARGETS).map(([position, target]) => {
    const count = counts[position] || 0;
    const status = count < target ? "need" : count > target + 1 ? "full" : "ok";
    return `
      <div class="position-count ${status} pos-${position}">
        <span>${position}</span>
        <strong>${count}</strong>
        <small>Objetivo ${target}</small>
      </div>
    `;
  }).join("");

  if (!state.teamPlayers.length) {
    roster.innerHTML = `<p class="muted-empty">Carga tu equipo para ajustar las recomendaciones del mercado.</p>`;
    closeTeamDetail();
    if (shouldShowMarketAnalysis()) renderBidSaleAssistant();
    renderTeamAlerts();
    renderTeamNews();
    return;
  }

  const players = state.teamPlayers
    .map(playerForCompetition)
    .map((player) => analyzePlayer(player, state.teamPlayers.map(playerForCompetition)))
    .sort((a, b) => (POSITION_ORDER[a.position] ?? 99) - (POSITION_ORDER[b.position] ?? 99)
      || playerAccumulatedPoints(b) - playerAccumulatedPoints(a));

  const incomingByPlayerId = new Map(incomingOffers.map((offer) => [Number(offer.playerId || 0), offer]));
  const existingGroups = [...roster.querySelectorAll("details.roster-group")];
  const expandedGroups = new Set(existingGroups.filter((group) => group.open).map((group) => group.dataset.position));
  const compactRoster = window.matchMedia("(max-width: 900px)").matches;
  const firstPosition = players[0]?.position;
  roster.innerHTML = Object.keys(POSITION_ORDER).map((position) => {
    const group = players.filter((player) => player.position === position);
    if (!group.length) return "";
    return `
      <details class="roster-group" data-position="${position}" ${!compactRoster || (existingGroups.length ? expandedGroups.has(position) : position === firstPosition) ? "open" : ""}>
        <summary class="roster-group-header">
          ${renderPositionIcon(position)}
          <strong>${POSITION_NAMES[position]}</strong>
          <span>${group.length}</span>
        </summary>
        ${group.map((player) => `
          ${(() => {
            const incomingOffer = incomingByPlayerId.get(Number(player.biwengerPlayerId || 0));
            const hasOffer = Boolean(incomingOffer);
            const accumulatedPoints = playerAccumulatedPoints(player, { allowMissing: true });
            const clauseAction = ownClauseVisible(player) ? (state.biwenger.clauseEditable
              ? `<button class="team-offer-chip" data-roster-clause="${escapeHtml(player.id)}" type="button" aria-label="Ajustar cláusula de ${escapeHtml(player.name)}">Cláusula ${formatFinanceMoney(player.clause)}</button>`
              : `<span class="clause-badge">Cláusula ${formatFinanceMoney(player.clause)}</span>`) : "";
            return `
          <div class="mini-player-row" data-team-player-id="${escapeHtml(player.id)}" tabindex="0" role="button" aria-label="Ver detalle de ${escapeHtml(player.name)}">
        ${renderPlayerMedia(player, "sm")}
            <div>
              <div class="player-name-line"><strong>${escapeHtml(player.name)}</strong>${renderRecentFormDots(player)}</div>
              <span>${renderPositionIcon(player.position, accumulatedPoints === null ? "S/D" : compactPoints(accumulatedPoints), { title: accumulatedPoints === null ? "Sin puntos confirmados para este sistema" : `${accumulatedPoints.toLocaleString("es-ES")} puntos Biwenger · ${scoringLabel()}` })} ${playerEligiblePositions(player).length > 1 ? `<b class="multi-position-label">${playerEligiblePositions(player).join("/")}</b>` : ""} ${renderScoringBadge(player)} ${escapeHtml(player.team)} · ${player.starter}% titular${hasOffer ? ` · <button class="team-offer-chip" type="button" data-open-offer-player="${player.biwengerPlayerId}">Ver oferta ${formatFinanceMoney(incomingOffer.amount)}</button>` : ""}</span>
              ${clauseAction ? `<div>${clauseAction}</div>` : ""}
            </div>
            <div class="mini-player-actions">
              ${renderPlayerAIButton(player, "squad")}
              ${renderFavoriteButton(player, true)}
              ${renderValueTrend(player, { compact: true })}
              ${renderHealthBadge(player)}
              ${renderProfileLink(player)}
            </div>
          </div>
        `; })()}
        `).join("")}
      </details>
    `;
  }).join("");
  roster.querySelectorAll("[data-open-offer-player]").forEach((button) => button.addEventListener("click", async () => {
    openView("league");
    openLeaguePanel("bids");
    if (state.biwenger.connected) await loadBiwengerOperations(false);
    const playerId = Number(button.dataset.openOfferPlayer || 0);
    const offerRow = qs(`#bid-center [data-player-id="${playerId}"]`);
    if (offerRow) offerRow.scrollIntoView({ behavior: "smooth", block: "center" });
  }));
  roster.querySelectorAll("[data-team-player-id]").forEach((row) => {
    const openDetail = () => {
      const player = players.find((candidate) => String(candidate.id) === String(row.dataset.teamPlayerId || ""));
      if (!player) return;
      renderTeamPlayerDetail(player, { openSheet: true });
    };
    row.addEventListener("click", (event) => {
      if (!isCompactTeamLayout()) return;
      if (event.target.closest("button, a, input, label")) return;
      openDetail();
    });
    row.addEventListener("keydown", (event) => {
      if (!isCompactTeamLayout()) return;
      if (!["Enter", " "].includes(event.key)) return;
      event.preventDefault();
      openDetail();
    });
  });
  roster.querySelectorAll("[data-roster-clause]").forEach((button) => button.addEventListener("click", (event) => {
    event.stopPropagation();
    const player = players.find((candidate) => String(candidate.id) === button.dataset.rosterClause);
    if (player) void editOwnClause(player);
  }));
  if (shouldShowMarketAnalysis()) renderBidSaleAssistant();
  renderTeamAlerts();
  renderTeamNews();
};

const lineupPlayerScore = (player) => {
  const system = systemScore(player, state.scoring);
  let score = player.starter * 0.48 + system * 0.27 + player.form * 0.25;
  score -= riskPenalty(player.risk) * 0.8;
  const intelligence = player.marketIntelligence || marketIntelligenceForPlayer(player, system, player.priceScore || 50, player.squadFitScore || squadFitScore(player));
  const recent = player.recentForm || recentFormProfile(player);
  const confidence = analysisConfidence(player).score;
  score += (recent.score - 50) * 0.18;
  score += (confidence - 50) * 0.07;
  score += Math.min(8, Number(intelligence.expectedPoints || 0) * 0.8);
  score += (intelligence.calendar.score - 50) * 0.08;
  if (player.health?.status === "suspended") score -= 55;
  else if (player.health?.status === "injured") score -= 42;
  if (player.health?.status === "doubtful") score -= 16;
  if (intelligence.noNextMatch) score -= 32;
  const fantasyStarter = player.sourceSummary?.fantasy?.nextStarterProbability;
  if (Number.isFinite(fantasyStarter)) {
    if (fantasyStarter <= 10) score -= 34;
    else if (fantasyStarter <= 30) score -= 10;
  }
  return Math.round(clamp(score));
};

const playerEligibleForNextLineup = (player) => {
  if (playerUnavailableForSquadPlanning(player)) return false;
  const system = systemScore(player, state.scoring);
  const intelligence = player.marketIntelligence
    || marketIntelligenceForPlayer(player, system, player.priceScore || 50, player.squadFitScore || squadFitScore(player));
  return !intelligence.noNextMatch;
};

const formationPositionSlots = (formation) => ["POR", "DF", "MC", "DL"]
  .flatMap((position) => Array.from({ length: Number(formation?.slots?.[position] || 0) }, () => position));

const playerEligiblePositions = (player) => {
  if (player?.position === "ENT" || player?.biwengerPosition === "ENT") return [];
  const primary = ["POR", "DF", "MC", "DL"].includes(player?.position) ? player.position : "MC";
  if (state.biwenger.connected && state.biwenger.lineupMultiPos === false) return [primary];
  const positions = Array.isArray(player?.eligiblePositions) ? player.eligiblePositions : [primary];
  return [...new Set([primary, ...positions].filter((position) => ["POR", "DF", "MC", "DL"].includes(position)))];
};

const assignPlayersToFormation = (players, formation) => {
  const slots = formationPositionSlots(formation);
  let assignmentsByMask = new Map([[0, { score: 0, assignments: [] }]]);
  (players || []).forEach((player) => {
    const next = new Map(assignmentsByMask);
    const playerScore = Number(player.lineupScore || 0) - (player.lineupEligible === false ? 240 : 0);
    assignmentsByMask.forEach((assignment, mask) => {
      slots.forEach((position, slotIndex) => {
        const bit = 1 << slotIndex;
        if ((mask & bit) !== 0 || !playerEligiblePositions(player).includes(position)) return;
        const nextMask = mask | bit;
        const candidate = {
          score: assignment.score + playerScore,
          assignments: [...assignment.assignments, { player, position, slotIndex }]
        };
        const current = next.get(nextMask);
        if (!current || candidate.score > current.score) next.set(nextMask, candidate);
      });
    });
    assignmentsByMask = next;
  });
  let best = { score: -Infinity, assignments: [] };
  let bestCount = -1;
  assignmentsByMask.forEach((assignment) => {
    const count = assignment.assignments.length;
    if (count > bestCount || (count === bestCount && assignment.score > best.score)) {
      best = assignment;
      bestCount = count;
    }
  });
  const orderedAssignments = [...best.assignments].sort((left, right) => left.slotIndex - right.slotIndex);
  const occupiedSlots = new Set(orderedAssignments.map((assignment) => assignment.slotIndex));
  const missingCounts = {};
  slots.forEach((position, index) => {
    if (!occupiedSlots.has(index)) missingCounts[position] = Number(missingCounts[position] || 0) + 1;
  });
  const selected = orderedAssignments.map((assignment) => assignment.player);
  const lineupPositions = Object.fromEntries(orderedAssignments.map(({ player, position }) => [String(player.id), position]));
  const missing = Object.entries(missingCounts).map(([position, amount]) => `${amount} ${position}`);
  const total = selected.reduce((sum, player) => sum + Number(player.lineupScore || 0), 0);
  const unavailable = selected.filter((player) => player.lineupEligible === false).length;
  return {
    formation,
    selected,
    lineupPositions,
    missing,
    unavailable,
    total,
    rankingScore: best.score - missing.reduce((sum, item) => sum + Number.parseInt(item, 10) * 120, 0)
  };
};

const calculateBestLineup = () => {
  const players = state.teamPlayers
    .filter((player) => player.position !== "ENT" && player.biwengerPosition !== "ENT")
    .map(playerForCompetition)
    .map((player) => ({
      ...player,
      lineupEligible: playerEligibleForNextLineup(player),
      lineupScore: lineupPlayerScore(player)
    }));
  return FORMATIONS.map((formation) => assignPlayersToFormation(players, formation))
    .sort((a, b) => b.rankingScore - a.rankingScore)[0];
};

const recommendedSubstituteIds = (selected = []) => {
  const selectedIds = new Set(selected.map((player) => String(player.id)));
  const usedIds = new Set();
  const candidates = teamPlayersWithLineupScore();
  return Object.fromEntries(["POR", "DF", "MC", "DL"].map((position) => {
    const candidate = candidates
      .filter((player) => !selectedIds.has(String(player.id))
        && !usedIds.has(String(player.id))
        && playerEligiblePositions(player).includes(position))
      .sort((a, b) => Number(b.lineupEligible) - Number(a.lineupEligible) || b.lineupScore - a.lineupScore)[0];
    if (candidate) usedIds.add(String(candidate.id));
    return [position, candidate?.id || null];
  }));
};

const editableLineupFromRecommendation = (recommendation = calculateBestLineup()) => {
  if (!recommendation) return null;
  const captain = [...recommendation.selected].sort((a, b) => b.lineupScore - a.lineupScore)[0] || null;
  const striker = [...recommendation.selected]
    .filter((player) => recommendation.lineupPositions?.[String(player.id)] === "DL" && String(player.id) !== String(captain?.id || ""))
    .sort((a, b) => b.lineupScore - a.lineupScore)[0]
    || [...recommendation.selected]
      .filter((player) => String(player.id) !== String(captain?.id || ""))
      .sort((a, b) => b.lineupScore - a.lineupScore)[0]
    || null;
  const substituteIds = recommendedSubstituteIds(recommendation.selected);
  return {
    formationName: recommendation.formation.name,
    playerIds: recommendation.selected.map((player) => player.id),
    captainId: captain?.id || null,
    strikerId: striker?.id || null,
    substituteIds,
    lineupPositions: { ...(recommendation.lineupPositions || {}) }
  };
};

const editableLineupFromBiwengerPayload = (lineup = null, players = state.teamPlayers) => {
  if (!lineup || typeof lineup !== "object") return null;
  const byBiwengerId = new Map((players || [])
    .filter((player) => Number(player.biwengerPlayerId || 0) > 0)
    .map((player) => [Number(player.biwengerPlayerId), player]));
  const formationName = FORMATIONS.some((formation) => formation.name === lineup.type) ? lineup.type : (lineup.type || "4-4-2");
  const formation = FORMATIONS.find((item) => item.name === formationName) || FORMATIONS.find((item) => item.name === "4-4-2") || FORMATIONS[0];
  const playerIds = [...(lineup.playersID || lineup.playersId || lineup.playersIDs || [])]
    .map((entry) => byBiwengerId.get(Number(entry?.id || entry?.playerID || entry || 0))?.id)
    .filter(Boolean);
  if (!playerIds.length) return null;
  const captainId = byBiwengerId.get(Number(lineup.captain?.id || lineup.captain?.playerID || lineup.captain || 0))?.id || null;
  const strikerId = byBiwengerId.get(Number(lineup.striker?.id || lineup.striker?.playerID || lineup.striker || 0))?.id || null;
  const positionalReserves = lineup.reservesID || lineup.reservesId || lineup.reserves;
  const rawReserves = positionalReserves
    || lineup.substitutesID || lineup.substitutesId || lineup.substitutes || lineup.substitutePlayersID || [];
  const reservePlayers = Array.from({ length: 4 }, (_, index) => {
    const entry = rawReserves[index];
    return byBiwengerId.get(Number(entry?.id || entry?.playerID || entry || 0)) || null;
  });
  const usedReserveIds = new Set();
  const substituteIds = Object.fromEntries(["POR", "DF", "MC", "DL"].map((position, index) => {
    const indexed = reservePlayers[index];
    const candidate = indexed && playerEligiblePositions(indexed).includes(position) && !usedReserveIds.has(String(indexed.id))
      ? indexed
      : (!positionalReserves
        ? reservePlayers.find((player) => player && !usedReserveIds.has(String(player.id)) && playerEligiblePositions(player).includes(position))
        : null);
    if (candidate) usedReserveIds.add(String(candidate.id));
    return [position, candidate?.id || null];
  }));
  const slots = formationPositionSlots(formation);
  const byLocalId = new Map((players || []).map((player) => [String(player.id), player]));
  const lineupPositions = Object.fromEntries(playerIds.map((id, index) => {
    const player = byLocalId.get(String(id));
    const orderedPosition = slots[index];
    return [String(id), playerEligiblePositions(player).includes(orderedPosition) ? orderedPosition : (player?.position || orderedPosition || "MC")];
  }));
  return {
    formationName: formation.name,
    playerIds,
    captainId: captainId && playerIds.includes(captainId) ? captainId : null,
    strikerId: strikerId && playerIds.includes(strikerId) ? strikerId : null,
    substituteIds,
    lineupPositions
  };
};

const reconcileEditableLineup = (lineup = state.editableLineup, players = state.teamPlayers) => {
  if (!lineup?.playerIds?.length) return null;
  const fieldPlayers = (players || []).filter((player) => player.position !== "ENT" && player.biwengerPosition !== "ENT");
  const validIds = new Set(fieldPlayers.map((player) => String(player.id)));
  const seenIds = new Set();
  const playerIds = lineup.playerIds.map(String).filter((id) => {
    if (!validIds.has(id) || seenIds.has(id)) return false;
    seenIds.add(id);
    return true;
  });
  if (!playerIds.length) return null;
  const formationName = FORMATIONS.some((formation) => formation.name === lineup.formationName)
    ? lineup.formationName
    : "4-4-2";
  const captainId = playerIds.includes(String(lineup.captainId || "")) ? lineup.captainId : null;
  const strikerId = playerIds.includes(String(lineup.strikerId || "")) ? lineup.strikerId : null;
  const byId = new Map(fieldPlayers.map((player) => [String(player.id), player]));
  const usedSubstituteIds = new Set();
  const substituteIds = Object.fromEntries(Object.entries(lineup.substituteIds || {})
    .filter(([position, id]) => {
      const stringId = String(id || "");
      const valid = ["POR", "DF", "MC", "DL"].includes(position)
        && validIds.has(stringId)
        && !playerIds.includes(stringId)
        && !usedSubstituteIds.has(stringId)
        && playerEligiblePositions(byId.get(stringId)).includes(position);
      if (valid) usedSubstituteIds.add(stringId);
      return valid;
    }));
  const formation = FORMATIONS.find((item) => item.name === formationName) || FORMATIONS[0];
  if (playerIds.length !== 11) {
    const candidates = fieldPlayers
      .map(playerForCompetition).map((player) => ({
      ...player,
      lineupEligible: playerEligibleForNextLineup(player),
      lineupScore: lineupPlayerScore(player)
    }));
    const completed = assignPlayersToFormation(candidates, formation);
    if (completed.selected.length === 11) return editableLineupFromRecommendation(completed);
  }
  const orderedSlots = formationPositionSlots(formation);
  const lineupPositions = Object.fromEntries(playerIds.map((id, index) => {
    const player = byId.get(String(id));
    const requested = lineup.lineupPositions?.[String(id)];
    const inferred = orderedSlots[index];
    const eligible = playerEligiblePositions(player);
    const position = eligible.includes(requested) ? requested : (eligible.includes(inferred) ? inferred : (player?.position || "MC"));
    return [String(id), position];
  }));
  return { formationName, playerIds, captainId, strikerId, substituteIds, lineupPositions };
};

const teamPlayersWithLineupScore = () => state.teamPlayers
  .filter((player) => player.position !== "ENT" && player.biwengerPosition !== "ENT")
  .map(playerForCompetition)
  .map((player) => ({
    ...player,
    lineupEligible: playerEligibleForNextLineup(player),
    lineupScore: lineupPlayerScore(player)
  }));

const lineupForFormation = (formationName) => {
  const formation = FORMATIONS.find((item) => item.name === formationName) || FORMATIONS[0];
  const players = teamPlayersWithLineupScore();
  const assignment = assignPlayersToFormation(players, formation);
  const selected = assignment.selected;
  const captain = [...selected].sort((a, b) => b.lineupScore - a.lineupScore)[0];
  const striker = [...selected]
    .filter((player) => assignment.lineupPositions?.[String(player.id)] === "DL" && String(player.id) !== String(captain?.id || ""))
    .sort((a, b) => b.lineupScore - a.lineupScore)[0]
    || [...selected].filter((player) => String(player.id) !== String(captain?.id || "")).sort((a, b) => b.lineupScore - a.lineupScore)[0];
  return {
    formationName: formation.name,
    playerIds: selected.map((player) => player.id),
    captainId: captain?.id || null,
    strikerId: striker?.id || null,
    substituteIds: recommendedSubstituteIds(selected),
    lineupPositions: assignment.lineupPositions
  };
};

const resolvedEditableLineup = () => {
  const formation = FORMATIONS.find((item) => item.name === state.editableLineup?.formationName) || FORMATIONS[0];
  const players = teamPlayersWithLineupScore();
  const byId = new Map(players.map((player) => [String(player.id), player]));
  const selected = (state.editableLineup?.playerIds || []).map((id) => byId.get(String(id))).filter(Boolean);
  const selectedById = new Map(selected.map((player) => [String(player.id), player]));
  const captain = selectedById.get(String(state.editableLineup?.captainId || "")) || [...selected].sort((a, b) => b.lineupScore - a.lineupScore)[0] || null;
  const strikerCandidate = selectedById.get(String(state.editableLineup?.strikerId || ""));
  const striker = (strikerCandidate && String(strikerCandidate.id) !== String(captain?.id || "") ? strikerCandidate : null)
    || [...selected].filter((player) => state.editableLineup?.lineupPositions?.[String(player.id)] === "DL" && String(player.id) !== String(captain?.id || "")).sort((a, b) => b.lineupScore - a.lineupScore)[0]
    || [...selected].filter((player) => String(player.id) !== String(captain?.id || "")).sort((a, b) => b.lineupScore - a.lineupScore)[0]
    || null;
  const substitutes = Object.fromEntries(Object.entries(state.editableLineup?.substituteIds || {}).map(([position, id]) => [position, byId.get(String(id)) || null]));
  const lineupPositions = { ...(state.editableLineup?.lineupPositions || {}) };
  return { formation, selected, players, captain, striker, substitutes, lineupPositions };
};

const lineupFormationState = (editable = resolvedEditableLineup()) => {
  const required = editable.formation.slots || {};
  const counts = { POR: 0, DF: 0, MC: 0, DL: 0 };
  const invalidPlayers = [];
  editable.selected.forEach((player) => {
    const position = editable.lineupPositions?.[String(player.id)];
    if (!playerEligiblePositions(player).includes(position) || !Object.prototype.hasOwnProperty.call(counts, position)) {
      invalidPlayers.push(player.id);
      return;
    }
    counts[position] += 1;
  });
  const exact = ["POR", "DF", "MC", "DL"].every((position) => counts[position] === Number(required[position] || 0));
  return { counts, invalidPlayers, exact };
};

const lineupPlayersInFormationOrder = (editable = resolvedEditableLineup()) => {
  const orderById = new Map((state.editableLineup?.playerIds || []).map((id, index) => [String(id), index]));
  const grouped = Object.fromEntries(["POR", "DF", "MC", "DL"].map((position) => [position, editable.selected
    .filter((player) => editable.lineupPositions?.[String(player.id)] === position)
    .sort((left, right) => Number(orderById.get(String(left.id)) || 0) - Number(orderById.get(String(right.id)) || 0))]));
  return ["POR", "DF", "MC", "DL"].flatMap((position) => grouped[position]);
};

const selectIdealLineup = () => {
  state.lineupRequested = true;
  state.recommendedLineup = calculateBestLineup();
  state.editableLineup = editableLineupFromRecommendation(state.recommendedLineup);
  renderLineup();
  saveActiveLeague();
  setTeamStatus("Once ideal seleccionado. Puedes cambiar tactica o jugadores antes de enviarlo.", "ready");
};

const distributePitchLine = (players, y) => {
  const count = players.length;
  if (!count) return [];
  return players.map((player, index) => {
    const x = count === 1 ? 50 : 16 + (index * (68 / (count - 1)));
    return { player, x, y };
  });
};

const liveRoundScoreClass = (value) => {
  if (value === null || value === undefined || value === "" || !Number.isFinite(Number(value))) return "pending";
  const score = Number(value);
  if (score <= 0) return score < 0 ? "negative" : "zero";
  if (score <= 5) return "low";
  if (score <= 9) return "good";
  return "elite";
};

const latestRoundPointsForPlayer = (player, scoreKey = "roundPoints") => {
  const playerId = Number(player?.biwengerPlayerId || player?.playerId || 0);
  const officialSnapshot = state.currentRoundPoints;
  const officialScoreId = Number(officialSnapshot?.scoreId || 0);
  const leagueScoreId = Number(state.biwenger.scoreId || 0);
  const officialValue = playerId > 0 ? officialSnapshot?.pointsByPlayer?.[String(playerId)] : null;
  if ((!officialScoreId || !leagueScoreId || officialScoreId === leagueScoreId)
    && officialValue !== null && officialValue !== undefined && Number.isFinite(Number(officialValue))) {
    return Number(officialValue);
  }
  const direct = player?.[scoreKey];
  const directScoreId = Number(player?.roundPointsScoreId || 0);
  if ((!leagueScoreId || directScoreId === leagueScoreId)
    && direct !== null && direct !== undefined && Number.isFinite(Number(direct))) return Number(direct);
  if (playerId <= 0) return null;
  const ownTeam = currentLiveRoundOwnTeam();
  const roundPlayer = (ownTeam?.players || []).find((item) => Number(item.biwengerPlayerId || item.playerId || 0) === playerId);
  const roundPoints = roundPlayer?.roundPoints;
  return roundPoints !== null && roundPoints !== undefined && Number.isFinite(Number(roundPoints))
    ? Number(roundPoints)
    : null;
};

// Decision tools are scoped to the authenticated account, league and competition.
const decisionContextKey = () => `${state.auth.user?.id || "anonymous"}:${state.activeLeagueId || "local"}:${state.competition}:${state.biwenger.userId || "local"}`;
const decisionSessions = new Map();
const decisionSimulations = new Map();
const notificationPolicy = () => {
  const raw = state.preferences.notificationPolicy || {};
  const time = (value, fallback) => /^([01]\d|2[0-3]):[0-5]\d$/.test(String(value || "")) ? value : fallback;
  return { minimum: Math.max(82, Math.min(100, Number(raw.minimum) || 82)),
    quietStart: time(raw.quietStart, "23:00"), quietEnd: time(raw.quietEnd, "08:00"),
    groupMinutes: Math.max(0, Math.min(240, Number(raw.groupMinutes ?? 30) || 0)) };
};
const notificationIsQuiet = (policy, now = new Date()) => {
  const minutes = (time) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3));
  const start = minutes(policy.quietStart), end = minutes(policy.quietEnd);
  const current = now.getHours() * 60 + now.getMinutes();
  return start === end ? false : start < end ? current >= start && current < end : current >= start || current < end;
};
const decisionEvidence = (action) => {
  const player = action.player || {};
  const dates = [player.sourceUpdatedAt, player.updatedAt, player.sourceSummary?.updatedAt, player.sourceSummary?.fantasy?.updatedAt]
    .map((value) => new Date(value || 0).getTime()).filter((value) => Number.isFinite(value) && value > 0);
  const date = dates.length ? new Date(Math.max(...dates)).toLocaleString("es-ES") : "hora de fuente no disponible";
  const conditions = action.type === "bid"
    ? "Revisar si cambia el precio, el saldo, la titularidad o el estado físico."
    : action.type === "lineup" ? "Revisar al confirmarse el once oficial o cambiar el estado físico."
    : "Revisar si cambia la oferta, el valor o la disponibilidad del jugador.";
  const source = player.sourceLinks?.biwenger ? "Biwenger" : player.sourceLinks?.futbolFantasy ? "FutbolFantasy" : player.sourceStatus === "live" ? "datos sincronizados" : "datos guardados";
  const deadline = protectedMatchdayStartContext();
  const offer = action.offerId ? (state.biwengerOperations?.offers || []).find((row) => Number(row.offerId) === Number(action.offerId)) : null;
  const offerExpiry = Number(offer?.expiresTs || offer?.untilTs || 0);
  const bidDeadline = action.type === "bid" ? nextBidResolutionContext() : null;
  const timing = action.type === "offer" ? (offerExpiry > Date.now() / 1000 ? `Oferta hasta ${new Date(offerExpiry * 1000).toLocaleString("es-ES")}` : "Sin plazo confirmado")
    : action.type === "bid" ? (bidDeadline?.source === "biwenger" ? `Resolución ${new Date(bidDeadline.timestamp * 1000).toLocaleString("es-ES")}` : "Sin plazo confirmado")
    : deadline.known && deadline.timestamp && !deadline.active ? `Antes del inicio de jornada: ${new Date(deadline.timestamp * 1000).toLocaleString("es-ES")}` : "Sin plazo confirmado";
  return `Plan automático · próxima jornada. ${source} · ${date}. ${timing}. ${conditions}`;
};
const decisionVisitSnapshot = (analyzedMarket = null) => ({ at: new Date().toISOString(),
  players: Object.fromEntries([...(platformUserCanAccess("team") ? state.teamPlayers : []), ...(platformUserCanAccess("market") ? analyzedMarket || assistantMarketPlayers() : [])].map((player) => [String(player.biwengerPlayerId || player.id), {
    name: player.name, health: player.health?.status || "unknown", starter: player.starter ?? null,
    decision: player.marketDecision?.type || null,
    price: player.price ?? player.biwengerValue ?? null
  }])),
  activity: platformUserCanAccess("league") && Array.isArray(state.biwengerOperations?.activity) ? state.biwengerOperations.activity.filter((entry) => entry.id !== null && entry.id !== undefined).slice(0, 100).map((entry) => ({ id: String(entry.id), date: entry.date || null, message: String(entry.message || "Actividad de liga"), direction: entry.direction || "" })) : null,
  rivals: platformUserCanAccess("league") ? (state.leagueOverview?.standings || []).map((row) => ({ id: row.userId, points: row.points ?? null })) : []
});
const decisionVisitChanges = (previous, current) => {
  if (!previous) return [];
  const changes = [];
  Object.entries(current.players).forEach(([id, player]) => {
    const before = previous.players?.[id];
    if (!before) { changes.push(`${player.name}: nuevo en los datos visibles.`); return; }
    if (before.decision && player.decision && before.decision !== player.decision) changes.push(`${player.name}: recomendación anterior revisada (${decisionLabels[before.decision]?.short || "Revisar"} → ${decisionLabels[player.decision]?.short || "Revisar"}).`);
    if (before.health !== player.health) changes.push(`${player.name}: estado físico ${healthMeta({ health: { status: before.health } }).label} → ${healthMeta({ health: { status: player.health } }).label}.`);
    if (before.starter !== player.starter) changes.push(`${player.name}: titularidad ${Number.isFinite(Number(before.starter)) && before.starter !== null ? `${before.starter}%` : "S/D"} → ${Number.isFinite(Number(player.starter)) && player.starter !== null ? `${player.starter}%` : "S/D"}.`);
    if (before.price !== player.price) changes.push(`${player.name}: valor ${formatFinanceMoney(before.price)} → ${formatFinanceMoney(player.price)}.`);
  });
  Object.entries(previous.players || {}).forEach(([id, player]) => {
    // Absence may be caused by partial imports; it is not evidence of a departure.
  });
  if (Array.isArray(current.activity)) {
    const priorIds = new Set((previous.activity || []).map((entry) => entry.id));
    const baselineAt = new Date(previous.at || 0).getTime();
    const newActivity = current.activity.filter((entry) => {
      if (priorIds.has(entry.id)) return false;
      const raw = Number(entry.date);
      const timestamp = raw > 0 ? (raw < 100000000000 ? raw * 1000 : raw) : new Date(entry.date || 0).getTime();
      return timestamp > 0 && baselineAt > 0 ? timestamp > baselineAt : Array.isArray(previous.activity);
    });
    newActivity.slice(0, 3).forEach((entry) => changes.push(`Movimiento visible de liga: ${entry.message}`));
  }
  const moved = current.rivals.filter((row) => previous.rivals?.some((old) => String(old.id) === String(row.id) && old.points !== row.points));
  if (moved.length) changes.push(`${moved.length} rivales han cambiado de puntuación en la clasificación visible.`);
  return changes;
};
const operationSimulation = (sales = [], purchases = []) => {
  const saleIds = new Set(sales.map((row) => String(row.player.biwengerPlayerId || row.player.id)));
  const roster = state.teamPlayers.filter((player) => !saleIds.has(String(player.biwengerPlayerId || player.id)));
  const ids = new Set(roster.map((player) => String(player.biwengerPlayerId || player.id)));
  purchases.forEach((row) => {
    const id = String(row.player.biwengerPlayerId || row.player.id);
    if (!ids.has(id)) { roster.push({ ...row.player }); ids.add(id); }
  });
  const candidates = roster.filter((player) => player.position !== "ENT" && player.biwengerPosition !== "ENT")
    .map(playerForCompetition).map((player) => ({ ...player, lineupEligible: playerEligibleForNextLineup(player), lineupScore: lineupPlayerScore(player) }));
  const lineup = FORMATIONS.map((formation) => assignPlayersToFormation(candidates, formation)).sort((a, b) => b.rankingScore - a.rankingScore)[0];
  const selected = lineup?.selected || [];
  const selectedIds = new Set(selected.map((player) => String(player.id)));
  const balance = state.finance.balance === null || state.finance.balance === "" ? null : Number(state.finance.balance);
  const uniquePurchases = [...new Map(purchases.map((row) => [String(row.player.biwengerPlayerId || row.player.id), row])).values()];
  const cost = uniquePurchases.reduce((sum, row) => sum + Math.max(0, Number(row.amount || 0) - Math.max(0, Number(playerOwnBidAmount(row.player) || 0))), 0);
  const income = [...new Map(sales.map((row) => [String(row.player.biwengerPlayerId || row.player.id), row])).values()].reduce((sum, row) => sum + Number(row.amount || 0), 0);
  const guaranteed = Number.isFinite(balance) ? balance - activeBidCommitmentTotal() - cost : null;
  return { guaranteed, conditional: guaranteed === null ? null : guaranteed + income, cost, income, selected,
    formation: lineup?.formation?.label || lineup?.formation?.name || "", missing: lineup?.missing || [], unavailable: Number(lineup?.unavailable || 0),
    bench: roster.filter((player) => !selectedIds.has(String(player.id))), vacancies: Math.max(0, 11 - selected.length) };
};
const renderDecisionHub = () => {
  const target = qs("#home-decision-hub");
  if (!target || !state.auth.authenticated || isFantasyLeague()) return;
  const market = platformUserCanAccess("market"), team = platformUserCanAccess("team");
  if (!market && !team) { target.innerHTML = ""; return; }
  const context = decisionContextKey();
  // Build from existing plan; restricted accounts never receive actions for hidden sections.
  const analyzedMarket = market ? assistantMarketPlayers() : [];
  const plan = market ? dailyPlanSnapshot(analyzedMarket).selected : null;
  const visibleActions = (plan?.actions || (team ? dailyLineupActions() : [])).filter((action) => action.type === "lineup" ? team : market && (team || action.type === "bid"));
  const seenActions = new Set();
  const actions = visibleActions.sort((a, b) => b.priority - a.priority).filter((action) => {
    const id = String(action.player?.biwengerPlayerId || action.player?.id || action.id);
    if (seenActions.has(id)) return false;
    seenActions.add(id); return true;
  }).slice(0, 3);
  const oldAction = qs("#home-primary-action");
  if (oldAction) oldAction.hidden = actions.length > 0;
  const current = decisionVisitSnapshot(analyzedMarket);
  if (!market) current.players = Object.fromEntries(state.teamPlayers.map((player) => [String(player.biwengerPlayerId || player.id), current.players[String(player.biwengerPlayerId || player.id)]]));
  if (!team) current.players = Object.fromEntries(state.players.map((player) => [String(player.biwengerPlayerId || player.id), current.players[String(player.biwengerPlayerId || player.id)]]));
  const storageKey = `radar-fantasy.visits.v1.${context}`;
  if (!decisionSessions.has(context) && Object.keys(current.players).length) {
    const savedVisit = readJsonStorage(storageKey, null);
    decisionSessions.set(context, savedVisit);

  }
  const previous = decisionSessions.get(context) || null;
  if (Object.keys(current.players).length) {
    const lastSaved = readJsonStorage(storageKey, null);
    const merged = { ...current, players: { ...(lastSaved?.players || {}), ...current.players } };
    if (!lastSaved || JSON.stringify([lastSaved.players, lastSaved.rivals, lastSaved.activity]) !== JSON.stringify([merged.players, merged.rivals, merged.activity])) writeJsonStorage(storageKey, merged);
  }
  const changes = decisionVisitChanges(previous, current);
  const simulation = decisionSimulations.get(context) || { sales: [], buys: [], amounts: {} };
  decisionSimulations.set(context, simulation);
  const saleOptions = team ? assistantTeamPlayers().map((player) => ({ player, amount: Number(player.biwengerValue || player.price || 0) })) : [];
  const buyOptions = market ? analyzedMarket.filter((player) => !state.teamPlayers.some((own) => String(own.biwengerPlayerId || own.id) === String(player.biwengerPlayerId || player.id))).map((player) => ({ player, amount: Number(smartBidPlan(player).recommendedBid || player.price || 0) })) : [];
  const key = (row) => String(row.player.biwengerPlayerId || row.player.id);
  const withAmount = (kind) => (row) => ({ ...row, amount: simulation.amounts[`${kind}:${key(row)}`] ?? row.amount });
  const sales = saleOptions.filter((row) => simulation.sales.includes(key(row))).map(withAmount("sales"));
  const buys = buyOptions.filter((row) => simulation.buys.includes(key(row))).map(withAmount("buys"));
  const result = operationSimulation(sales, buys);
  const simulatorOpen = target.querySelector("details")?.open === true;
  const rosterPhotos = (players, empty) => players.length ? `<span class="decision-roster-photos">${players.map((player) => `<span class="decision-roster-player">${renderPlayerMedia(player, "sm", { showPoints: false })}<span>${escapeHtml(player.name)}</span></span>`).join("")}</span>` : escapeHtml(empty);
  const options = (rows, kind) => rows.map((row) => `<label class="decision-option"><input type="checkbox" data-sim-kind="${kind}" value="${escapeHtml(key(row))}" ${simulation[kind].includes(key(row)) ? "checked" : ""}>${renderPlayerMedia(row.player, "sm", { showPoints: false })}<span class="decision-option-copy">${escapeHtml(row.player.name)} · ${escapeHtml(row.player.position)}<small>${formatFinanceMoney(row.amount)}</small></span></label><label class="decision-amount">Importe ${escapeHtml(row.player.name)}<input type="text" inputmode="decimal" data-sim-amount="${kind}:${escapeHtml(key(row))}" value="${escapeHtml(String(simulation.amounts[`${kind}:${key(row)}`] ?? row.amount))}" aria-label="Importe para ${escapeHtml(row.player.name)}"></label>`).join("");
  target.innerHTML = `<section class="home-section"><h3>Qué hago hoy</h3><div class="decision-priorities">${actions.length ? actions.map((action, index) => `<article><div class="decision-player-heading">${action.player ? renderPlayerMedia(action.player, "sm", { showPoints: false }) : ""}<strong>${index + 1}. ${escapeHtml(action.title)}</strong></div><p>${escapeHtml(action.reason)}</p><small>Confianza ${Math.round(action.player ? playerDataReliability(action.player).score : action.confidence || 0)}/100 · ${escapeHtml(decisionEvidence(action))} ${action.player ? renderProfileLink(action.player) : ""}</small><button type="button" class="ghost-button" data-review-decision="${index}">Revisar ${action.type === "lineup" ? "once" : "en mercado"}</button></article>`).join("") : '<p class="muted-empty compact">No hay acciones prioritarias con los datos disponibles.</p>'}</div></section>
    <section class="home-section"><h3>Desde tu última visita en este dispositivo</h3><p>${previous ? `Comparado con ${escapeHtml(new Date(previous.at).toLocaleString("es-ES"))}. Solo datos visibles guardados; actualiza para comprobar novedades.` : "Primera visita en esta cuenta y liga: guardamos una referencia para la próxima sesión."}</p><ul>${changes.slice(0, 12).map((change) => `<li>${escapeHtml(change)}</li>`).join("")}</ul>${previous && !changes.length ? '<p>Sin cambios en los datos visibles.</p>' : ''}<button class="ghost-button" id="decision-baseline" type="button">Marcar como revisado</button></section>
    ${market && team ? `<details class="home-section" ${simulatorOpen ? "open" : ""}><summary>Simulador de operaciones</summary><p>Selecciona ventas y compras hipotéticas. Los importes son estimaciones; no envía operaciones.</p><div class="decision-simulator"><fieldset><legend>Ventas pendientes</legend>${options(saleOptions, "sales") || '<p>Sin jugadores.</p>'}</fieldset><fieldset><legend>Compras hipotéticas</legend>${options(buyOptions, "buys") || '<p>Sin mercado.</p>'}</fieldset></div><div class="operation-metrics"><div><span>Saldo sin ingresos pendientes</span><strong class="${result.guaranteed < 0 ? "negative" : ""}">${formatFinanceMoney(result.guaranteed)}</strong><small>Descontando pujas activas y compras elegidas.</small></div><div><span>Si se completan las ventas</span><strong>${formatFinanceMoney(result.conditional)}</strong><small>Ingresos condicionados ${formatFinanceMoney(result.income)}. Primas excluidas.</small></div></div><p><strong>Once simulado (${result.selected.length}/11):</strong> ${rosterPhotos(result.selected, "Sin jugadores")}</p><p><strong>Suplentes:</strong> ${rosterPhotos(result.bench, "Sin suplentes")}</p>${result.unavailable ? `<p class="negative">El once incluye ${result.unavailable} jugador(es) no disponibles: revisa su estado antes de usarlo.</p>` : ""}${result.missing.length ? `<p class="negative">Huecos por cubrir: ${escapeHtml(result.missing.join(", "))}.</p>` : ""}${result.vacancies ? `<p class="negative">Faltan ${result.vacancies} jugadores para completar el once.</p>` : ''}<button class="ghost-button" id="decision-reset" type="button">Limpiar simulación</button><p role="status" id="decision-simulation-status"></p></details>` : ''}`;
  target.querySelectorAll("[data-review-decision]").forEach((button) => button.addEventListener("click", () => {
    const action = actions[Number(button.dataset.reviewDecision)];
    if (action.player) { state.selectedPlayerId = action.player.id; state.pendingMobileDetailOpen = true; }
    openView(action.type === "lineup" ? "team" : "market");
  }));
  target.querySelectorAll("[data-sim-amount]").forEach((input) => input.addEventListener("change", () => {
    const amount = parseCurrencyInput(input.value);
    if (!input.value.trim() || !Number.isFinite(amount) || amount < 0 || !/\d/.test(input.value)) {
      input.setAttribute("aria-invalid", "true");
      target.querySelector("#decision-simulation-status").textContent = "Introduce un importe válido igual o mayor que cero.";
      return;
    }
    simulation.amounts[input.dataset.simAmount] = amount;
    renderDecisionHub();
  }));
  target.querySelectorAll("[data-sim-kind]").forEach((input) => input.addEventListener("change", () => {
    simulation[input.dataset.simKind] = [...target.querySelectorAll(`[data-sim-kind="${input.dataset.simKind}"]:checked`)].map((row) => row.value);
    renderDecisionHub();
  }));
  target.querySelector("#decision-baseline")?.addEventListener("click", () => { decisionSessions.set(context, current); writeJsonStorage(storageKey, current); renderDecisionHub(); });
  target.querySelector("#decision-reset")?.addEventListener("click", () => { decisionSimulations.delete(context); renderDecisionHub(); });
};

const renderHome = () => {
  const container = qs("#home-view");
  if (!container) return;
  const fantasy = isFantasyLeague();
  if (!fantasy) renderDecisionHub();
  const now = new Date();
  const dateLabel = qs("#home-date-label");
  if (dateLabel) dateLabel.textContent = now.toLocaleDateString("es-ES", {
    weekday: "long", day: "numeric", month: "long"
  });

  const syncLabel = qs("#home-sync-label");
  const offline = document.documentElement.dataset.connectionMode === "offline";
  const league = activeLeague();
  const updatedAt = league?.updatedAt ? new Date(league.updatedAt) : null;
  if (syncLabel) {
    syncLabel.textContent = offline
      ? "Modo sin conexión · datos del dispositivo"
      : updatedAt && !Number.isNaN(updatedAt.getTime())
        ? `Guardado ${updatedAt.toLocaleDateString("es-ES", { day: "2-digit", month: "short" })} · ${updatedAt.toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" })}`
        : "Datos guardados en este dispositivo";
  }

  const canHomeMarket = platformUserCanAccess("market");
  const canHomeTeam = platformUserCanAccess("team");
  const canHomeLeague = platformUserCanAccess("league");
  const canHomeFinance = canHomeMarket || canHomeTeam;
  const rawBalance = state.finance.balance;
  const balance = rawBalance === null || rawBalance === undefined || rawBalance === "" ? null : Number(rawBalance);
  if (qs("#home-balance")) qs("#home-balance").textContent = canHomeFinance && Number.isFinite(balance) ? formatCompactFinanceMoney(balance) : "—";
  if (qs("#home-squad-count")) qs("#home-squad-count").textContent = canHomeTeam && state.teamPlayers.length ? `${state.teamPlayers.length}` : "—";
  const currentBiwengerUserId = Number(state.biwenger.userId || 0);
  const myStanding = (state.leagueOverview?.standings || []).find((row) => row.isMe === true
    || (currentBiwengerUserId > 0 && Number(row?.userId || 0) === currentBiwengerUserId));
  const rank = Number(myStanding?.rank || myStanding?.position || myStanding?.provisionalRank || 0);
  if (qs("#home-position")) qs("#home-position").textContent = canHomeLeague && rank > 0 ? `${rank}.º` : "—";

  if (fantasy) return;
  const candidates = canHomeMarket && state.players.length ? marketTopCandidates(filteredPlayers(), 3) : [];
  const primary = candidates[0] || null;
  const title = qs("#home-action-title");
  const copy = qs("#home-action-copy");
  const actionButton = qs("#home-action-button");
  if (canHomeFinance && Number.isFinite(balance) && balance < 0) {
    if (title) title.textContent = "Regulariza la deuda antes de fichar";
    if (copy) copy.textContent = `Tu saldo guardado es ${formatFinanceMoney(balance)}. Revisa ventas o pujas antes de abrir una compra nueva.`;
    if (actionButton) {
      actionButton.textContent = canHomeMarket ? "Ver mercado" : "Ver plantilla";
      delete actionButton.dataset.homePlayerId;
    }
  } else if (primary) {
    const plan = smartBidPlan(primary);
    if (title) title.textContent = `${decisionLabels[primary.marketDecision.type]?.short || "Revisar"}: ${primary.name}`;
    if (copy) copy.textContent = plan.rationalMax > 0
      ? `Prioridad calculada con tus datos guardados. Tope recomendado: ${formatFinanceMoney(plan.rationalMax)}.`
      : (primary.marketDecision?.summary || "Revisa sus datos antes de decidir.");
    if (actionButton) {
      actionButton.textContent = "Revisar recomendación";
      actionButton.dataset.homePlayerId = primary.id;
    }
  } else {
    if (title) title.textContent = !canHomeMarket ? "Mercado no disponible" : (state.players.length ? "No hay fichajes prioritarios" : "Actualiza el mercado");
    if (copy) copy.textContent = !canHomeMarket
      ? "Tu cuenta no tiene permiso para consultar oportunidades de mercado."
      : state.players.length
      ? "El mercado guardado no contiene una compra clara. Puedes revisar los jugadores vigilados."
      : "Descarga el mercado para recibir una recomendación concreta.";
    if (actionButton) {
      actionButton.textContent = !canHomeMarket ? "Ver secciones disponibles" : (state.players.length ? "Ver mercado" : "Actualizar datos");
      delete actionButton.dataset.homePlayerId;
    }
  }

  const list = qs("#home-opportunity-list");
  if (list) {
    list.innerHTML = candidates.length ? candidates.map((player, index) => {
      const decision = decisionLabels[player.marketDecision?.type] || decisionLabels.watch;
      return `
        <button class="home-opportunity-row" type="button" data-home-player="${escapeHtml(player.id)}">
          <span class="home-opportunity-photo" aria-label="Oportunidad ${index + 1}">${renderPlayerMedia(player, "sm", { showPoints: false })}</span>
          <span class="home-opportunity-copy"><span class="player-name-line"><strong>${escapeHtml(player.name)}</strong>${renderRecentFormDots(player, { passive: true })}</span><small>${escapeHtml(player.position)} · ${escapeHtml(player.team || "Sin equipo")}</small></span>
          <span class="home-opportunity-value"><strong>${escapeHtml(formatMoney(Number(player.price || player.biwengerValue || 0)))}</strong><small>${escapeHtml(decision.short)}</small></span>
        </button>
      `;
    }).join("") : `<p class="muted-empty compact">${!canHomeMarket ? "Mercado no disponible para esta cuenta." : (state.players.length ? "No hay compras prioritarias en el mercado guardado." : "Actualiza el mercado para ver oportunidades.")}</p>`;
    list.querySelectorAll("[data-home-player]").forEach((button) => button.addEventListener("click", () => {
      state.selectedPlayerId = button.dataset.homePlayer;
      state.pendingMobileDetailOpen = true;
      openView("market");
    }));
  }

  state.teamAlerts = canHomeTeam ? buildTeamAlerts() : [];
  const alertBox = qs("#home-alert-summary");
  if (alertBox) alertBox.hidden = state.teamAlerts.length === 0;
  if (qs("#home-alert-copy")) qs("#home-alert-copy").textContent = state.teamAlerts.length
    ? `${state.teamAlerts.length} aviso${state.teamAlerts.length === 1 ? "" : "s"} en tu plantilla.`
    : "Tu plantilla no tiene avisos pendientes.";
};

const applyCurrentRoundPoints = (payload = {}) => {
  const previous = state.currentRoundPoints;
  const sameRound = previous?.contextKey === decisionContextKey()
    && payload.id !== null && payload.id !== undefined && String(previous.id) === String(payload.id)
    && Number(previous.scoreId) === Number(payload.scoreId || state.biwenger.scoreId || 0);
  const previousOwn = previous?.ownTeamRound;
  const retainOfficial = sameRound && currentOwnTeamRoundPoints().reliable
    && payload.ownTeamRound?.totalReliable !== true;
  const pointsByPlayer = payload.pointsByPlayer && typeof payload.pointsByPlayer === "object"
    ? payload.pointsByPlayer
    : {};
  state.currentRoundPoints = {
    id: payload.id ?? null,
    name: String(payload.name || ""),
    scoreId: Number(payload.scoreId || state.biwenger.scoreId || 0),
    scoreName: String(payload.scoreName || state.biwenger.scoreName || ""),
    pointsByPlayer,
    ownTeamRound: retainOfficial ? previousOwn : (payload.ownTeamRound || null),
    ownRoundStatus: payload.ownRoundStatus || "",
    contextKey: decisionContextKey()
  };
  state.currentRoundPointsIssue = null;
  state.currentRoundPointsFetchedAt = Date.now();
  state.teamPlayers = state.teamPlayers.map((player) => {
    const playerId = Number(player.biwengerPlayerId || player.playerId || 0);
    if (playerId <= 0) return player;
    const hasOfficialValue = Object.prototype.hasOwnProperty.call(pointsByPlayer, String(playerId));
    return {
      ...player,
      roundPoints: hasOfficialValue && Number.isFinite(Number(pointsByPlayer[String(playerId)]))
        ? Number(pointsByPlayer[String(playerId)])
        : null,
      roundPointsRoundId: payload.id ?? null,
      roundPointsRoundName: String(payload.name || ""),
      roundPointsScoreId: Number(payload.scoreId || state.biwenger.scoreId || 0)
    };
  });
  saveLocalLeagueSnapshot();
  return state.currentRoundPoints;
};

const loadCurrentRoundPoints = async (forceRefresh = false, { signal = null } = {}) => {
  const scope = leagueCenterScope();
  if (!state.biwenger.connected || !scope.leagueId || isFantasyLeague() || !platformUserCanAccess("team")) return null;
  if (!forceRefresh && state.currentRoundPoints
    && state.currentRoundPoints.contextKey === decisionContextKey()
    && Number(state.currentRoundPoints.scoreId) === Number(state.biwenger.scoreId)
    && Date.now() - Number(state.currentRoundPointsFetchedAt || 0) < 60 * 1000) {
    return state.currentRoundPoints;
  }
  if (!forceRefresh && state.currentRoundPointsLoading) return state.currentRoundPointsLoading;
  const requestedContext = decisionContextKey();
  const requestedGeneration = state.biwenger.contextGeneration;
  const request = (async () => {
    const response = await apiFetch(`/api/biwenger/round-points?leagueId=${scope.leagueId}`, { signal });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(payload.error || "No se pudieron actualizar los puntos de la jornada.");
    if (state.currentRoundPointsLoading !== request || signal?.aborted || !scope.isCurrent()
      || !leaguePayloadMatches(payload, scope.leagueId) || requestedContext !== decisionContextKey()
      || requestedGeneration !== state.biwenger.contextGeneration) return null;
    const snapshot = applyCurrentRoundPoints(payload);
    renderedComponents.delete("team");
    renderedComponents.delete("lineup");
    renderTeam();
    renderLineup();
    return payload.ownRoundStatus === "provider-error" ? null : snapshot;
  })().catch(() => {
    if (state.currentRoundPointsLoading === request && !signal?.aborted && scope.isCurrent()
      && requestedContext === decisionContextKey() && requestedGeneration === state.biwenger.contextGeneration) {
      state.currentRoundPointsIssue = { contextKey: requestedContext, generation: requestedGeneration };
      renderedComponents.delete("team");
      renderTeam();
    }
    return null;
  }).finally(() => {
    if (state.currentRoundPointsLoading === request) state.currentRoundPointsLoading = null;
  });
  state.currentRoundPointsLoading = request;
  return request;
};

const currentRoundPointsTitle = (player) => {
  const roundName = String(state.currentRoundPoints?.name || player?.roundPointsRoundName || "").trim();
  const scoreName = String(state.currentRoundPoints?.scoreName || state.biwenger.scoreName || "").trim();
  const title = roundName ? `Puntos en ${roundName}` : "Puntos en la jornada actual";
  return scoreName ? `${title} · ${scoreName}` : title;
};

const renderLineupPitch = (groups, options = {}) => {
  const scoreKey = options.scoreKey || "roundPoints";
  const positions = [
    ...distributePitchLine(groups.DL || [], 18),
    ...distributePitchLine(groups.MC || [], 42),
    ...distributePitchLine(groups.DF || [], 66),
    ...distributePitchLine(groups.POR || [], 88)
  ];

  return `
    <div class="football-pitch" aria-label="${escapeHtml(options.label || "Campo con alineacion recomendada")}">
      <div class="pitch-mark center-circle" aria-hidden="true"></div>
      <div class="pitch-mark box top" aria-hidden="true"></div>
      <div class="pitch-mark box bottom" aria-hidden="true"></div>
      <div class="pitch-mark halfway" aria-hidden="true"></div>
      ${positions.map(({ player, x, y }) => {
        const roundPoints = latestRoundPointsForPlayer(player, scoreKey);
        const pointsText = roundPoints !== null && roundPoints !== undefined && Number.isFinite(Number(roundPoints))
          ? Number(roundPoints).toLocaleString("es-ES")
          : "–";
        return `
        <div class="pitch-player ${player.health?.status === "injured" || player.health?.status === "doubtful" ? "alert" : ""}" style="--x: ${x}%; --y: ${y}%">
          <span class="pitch-player-portrait">
          ${(player.isCaptain || String(player.id) === String(options.captainId || "")) || (player.isStriker || String(player.id) === String(options.strikerId || "")) ? `
            <span class="pitch-role-badges">
              ${player.isCaptain || String(player.id) === String(options.captainId || "") ? `<b class="pitch-role-badge captain" title="Capitan">C</b>` : ""}
              ${player.isStriker || String(player.id) === String(options.strikerId || "") ? `<b class="pitch-role-badge striker" title="Ariete" aria-label="Ariete">👟</b>` : ""}
            </span>
          ` : ""}
          ${renderPlayerMedia(player, "sm", { showPoints: false })}
          <span class="pitch-player-round-points round-score ${liveRoundScoreClass(roundPoints)}" title="${escapeHtml(currentRoundPointsTitle(player))}">${escapeHtml(pointsText)}</span>
          </span>
          <span class="pitch-player-name">
            <strong>${escapeHtml(player.name)}</strong>
          </span>
          <div class="pitch-player-meta">${renderPositionBadge(player.lineupPosition || player.position)}</div>
          ${renderRecentFormDots(player)}
        </div>
      `;
      }).join("")}
    </div>
  `;
};

const fantasyTeamEditor = {
  layout: "pitch",
  key: "",
  request: null,
  context: null,
  drafts: new Map(),
  busy: false,
  message: "",
  picker: null
};
const fantasyPositionNames = { PT: "Portería", DF: "Defensa", MC: "Centrocampo", DL: "Delantera" };
const fantasyRoleNames = { captain: "Capitán", striker: "Ariete" };
const closeFantasyPlayerPicker = () => {
  const dialog = qs("#fantasy-player-picker");
  if (dialog?.open) dialog.close();
};
const fantasyDraftScope = () => isFantasyLeague()
  ? `${state.auth.user?.id || ""}:${state.biwenger.userId || ""}:${state.activeLeagueId}:${activeLeague().biwengerLeagueId}`
  : "";
const fantasyTeamKey = () => isFantasyLeague() ? `${fantasyDraftScope()}:${state.biwenger.contextGeneration}` : "";
const fantasyRoundKey = (context) => `${fantasyDraftScope()}:${context.roundId}`;
const fantasyRoundDraft = (context) => fantasyTeamEditor.drafts.get(fantasyRoundKey(context));
const fantasyStatus = (message) => {
  fantasyTeamEditor.message = message;
  const status = qs("#fantasy-team-status");
  if (status) status.textContent = message;
};
const fantasySlots = (formation) => {
  const counts = String(formation || "").split("-").map(Number);
  if (counts.length !== 3 || counts.some((n) => !Number.isInteger(n) || n < 0)
    || counts.reduce((total, n) => total + n, 0) !== 10) return [];
  return ["PT", ...counts.flatMap((n, i) => Array(n).fill(["DF", "MC", "DL"][i]))];
};
const fantasyPositionsFor = (player, rules) => {
  const positions = rules.multiPosition && Array.isArray(player.positions)
    ? [player.position, ...player.positions]
    : [player.position];
  return positions.map((position) => position === "POR" ? "PT" : position);
};
const fantasyPlayerId = (id) => id ? String(id) : null;
const fantasyDraftFrom = (lineup, rules) => {
  const formationName = rules.formations.includes(lineup?.formationName) ? lineup.formationName : rules.formations[0];
  const substituteIds = {};
  if (rules.reservesEnabled) Object.keys(fantasyPositionNames).forEach((position) => {
    const id = fantasyPlayerId(lineup?.substituteIds?.[position] ?? (position === "PT" ? lineup?.substituteIds?.POR : null));
    if (id) substituteIds[position] = id;
  });
  return {
    formationName,
    playerIds: fantasySlots(formationName).map((_, index) => fantasyPlayerId(lineup?.playerIds?.[index])),
    captainId: rules.captainEnabled ? fantasyPlayerId(lineup?.captainId) : null,
    strikerId: rules.strikerEnabled ? fantasyPlayerId(lineup?.strikerId) : null,
    substituteIds
  };
};
const fantasyRoleEligible = (player, position, rules, role) => {
  const limit = rules[`${role}MaxValue`];
  const allowed = rules[`${role}Positions`];
  return player && (!Array.isArray(allowed) || allowed.includes(position))
    && (limit == null || Number(player.marketValue) <= Number(limit));
};
const fantasyCurrentContext = () => fantasyTeamEditor.key === fantasyTeamKey() ? fantasyTeamEditor.context : null;
const fantasyRoundName = (round) => round.name || round.roundName || `Jornada ${round.id || round.roundId}`;
const fantasyContextEditable = (context) => context.editable !== false && context.canEdit !== false;
const fantasyValidation = (context, lineup) => {
  const engine = window.FantasyLineupEngine;
  return engine?.validateLineup(lineup, context.players, context.rules)
    || { errors: ["El editor no se ha cargado. Vuelve a abrir la aplicación."], totalValue: 0, playerCount: 0 };
};

const fantasySlotAvailability = (context, lineup, picker) => {
  const remaining = {
    ...lineup,
    playerIds: [...lineup.playerIds],
    substituteIds: { ...lineup.substituteIds }
  };
  if (picker.reserve) delete remaining.substituteIds[picker.slot];
  else remaining.playerIds[picker.slot] = null;
  return {
    occupied: new Set([...remaining.playerIds, ...Object.values(remaining.substituteIds)]),
    budget: Number(context.rules.budget) - fantasyValidation(context, remaining).totalValue
  };
};

const fantasyPickerChoices = (context, lineup, picker, availability) => {
  if (picker.role) {
    const slots = fantasySlots(lineup.formationName);
    const eligibleIds = new Set(lineup.playerIds.filter((id, index) =>
      fantasyRoleEligible(context.playersById.get(id), slots[index], context.rules, picker.role)));
    return [...eligibleIds].map((id) => context.playersById.get(id));
  }
  return context.players.filter((player) => {
    const value = Number(player.marketValue);
    return player.selectable !== false && !availability.occupied.has(String(player.id))
      && player.marketValue != null && Number.isFinite(value) && value >= 0 && value <= availability.budget
      && fantasyPositionsFor(player, context.rules).includes(picker.position);
  });
};

const renderFantasyTeam = () => {
  const editor = qs("#fantasy-team-editor");
  if (!editor) return;
  editor.dataset.fantasyLayout = fantasyTeamEditor.layout;
  const context = fantasyCurrentContext();
  renderViewSync();
  qs("#fantasy-team-status").textContent = fantasyTeamEditor.message;
  if (!context) {
    editor.innerHTML = "";
    return;
  }
  const focus = editor.contains(document.activeElement) ? document.activeElement.id : "";
  const record = fantasyRoundDraft(context);
  const lineup = record.lineup;
  const rules = context.rules;
  const slots = fantasySlots(lineup.formationName);
  const { errors, totalValue, playerCount } = fantasyValidation(context, lineup);
  const busy = fantasyTeamEditor.busy || Boolean(fantasyTeamEditor.request);
  const editable = fantasyContextEditable(context);
  const disabled = busy || !editable ? "disabled" : "";
  const slot = (position, index, reserve = false) => {
    const key = reserve ? position : index;
    const id = reserve ? lineup.substituteIds[position] : lineup.playerIds[index];
    const player = context.playersById.get(id);
    const label = reserve ? `Suplente · ${fantasyPositionNames[position]}` : `Titular ${index + 1} · ${fantasyPositionNames[position]}`;
    const name = player?.name || (id ? "Jugador fuera del catálogo" : "Elegir jugador");
    const role = !reserve && player && (id === lineup.captainId ? "Capitán" : id === lineup.strikerId ? "Ariete" : "");
    const details = player && !reserve ? ` title="${escapeHtml([player.team, formatFinanceMoney(player.marketValue)].filter(Boolean).join(" · "))}"` : "";
    const photo = player ? renderPlayerMedia(player, "sm", { photoOnly: true })
      : `<span class="fantasy-empty-player" aria-hidden="true">${id ? "?" : "+"}</span>`;
    return `<li class="fantasy-slot">
      <button class="ghost-button fantasy-slot-picker" id="fantasy-${reserve ? "reserve" : "starter"}-${key}" type="button" data-fantasy-pick="${key}" aria-haspopup="dialog" aria-label="${escapeHtml([name, label, role].filter(Boolean).join(" · "))}"${details} ${disabled}>
        ${photo}
        ${role ? `<span class="fantasy-pitch-role ${role === "Capitán" ? "captain" : "striker"}" aria-hidden="true">${role[0]}</span>` : ""}
        <span class="fantasy-slot-copy">
          ${reserve ? `<small>${fantasyPositionNames[position]}</small>` : ""}
          <strong>${escapeHtml(name)}</strong>
          ${player ? renderRecentFormDots(player, { showScores: true, showBars: true, passive: true }) : ""}
          ${player ? `<small${reserve ? "" : ' class="fantasy-starter-details"'}>${escapeHtml(player.team || "")} · ${formatFinanceMoney(player.marketValue)}</small>` : ""}
        </span>
      </button>
      ${id && editable ? `<button class="ghost-button fantasy-slot-remove" type="button" data-fantasy-remove="${key}" aria-label="${escapeHtml(`Quitar ${player?.name || "jugador"} · ${label}`)}" ${disabled}>×</button>` : ""}
    </li>`;
  };
  const pitchRows = ["DL", "MC", "DF", "PT"].map((position) => {
    const row = slots.flatMap((slotPosition, index) => position === slotPosition ? [slot(position, index)] : []);
    return row.length ? `<ul class="fantasy-pitch-row" aria-label="${fantasyPositionNames[position]}">${row.join("")}</ul>` : "";
  }).join("");
  const roleControl = (role) => {
    const label = fantasyRoleNames[role];
    const id = lineup[`${role}Id`];
    const player = context.playersById.get(id);
    const limit = rules[`${role}MaxValue`];
    return `<div class="fantasy-role-control">
      <span id="fantasy-${role}-label">${label}${limit != null ? ` hasta ${formatFinanceMoney(limit)}` : ""}</span>
      <button class="ghost-button fantasy-role-picker" id="fantasy-${role}" type="button" data-fantasy-role="${role}" aria-haspopup="dialog" aria-labelledby="fantasy-${role}-label fantasy-${role}-value" ${disabled}>
        ${player ? renderPlayerMedia(player, "sm", { photoOnly: true }) : ""}
        <span id="fantasy-${role}-value">${escapeHtml(player?.name || (id ? "Jugador fuera del catálogo" : `Sin ${label.toLowerCase()}`))}</span>
        ${player ? renderRecentFormDots(player, { showScores: true, showBars: true, passive: true }) : ""}
      </button>
    </div>`;
  };
  editor.innerHTML = `
    <div class="fantasy-controls">
      ${context.rounds.length > 1 ? `<label>Jornada<select id="fantasy-round-select" ${busy ? "disabled" : ""}>${context.rounds.map((round) => {
        const id = String(round.id || round.roundId);
        return `<option value="${escapeHtml(id)}" ${id === String(context.roundId) ? "selected" : ""}>${escapeHtml(fantasyRoundName(round))}</option>`;
      }).join("")}</select></label>` : `<strong>${escapeHtml(context.roundName || `Jornada ${context.roundId}`)}</strong>`}
      <label>Formación<select id="fantasy-formation" ${disabled}>${rules.formations.map((name) => `<option value="${escapeHtml(name)}" ${name === lineup.formationName ? "selected" : ""}>${escapeHtml(name)}</option>`).join("")}</select></label>
      <button class="ghost-button" id="fantasy-draft" type="button" ${disabled}>Alineación automática</button>
    </div>
    <dl class="fantasy-metrics">
      <div><dt>Presupuesto usado</dt><dd>${formatFinanceMoney(totalValue)} / ${formatFinanceMoney(rules.budget)}</dd></div>
      <div><dt>Titulares</dt><dd>${lineup.playerIds.filter(Boolean).length} / 11</dd></div>
      <div><dt>Jugadores totales</dt><dd>${playerCount} / ${rules.maxPlayers}</dd></div>
    </dl>
    ${context.preservedCoach ? `<p class="fantasy-rule-summary">Entrenador incluido: ${escapeHtml(context.preservedCoach.name)} · ${formatFinanceMoney(context.preservedCoach.marketValue)}</p>` : ""}
    <p class="fantasy-rule-summary">${[
      rules.multiPosition ? "Posiciones alternativas permitidas" : "Solo posición principal",
      rules.maxPlayersPerClub != null ? `Hasta ${rules.maxPlayersPerClub} por club` : "",
      rules.maxChanges != null ? `Hasta ${rules.maxChanges} cambios` : "",
      rules.reservesEnabled ? "Suplentes opcionales" : ""
    ].filter(Boolean).join(" · ")}</p>
    <div class="fantasy-lineup-heading">
      <h4 id="fantasy-starters-heading">Once titular</h4>
      <div class="fantasy-layout-switch" role="group" aria-label="Vista del once">
        <button class="ghost-button" id="fantasy-layout-pitch" type="button" data-fantasy-layout-choice="pitch" aria-pressed="${fantasyTeamEditor.layout === "pitch"}">Campo</button>
        <button class="ghost-button" id="fantasy-layout-list" type="button" data-fantasy-layout-choice="list" aria-pressed="${fantasyTeamEditor.layout === "list"}">Lista</button>
      </div>
    </div>
    <div class="fantasy-pitch" role="group" aria-labelledby="fantasy-starters-heading">
      <span class="fantasy-pitch-area top" aria-hidden="true"></span>
      <span class="fantasy-pitch-area bottom" aria-hidden="true"></span>
      ${pitchRows}
    </div>
    ${rules.reservesEnabled ? `<h4>Suplentes</h4><ul class="fantasy-slots">${Object.keys(fantasyPositionNames).map((position, index) => slot(position, index, true)).join("")}</ul>` : ""}
    ${rules.captainEnabled || rules.strikerEnabled ? `<div class="fantasy-controls fantasy-roles">
      ${rules.captainEnabled ? roleControl("captain") : ""}
      ${rules.strikerEnabled ? roleControl("striker") : ""}
    </div>` : ""}
    ${record.sourcesText ? `<p class="fantasy-rule-summary">${escapeHtml(record.sourcesText)}</p>` : ""}
    <div class="fantasy-validation" aria-live="polite">
      ${errors.length ? `<ul>${errors.map((error) => `<li>${escapeHtml(error)}</li>`).join("")}</ul>` : editable ? "<p>Alineación válida.</p>" : ""}
    </div>
    <button class="primary-button" id="fantasy-submit" type="button" ${disabled || errors.length || !record.dirty ? "disabled" : ""}>Enviar a Biwenger</button>`;
  if (focus) document.getElementById(focus)?.focus({ preventScroll: true });
};

const loadFantasyTeam = async ({ force = false, roundId = null, signal = null } = {}) => {
  const key = fantasyTeamKey();
  if (!key || !platformUserCanAccess("team")) return false;
  if (key !== fantasyTeamEditor.key) {
    closeFantasyPlayerPicker();
    Object.assign(fantasyTeamEditor, { key, request: null, context: null, busy: false, picker: null });
  }
  if (!state.biwenger.authenticated) {
    fantasyTeamEditor.request = null;
    fantasyTeamEditor.context = null;
    fantasyStatus("Conecta tu cuenta de Biwenger desde Ajustes para cargar esta jornada.");
    renderFantasyTeam();
    return false;
  }
  const leagueId = Number(activeLeague().biwengerLeagueId);
  const staleSwitchPending = biwengerLeagueSwitch && biwengerLeagueSwitch.generation !== state.biwenger.contextGeneration;
  if (staleSwitchPending || !state.biwenger.connected || Number(state.biwenger.leagueId) !== leagueId) {
    const generation = state.biwenger.contextGeneration;
    fantasyStatus("Seleccionando esta liga en Biwenger…");
    renderFantasyTeam();
    try {
      const selected = await ensureBiwengerLeague();
      if (!selected || state.biwenger.contextGeneration !== generation || !isFantasyLeague()) return false;
      return loadFantasyTeam({ force, roundId, signal });
    } catch (error) {
      if (state.biwenger.contextGeneration === generation && isFantasyLeague()) {
        fantasyStatus(error.message || "No se pudo seleccionar la liga de Biwenger.");
      }
      return false;
    }
  }
  if (fantasyTeamEditor.request) return fantasyTeamEditor.request;
  if (fantasyTeamEditor.busy) return Boolean(fantasyTeamEditor.context);
  if (!force && !roundId && fantasyTeamEditor.context) {
    renderFantasyTeam();
    return true;
  }
  const parameters = new URLSearchParams({ leagueId });
  if (roundId) parameters.set("roundId", roundId);
  closeFantasyPlayerPicker();
  fantasyStatus("Cargando la jornada y los jugadores de Biwenger…");
  const request = (async () => {
    try {
      const response = await apiFetch(`/api/biwenger/fantasy-team?${parameters}`, { signal });
      const payload = await response.json().catch(() => ({}));
      if (signal?.aborted || fantasyTeamKey() !== key || fantasyTeamEditor.request !== request || !state.biwenger.authenticated) return false;
      if (!response.ok) throw new Error(payload.error || "No se pudo cargar la jornada de Biwenger.");
      if (Number(payload.leagueId) !== leagueId || !payload.roundId || (roundId && String(payload.roundId) !== String(roundId))
        || !Array.isArray(payload.players) || !Array.isArray(payload.rules?.formations)) {
        throw new Error("Biwenger no devolvió una jornada válida para esta liga.");
      }
      const rules = { ...payload.rules, formations: payload.rules.formations.filter((formation) => fantasySlots(formation).length === 11) };
      if (!rules.formations.length) throw new Error("Biwenger no devolvió formaciones válidas para esta liga.");
      // The Fantasy catalogue exposes the official numeric Biwenger player ID.
      // Attach it without fabricating match scores; history is loaded only for visible cards.
      const players = payload.players.map((player) => ({ ...player,
        biwengerPlayerId: Number(player.id) > 0 ? Number(player.id) : null
      }));
      const context = {
        ...payload, rules,
        players,
        rounds: Array.isArray(payload.rounds) ? payload.rounds : [],
        playersById: new Map(players.map((player) => [String(player.id), player]))
      };
      const draftKey = fantasyRoundKey(context);
      const previous = fantasyTeamEditor.drafts.get(draftKey);
      if (!previous?.dirty) {
        fantasyTeamEditor.drafts.set(draftKey, { lineup: fantasyDraftFrom(payload.lineup, rules), dirty: false });
      } else {
        previous.lineup = fantasyDraftFrom(previous.lineup, rules);
      }
      fantasyTeamEditor.context = context;
      fantasyStatus(!fantasyContextEditable(context) ? "Esta jornada ya no admite cambios."
        : previous?.dirty ? "Borrador pendiente de enviar."
          : payload.lineup ? "Alineación cargada desde Biwenger." : "Elige los jugadores o genera una propuesta.");
      return true;
    } catch (error) {
      if (!signal?.aborted && fantasyTeamKey() === key && fantasyTeamEditor.request === request) {
        fantasyStatus(error.message || "No se pudo cargar la alineación.");
      }
      return false;
    } finally {
      if (fantasyTeamEditor.request === request) {
        fantasyTeamEditor.request = null;
        if (fantasyTeamKey() === key) renderFantasyTeam();
      }
    }
  })();
  fantasyTeamEditor.request = request;
  renderFantasyTeam();
  return request;
};

const updateFantasyDraft = (context, lineup) => {
  const slots = fantasySlots(lineup.formationName);
  ["captain", "striker"].forEach((role) => {
    const id = lineup[`${role}Id`];
    const index = lineup.playerIds.indexOf(id);
    if (!id || index < 0 || !fantasyRoleEligible(context.playersById.get(id), slots[index], context.rules, role)) {
      lineup[`${role}Id`] = null;
    }
  });
  const record = fantasyRoundDraft(context);
  record.lineup = lineup;
  record.dirty = true;
  fantasyStatus("Borrador pendiente de enviar.");
  renderFantasyTeam();
};

const renderFantasyPlayerPicker = () => {
  const picker = fantasyTeamEditor.picker;
  const context = fantasyCurrentContext();
  if (!picker || picker.context !== context) return;
  const lineup = fantasyRoundDraft(context).lineup;
  const current = picker.role ? lineup[`${picker.role}Id`]
    : picker.reserve ? lineup.substituteIds[picker.slot] : lineup.playerIds[picker.slot];
  const availability = picker.role ? null : fantasySlotAvailability(context, lineup, picker);
  const budget = qs("#fantasy-picker-budget");
  budget.hidden = !availability;
  budget.textContent = availability ? `Presupuesto disponible para este puesto: ${formatFinanceMoney(availability.budget)}` : "";
  const clearRole = qs("#fantasy-picker-clear-role");
  clearRole.hidden = !picker.role || !current;
  if (picker.role) clearRole.textContent = `Quitar ${fantasyRoleNames[picker.role].toLowerCase()}`;
  const position = picker.role ? "" : qs("#fantasy-player-position").value;
  const query = normalize(qs("#fantasy-player-search").value);
  const choices = fantasyPickerChoices(context, lineup, picker, availability);
  const matches = choices.filter((player) =>
    (!position || fantasyPositionsFor(player, context.rules).includes(position))
    && (!query || normalize(`${player.name} ${player.team || ""}`).includes(query)))
    .sort((a, b) => Number(b.score || 0) - Number(a.score || 0) || a.name.localeCompare(b.name, "es"));
  qs("#fantasy-picker-count").textContent = matches.length
    ? `${Math.min(matches.length, picker.limit)} de ${matches.length} jugadores disponibles`
    : choices.length ? "No hay jugadores que coincidan con los filtros."
      : picker.role ? "Ningún titular cumple las reglas de este rol."
        : "No hay jugadores para este puesto dentro del presupuesto disponible.";
  qs("#fantasy-player-list").innerHTML = matches.slice(0, picker.limit).map((player) => {
    const id = String(player.id);
    return `
    <li><button class="ghost-button fantasy-player-result" type="button" data-fantasy-player="${escapeHtml(id)}"${id === current ? ' aria-current="true"' : ""}>
      ${renderPlayerMedia(player, "sm", { photoOnly: true })}
      <span><strong>${escapeHtml(player.name)}</strong><small>${escapeHtml(player.team || "Sin club")} · ${escapeHtml(fantasyPositionsFor(player, context.rules).join(" / "))}</small>${renderRecentFormDots(player, { showScores: true, showBars: true, passive: true })}</span>
      <strong>${formatFinanceMoney(player.marketValue)}</strong>
    </button></li>`;
  }).join("");
  qs("#fantasy-player-more").hidden = matches.length <= picker.limit;
};

const generateFantasyDraft = async (context) => {
  const record = fantasyRoundDraft(context);
  const { formationName } = record.lineup;
  const stillCurrent = () => fantasyCurrentContext() === context && state.biwenger.authenticated;
  fantasyTeamEditor.busy = true;
  fantasyStatus("Consultando previsiones y preparando la alineación…");
  renderFantasyTeam();
  let signals = {};
  let sourcesText = "No hay previsiones externas disponibles para esta jornada. Propuesta calculada con los datos de Biwenger.";
  try {
    const parameters = new URLSearchParams({ leagueId: context.leagueId, roundId: context.roundId });
    const response = await apiFetch(`/api/biwenger/fantasy-sources?${parameters}`);
    const result = await response.json().catch(() => ({}));
    if (response.ok && String(result.roundId) === String(context.roundId)) {
      signals = result.signals || {};
      const matchedSources = (Array.isArray(result.sources) ? result.sources : []).filter((source) => Number(source.matched) > 0);
      if (matchedSources.length) {
        const summaries = matchedSources.map((source) => `${source.name} (${source.matched} jugadores)`);
        sourcesText = `Previsiones consultadas: ${summaries.join(", ")}. Para el resto se usan datos de Biwenger.`;
      }
    }
  } catch (error) {
    // Biwenger's own player data can still power the draft.
  }
  if (!stillCurrent()) return;
  try {
    await yieldToInterface();
    if (!stillCurrent()) return;
    const rules = { ...context.rules, formations: [formationName], sportingToleranceRatio: 0.02 };
    const draft = window.FantasyLineupEngine?.recommendLineup(context.players, rules, signals);
    if (!draft) throw new Error(`No se encontró un once válido para la formación ${formationName} con el presupuesto y las reglas de esta jornada.`);
    record.sourcesText = sourcesText;
    updateFantasyDraft(context, fantasyDraftFrom(draft, context.rules));
    fantasyStatus("Propuesta lista. Puedes modificarla antes de enviarla.");
  } catch (error) {
    fantasyStatus(error.message || "No se pudo preparar una propuesta.");
  } finally {
    if (stillCurrent()) {
      fantasyTeamEditor.busy = false;
      renderFantasyTeam();
    }
  }
};

const sendFantasyLineup = async (context) => {
  const record = fantasyRoundDraft(context);
  if (!record.dirty || !fantasyContextEditable(context) || fantasyValidation(context, record.lineup).errors.length) return;
  const stillCurrent = () => fantasyCurrentContext() === context && state.biwenger.authenticated;
  fantasyTeamEditor.busy = true;
  fantasyStatus("Enviando la alineación a Biwenger…");
  renderFantasyTeam();
  try {
    const response = await apiFetch("/api/biwenger/fantasy-team", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ leagueId: context.leagueId, roundId: context.roundId, lineup: record.lineup })
    });
    const payload = await response.json().catch(() => ({}));
    if (!stillCurrent()) return;
    if (!response.ok || payload.ok !== true || String(payload.leagueId) !== String(context.leagueId)
      || String(payload.roundId) !== String(context.roundId)) {
      throw new Error(payload.error || "Biwenger no confirmó el envío para esta jornada.");
    }
    record.dirty = false;
    if (payload.lineup) record.lineup = fantasyDraftFrom(payload.lineup, context.rules);
    fantasyStatus(`Alineación enviada a Biwenger · ${context.roundName || `Jornada ${context.roundId}`}.`);
  } catch (error) {
    if (stillCurrent()) fantasyStatus(error.message || "No se pudo enviar la alineación. El borrador sigue disponible.");
  } finally {
    if (stillCurrent()) {
      fantasyTeamEditor.busy = false;
      renderFantasyTeam();
    }
  }
};

const initFantasyTeamEvents = () => {
  const editor = qs("#fantasy-team-editor");
  const dialog = qs("#fantasy-player-picker");
  const canEdit = (context) => context && fantasyContextEditable(context) && !fantasyTeamEditor.busy && !fantasyTeamEditor.request;
  const openPicker = (picker, title) => {
    fantasyTeamEditor.picker = { ...picker, limit: 30 };
    qs("#fantasy-picker-title").textContent = title;
    qs("#fantasy-player-search").value = "";
    qs("#fantasy-player-position-filter").hidden = Boolean(picker.role);
    qs("#fantasy-player-position").value = picker.position || "";
    renderFantasyPlayerPicker();
    dialog.showModal();
    qs("#fantasy-player-search").focus();
  };
  editor?.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    const context = fantasyCurrentContext();
    const layout = button?.dataset.fantasyLayoutChoice;
    if (context && (layout === "pitch" || layout === "list")) {
      fantasyTeamEditor.layout = layout;
      renderFantasyTeam();
      return;
    }
    if (!button || !canEdit(context)) return;
    if (button.id === "fantasy-draft") {
      const record = fantasyRoundDraft(context);
      if (record.dirty && !window.confirm("¿Reemplazar el borrador por una propuesta nueva?")) return;
      void generateFantasyDraft(context);
    }
    if (button.id === "fantasy-submit") void sendFantasyLineup(context);
    const role = button.dataset.fantasyRole;
    if (role) {
      openPicker({ context, role, opener: button.id }, fantasyRoleNames[role]);
      return;
    }
    const key = button.dataset.fantasyPick ?? button.dataset.fantasyRemove;
    if (key == null) return;
    const reserve = Object.hasOwn(fantasyPositionNames, key);
    const slot = reserve ? key : Number(key);
    const lineup = fantasyDraftFrom(fantasyRoundDraft(context).lineup, context.rules);
    if (button.dataset.fantasyRemove != null) {
      if (reserve) delete lineup.substituteIds[slot];
      else lineup.playerIds[slot] = null;
      updateFantasyDraft(context, lineup);
      qs(`#fantasy-${reserve ? "reserve" : "starter"}-${slot}`)?.focus();
      return;
    }
    const position = reserve ? slot : fantasySlots(lineup.formationName)[slot];
    openPicker({ context, position, reserve, slot, opener: button.id }, `${reserve ? "Suplente" : "Titular"} · ${fantasyPositionNames[position]}`);
  });
  editor?.addEventListener("change", (event) => {
    const context = fantasyCurrentContext();
    const { id, value } = event.target;
    if (!context || fantasyTeamEditor.request || fantasyTeamEditor.busy) return;
    if (id === "fantasy-round-select") {
      void loadFantasyTeam({ roundId: value });
      return;
    }
    if (!canEdit(context)) return;
    const lineup = fantasyDraftFrom(fantasyRoundDraft(context).lineup, context.rules);
    if (id === "fantasy-formation") {
      const oldSlots = fantasySlots(lineup.formationName);
      const remaining = lineup.playerIds.filter(Boolean);
      const newSlots = fantasySlots(value);
      const newPlayers = newSlots.map((position) => {
        const index = remaining.findIndex((playerId) => oldSlots[lineup.playerIds.indexOf(playerId)] === position);
        return index < 0 ? null : remaining.splice(index, 1)[0];
      });
      newPlayers.forEach((playerId, index) => {
        if (playerId) return;
        const compatible = remaining.findIndex((candidate) => {
          const player = context.playersById.get(candidate);
          return player && fantasyPositionsFor(player, context.rules).includes(newSlots[index]);
        });
        if (compatible >= 0) newPlayers[index] = remaining.splice(compatible, 1)[0];
      });
      lineup.formationName = value;
      lineup.playerIds = newPlayers;
    } else return;
    updateFantasyDraft(context, lineup);
  });
  const filter = () => {
    if (fantasyTeamEditor.picker) fantasyTeamEditor.picker.limit = 30;
    renderFantasyPlayerPicker();
  };
  qs("#fantasy-player-search")?.addEventListener("input", filter);
  qs("#fantasy-player-position")?.addEventListener("change", filter);
  qs("#fantasy-player-more")?.addEventListener("click", () => {
    if (fantasyTeamEditor.picker) fantasyTeamEditor.picker.limit += 30;
    renderFantasyPlayerPicker();
  });
  const selectPickerPlayer = (playerId) => {
    const picker = fantasyTeamEditor.picker;
    const context = fantasyCurrentContext();
    if (!dialog.open || !picker || picker.context !== context || !canEdit(context)) return;
    const lineup = fantasyDraftFrom(fantasyRoundDraft(context).lineup, context.rules);
    const availability = picker.role ? null : fantasySlotAvailability(context, lineup, picker);
    if (playerId && !fantasyPickerChoices(context, lineup, picker, availability)
      .some((player) => String(player.id) === playerId)) return;
    if (picker.role) {
      lineup[`${picker.role}Id`] = playerId;
      const other = picker.role === "captain" ? "strikerId" : "captainId";
      if (playerId && lineup[other] === playerId) lineup[other] = null;
    } else if (!playerId) return;
    else if (picker.reserve) lineup.substituteIds[picker.slot] = playerId;
    else lineup.playerIds[picker.slot] = playerId;
    updateFantasyDraft(context, lineup);
    dialog.close();
  };
  qs("#fantasy-picker-clear-role")?.addEventListener("click", () => selectPickerPlayer(null));
  qs("#fantasy-player-list")?.addEventListener("click", (event) => {
    const playerId = event.target.closest("[data-fantasy-player]")?.dataset.fantasyPlayer;
    if (playerId) selectPickerPlayer(playerId);
  });
  dialog?.addEventListener("close", () => {
    if (dialog.open) return;
    const picker = fantasyTeamEditor.picker;
    fantasyTeamEditor.picker = null;
    if (picker?.context === fantasyCurrentContext()) document.getElementById(picker.opener)?.focus();
  });
};

const openView = (viewName) => {
  if (!platformUserCanAccess(viewName)) return;
  qsa(".nav-item, .mobile-nav-item[data-view]").forEach((item) => item.classList.toggle("active", item.dataset.view === viewName));
  qs("#open-mobile-sidebar")?.classList.toggle("active", !["home", "team", "market"].includes(viewName));
  qsa(".view").forEach((view) => view.classList.toggle("active", view.id === `${viewName}-view`));
  updateTopbarForView(viewName);
  if (viewName !== "market") closeMobileDetail();
  if (viewName !== "team") closeTeamDetail();
  closeMobileSidebar();
  if (viewName === "home") {
    renderHome();
  } else if (viewName === "team") {
    if (isFantasyLeague()) void loadFantasyTeam();
    else {
      if (!renderedComponents.has("team")) renderTeam();
      if (!renderedComponents.has("lineup")) renderLineup();
      if (state.biwenger.connected) void loadCurrentRoundPoints(false);
      if (state.teamPlayers.length && !state.teamNews.length && !state.teamNewsLoading) void refreshTeamNews({ silent: true });
    }
  } else if (viewName === "market") {
    if (!renderedComponents.has("market")) renderTable();
  } else if (viewName === "favorites") {
    if (!renderedComponents.has("favorites")) renderFavorites();
    if (state.favorites.length && !state.favoriteNews.length && !state.favoriteNewsLoading) refreshFavoriteNews({ force: false, silent: true });
  } else if (viewName === "team-tracking") {
    if (!renderedComponents.has("team-tracking")) renderTeamTracking();
  } else if (viewName === "compare") {
    if (!loadedViews.has("compare")) {
      loadedViews.add("compare");
      const players = filteredPlayers();
      renderCompareOptions(players);
      runCompare();
    }
  } else if (viewName === "league") {
    void refreshVisibleLeaguePanel();
  } else if (viewName === "videos") {
    updateLiveViewForLeague();
    if (!isWorldCupLeague() && fixtureDataNeedsRefresh()) void loadLeagueFixtures(false);
  } else if (viewName === "admin") {
    void loadPlatformUsers();
  }
  window.requestAnimationFrame(() => resetWorkspaceScroll());
};

const refreshVisibleLeaguePanel = (panelName = qs(".league-tab.active")?.dataset.leagueTab) => {
  if (!isViewActive("league") || !platformUserCanAccess("league")) return Promise.resolve();
  if (panelName === "league" || panelName === "rivals") {
    if (!state.leagueOverview && state.biwenger.authenticated) {
      return loadLeagueOverview({ refreshOperations: panelName === "league", showFeedback: false });
    }
    return Promise.resolve();
  }
  if (panelName === "fixtures" && !state.leagueFixtures) return loadLeagueFixtures(false);
  if (panelName === "live-round" && !state.liveRound) return loadLiveRound(false);
  return Promise.resolve();
};

const openLeaguePanel = (panelName) => {
  if (isFantasyLeague() && fantasyMarketPanels.has(panelName)) panelName = "league";
  if (panelName === "live-round" && !shouldShowExperimentalLiveRound()) {
    panelName = "fixtures";
  }
  qsa(".league-tab").forEach((item) => item.classList.toggle("active", item.dataset.leagueTab === panelName));
  qsa(".league-workspace").forEach((panel) => panel.classList.toggle("active", panel.dataset.leaguePanel === panelName));
  let pending = refreshVisibleLeaguePanel(panelName);
  if (panelName === "assistant") {
    renderBidSaleAssistant();
    if (state.biwenger.connected) {
      pending = refreshBiwengerOperationalContext({ operations: !state.biwengerOperations, liveRound: true }).then(() => {
        renderBidSaleAssistant();
      });
    }
  }
  if (panelName === "bids") {
    if (state.biwenger.connected) {
      pending = refreshBiwengerOperationalContext({ operations: !state.biwengerOperations, liveRound: true }).then(() => {
        renderBiwengerOperations();
      });
    }
  }
  if (panelName === "targets") renderTargetPlayerPlan();
  window.requestAnimationFrame(() => resetWorkspaceScroll());
  return Promise.resolve(pending).catch(() => null);
};

const TOPBAR_VIEW_COPY = {
  home: { eyebrow: "Resumen diario", title: "Tu día fantasy" },
  market: { eyebrow: "Mercado diario", title: "Ranking de fichajes" },
  team: { eyebrow: "Mi plantilla", title: "Equipo y once recomendado" },
  favorites: { eyebrow: "Seguimiento", title: "Favoritos y avisos" },
  "team-tracking": { eyebrow: "Seguimiento transversal", title: "Equipos y noticias recientes" },
  compare: { eyebrow: "Decisión rápida", title: "Comparador de fichajes" },
  league: { eyebrow: "Centro de liga", title: "Rivales, pujas y clasificación" },
  settings: { eyebrow: "Configuración", title: "Ajustes de liga y app" },
  videos: { eyebrow: "Contenido en vivo", title: "La liga en vivo" }
  ,admin: { eyebrow: "Administración", title: "Usuarios y permisos" }
};

const updateTopbarForView = (viewName = activeViewName()) => {
  const fantasy = isFantasyLeague();
  const fantasyCopy = fantasy && ({
    team: { eyebrow: "Biwenger Fantasy", title: "Mi equipo" },
    league: { eyebrow: "Centro de liga", title: "Jornada y clasificación" }
  })[viewName];
  const copy = fantasyCopy || (viewName === "videos"
    ? { eyebrow: "Contenido en vivo", title: isWorldCupLeague() ? "Mundial en vivo" : "La liga en vivo" }
    : (TOPBAR_VIEW_COPY[viewName] || TOPBAR_VIEW_COPY.market));
  const eyebrow = qs("#topbar-eyebrow");
  const title = qs("#topbar-title");
  const subtitle = qs("#topbar-subtitle");
  if (eyebrow) eyebrow.textContent = copy.eyebrow;
  if (title) title.textContent = copy.title;
  if (subtitle) subtitle.textContent = `${activeLeagueName() || "Mi liga"} · ${fantasy ? "Biwenger Fantasy" : (FANTASY_PROVIDER_META[leagueFantasyProvider(activeLeague()) || "local"]?.label || "Local / manual")}`;
  qs("#refresh-sources")?.toggleAttribute("hidden", viewName !== "market");
  qs("#analyze-market")?.toggleAttribute("hidden", viewName !== "market");
  qs("#team-alerts-button")?.toggleAttribute("hidden", fantasy || !["team", "league"].includes(viewName));
  renderViewSync();
};

const renderLineupPlaceholder = (message = "Guarda tu equipo y pulsa \"Once ideal\" para calcular la alineación.") => {
  const output = qs("#lineup-output");
  if (!output) return;
  output.innerHTML = `<p class="muted-empty">${escapeHtml(message)}</p>`;
  renderTeamAlerts();
};

const resetLineupPreview = (message = "Guarda tu equipo y pulsa \"Once ideal\" para calcular la alineación.") => {
  state.lineupRequested = false;
  state.recommendedLineup = null;
  state.editableLineup = null;
  renderLineupPlaceholder(message);
};

const renderLineup = () => {
  if (shouldSkipComponentRender("lineup", "team")) return;
  const output = qs("#lineup-output");
  if (!output) return;

  if (!state.teamPlayers.length) {
    renderLineupPlaceholder("Guarda tu equipo y pulsa \"Once ideal\" para calcular la alineación.");
    return;
  }

  if (!state.lineupRequested) {
    renderLineupPlaceholder("Pulsa \"Once ideal\" para generar la alineación recomendada sin tocar tu equipo actual.");
    return;
  }

  const best = calculateBestLineup();
  if (!best) {
    renderLineupPlaceholder("No hay suficientes datos para calcular la alineación.");
    return;
  }
  state.recommendedLineup = best;
  if (!state.editableLineup?.formationName || !Array.isArray(state.editableLineup.playerIds)) {
    state.editableLineup = editableLineupFromRecommendation(best);
  }
  const editable = resolvedEditableLineup();
  const groups = editable.selected.reduce((acc, player) => {
    const requestedPosition = state.editableLineup?.lineupPositions?.[String(player.id)];
    const position = playerEligiblePositions(player).includes(requestedPosition) ? requestedPosition : (player.position || "MC");
    acc[position] = acc[position] || [];
    acc[position].push({ ...player, lineupPosition: position });
    return acc;
  }, {});
  const recommendedCoach = state.teamPlayers
    .map(playerForCompetition)
    .filter((player) => player.position === "ENT")
    .map((player) => ({ ...player, lineupEligible: playerEligibleForNextLineup(player), lineupScore: lineupPlayerScore(player) }))
    .sort((a, b) => Number(b.lineupEligible) - Number(a.lineupEligible) || b.lineupScore - a.lineupScore)[0] || null;
  const formationState = lineupFormationState(editable);
  const missing = Object.entries(editable.formation.slots)
    .map(([position, amount]) => ({ position, amount, actual: formationState.counts[position] || 0 }))
    .filter((item) => item.actual !== item.amount)
    .map((item) => `${item.position} ${item.actual}/${item.amount}`);
  const total = editable.selected.reduce((sum, player) => sum + player.lineupScore, 0);
  const canSend = editable.selected.length === 11
    && new Set(editable.selected.map((player) => player.id)).size === 11
    && formationState.exact
    && !formationState.invalidPlayers.length
    && editable.selected.every((player) => Number(player.biwengerPlayerId || 0) > 0);

  output.innerHTML = `
    <div class="lineup-editor-toolbar">
      <label>
        Tactica
        <select id="lineup-formation-select">
          ${FORMATIONS.map((formation) => `<option value="${formation.name}" ${formation.name === editable.formation.name ? "selected" : ""}>${formation.name}</option>`).join("")}
        </select>
      </label>
      <label>
        Capitan
        <select id="lineup-captain-select">
          ${editable.selected.filter((player) => String(player.id) !== String(editable.striker?.id || "")).map((player) => `<option value="${escapeHtml(player.id)}" ${String(player.id) === String(editable.captain?.id || "") ? "selected" : ""}>${escapeHtml(player.name)}</option>`).join("")}
        </select>
      </label>
      <label>
        Ariete
        <select id="lineup-striker-select">
          ${editable.selected.filter((player) => String(player.id) !== String(editable.captain?.id || "")).map((player) => `<option value="${escapeHtml(player.id)}" ${String(player.id) === String(editable.striker?.id || "") ? "selected" : ""}>${escapeHtml(player.name)} · ${player.position}</option>`).join("")}
        </select>
      </label>
      <span>${state.biwenger.lineupMultiPos === false
        ? "Esta liga tiene la multiposición desactivada en Biwenger."
        : (state.teamPlayers.some((player) => playerEligiblePositions(player).length > 1)
          ? "Multiposición activa: puedes cambiar la demarcación de los jugadores compatibles."
          : "Elige titulares, capitan y ariete antes de enviar.")}</span>
    </div>
    <div class="lineup-summary">
      <div>
        <span class="eyebrow">Formacion</span>
        <strong>${editable.formation.name}</strong>
      </div>
      <div>
        <span class="eyebrow">Nota once</span>
        <strong>${Math.round(total / Math.max(editable.selected.length, 1))}/100</strong>
      </div>
      <div>
        <span class="eyebrow">Alertas</span>
        <strong>${missing.length ? missing.join(", ") : "Completo"}</strong>
      </div>
      <div>
        <span class="eyebrow">Entrenador</span>
        <strong>${recommendedCoach ? escapeHtml(recommendedCoach.name) : "Sin entrenador"}</strong>
      </div>
    </div>
    <div class="lineup-actions">
      <button class="primary-button send-lineup-biwenger" type="button" ${canSend && state.biwenger.connected ? "" : "disabled"}>
        Enviar once a Biwenger
      </button>
      <span>${canSend ? "Once preparado con identificadores Biwenger." : "Importa la plantilla desde Biwenger para poder enviarlo."}</span>
    </div>
    ${renderLineupPitch(groups, { captainId: editable.captain?.id, strikerId: editable.striker?.id })}
    <section class="lineup-substitutes" aria-label="Suplentes de la alineación">
      <div class="lineup-substitutes-heading"><span class="eyebrow">Banquillo</span><strong>Un suplente por demarcación</strong></div>
      <div class="lineup-substitutes-grid">
        ${["POR", "DF", "MC", "DL"].map((position) => {
          const substitute = editable.substitutes[position] || null;
          const selectedIds = new Set(editable.selected.map((player) => String(player.id)));
          const candidates = editable.players.filter((candidate) => !selectedIds.has(String(candidate.id)) && playerEligiblePositions(candidate).includes(position));
          const substituteMedia = substitute ? `<span>${renderPlayerMedia(substitute, "sm")}${renderRecentFormDots(substitute, { passive: true })}</span>` : "";
          return `<label class="lineup-substitute-slot">${renderPositionBadge(position)}<select class="lineup-substitute-select" data-substitute-position="${position}" aria-label="Suplente ${position}"><option value="">Sin suplente</option>${candidates.sort((a, b) => b.lineupScore - a.lineupScore).map((candidate) => `<option value="${escapeHtml(candidate.id)}" ${String(candidate.id) === String(substitute?.id || "") ? "selected" : ""}>${escapeHtml(candidate.name)} · ${candidate.lineupScore}/100</option>`).join("")}</select>${substituteMedia}</label>`;
        }).join("")}
      </div>
    </section>
    <div class="lineup-grid editable-lineup-grid">
      ${["POR", "DF", "MC", "DL"].map((position) => `
        <div class="lineup-line">
          ${renderPositionBadge(position)}
          ${(groups[position] || []).map((player) => `
            <label class="lineup-player-select ${player.health?.status === "injured" || player.health?.status === "doubtful" ? "alert" : ""}">
              ${renderPlayerMedia(player, "sm")}
              <span class="lineup-slot-control">
                <select class="lineup-slot-select" data-current-player-id="${escapeHtml(player.id)}" aria-label="Titular ${position}">
                  ${editable.players.filter((candidate) => playerEligiblePositions(candidate).includes(position)).sort((a, b) => b.lineupScore - a.lineupScore).map((candidate) =>
                    `<option value="${escapeHtml(candidate.id)}" ${candidate.id === player.id ? "selected" : ""}>${escapeHtml(candidate.name)} · ${playerEligiblePositions(candidate).join("/")} · ${candidate.lineupScore}/100</option>`
                  ).join("")}
                </select>
                ${playerEligiblePositions(player).length > 1 ? `<select class="lineup-position-select" data-lineup-player-id="${escapeHtml(player.id)}" aria-label="Demarcación de ${escapeHtml(player.name)}">${playerEligiblePositions(player).map((candidatePosition) => `<option value="${candidatePosition}" ${candidatePosition === position ? "selected" : ""}>${candidatePosition}</option>`).join("")}</select>` : ""}
                ${renderPlayerPerformanceMeta(player, { compact: true })}
              </span>
            </label>
          `).join("")}
        </div>
      `).join("")}
      ${recommendedCoach ? `<div class="lineup-line">${renderPositionBadge("ENT")}<div class="lineup-player">${renderPlayerMedia(recommendedCoach, "sm")}<div><div class="player-name-line"><strong>${escapeHtml(recommendedCoach.name)}</strong>${renderRecentFormDots(recommendedCoach)}</div><span>${renderScoringBadge(recommendedCoach)} Entrenador recomendado</span></div></div></div>` : ""}
    </div>
  `;
  output.querySelector("#lineup-formation-select")?.addEventListener("change", (event) => {
    state.editableLineup = lineupForFormation(event.target.value);
    renderLineup();
    saveActiveLeague();
  });
  output.querySelector("#lineup-captain-select")?.addEventListener("change", (event) => {
    state.editableLineup.captainId = event.target.value;
    renderLineup();
    saveActiveLeague();
  });
  output.querySelector("#lineup-striker-select")?.addEventListener("change", (event) => {
    state.editableLineup.strikerId = event.target.value;
    renderLineup();
    saveActiveLeague();
  });
  output.querySelectorAll(".lineup-slot-select").forEach((select) => select.addEventListener("change", () => {
    const currentId = String(select.dataset.currentPlayerId || "");
    const nextId = String(select.value || "");
    if (!currentId || !nextId || currentId === nextId) return;
    const ids = [...state.editableLineup.playerIds].map(String);
    const currentIndex = ids.indexOf(currentId);
    const duplicateIndex = ids.indexOf(nextId);
    const positions = { ...(state.editableLineup.lineupPositions || {}) };
    const currentPosition = positions[currentId] || select.closest(".lineup-line")?.querySelector(".position-badge")?.textContent?.trim() || "MC";
    const duplicatePosition = positions[nextId] || null;
    const currentPlayer = editable.players.find((player) => String(player.id) === currentId);
    if (duplicateIndex >= 0 && duplicateIndex !== currentIndex && (!duplicatePosition || !playerEligiblePositions(currentPlayer).includes(duplicatePosition))) {
      setTeamStatus(`${currentPlayer?.name || "El jugador"} no puede ocupar ${duplicatePosition || "la otra demarcación"}. El cambio no se ha aplicado.`, "error");
      renderLineup();
      return;
    }
    if (currentIndex >= 0) ids[currentIndex] = nextId;
    if (duplicateIndex >= 0 && duplicateIndex !== currentIndex) ids[duplicateIndex] = currentId;
    state.editableLineup.playerIds = ids;
    state.editableLineup.lineupPositions ||= {};
    state.editableLineup.lineupPositions[nextId] = currentPosition;
    if (duplicateIndex >= 0 && duplicateIndex !== currentIndex) state.editableLineup.lineupPositions[currentId] = duplicatePosition;
    else delete state.editableLineup.lineupPositions[currentId];
    Object.entries(state.editableLineup.substituteIds || {}).forEach(([position, id]) => {
      if (String(id || "") === nextId) state.editableLineup.substituteIds[position] = null;
    });
    if (String(state.editableLineup.captainId || "") === currentId) state.editableLineup.captainId = nextId;
    else if (String(state.editableLineup.captainId || "") === nextId && duplicateIndex >= 0) state.editableLineup.captainId = currentId;
    if (String(state.editableLineup.strikerId || "") === currentId) state.editableLineup.strikerId = nextId;
    else if (String(state.editableLineup.strikerId || "") === nextId && duplicateIndex >= 0) state.editableLineup.strikerId = currentId;
    renderLineup();
    saveActiveLeague();
  }));
  output.querySelectorAll(".lineup-position-select").forEach((select) => select.addEventListener("change", () => {
    const playerId = String(select.dataset.lineupPlayerId || "");
    const targetPosition = select.value;
    state.editableLineup.lineupPositions ||= {};
    const currentPosition = state.editableLineup.lineupPositions[playerId];
    if (!currentPosition || currentPosition === targetPosition) return;
    const capacity = Number(editable.formation.slots[targetPosition] || 0);
    const occupants = editable.selected.filter((player) => String(player.id) !== playerId
      && state.editableLineup.lineupPositions[String(player.id)] === targetPosition);
    if (occupants.length >= capacity) {
      const swap = occupants.find((player) => playerEligiblePositions(player).includes(currentPosition));
      if (!swap) {
        setTeamStatus(`No hay hueco en ${targetPosition} ni otro jugador compatible para intercambiar demarcaciones.`, "error");
        renderLineup();
        return;
      }
      state.editableLineup.lineupPositions[String(swap.id)] = currentPosition;
    }
    state.editableLineup.lineupPositions[playerId] = targetPosition;
    renderLineup();
    saveActiveLeague();
  }));
  output.querySelectorAll(".lineup-substitute-select").forEach((select) => select.addEventListener("change", () => {
    state.editableLineup.substituteIds ||= {};
    Object.entries(state.editableLineup.substituteIds).forEach(([position, id]) => {
      if (position !== select.dataset.substitutePosition && String(id || "") === String(select.value || "")) {
        state.editableLineup.substituteIds[position] = null;
      }
    });
    state.editableLineup.substituteIds[select.dataset.substitutePosition] = select.value || null;
    renderLineup();
    saveActiveLeague();
  }));
  output.querySelector(".send-lineup-biwenger")?.addEventListener("click", sendEditableLineup);
  renderTeamAlerts();
};

const sendEditableLineup = async () => {
  const editable = resolvedEditableLineup();
  if (!editable.selected.length) return;
  const formationState = lineupFormationState(editable);
  const orderedPlayers = lineupPlayersInFormationOrder(editable);
  if (!formationState.exact || formationState.invalidPlayers.length || orderedPlayers.length !== 11) {
    setTeamStatus("Completa exactamente los huecos de la formación antes de enviar el once.", "error");
    return;
  }
  const alternateAssignments = orderedPlayers.filter((player) => editable.lineupPositions?.[String(player.id)] !== player.position);
  if (alternateAssignments.length) {
    const accepted = window.confirm(`Vas a usar multiposición con ${alternateAssignments.map((player) => player.name).join(", ")}. Biwenger puede cobrar monedas según tu cuenta o liga. ¿Quieres enviar la alineación?`);
    if (!accepted) {
      setTeamStatus("Envío cancelado. No se ha solicitado ningún gasto de multiposición a Biwenger.", "ready");
      return;
    }
  }
  const button = document.querySelector(".send-lineup-biwenger");
  if (button) button.disabled = true;
  try {
    const response = await apiFetch("/api/biwenger/lineup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: editable.formation.name,
        playersID: orderedPlayers.map((player) => Number(player.biwengerPlayerId || 0)).filter(Boolean),
        captain: Number(editable.captain?.biwengerPlayerId || 0),
        striker: Number(editable.striker?.biwengerPlayerId || 0),
        reservesID: ["POR", "DF", "MC", "DL"]
          .map((position) => Number(editable.substitutes?.[position]?.biwengerPlayerId || 0) || null)
      })
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(payload.error || "No se pudo enviar la alineacion");
    setTeamStatus(`Alineacion ${editable.formation.name} enviada con capitan y ariete.`, "ready");
  } catch (error) {
    setTeamStatus(error.message || "No se pudo enviar la alineacion.", "error");
  } finally {
    if (button) button.disabled = false;
  }
};

const renderCompareOptions = (players) => {
  const options = players.map((player) => `<option value="${player.id}">${player.name} - ${player.team} - ${player.recommendation}</option>`).join("");
  qs("#compare-a").innerHTML = options || `<option value="">Sin jugadores</option>`;
  qs("#compare-b").innerHTML = options || `<option value="">Sin jugadores</option>`;
  if (players[1]) qs("#compare-b").value = players[1].id;
};

const runCompare = () => {
  const players = filteredPlayers();
  const a = players.find((player) => player.id === qs("#compare-a").value);
  const b = players.find((player) => player.id === qs("#compare-b").value);
  const output = qs("#compare-output");

  if (!a || !b) {
    output.innerHTML = `<h3>Sin comparacion</h3><p>Analiza un mercado y elige dos jugadores.</p>`;
    return;
  }

  const winner = a.recommendation >= b.recommendation ? a : b;
  const loser = winner.id === a.id ? b : a;
  const gap = Math.abs(a.recommendation - b.recommendation);
  const winnerPlan = smartBidPlan(winner);
  const loserPlan = smartBidPlan(loser);
  const verdict = gap <= 4
    ? "Decisión ajustada: decide por precio final y necesidad de posición."
    : `${winner.name} tiene ventaja clara por recomendación, confianza y retorno esperado.`;

  output.innerHTML = `
    <div class="winner-box">
      <span class="eyebrow">Mejor encaje</span>
      <span class="winner-name">${winner.name}</span>
      <p>${escapeHtml(verdict)} ${winner.name} supera a ${loser.name} por ${gap} puntos. Tope racional: ${formatFinanceMoney(winnerPlan.rationalMax)} frente a ${formatFinanceMoney(loserPlan.rationalMax)}.</p>
    </div>
    <div class="compare-decision-grid">
      ${renderCompareCard(a, winner.id === a.id)}
      ${renderCompareCard(b, winner.id === b.id)}
    </div>
    <div class="compare-matrix">
      ${renderCompareRow("Recomendación", a.recommendation, b.recommendation, "%")}
      ${renderCompareRow("Titularidad", a.starter, b.starter, "%")}
      ${renderCompareRow("Racha", a.recentForm?.score || 0, b.recentForm?.score || 0, "/100")}
      ${renderCompareRow("Calendario", a.marketIntelligence?.calendar?.score || 0, b.marketIntelligence?.calendar?.score || 0, "/100")}
      ${renderCompareRow("Encaje equipo", a.squadFitScore || 0, b.squadFitScore || 0, "/100")}
      ${renderCompareRow("Confianza", analysisConfidence(a).score, analysisConfidence(b).score, "/100")}
    </div>
  `;
};

const renderCompareCard = (player, winner = false) => {
  const plan = smartBidPlan(player);
  const confidence = analysisConfidence(player);
  return `
    <article class="compare-card ${winner ? "winner" : ""}">
      <header>
        ${renderPlayerMedia(player, "sm")}
        <div>
          <div class="player-name-line"><strong>${escapeHtml(player.name)}</strong>${renderRecentFormDots(player)}</div>
          <span>${renderPositionBadge(player.position)} ${renderScoringBadge(player)} ${escapeHtml(player.team)} · ${formatMoney(player.price)}</span>
        </div>
      </header>
      <div class="score-meter">
        <strong>${player.recommendation}</strong>
        <div class="bar"><span style="--width: ${player.recommendation}%"></span></div>
      </div>
      ${renderSmartBidSummary(player)}
      <p>${escapeHtml(playerDecisionSentence(player))}</p>
      <small>${renderConfidenceBadge(player)} ${renderDecisionBadge(player)} ${renderRivalBids(player)}</small>
    </article>
  `;
};

const renderCompareRow = (label, aValue, bValue, suffix = "") => {
  const left = Number(aValue || 0);
  const right = Number(bValue || 0);
  return `
    <div class="compare-row">
      <span>${escapeHtml(label)}</span>
      <strong class="${left >= right ? "positive" : ""}">${left}${suffix}</strong>
      <strong class="${right >= left ? "positive" : ""}">${right}${suffix}</strong>
    </div>
  `;
};

const renderCompareBar = (player) => `
  <label>
    ${player.name} - ${player.team} - ${formatMoney(player.price)}
    <div class="bar"><span style="--width: ${player.recommendation}%"></span></div>
  </label>
`;

const loadDemo = () => {
  const demoLines = state.competition === "worldcup"
    ? [
      "Oihan Sancet - Espana - MC - 12.300.000",
      "Ante Budimir - Croacia - DL - 9.800.000",
      "Take Kubo - Japon - DL - 15.100.000",
      "Raphinha - Brasil - DL - 18.400.000",
      "Pepelu - Espana - MC - 5.900.000",
      "Lucas Boye - Argentina - DL - 4.200.000"
    ]
    : [
      "Oihan Sancet - Athletic - MC - 12.300.000",
      "Ante Budimir - Osasuna - DL - 9.800.000",
      "Pepelu - Valencia - MC - 5.900.000",
      "Dani Vivian - Athletic - DF - 6.200.000",
      "Joan Garcia - Espanyol - POR - 7.300.000",
      "Lucas Boye - Granada - DL - 4.200.000"
    ];

  qs("#market-text").value = demoLines.join("\n");
  analyzeMarket();
};

const analyzeMarket = async () => {
  if (state.isAnalyzing) return;

  state.ocrTarget = "market";
  let inputText = qs("#market-text").value.trim();
  const hasImage = Boolean(state.selectedImageFile);
  setAnalyzeBusy(true, !inputText && hasImage ? "Leyendo foto" : "Analizando");

  try {
    if (!inputText && hasImage) {
      setOcrStatus("Leyendo captura del mercado...", "busy");
      const extractedText = await extractTextFromImage(state.selectedImageFile);
      const changedCompetition = applyCompetitionHint(state.lastOcrHints.competition, "OCR de mercado");
      const preparedLines = prepareMarketLines(extractedText);
      inputText = preparedLines.join("\n");
      qs("#market-text").value = inputText || extractedText.trim();
      setOcrStatus(
        preparedLines.length
          ? `OCR completado: ${preparedLines.length} posibles jugadores detectados.${changedCompetition ? " Detectado modo Mundial." : ""}`
          : "OCR completado, pero no he podido reconstruir jugadores con precio.",
        preparedLines.length ? "ready" : "error"
      );
    } else if (inputText && hasImage) {
      setOcrStatus("Analizando el texto pegado. La captura queda como apoyo visual.", "ready");
    }

    const players = removeTeamPlayersFromMarket(parseMarketText(inputText), state.teamPlayers);
    state.players = players;
    invalidateMarketAnalysisCache();
    renderedComponents.delete("market");
    renderedComponents.delete("daily-plan");
    qs("#market-text").value = biwengerPlayersToText(state.players);
    state.selectedPlayerId = null;
    qs("#last-updated").textContent = new Date().toLocaleString("es-ES", {
      day: "2-digit",
      month: "2-digit",
      hour: "2-digit",
      minute: "2-digit"
    });
    renderTable();
    setSourceBusy(false);
    if (players.length) {
      await enrichCurrentMarket(false);
    } else {
      setSourceStatus("Sin jugadores para consultar fuentes.", "error");
      await saveActiveLeague();
    }
  } catch (error) {
    setOcrStatus(error.message || "No se pudo leer la captura.", "error");
  } finally {
    setAnalyzeBusy(false);
  }
};

const mergeTeamPlayerEdits = (parsedPlayers, existingPlayers) => {
  const existingByName = new Map(existingPlayers.map((player) => [normalize(player.name), player]));
  return parsedPlayers.map((parsed) => {
    const existing = existingByName.get(normalize(parsed.name));
    if (!existing) return parsed;
    return cleanWorldcupPlayerIdentity({
      ...parsed,
      ...existing,
      name: parsed.name || existing.name,
      team: parsed.team && !/sin (seleccion|equipo)/i.test(parsed.team) ? parsed.team : existing.team,
      position: existing.biwengerPosition || parsed.position || existing.position,
      biwengerPosition: existing.biwengerPosition || null,
      price: parsed.price || existing.price,
      id: existing.id,
      biwengerPlayerId: existing.biwengerPlayerId || parsed.biwengerPlayerId || null,
      media: { ...(parsed.media || {}), ...(existing.media || {}) },
      sourceLinks: { ...(parsed.sourceLinks || {}), ...(existing.sourceLinks || {}) },
      sourceSummary: { ...(parsed.sourceSummary || {}), ...(existing.sourceSummary || {}) }
    });
  });
};

const analyzeTeam = async () => {
  if (state.isAnalyzingTeam) return;

  state.ocrTarget = "team";
  let inputText = qs("#team-text").value.trim();
  const hasImage = Boolean(state.selectedTeamImageFile);
  setTeamBusy(true, hasImage ? "Leyendo foto" : "Guardando");

  try {
    if (hasImage) {
      setTeamStatus("Leyendo captura de tu equipo...", "busy");
      const extractedText = await extractTextFromImage(state.selectedTeamImageFile);
      const changedCompetition = applyCompetitionHint(state.lastOcrHints.competition, "OCR de equipo");
      const preparedLines = prepareMarketLines(extractedText);
      inputText = preparedLines.join("\n");
      qs("#team-text").value = inputText || extractedText.trim();
      setTeamStatus(
        preparedLines.length
          ? `OCR completado: ${preparedLines.length} jugadores detectados.${changedCompetition ? " Detectado modo Mundial." : ""}`
          : "OCR completado, pero revisa el texto detectado.",
        preparedLines.length ? "ready" : "error"
      );
    }

    const parsedPlayers = parseMarketText(inputText);
    const players = mergeTeamPlayerEdits(parsedPlayers, state.teamPlayers);
    state.teamPlayers = players;
    state.teamDepartures = [];
    state.players = removeTeamPlayersFromMarket(state.players, state.teamPlayers);
    resetLineupPreview("Equipo actualizado. Pulsa \"Once ideal\" si quieres recalcular la alineación recomendada.");
    qs("#market-text").value = biwengerPlayersToText(state.players);
    renderTeam();
    renderTable();

    if (players.length && canUseApi()) {
      setTeamStatus("Consultando fuentes para tu plantilla...", "busy");
      const { players: enriched } = await enrichPlayerListBatched(players, false, (done, total) => {
        setTeamStatus(`Consultando fuentes para tu plantilla: ${done}/${total}...`, "busy");
      });
      state.teamPlayers = enriched;
      state.players = removeTeamPlayersFromMarket(state.players, state.teamPlayers);
      qs("#market-text").value = biwengerPlayersToText(state.players);
      setTeamStatus(`Equipo guardado: ${state.teamPlayers.length} jugadores enriquecidos.`, "ready");
    } else if (players.length) {
      setTeamStatus(`Equipo guardado: ${players.length} jugadores.`, "ready");
    } else {
      setTeamStatus("No he detectado jugadores en el equipo.", "error");
    }

    renderTeam();
    renderTable();
    await saveActiveLeague();
  } catch (error) {
    setTeamStatus(error.message || "No se pudo leer tu equipo.", "error");
  } finally {
    setTeamBusy(false);
  }
};

const exportCsv = () => {
  const players = filteredPlayers();
  if (!players.length) return;
  const rows = [
    ["Competicion", "Jugador", "Equipo", "Contexto", "Posicion", "Precio", "Tipo vendedor", "Vendedor", "Decision", "Puja recomendada", "Tope razonable", "Puja actual", "Titularidad", "Forma", "Estado", "Lesion", "Tiempo baja", "Riesgo", "Datos", "Confianza", "Recomendacion", "Oferta maxima", "Ficha"],
    ...players.map((player) => [
      competitionMeta().label,
      player.name,
      player.team,
      player.contextLabel,
      player.position,
      player.price,
      marketSellerInfo(player).type === "rival" ? "Rival" : "Libre",
      marketSellerInfo(player).name,
      player.marketDecision?.label || "",
      player.marketDecision?.recommendedBid || "",
      player.marketDecision?.reasonableLimit || "",
      player.bidAmount || "",
      player.starter,
      player.form,
      healthMeta(player).label,
      player.health?.detail || "",
      player.health?.expectedReturn || "",
      riskLabel(player.risk),
      sourceStatusLabel(player.sourceStatus),
      player.dataConfidence,
      player.recommendation,
      player.maxBid,
      playerProfileUrl(player) || ""
    ])
  ];
  const csv = rows.map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "mercado-fantasy-recomendaciones.csv";
  link.click();
  URL.revokeObjectURL(url);
};

const refreshLeagueSettingsManually = async () => {
  const localPayload = buildLocalLeaguePayload(ensureLocalLeagueDb());
  await syncLeaguesFromServer(localPayload);
  await refreshBiwengerStatus("Liga sincronizada. Estado de Biwenger y calendario revisados.", { refreshCatalog: true });
};

const refreshDailyPlanSettingsManually = async () => {
  if (isFantasyLeague()) return false;
  if (state.biwenger.connected) {
    await loadBiwengerOperations(false);
  }
  renderedComponents.delete("daily-plan");
  if (isViewActive("market")) {
    renderDailyPlan(filteredPlayers());
  }
};

const refreshTeamSettingsManually = async () => {
  if (isFantasyLeague()) return loadFantasyTeam({ force: true });
  if (!state.biwenger.connected) {
    setTeamStatus("Conecta Biwenger para actualizar el equipo.", "error");
    return false;
  }
  const imported = await importFromBiwenger("team", { deferFollowUp: true });
  if (!imported) return false;
  await loadCurrentRoundPoints(true);
  await notifyDailyPlanIfNeeded();
  return true;
};

const refreshMarketSettingsManually = async () => {
  if (isFantasyLeague()) return false;
  if (!state.biwenger.connected) {
    setOcrStatus("Conecta Biwenger para actualizar el mercado.", "error");
    return false;
  }
  const imported = await importFromBiwenger("market", { deferFollowUp: true });
  if (!imported) return false;
  await loadLeagueFixtures(false);
  if (state.favorites.length) await refreshFavoritesAll({ force: true });
  return true;
};

const refreshSourcesSettingsManually = async () => {
  await refreshFutbolFantasyStatus();
  await refreshSourceDbStatus();
  if (isFantasyLeague()) return;
  if (state.players.length) await enrichCurrentMarket(true);
  if (state.teamPlayers.length) await refreshTeamAlertSources();
  if (state.favorites.length) await refreshFavoritesAll({ force: true });
};

const refreshLeagueCenterSettingsManually = async ({ forceFixtures = true } = {}) => {
  const scope = leagueCenterScope();
  if (!state.biwenger.authenticated || !scope.leagueId) {
    setLeagueOperationStatus("Conecta Biwenger para actualizar el centro de liga.", "error");
    return false;
  }
  const fixturesLoaded = await loadLeagueFixtures(false, { forceRefresh: forceFixtures });
  if (!scope.isCurrent()) return false;
  const overviewLoaded = await loadLeagueOverview();
  if (!scope.isCurrent()) return false;
  if (shouldShowExperimentalLiveRound()) await ensureLiveRoundForFinance(false);
  return scope.isCurrent() && Boolean(fixturesLoaded && overviewLoaded);
};

const VIEW_SYNC_TIMES_KEY = "radar-fantasy.view-sync-times.v1";
const viewSyncLabels = {
  team: "Plantilla", lineup: "Alineación", market: "Mercado", operations: "Pujas y ventas",
  fixtures: "Calendario", overview: "Clasificación", round: "Puntos de la jornada"
};
let viewSync = null;
let viewSyncInterruption = null;
let fullMobileRefresh = false;

const viewSyncSections = (view) => {
  const sections = [];
  if (["home", "team"].includes(view) && platformUserCanAccess("team")) {
    if (isFantasyLeague()) sections.push("lineup");
    else sections.push("team", "round");
  }
  if (["home", "market"].includes(view) && platformUserCanAccess("market")) {
    sections.push("market", "operations");
  }
  if (view === "home" && platformUserCanAccess("league")) sections.push("fixtures", "overview");
  return sections;
};

const viewSyncStorageId = () => state.biwenger.connected && state.biwenger.userId
  ? JSON.stringify([state.activeLeagueId, state.biwenger.leagueId, state.biwenger.userId])
  : null;

const viewSyncTime = (value) => value && Number.isFinite(Date.parse(value))
  ? new Date(value).toLocaleString("es-ES", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })
  : "";

const renderViewSync = () => {
  if (viewSync && !viewSync.scope.isCurrent()) {
    if (viewSync.controller && viewSync.accountId === state.auth.user?.id && viewSync.localLeagueId !== state.activeLeagueId) {
      viewSyncInterruption = leagueCenterScope();
    }
    viewSync.controller?.abort();
    viewSync = null;
  }
  if (viewSyncInterruption && !viewSyncInterruption.isCurrent()) viewSyncInterruption = null;
  const storageId = viewSyncStorageId();
  const timestamps = storageId ? readJsonStorage(VIEW_SYNC_TIMES_KEY, {})[storageId] || {} : {};
  const offline = document.documentElement.dataset.connectionMode === "offline";
  const backgroundBusy = Boolean(state.biwenger.importing || state.autoSync.running || dataSyncDepth || fullMobileRefresh);
  const needsLinkedLeague = state.biwenger.authenticated && !Number(activeLeague()?.biwengerLeagueId || 0);
  const cachedAt = viewSyncTime(activeLeague()?.updatedAt);
  for (const row of qsa("[data-sync-view]")) {
    const view = row.dataset.syncView;
    const sections = viewSyncSections(view);
    const status = row.querySelector(".view-sync-status");
    const button = row.querySelector("[data-sync-start]");
    const retry = row.querySelector("[data-sync-retry]");
    const failures = sections.filter((section) => viewSync?.failures.has(section));
    const pending = sections.filter((section) => viewSync?.pending.includes(section));
    const disabled = Boolean(viewSync?.controller || backgroundBusy || offline || needsLinkedLeague || !sections.length);
    const sectionTimes = sections
      .filter((section) => timestamps[section])
      .map((section) => `${viewSyncLabels[section]} · ${viewSyncTime(timestamps[section])}`);
    const previous = sectionTimes.length
      ? sectionTimes.join(" · ")
      : cachedAt ? `Datos guardados · ${cachedAt}` : "Sin actualización registrada";
    let message = previous;
    if (pending.length) message = `Actualizando ${viewSyncLabels[pending[0]].toLocaleLowerCase("es")}. ${previous}`;
    else if (offline) message = `Sin conexión. ${previous}`;
    else if (viewSyncInterruption) message = `Se detuvo la actualización de la liga anterior. ${previous}`;
    else if (backgroundBusy) message = `Actualizando datos de la liga en segundo plano. ${previous}`;
    else if (failures.length) {
      const detail = failures.map((section) => viewSync.errors.get(section)).find(Boolean);
      message = `Actualización incompleta en ${failures.map((section) => viewSyncLabels[section]).join(", ")}. ${detail ? `${detail} ` : ""}${previous}`;
    }
    else if (needsLinkedLeague) message = `Selecciona una liga de Biwenger para actualizar. ${previous}`;
    else if (!state.biwenger.authenticated) message = `Conecta Biwenger para actualizar. ${previous}`;
    button.disabled = disabled;
    retry.disabled = disabled;
    retry.hidden = !failures.length || offline;
    row.dataset.syncState = pending.length || backgroundBusy ? "busy" : failures.length ? "error" : "ready";
    if (status.textContent !== message) status.textContent = message;
  }
  const global = qs("#global-mobile-refresh");
  if (global) global.disabled = Boolean(viewSync?.controller || backgroundBusy || offline);
};

const refreshVisibleSections = async (view, { retryOnly = false } = {}) => {
  renderViewSync();
  if (!state.auth.authenticated || viewSync?.controller || state.biwenger.importing
    || state.autoSync.running || dataSyncDepth || fullMobileRefresh) return;
  if (document.documentElement.dataset.connectionMode === "offline") {
    renderViewSync();
    return;
  }
  if (!state.biwenger.authenticated) {
    showBiwengerOnboarding();
    return;
  }
  const scope = leagueCenterScope();
  const sections = viewSyncSections(view).filter((section) => !retryOnly || viewSync?.failures.has(section));
  if (!scope.leagueId || !sections.length) return;
  const controller = new AbortController();
  const job = {
    scope, controller, pending: sections, failures: viewSync?.failures || new Set(),
    errors: viewSync?.errors || new Map(),
    accountId: state.auth.user?.id, localLeagueId: state.activeLeagueId
  };
  viewSyncInterruption = null;
  viewSync = job;
  const { signal } = controller;
  const isCurrent = () => viewSync === job && scope.isCurrent() && !signal.aborted;
  const actions = {
    team: () => importFromBiwenger("team", { deferFollowUp: true, returnMeta: true, signal }),
    round: () => loadCurrentRoundPoints(true, { signal }),
    lineup: () => loadFantasyTeam({ force: true, signal }),
    market: () => importFromBiwenger("market", { deferFollowUp: true, returnMeta: true, signal }),
    operations: async () => {
      const operations = await loadBiwengerOperations(false, { signal });
      if (!isCurrent() || !operations || operations.status === "partial") return false;
      await saveActiveLeague();
      return true;
    },
    fixtures: () => loadLeagueFixtures(false, { forceRefresh: true, signal }),
    overview: () => loadLeagueOverview({ refreshOperations: false, showFeedback: false, signal })
  };
  renderViewSync();
  try {
    while (job.pending.length && isCurrent()) {
      const [section] = job.pending;
      try {
        const sessionReady = await ensureLeagueCenterSession(scope);
        if (!isCurrent()) return;
        if (!sessionReady) throw new Error("No se pudo confirmar la sesión de Biwenger.");
        const result = await actions[section]();
        if (!isCurrent()) return;
        if (!result || result.success === false) throw new Error(result?.error || "");
        const id = viewSyncStorageId();
        if (id) {
          const timestamps = readJsonStorage(VIEW_SYNC_TIMES_KEY, {});
          timestamps[id] = { ...timestamps[id], [section]: new Date().toISOString() };
          writeJsonStorage(VIEW_SYNC_TIMES_KEY, timestamps);
        }
        job.failures.delete(section);
        job.errors.delete(section);
        if (isViewActive("home")) renderHome();
      } catch (error) {
        if (!isCurrent()) return;
        job.failures.add(section);
        job.errors.set(section, error?.message || "");
      }
      job.pending = job.pending.slice(1);
      renderViewSync();
    }
  } finally {
    if (isCurrent()) {
      job.pending = [];
      job.controller = null;
      renderViewSync();
    }
  }
};

const runSettingsRefreshAction = async (button, action, label) => {
  if (state.autoSync.running) {
    updateDataSync(`Esperando a que termine la sincronización en curso para ejecutar ${label}...`, "busy");
    const deadline = Date.now() + 45 * 1000;
    while (state.autoSync.running && Date.now() < deadline) {
      await new Promise((resolve) => window.setTimeout(resolve, 250));
    }
    if (state.autoSync.running) {
      updateDataSync(`No se pudo iniciar ${label}: la sincronización anterior sigue activa.`, "error");
      return false;
    }
  }
  const controls = qsa(".settings-refresh-grid button");
  controls.forEach((control) => { control.disabled = true; });
  const waitToken = beginInteractionWait(`Ejecutando ${label}...`, { delay: 80 });
  try {
    return await action();
  } finally {
    endInteractionWait(waitToken);
    controls.forEach((control) => { control.disabled = false; });
  }
};

const refreshAllSettingsManually = async ({ reason = "manual" } = {}) => {
  if (!state.auth.authenticated) return false;
  if (document.documentElement.dataset.connectionMode === "offline") {
    renderTable();
    renderTeam();
    renderHome();
    setLeagueStatus("Sin conexión: se han recalculado los datos guardados en el dispositivo.", "ready");
    return true;
  }
  if (!activeLeague()) {
    setLeagueStatus("Selecciona una liga antes de actualizar todos los datos.");
    return false;
  }
  const requestedLeagueId = state.activeLeagueId;
  const requestedBiwengerLeagueId = Number(activeLeague()?.biwengerLeagueId || 0);
  const requestedAccountId = state.auth.user?.id;
  const sameSelection = () => requestedLeagueId === state.activeLeagueId
    && requestedAccountId === state.auth.user?.id
    && (!requestedBiwengerLeagueId || requestedBiwengerLeagueId === Number(activeLeague()?.biwengerLeagueId || 0));
  const checkSelection = () => {
    if (!sameSelection()) throw new Error("Se detuvo la actualización de la liga anterior.");
  };
  const failures = [];
  const attemptRefreshStep = async (statusText, failureLabel, action) => {
    checkSelection();
    throwIfDataSyncCancelled();
    updateDataSync(statusText);
    try {
      const result = await action();
      checkSelection();
      if (result === false) throw new Error(failureLabel);
      throwIfDataSyncCancelled();
      return true;
    } catch (error) {
      if (!sameSelection() || isDataSyncCancellation(error)) throw error;
      failures.push(`${failureLabel}: ${error?.message || "sin respuesta"}`);
      return false;
    }
  };
  beginDataSync(reason === "startup"
    ? "Cargando todos los datos de la liga seleccionada..."
    : "Actualizando todos los datos y secciones de la liga...");
  try {
    await attemptRefreshStep("Sincronizando ligas y sesión de Biwenger...", "Ligas y sesión", refreshLeagueSettingsManually);
    if (!state.biwenger.authenticated) {
      setBiwengerStatus("Conecta Biwenger para actualizar los datos de tu liga.", "error");
      return false;
    }

    if (isFantasyLeague()) {
      if (platformUserCanAccess("team")) {
        await attemptRefreshStep("Actualizando alineación de la jornada…", "Alineación", refreshTeamSettingsManually);
      }
    } else await attemptRefreshStep("Actualizando plantilla de la liga seleccionada...", "Plantilla", refreshTeamSettingsManually);
    if (!isFantasyLeague()) await attemptRefreshStep("Actualizando mercado y pujas de la liga seleccionada...", "Mercado", async () => {
      if (!await refreshMarketSettingsManually()) return false;
      await loadBiwengerOperations(false);
      return true;
    });
    // El calendario siempre se intenta, aunque plantilla o mercado fallen, y
    // fuerza red después de disponer de los equipos recién sincronizados.
    await attemptRefreshStep("Actualizando próximos partidos...", "Calendario", () => loadLeagueFixtures(false, { forceRefresh: true }));
    await attemptRefreshStep("Actualizando clasificación y centro de liga...", "Centro de liga", async () => {
      const overviewLoaded = await loadLeagueOverview();
      if (shouldShowExperimentalLiveRound()) await ensureLiveRoundForFinance(false);
      return overviewLoaded;
    });
    await attemptRefreshStep("Actualizando fuentes deportivas...", "Fuentes deportivas", refreshSourcesSettingsManually);
    if (!isFantasyLeague() && platformUserCanAccess("team") && state.teamPlayers.length) {
      await attemptRefreshStep("Actualizando noticias de los jugadores del equipo...", "Noticias del equipo", () => refreshTeamNews({ force: true }));
    }
    if (!isFantasyLeague()) await attemptRefreshStep("Actualizando director deportivo...", "Director deportivo", refreshDailyPlanSettingsManually);
    if (platformUserCanAccess("favorites")) {
      await attemptRefreshStep("Actualizando favoritos y sus noticias...", "Favoritos", () => refreshFavoritesAll({ force: true }));
    }
    if (platformUserCanAccess("team-tracking")) {
      await attemptRefreshStep("Actualizando seguimiento y noticias de equipos...", "Seguimiento de equipos", async () => {
        await syncTeamTrackingFromServer();
        if (state.trackedTeams.length) await refreshTrackedTeamFeed({ force: true });
        return true;
      });
    }
    renderDailyPlanIfVisible();
    await attemptRefreshStep("Guardando los datos actualizados...", "Guardado final", async () => {
      await notifyDailyPlanIfNeeded();
      await flushActiveLeagueSave();
      return true;
    });
    if (failures.length) {
      const message = `Actualización completada con incidencias en ${failures.map((item) => item.split(":")[0]).join(", ")}. El resto de secciones sí se ha actualizado.`;
      setLeagueOperationStatus(message, "error");
      updateDataSync(message, "error");
      return false;
    }
    updateDataSync("Todas las secciones están actualizadas, incluidos los próximos partidos.", "ready");
  } catch (error) {
    const message = isDataSyncCancellation(error)
      ? "Actualización detenida. Se conservan los últimos datos válidos."
      : (error?.message || "No se pudo completar la actualización.");
    setLeagueOperationStatus(message, "error");
    setBiwengerStatus(message, "error");
    updateDataSync(message, "error");
    return false;
  } finally {
    endDataSync();
  }
  return true;
};

const handleNavigationButtonClick = async (button) => {
  const viewName = button?.dataset?.view;
  if (!viewName) return;
  if (!platformUserCanAccess(viewName)) return;
  const label = button.textContent.trim();
  const waitToken = beginInteractionWait(`Abriendo ${label}...`, { delay: 80 });
  await waitForNextPaint();
  try {
    openView(viewName);
    if (viewName === "team-tracking") {
      renderTeamTracking();
    }
  } finally {
    endInteractionWait(waitToken);
  }
};

const initNavigation = () => {
  qsa(".mobile-nav-item[data-view]").forEach((button) => {
    button.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      void handleNavigationButtonClick(button);
    });
  });
  document.addEventListener("click", (event) => {
    const button = event.target.closest?.(".nav-item[data-view]");
    if (!isPrimaryNavigationButton(button)) return;
    event.preventDefault();
    void handleNavigationButtonClick(button);
  });
  qs("#mobile-league-trigger")?.addEventListener("click", openMobileSidebar);
  qs("#open-mobile-sidebar")?.addEventListener("click", openMobileSidebar);
  qs("#close-mobile-sidebar")?.addEventListener("click", closeMobileSidebar);
  qs("#mobile-sidebar-backdrop")?.addEventListener("click", closeMobileSidebar);
  qs("#home-open-market")?.addEventListener("click", () => openView("market"));
  qs("#home-open-team")?.addEventListener("click", () => openView("team"));
  qs("#fantasy-home-open")?.addEventListener("click", () => openView("team"));
  qs("#home-action-button")?.addEventListener("click", (event) => {
    if (!platformUserCanAccess("market")) {
      openView(platformUserCanAccess("team") ? "team" : "settings");
      return;
    }
    const playerId = event.currentTarget.dataset.homePlayerId;
    if (playerId) {
      state.selectedPlayerId = playerId;
      state.pendingMobileDetailOpen = true;
    }
    if (!state.players.length && !state.biwenger.authenticated) {
      showBiwengerOnboarding();
      return;
    }
    openView("market");
  });
  qsa("[data-sync-view]").forEach((row) => {
    const view = row.dataset.syncView;
    row.querySelector("[data-sync-start]").addEventListener("click", () => void refreshVisibleSections(view));
    row.querySelector("[data-sync-retry]").addEventListener("click", () => void refreshVisibleSections(view, { retryOnly: true }));
  });
  qs("#global-mobile-refresh")?.addEventListener("click", async () => {
    if (!state.auth.authenticated || viewSync?.controller || dataSyncDepth || fullMobileRefresh) return;
    fullMobileRefresh = true;
    renderViewSync();
    try {
      await refreshAllSettingsManually({ reason: "manual" });
      renderHome();
    } finally {
      fullMobileRefresh = false;
      renderViewSync();
    }
  });
};

const activateFantasySettingsTab = (requestedTab = "biwenger") => {
  const tabs = qsa("[data-fantasy-settings-tab]");
  const panels = qsa("[data-fantasy-settings-panel]");
  if (!tabs.length || !panels.length) return;
  const available = tabs.map((tab) => tab.dataset.fantasySettingsTab);
  const activeTab = available.includes(requestedTab) ? requestedTab : "biwenger";
  tabs.forEach((tab) => {
    const active = tab.dataset.fantasySettingsTab === activeTab;
    tab.classList.toggle("active", active);
    tab.setAttribute("aria-selected", active ? "true" : "false");
  });
  panels.forEach((panel) => {
    panel.hidden = panel.dataset.fantasySettingsPanel !== activeTab;
  });
  writeLocalValue(FANTASY_SETTINGS_TAB_KEY, activeTab);
};

const initFantasySettingsTabs = () => {
  activateFantasySettingsTab(readLocalValue(FANTASY_SETTINGS_TAB_KEY) || "biwenger");
  qsa("[data-fantasy-settings-tab]").forEach((tab) => {
    tab.addEventListener("click", () => activateFantasySettingsTab(tab.dataset.fantasySettingsTab));
  });
};

const saveApiConfiguration = async (value) => {
  writeStoredApiBase(value);
  syncApiConfigUi();
  await refreshSourceDbStatus();
  if (state.players.length && canUseApi()) {
    await enrichCurrentMarket(hasStaleStarterSignals(state.players));
  }
};

const compareAppVersions = (left, right) => {
  const a = String(left || "").replace(/^v/i, "").split(".").map((part) => Number.parseInt(part, 10) || 0);
  const b = String(right || "").replace(/^v/i, "").split(".").map((part) => Number.parseInt(part, 10) || 0);
  const length = Math.max(a.length, b.length);
  for (let index = 0; index < length; index += 1) {
    if ((a[index] || 0) !== (b[index] || 0)) return (a[index] || 0) > (b[index] || 0) ? 1 : -1;
  }
  return 0;
};

let pendingAppUpdate = null;
let appUpdateCheckPromise = null;
let appUpdateInstallInProgress = false;
const setAppUpdateStatus = (message, mode = "") => {
  const status = qs("#app-update-status");
  if (!status) return;
  status.dataset.mode = mode;
  const text = status.querySelector("span:last-child");
  if (text) text.textContent = message;
};
const closeAppUpdatePopup = () => {
  const popup = qs("#app-update-popup");
  if (popup) popup.hidden = true;
};
const showAppUpdatePopup = (update) => {
  pendingAppUpdate = update;
  const popup = qs("#app-update-popup");
  const message = qs("#app-update-message");
  if (!popup || !message) return;
  const platform = window.Capacitor?.getPlatform?.() || "web";
  message.textContent = platform === "android"
    ? `La versi\u00f3n ${update.version} est\u00e1 lista. Se descargar\u00e1 y verificar\u00e1 el APK antes de abrir el instalador.`
    : `La versi\u00f3n ${update.version} est\u00e1 disponible. Se abrir\u00e1 el APK oficial.`;
  popup.hidden = false;
};
const openPendingAppUpdate = async () => {
  if (!pendingAppUpdate || appUpdateInstallInProgress) return;
  appUpdateInstallInProgress = true;
  const platform = window.Capacitor?.getPlatform?.() || "web";
  const browser = window.Capacitor?.Plugins?.Browser;
  const updater = window.Capacitor?.Plugins?.AppUpdater;
  const message = qs("#app-update-message");
  const installButton = qs("#install-app-update");
  const laterButton = qs("#later-app-update");
  let progressListener = null;
  try {
    if (platform === "android") {
      if (!updater?.downloadAndInstall) throw new Error("El actualizador nativo no est\u00e1 disponible en esta versi\u00f3n.");
      if (installButton) installButton.disabled = true;
      if (laterButton) laterButton.disabled = true;
      if (message) message.textContent = "Preparando la descarga segura del APK...";
      progressListener = await updater.addListener("appUpdateProgress", ({ stage = "downloading", progress = 0, downloaded = 0, total = 0 } = {}) => {
        const size = total > 0 ? ` \u00b7 ${(downloaded / 1048576).toFixed(1)} de ${(total / 1048576).toFixed(1)} MB` : "";
        const stageText = stage === "verifying" ? "Verificando el APK..." : stage === "permission" ? "Concede permiso a Radar Fantasy para instalar esta actualizaci\u00f3n." : stage === "installer" ? "Abriendo el instalador de Android..." : `Descargando actualizaci\u00f3n: ${Math.max(0, Math.min(100, progress))}%${size}`;
        if (message) message.textContent = stageText;
        setAppUpdateStatus(stageText, "busy");
      });
      await updater.downloadAndInstall({ url: pendingAppUpdate.url, version: pendingAppUpdate.version, expectedSha256: pendingAppUpdate.sha256 || "", expectedSize: pendingAppUpdate.size || 0, packageName: pendingAppUpdate.packageName || "com.fantasymarketscout.app", versionCode: pendingAppUpdate.versionCode || 0 });
      if (message) message.textContent = "Instalador abierto. Confirma la actualizaci\u00f3n en Android.";
      setAppUpdateStatus("Instalador abierto; esperando tu confirmaci\u00f3n en Android.", "ready");
      return;
    }
    if (isNativeRuntime() && browser) await browser.open({ url: pendingAppUpdate.url });
    else window.open(pendingAppUpdate.url, "_blank", "noopener");
    closeAppUpdatePopup();
  } catch (error) {
    const detail = error?.message ? ` ${error.message}` : "";
    if (message) message.textContent = `No se pudo completar la actualizaci\u00f3n.${detail}`;
    setAppUpdateStatus(`No se pudo completar la actualizaci\u00f3n.${detail}`, "error");
  } finally {
    if (progressListener?.remove) await progressListener.remove();
    if (installButton) installButton.disabled = false;
    if (laterButton) laterButton.disabled = false;
    appUpdateInstallInProgress = false;
  }
};
const readAndroidUpdateManifest = async () => {
  const response = await fetch(ANDROID_UPDATE_MANIFEST_URL, { cache: "no-store" });
  if (!response.ok) throw new Error(`Manifiesto HTTP ${response.status}`);
  const data = await response.json();
  const version = String(data.version || "");
  const url = String(data.apkUrl || "");
  if (!/^\d+\.\d+\.\d+$/.test(version) || !Number.isSafeInteger(data.versionCode) || data.versionCode <= 0 || data.packageName !== "com.fantasymarketscout.app" || !/^https:\/\//i.test(url) || !/\.apk(?:\?|$)/i.test(url) || !/^[a-f0-9]{64}$/i.test(data.sha256 || "") || !Number.isSafeInteger(data.size) || data.size <= 0) {
    throw new Error("El manifiesto de actualización contiene datos incompletos o inválidos.");
  }
  return { version, versionCode: data.versionCode, packageName: data.packageName, url, sha256: data.sha256, size: data.size };
};
const readGithubUpdate = async () => {
  const response = await fetch(LATEST_RELEASE_API_URL, { cache: "no-store", headers: { Accept: "application/vnd.github+json" } });
  if (!response.ok) throw new Error(`GitHub HTTP ${response.status}`);
  const release = await response.json();
  const version = String(release.tag_name || "").replace(/^v/i, "");
  if (!/^\d+\.\d+\.\d+$/.test(version)) throw new Error("GitHub no indica una versión válida.");
  const apk = Array.isArray(release.assets) ? release.assets.find((asset) => /\.apk$/i.test(asset.name || "") && /^https:\/\//i.test(asset.browser_download_url || "")) : null;
  if (!apk) throw new Error(`La versión v${version} de GitHub no tiene un APK para Android.`);
  return { version, url: apk.browser_download_url, size: Number.isSafeInteger(apk.size) ? apk.size : 0, packageName: "com.fantasymarketscout.app" };
};
const checkForAppUpdate = async ({ manual = false } = {}) => {
  if (!isNativeRuntime()) {
    if (manual) setAppUpdateStatus("La versi\u00f3n web se actualiza autom\u00e1ticamente al recargar.", "ready");
    return;
  }
  const lastCheck = Number(readLocalValue(APP_UPDATE_CHECK_KEY) || 0);
  if (!manual && Date.now() - lastCheck < 30 * 60 * 1000) return;
  if (appUpdateCheckPromise) return appUpdateCheckPromise;
  appUpdateCheckPromise = (async () => {
  setAppUpdateStatus("Buscando una versi\u00f3n nueva...", "busy");
  try {
    let update;
    let manifestError;
    try { update = await readAndroidUpdateManifest(); }
    catch (error) { manifestError = error; }
    if (!update) {
      try { update = await readGithubUpdate(); }
      catch (error) { throw new Error(`${manifestError?.message || "Manifiesto no disponible"}; ${error.message}`); }
    }
    writeLocalValue(APP_UPDATE_CHECK_KEY, String(Date.now()));
    if ((update.versionCode && update.versionCode <= APP_VERSION_CODE) || compareAppVersions(update.version, APP_VERSION) <= 0) {
      if (manifestError) {
        setAppUpdateStatus(`No se pudo consultar el servidor de actualizaciones: ${manifestError.message}. GitHub aún no publica una versión nueva.`, "error");
        return;
      }
      setAppUpdateStatus(`Radar Fantasy v${APP_VERSION} est\u00e1 actualizada.`, "ready");
      return;
    }
    setAppUpdateStatus(`Nueva versi\u00f3n v${update.version} disponible.`, "ready");
    showAppUpdatePopup(update);
  } catch (error) {
    setAppUpdateStatus(`No se pudo comprobar la actualización: ${error.message}`, "error");
  }
  })();
  try { return await appUpdateCheckPromise; }
  finally { appUpdateCheckPromise = null; }
};

const setDeviceBackupStatus = (message, mode = "") => {
  const status = qs("#device-backup-status");
  if (!status) return;
  status.classList.remove("ready", "error", "busy");
  if (mode) status.classList.add(mode);
  const copy = status.querySelector("span:last-child");
  if (copy) copy.textContent = message;
};

const initDeviceBackupEvents = () => {
  const passwordInput = qs("#device-backup-password");
  const fileInput = qs("#device-backup-file");
  const nativeBackupPlugin = () => isNativeRuntime() ? window.Capacitor?.Plugins?.LocalData : null;
  const saveBackupFile = async (serialized, filename) => {
    const native = nativeBackupPlugin();
    if (native?.saveBackup) return native.saveBackup({ content: serialized, filename });
    const blob = new Blob([serialized], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
    return { saved: true };
  };
  const restoreBackup = async (serialized) => {
    if (!window.RadarLocalFirst || !passwordInput?.value) {
      setDeviceBackupStatus("Escribe la contraseña antes de importar.", "error");
      return;
    }
    const preview = await window.RadarLocalFirst.previewEncryptedBackup(serialized, passwordInput.value);
    if (!window.confirm(`Copia de ${preview.scope || "cuenta"}, ${preview.records} registros (${preview.exportedAt || "fecha desconocida"}). Se reemplazarán los datos de la cuenta actual. ¿Continuar?`)) return;
    setDeviceBackupStatus("Guarda la copia de recuperación antes de restaurar...", "busy");
    const recovery = await window.RadarLocalFirst.exportEncryptedBackup(passwordInput.value);
    const recoveryResult = await saveBackupFile(recovery, `radar-fantasy-recovery-before-import-${new Date().toISOString().slice(0, 10)}.json`);
    if (recoveryResult?.cancelled || !recoveryResult?.saved) {
      setDeviceBackupStatus("Restauración cancelada: no se guardó la copia de recuperación.", "error");
      return;
    }
    setDeviceBackupStatus("Validando y restaurando...", "busy");
    await window.RadarLocalFirst.importEncryptedBackup(serialized, passwordInput.value, { replace: true });
    setDeviceBackupStatus("Copia restaurada. Recargando los datos locales...", "ready");
    window.setTimeout(() => window.location.reload(), 250);
  };
  qs("#device-backup-export")?.addEventListener("click", async () => {
    if (!window.RadarLocalFirst || !passwordInput?.value) {
      setDeviceBackupStatus("Escribe una contraseña para proteger la copia.", "error");
      return;
    }
    try {
      setDeviceBackupStatus("Preparando copia cifrada...", "busy");
      const serialized = await window.RadarLocalFirst.exportEncryptedBackup(passwordInput.value);
      const result = await saveBackupFile(serialized, `radar-fantasy-backup-${new Date().toISOString().slice(0, 10)}.json`);
      if (result?.cancelled || !result?.saved) {
        setDeviceBackupStatus("Exportación cancelada; no se ha guardado ninguna copia.");
        return;
      }
      setDeviceBackupStatus("Copia cifrada exportada. Guarda el archivo y la contraseña por separado.", "ready");
    } catch (error) {
      setDeviceBackupStatus(error.message || "No se pudo exportar la copia.", "error");
    }
  });
  qs("#device-backup-import")?.addEventListener("click", async () => {
    const native = nativeBackupPlugin();
    if (!native?.openBackup) {
      fileInput?.click();
      return;
    }
    try {
      const result = await native.openBackup();
      if (result?.cancelled) {
        setDeviceBackupStatus("Importación cancelada; los datos no han cambiado.");
        return;
      }
      await restoreBackup(String(result?.content || ""));
    } catch (error) {
      setDeviceBackupStatus(error.message || "No se pudo leer la copia; los datos no han cambiado.", "error");
    }
  });
  fileInput?.addEventListener("change", async () => {
    const file = fileInput.files?.[0];
    if (!file) return;
    try {
      await restoreBackup(await file.text());
    } catch (error) {
      setDeviceBackupStatus(error.message || "No se pudo importar la copia; los datos no han cambiado.", "error");
    } finally {
      fileInput.value = "";
    }
  });
};

const initEvents = () => {
  initDeviceBackupEvents();
  initFantasyTeamEvents();
  ["pointerdown", "keydown", "touchstart", "wheel"].forEach((eventName) => {
    document.addEventListener(eventName, markInterfaceInteraction, { passive: true, capture: true });
  });
  const feedbackTimers = new WeakMap();
  const waitTokens = new WeakMap();
  document.addEventListener("click", (event) => {
    const button = event.target.closest?.("button.primary-button, button.ghost-button, button.danger-button");
    if (!button || button.disabled || button.closest("#fantasy-team")) return;
    if (button.matches(".nav-item, .league-tab, .daily-scenario, [data-plan-mode], [data-analysis-tab], [data-market-position]")) return;
    window.clearTimeout(feedbackTimers.get(button));
    endInteractionWait(waitTokens.get(button));
    button.classList.remove("action-feedback");
    void button.offsetWidth;
    button.classList.add("action-feedback");
    button.setAttribute("aria-busy", "true");
    const waitToken = beginInteractionWait(`Esperando ${button.textContent.trim() || "respuesta"}...`);
    waitTokens.set(button, waitToken);
    const startedAt = Date.now();
    const finishFeedback = () => {
      if (button.disabled && Date.now() - startedAt < 15000) {
        feedbackTimers.set(button, window.setTimeout(finishFeedback, 250));
        return;
      }
      endInteractionWait(waitTokens.get(button));
      waitTokens.delete(button);
      button.classList.remove("action-feedback");
      button.removeAttribute("aria-busy");
      feedbackTimers.delete(button);
    };
    feedbackTimers.set(button, window.setTimeout(finishFeedback, 650));
  }, true);
  initMarketAnalysisCenter();
  initFantasySettingsTabs();
  qsa("[data-mobile-team-mode]").forEach((button) => button.addEventListener("click", () => {
    const mode = button.dataset.mobileTeamMode === "lineup" ? "lineup" : "roster";
    const teamView = qs("#team-view");
    if (teamView) teamView.dataset.mobileTeamMode = mode;
    qsa("[data-mobile-team-mode]").forEach((item) => {
      const active = item.dataset.mobileTeamMode === mode;
      item.classList.toggle("active", active);
      item.setAttribute("aria-selected", active ? "true" : "false");
    });
  }));
  qs("#load-demo").addEventListener("click", loadDemo);
  qs("#sync-biwenger").addEventListener("click", () => refreshBiwengerStatus());
  qs("#biwenger-login").addEventListener("click", biwengerLogin);
  qs("#biwenger-import-market").addEventListener("click", () => { invalidateCalculatedViews(); void importFromBiwenger("market"); });
  qs("#biwenger-import-team").addEventListener("click", () => { invalidateCalculatedViews(); void importFromBiwenger("team"); });
  qs("#refresh-league-settings")?.addEventListener("click", () => { void runSettingsRefreshAction(qs("#refresh-league-settings"), refreshLeagueSettingsManually, "Actualizar liga"); });
  qs("#refresh-team-settings")?.addEventListener("click", () => { invalidateCalculatedViews(); void runSettingsRefreshAction(qs("#refresh-team-settings"), refreshTeamSettingsManually, "Actualizar equipo"); });
  qs("#refresh-market-settings")?.addEventListener("click", () => { invalidateCalculatedViews(); void runSettingsRefreshAction(qs("#refresh-market-settings"), refreshMarketSettingsManually, "Actualizar mercado"); });
  qs("#refresh-sources-settings")?.addEventListener("click", () => { invalidateCalculatedViews(); void runSettingsRefreshAction(qs("#refresh-sources-settings"), refreshSourcesSettingsManually, "Actualizar fuentes"); });
  qs("#refresh-daily-plan-settings")?.addEventListener("click", () => { void runSettingsRefreshAction(qs("#refresh-daily-plan-settings"), refreshDailyPlanSettingsManually, "Actualizar director deportivo"); });
  qs("#refresh-league-center-settings")?.addEventListener("click", () => { void runSettingsRefreshAction(qs("#refresh-league-center-settings"), refreshLeagueCenterSettingsManually, "Actualizar centro de liga"); });
  qs("#refresh-all-settings")?.addEventListener("click", () => { invalidateCalculatedViews(); void runSettingsRefreshAction(qs("#refresh-all-settings"), refreshAllSettingsManually, "Actualizar todo"); });
  qs("#biwenger-logout").addEventListener("click", biwengerLogout);
  qs("#refresh-favorites")?.addEventListener("click", () => refreshFavoritesAll({ force: true }));
  qs("#refresh-team-tracking")?.addEventListener("click", () => refreshTrackedTeamFeed({ force: true }));
  qs("#add-team-tracking")?.addEventListener("click", addTrackedTeam);
  qs("#team-tracking-name")?.addEventListener("keydown", (event) => {
    if (event.key !== "Enter") return;
    event.preventDefault();
    addTrackedTeam();
  });
  qs("#favorite-enable-notifications")?.addEventListener("click", async () => {
    const enabled = await requestDecisionNotifications();
    setFavoritesStatus(enabled ? "Avisos de favoritos activados en este dispositivo." : "No se ha concedido permiso para mostrar avisos.", enabled ? "ready" : "error");
  });
  qs("#favorite-search-name")?.addEventListener("input", () => {
    renderFavorites();
    window.clearTimeout(favoriteCatalogSearchTimer);
    const query = normalize(qs("#favorite-search-name")?.value || "");
    if (query.length >= 2) favoriteCatalogSearchTimer = window.setTimeout(ensureExtendedFavoriteCatalog, 220);
  });
  qs("#favorite-search-position")?.addEventListener("change", renderFavorites);
  qs("#check-app-update")?.addEventListener("click", () => checkForAppUpdate({ manual: true }));
  qs("#cancel-data-sync")?.addEventListener("click", cancelDataSync);
  qs("#later-app-update")?.addEventListener("click", closeAppUpdatePopup);
  qs("#app-update-backdrop")?.addEventListener("click", closeAppUpdatePopup);
  qs("#install-app-update")?.addEventListener("click", openPendingAppUpdate);
  qs("#ff-login").addEventListener("click", futbolFantasyLogin);
  qs("#ff-cookie-login").addEventListener("click", futbolFantasyCookieLogin);
  qs("#ff-sync-team").addEventListener("click", syncTeamToFutbolFantasy);
  qs("#ff-open-tracking").addEventListener("click", openFutbolFantasyTracking);
  qs("#ff-logout").addEventListener("click", futbolFantasyLogout);
  qs("#refresh-league").addEventListener("click", loadLeagueOverview);
  qs("#refresh-assistant").addEventListener("click", async () => {
    setLeagueOperationStatus("Recalculando asistente diario...", "busy");
    if (state.biwenger.connected) {
      const operations = await loadBiwengerOperations(false);
      if (!operations || operations.status === "partial") {
        renderBidSaleAssistant();
        setLeagueOperationStatus("Puja inteligente pendiente: Biwenger no ha confirmado todos los datos.", "error");
        return;
      }
      await ensureLiveRoundForFinance(false);
      await refreshBiwengerStatus("Asistente sincronizado con Biwenger.");
    }
    renderBidSaleAssistant();
    setLeagueOperationStatus("Asistente diario recalculado.", "ready");
  });
  qs("#target-player-one")?.addEventListener("change", updateTargetPlayerSelection);
  qs("#target-player-two")?.addEventListener("change", updateTargetPlayerSelection);
  qs("#refresh-target-plan")?.addEventListener("click", async () => {
    const waitToken = beginInteractionWait("Recalculando el plan de fichaje…", { delay: 80 });
    await waitForNextPaint();
    try { renderTargetPlayerPlan(); }
    finally { endInteractionWait(waitToken); }
  });
  qs("#refresh-fixtures").addEventListener("click", () => loadLeagueFixtures(true));
  qs("#refresh-live-round").addEventListener("click", () => loadLiveRound(true));
  qs("#rival-select").addEventListener("change", (event) => loadRivalTeam(event.target.value));
  qsa(".league-tab").forEach((button) => button.addEventListener("click", async () => {
    const waitToken = beginInteractionWait(`Abriendo ${button.textContent.trim()}...`, { delay: 80 });
    await waitForNextPaint();
    try {
      await openLeaguePanel(button.dataset.leagueTab);
    } finally {
      endInteractionWait(waitToken);
    }
  }));
  qs("#renew-sales").addEventListener("click", async () => {
    try { await biwengerOperation("/api/biwenger/sales-renew", {}, "Ventas renovadas correctamente."); }
    catch (error) { setLeagueOperationStatus(error.message, "error"); }
  });
  qs("#delete-league")?.addEventListener("click", deleteActiveLeague);
  qs("#analyze-market").addEventListener("click", analyzeMarket);
  qs("#clear-input").addEventListener("click", () => {
    qs("#market-text").value = "";
    state.players = [];
    state.selectedPlayerId = null;
    state.selectedImageFile = null;
    qs("#image-upload").value = "";
    qs("#image-preview").hidden = true;
    qs("#last-updated").textContent = "Sin mercado cargado";
    qs("#image-dropzone strong").textContent = "Captura del mercado";
    qs("#image-dropzone p").textContent = "Plan B manual. Si Biwenger directo no esta disponible, prueba aqui.";
    setOcrStatus("Entrada manual vaciada. Puedes importar desde Biwenger o pegar jugadores.", "ready");
    setSourceBusy(false);
    refreshSourceDbStatus();
    renderTable();
    saveActiveLeague();
  });
  qs("#export-csv").addEventListener("click", exportCsv);
  qs("#refresh-market-bids").addEventListener("click", async () => {
    if (!state.biwenger.connected) {
      setOcrStatus("Conecta Biwenger para consultar las pujas visibles del mercado.", "error");
      return;
    }
    const button = qs("#refresh-market-bids");
    button.disabled = true;
    setOcrStatus("Consultando el número de pujas visibles en Biwenger...", "busy");
    try {
      const payload = await loadBiwengerOperations(false);
      if (!payload) throw new Error("Biwenger no ha devuelto los contadores de pujas.");
      const visible = state.players.filter((player) => player.rivalBidVisibility === "count").length;
      const contested = state.players.filter((player) => Number(player.bidCount || player.rivalBidCount || 0) > 0).length;
      setOcrStatus(`Pujas actualizadas: ${contested} jugadores con pujas visibles entre ${visible} contadores consultados.`, "ready");
    } catch (error) {
      setOcrStatus(error.message || "No se pudieron actualizar las pujas.", "error");
    } finally {
      button.disabled = false;
    }
  });
  qs("#run-compare").addEventListener("click", runCompare);
  qs("#refresh-sources").addEventListener("click", () => enrichCurrentMarket(true));
  qs("#refresh-daily-plan")?.addEventListener("click", () => {
    void runSettingsRefreshAction(qs("#refresh-daily-plan"), refreshDailyPlanSettingsManually, "Actualizar director deportivo");
  });
  qsa("[data-plan-mode]").forEach((button) => button.addEventListener("click", () => {
    state.dailyPlanMode = button.dataset.planMode;
    state.preferences.planMode = state.dailyPlanMode;
    persistLeagueSettings();
    renderDailyPlan(filteredPlayers());
  }));
  qs("#analyze-team").addEventListener("click", analyzeTeam);
  qs("#calculate-lineup").addEventListener("click", selectIdealLineup);
  qs("#clear-team").addEventListener("click", () => {
    qs("#team-text").value = "";
    state.teamPlayers = [];
    state.teamDepartures = [];
    state.lineupRequested = false;
    state.recommendedLineup = null;
    state.editableLineup = null;
    state.selectedTeamImageFile = null;
    qs("#team-image-upload").value = "";
    qs("#team-image-preview").hidden = true;
    qs("#team-image-dropzone strong").textContent = "Captura de tu equipo";
    qs("#team-image-dropzone p").textContent = "Solo como respaldo manual si no puedes importar la plantilla.";
    setTeamStatus("Equipo vaciado en esta liga.", "ready");
    renderTeam();
    renderTable();
    renderLineup();
    saveActiveLeague();
  });

  qs("#league-select").addEventListener("change", async (event) => {
    if (!event.target.value) return;
    const selectedLeagueId = event.target.value;
    const localSelection = selectLocalLeague(selectedLeagueId);
    applyLeaguePayload(localSelection);
    const generation = state.biwenger.contextGeneration;
    setLeagueStatus("Liga seleccionada. Sincronizando...");
    if (!canUseApi() || isNativeRuntime()) {
      setLeagueStatus("Liga seleccionada en este dispositivo. Usa Actualizar cuando quieras consultar datos nuevos.");
      if (startupSyncWaitingForLeagueSelection && !startupSyncCompletedForSession && startupLeagueSelectionReady()) {
        await runStartupFullRefreshIfReady();
      } else if (isFantasyLeague() && state.biwenger.authenticated) {
        await syncSelectedLeagueWithBiwenger({ skipEnrichment: true, skipOperations: true });
      }
      return;
    }
    try {
      const response = await apiFetch("/api/leagues/select", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ leagueId: selectedLeagueId })
      });
      if (response.ok) {
        const payload = await response.json();
        if (state.biwenger.contextGeneration !== generation) return;
        const merged = mergeLeaguePayloads(buildLocalLeaguePayload(ensureLocalLeagueDb()), payload);
        merged.activeLeagueId = selectedLeagueId;
        applyLeaguePayload(merged);
      }
    } catch (error) {
      // The local selection remains authoritative when the server is unavailable.
    }
    if (state.biwenger.contextGeneration !== generation) return;
    setLeagueStatus("Liga cargada desde caché. Usa Actualizar para consultar datos nuevos.");
    if (startupSyncWaitingForLeagueSelection && !startupSyncCompletedForSession && startupLeagueSelectionReady()) {
      await runStartupFullRefreshIfReady();
      return;
    }
    if (state.biwenger.authenticated && Number(activeLeague()?.biwengerLeagueId || 0) > 0) {
      await syncSelectedLeagueWithBiwenger({ skipEnrichment: true });
      if (startupSyncWaitingForLeagueSelection && !startupSyncCompletedForSession) {
        await runStartupFullRefreshIfReady();
      }
    }
  });

  qs("#create-league")?.addEventListener("click", createLeagueFromInput);
  qs("#league-name")?.addEventListener("keydown", (event) => {
    if (event.key !== "Enter") return;
    event.preventDefault();
    createLeagueFromInput();
  });

  qs("#competition-select").addEventListener("change", (event) => {
    state.competition = event.target.value;
    state.selectedPlayerId = null;
    persistLeagueSettings();
  });

  qs("#scoring-system").addEventListener("change", (event) => {
    state.scoring = event.target.value;
    persistLeagueSettings();
  });

  const weightMap = {
    "#weight-start": "starter",
    "#weight-system": "system",
    "#weight-price": "price",
    "#weight-form": "form",
    "#weight-fit": "fit"
  };
  Object.entries(weightMap).forEach(([selector, key]) => {
    qs(selector).addEventListener("input", (event) => {
      state.weights[key] = Number(event.target.value);
      updateWeightLabels();
      persistLeagueSettings();
    });
  });

  qs("#position-filter").addEventListener("change", (event) => {
    state.filters.position = event.target.value;
    renderTable({ includeStrategic: false });
    persistLeagueSettings();
  });
  qsa("[data-market-position]").forEach((button) => button.addEventListener("click", () => {
    state.filters.position = button.dataset.marketPosition || "all";
    renderTable({ includeStrategic: false });
    persistLeagueSettings();
  }));

  qs("#budget-filter").addEventListener("change", (event) => {
    const value = Number(event.target.value);
    state.filters.budget = value > 0 ? value : null;
    renderTable({ includeStrategic: false });
    persistLeagueSettings();
  });

  qs("#strict-budget").addEventListener("change", (event) => {
    state.preferences.strictBudget = event.target.checked;
    persistLeagueSettings();
  });
  qs("#risk-averse").addEventListener("change", (event) => {
    state.preferences.riskAverse = event.target.checked;
    persistLeagueSettings();
  });
  qs("#investment-mode").addEventListener("change", (event) => {
    state.preferences.investmentMode = event.target.checked;
    persistLeagueSettings();
  });
  qs("#show-image-upload")?.addEventListener("change", (event) => {
    state.preferences.showImageUpload = event.target.checked;
    syncSettingsControls();
    persistLeagueSettings();
  });
  qs("#show-market-analysis")?.addEventListener("change", (event) => {
    state.preferences.showMarketAnalysis = event.target.checked;
    syncSettingsControls();
    invalidateCalculatedViews();
    if (event.target.checked) renderTable();
    persistLeagueSettings();
  });
  qs("#show-sport-director")?.addEventListener("change", (event) => {
    state.preferences.showSportDirector = event.target.checked;
    syncSettingsControls();
    renderedComponents.delete("daily-plan");
    if (event.target.checked && isViewActive("market")) renderDailyPlan(filteredPlayers());
    persistLeagueSettings();
  });
  qs("#show-live-round")?.addEventListener("change", (event) => {
    state.preferences.showExperimentalLiveRound = event.target.checked;
    syncSettingsControls();
    if (!event.target.checked) {
      state.liveRound = null;
      state.liveRoundDebug = null;
      state.selectedLiveRoundUserId = null;
    }
    persistLeagueSettings();
  });
  qs("#show-futbolfantasy-settings")?.addEventListener("change", (event) => {
    state.preferences.showFutbolFantasySettings = event.target.checked;
    syncSettingsControls();
    persistLeagueSettings();
  });
  qs("#show-api-config")?.addEventListener("change", (event) => {
    state.preferences.showApiConfig = event.target.checked;
    syncSettingsControls();
    persistLeagueSettings();
  });
  qs("#appearance-mode")?.addEventListener("change", (event) => {
    void setAppThemeMode(event.target.value);
  });
  qs("#topbar-theme-switch")?.addEventListener("click", () => {
    void setAppThemeMode(document.documentElement.dataset.theme === "night" ? "day" : "night");
  });
  qs("#auto-sync-enabled")?.addEventListener("change", (event) => {
    state.preferences.autoSync = event.target.checked;
    persistLeagueSettings();
  });
  qs("#startup-sync-enabled")?.addEventListener("change", (event) => {
    state.preferences.startupSync = event.target.checked;
    persistLeagueSettings();
  });
  qs("#notifications-enabled")?.addEventListener("change", async (event) => {
    if (event.target.checked) {
      await requestDecisionNotifications();
    } else {
      state.preferences.notifications = false;
      persistLeagueSettings();
      updateNotificationStatus();
    }
  });
  qs("#enable-notifications")?.addEventListener("click", requestDecisionNotifications);
  ["minimum", "quietStart", "quietEnd", "groupMinutes"].forEach((key) => {
    qs(`#notice-${key}`)?.addEventListener("change", (event) => {
      state.preferences.notificationPolicy = { ...notificationPolicy(), [key]: event.target.value };
      persistLeagueSettings();
    });
  });
  const rewardInputMap = {
    "#reward-point-value": "pointValue",
    "#reward-fixed": "fixed",
    "#reward-goal": "goal",
    "#reward-ideal-lineup": "idealLineup",
    "#reward-game-mvp": "gameMvp",
    "#reward-round-rank-1": "roundRank1",
    "#reward-round-rank-2": "roundRank2",
    "#reward-round-rank-3": "roundRank3",
    "#reward-league-rank-1": "leagueRank1",
    "#reward-league-rank-2": "leagueRank2",
    "#reward-league-rank-3": "leagueRank3"
  };
  Object.entries(rewardInputMap).forEach(([selector, key]) => {
    const input = qs(selector);
    input?.addEventListener("input", () => {
      state.preferences.rewards = {
        ...(state.preferences.rewards || {}),
        [key]: parseCurrencyInput(input.value)
      };
      persistLeagueSettings();
    });
  });
  bindCurrencyInputs(qs(".reward-config-card"));
  qs("#save-api-config").addEventListener("click", async () => {
    const input = qs("#api-base-url");
    const value = trimTrailingSlash(input.value.trim());
    if (value && !/^https?:\/\//i.test(value)) {
      setApiConfigStatus("La URL debe empezar por http:// o https://", "error");
      return;
    }
    setApiConfigStatus("Probando API...", "busy");
    await saveApiConfiguration(value);
  });
  qs("#clear-api-config").addEventListener("click", async () => {
    qs("#api-base-url").value = "";
    setApiConfigStatus("Volviendo a la API por defecto...", "busy");
    await saveApiConfiguration("");
  });
  qs("#close-market-detail").addEventListener("click", closeMobileDetail);
  qs("#close-market-detail-backdrop").addEventListener("click", closeMobileDetail);
  qs("#close-team-detail")?.addEventListener("click", closeTeamDetail);
  qs("#close-team-detail-backdrop")?.addEventListener("click", closeTeamDetail);
  qs("#team-alerts-button")?.addEventListener("click", openTeamAlerts);
  qs("#close-team-alerts")?.addEventListener("click", closeTeamAlerts);
  qs("#team-alerts-backdrop")?.addEventListener("click", closeTeamAlerts);
  qs("#close-bid-count-popup")?.addEventListener("click", closeBidCountPopup);
  qs("#accept-bid-count-popup")?.addEventListener("click", closeBidCountPopup);
  qs("#bid-count-popup-backdrop")?.addEventListener("click", closeBidCountPopup);
  qs("#close-fixture-video")?.addEventListener("click", closeFixtureVideo);
  qs("#fixture-video-backdrop")?.addEventListener("click", closeFixtureVideo);
  qs("#refresh-live-league")?.addEventListener("click", () => void loadLeagueFixtures(true));
  qs("#refresh-team-news")?.addEventListener("click", () => void refreshTeamNews({ force: true }));
  document.addEventListener("click", handleRecentDotInteraction, true);
  document.addEventListener("click", (event) => {
    const button = event.target.closest?.("[data-favorite-player]");
    if (!button) return;
    event.preventDefault();
    event.stopPropagation();
    const player = favoritePlayerFromKey(button.dataset.favoritePlayer);
    if (player) toggleFavoritePlayer(player);
  }, true);
  document.addEventListener("click", (event) => {
    const button = event.target.closest?.("[data-remove-tracked-team]");
    if (!button) return;
    event.preventDefault();
    event.stopPropagation();
    void removeTrackedTeam(button.dataset.removeTrackedTeam || "");
  }, true);
  document.addEventListener("click", (event) => {
    const button = event.target.closest?.("[data-team-tracking-filter]");
    if (!button) return;
    event.preventDefault();
    event.stopPropagation();
    toggleTrackedTeamFilter(button.dataset.teamTrackingFilter || "");
  }, true);
  document.addEventListener("click", (event) => {
    const button = event.target.closest?.("[data-team-tracking-source]");
    if (!button) return;
    event.preventDefault();
    event.stopPropagation();
    toggleTrackedTeamSourceFilter(button.dataset.teamTrackingSource || "");
  }, true);
  document.addEventListener("mouseover", handleRecentDotHover, true);
  new MutationObserver(scheduleRecentHistoryScan).observe(document.body, { childList: true, subtree: true });
  document.addEventListener("scroll", scheduleRecentHistoryScan, true);
  scheduleRecentHistoryScan();
  document.addEventListener("keydown", (event) => {
    if ((event.key === "Enter" || event.key === " ") && event.target.matches?.(".recent-dot[data-recent-match-key]")) {
      handleRecentDotInteraction(event);
      return;
    }
    if (event.key === "Escape") {
      closeMobileSidebar();
      closeRecentFormPopover();
      closeMobileDetail();
      closeTeamDetail();
      closeTeamAlerts();
      closeBidCountPopup();
      closeAppUpdatePopup();
    }
  });
  window.addEventListener("resize", () => {
    if (!isMobileNavigationLayout()) closeMobileSidebar();
    if (!isCompactTeamLayout()) closeTeamDetail();
    closeRecentFormPopover();
  });

  qs("#image-upload").addEventListener("change", (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    state.selectedImageFile = file;
    const preview = qs("#image-preview");
    preview.src = URL.createObjectURL(file);
    preview.hidden = false;
    qs("#image-dropzone strong").textContent = file.name;
    qs("#image-dropzone p").textContent = "Captura cargada. Solo se usara como respaldo si no entras por Biwenger directo.";
    setOcrStatus("Captura cargada como respaldo manual.", "ready");
  });

  qs("#team-image-upload").addEventListener("change", (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    state.selectedTeamImageFile = file;
    state.teamPlayers = [];
    state.teamDepartures = [];
    state.lineupRequested = false;
    state.recommendedLineup = null;
    state.editableLineup = null;
    qs("#team-text").value = "";
    renderTeam();
    renderLineup();
    renderTable();
    const preview = qs("#team-image-preview");
    preview.src = URL.createObjectURL(file);
    preview.hidden = false;
    qs("#team-image-dropzone strong").textContent = file.name;
    qs("#team-image-dropzone p").textContent = "Captura cargada como respaldo manual para la plantilla.";
    setTeamStatus("Captura de equipo cargada como respaldo.", "ready");
  });
};

const PLATFORM_PERMISSION_META = {
  team: "Mi equipo",
  market: "Mercado",
  league: "Centro de liga",
  favorites: "Favoritos",
  teamTracking: "Equipos y noticias",
  compare: "Comparador",
  videos: "Vídeos",
  settings: "Ajustes"
};

const PLATFORM_VIEW_PERMISSIONS = {
  team: "team", market: "market", league: "league", favorites: "favorites",
  "team-tracking": "teamTracking", compare: "compare", videos: "videos", settings: "settings"
};

const platformStorageKey = (key) => {
  const userId = state.auth.user?.id;
  return userId ? `${key}.${userId}` : key;
};

const platformUserCanAccess = (viewName, { ignoreLeagueMode = false } = {}) => {
  if (!state.auth.authenticated) return false;
  if (!ignoreLeagueMode && isFantasyLeague() && fantasyMarketViews.has(viewName)) return false;
  if (viewName === "admin") return state.auth.user?.role === "admin" && document.documentElement.dataset.connectionMode !== "offline";
  if (state.auth.user?.role === "admin") return true;
  const permission = PLATFORM_VIEW_PERMISSIONS[viewName];
  return !permission || state.auth.permissions.includes(permission);
};

const setAuthStatus = (message, mode = "") => {
  const status = qs("#auth-status");
  if (!status) return;
  status.classList.remove("ready", "error", "busy");
  if (mode) status.classList.add(mode);
  const copy = status.querySelector("span:last-child");
  if (copy) copy.textContent = message;
};

const showAuthPanel = (panel) => {
  const titles = {
    login: ["Iniciar sesión", "Accede con tu cuenta de la plataforma."],
    bootstrap: ["Crear administrador", "Configura la primera cuenta de Radar Fantasy."],
    forgot: ["Recuperar contraseña", "Te enviaremos un enlace a tu correo electrónico."],
    reset: ["Nueva contraseña", "Elige una contraseña nueva para tu cuenta."]
  };
  ["login", "bootstrap", "forgot", "reset"].forEach((name) => {
    const form = qs(`#${name}-form`);
    if (form) form.hidden = name !== panel;
  });
  if (qs("#auth-title")) qs("#auth-title").textContent = titles[panel]?.[0] || titles.login[0];
  if (qs("#auth-copy")) qs("#auth-copy").textContent = titles[panel]?.[1] || titles.login[1];
};

const applyPlatformAccess = () => {
  marketAIController?.refresh();
  const user = state.auth.user || {};
  state.auth.permissions = Array.isArray(user.permissions) ? user.permissions : [];
  qsa("[data-view]").forEach((button) => {
    button.hidden = !platformUserCanAccess(button.dataset.view, { ignoreLeagueMode: true });
  });
  qsa(".view").forEach((view) => {
    const viewName = view.id.replace(/-view$/, "");
    if (!platformUserCanAccess(viewName)) view.classList.remove("active");
  });
  if (qs("#account-name")) qs("#account-name").textContent = user.name || user.email || "Usuario";
  if (qs("#account-role")) qs("#account-role").textContent = user.role === "admin" ? "Administrador" : "Usuario";
};

let applicationStarted = false;
const startAuthenticatedApplication = async (user, { cacheEntitlement = false, entitlement = "", offline = false } = {}) => {
  state.auth.authenticated = true;
  state.auth.user = user;
  state.auth.permissions = Array.isArray(user?.permissions) ? user.permissions : [];
  document.documentElement.dataset.connectionMode = offline ? "offline" : "online";
  if (window.RadarLocalFirst && user?.id) {
    try { await window.RadarLocalFirst.openAccount(user.id, { allowLegacyUnscoped: user.role === "admin" }); }
    catch (error) {
      localDatabaseReady = false;
      setAuthStatus("No se pudo abrir el almacenamiento local. Reintenta antes de continuar.", "error");
      return false;
    }
  }
  if (cacheEntitlement && entitlement) void cacheOfflineEntitlement(user, entitlement).catch(() => null);
  if (user?.role === "admin") {
    try {
      const legacy = window.localStorage.getItem(LOCAL_LEAGUES_KEY);
      const scopedKey = platformStorageKey(LOCAL_LEAGUES_KEY);
      if (legacy && !window.localStorage.getItem(scopedKey)) {
        window.localStorage.setItem(scopedKey, legacy);
        if (window.RadarLocalFirst && isNativeRuntime()) void window.RadarLocalFirst.set(scopedKey, legacy).catch(() => null);
      }
    } catch (error) {
      // Existing data remains available on the server when browser storage is unavailable.
    }
  }
  qs("#auth-gate")?.setAttribute("hidden", "");
  qs("#app-shell")?.removeAttribute("hidden");
  if (!applicationStarted) {
    applicationStarted = true;
    initNavigation();
    initEvents();
    initScorebatWidget();
    loadLocalLeagues();
    loadLocalTeamTracking();
    registerRadarServiceWorker();
    syncApiConfigUi();
    updateWeightLabels();
    refreshOcrAvailability();
    setSourceBusy(false);
    void refreshStartupDataInBackground(buildLocalLeaguePayload(ensureLocalLeagueDb()));
    window.setTimeout(() => checkForAppUpdate(), 60 * 1000);
    window.setInterval(() => checkForAppUpdate(), 30 * 60 * 1000);
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible") void checkForAppUpdate();
    });
  }
  applyPlatformAccess();
  const firstView = ["home", "team", "market", "league", "favorites", "team-tracking", "compare", "videos", "settings", "admin"]
    .find((view) => platformUserCanAccess(view));
  if (firstView) openView(firstView);
  return true;
};

const platformAuthRequest = async (path, options = {}) => {
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), isNativeRuntime() ? 8000 : 15000);
  let response;
  try {
    response = await apiFetch(path, { ...options, signal: options.signal || controller.signal });
  } finally {
    window.clearTimeout(timeout);
  }
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(payload.error || "No se pudo completar la operación.");
    error.status = response.status;
    throw error;
  }
  return payload;
};

const refreshPlatformAuth = async () => {
  const resetToken = new URLSearchParams(window.location.search).get("resetToken") || "";
  if (resetToken) {
    showAuthPanel("reset");
    setAuthStatus("El enlace está listo. Escribe tu nueva contraseña.", "ready");
    return;
  }
  try {
    const payload = await platformAuthRequest("/api/auth/status");
    if (payload.authenticated && payload.user) {
      await startAuthenticatedApplication(payload.user, { cacheEntitlement: true, entitlement: payload.entitlement || "" });
      return;
    }
    await clearOfflineEntitlement().catch(() => null);
    showAuthPanel(payload.bootstrapRequired ? "bootstrap" : "login");
    setAuthStatus(
      payload.bootstrapRequired
        ? "Crea la cuenta administradora inicial para este entorno local."
        : payload.administratorConfigured === false
          ? "El servidor aún no tiene administrador. Configúralo en el despliegue antes de distribuir la app."
          : "Introduce tus credenciales.",
      payload.administratorConfigured === false ? "error" : ""
    );
  } catch (error) {
    const cached = error?.status === 401 || error?.status === 403 ? null : await readOfflineEntitlement();
    if (cached?.user) {
      await startAuthenticatedApplication(cached.user, { offline: true });
      setLeagueStatus("Modo sin conexión: usando los datos guardados en este dispositivo.");
      return;
    }
    showAuthPanel("login");
    setAuthStatus(error.message || "No se pudo conectar con el servicio de acceso.", "error");
  }
};

const renderPermissionInputs = (selected = Object.keys(PLATFORM_PERMISSION_META), disabled = false) => {
  const fieldset = qs("#admin-user-permissions");
  if (!fieldset) return;
  fieldset.innerHTML = `<legend>Secciones permitidas</legend>${Object.entries(PLATFORM_PERMISSION_META).map(([key, label]) => `
    <label><input type="checkbox" value="${key}" ${selected.includes(key) ? "checked" : ""} ${disabled ? "disabled" : ""} /><span>${escapeHtml(label)}</span></label>
  `).join("")}`;
};

const resetPlatformUserForm = () => {
  qs("#admin-user-form")?.reset();
  if (qs("#admin-user-id")) qs("#admin-user-id").value = "";
  if (qs("#admin-user-form-title")) qs("#admin-user-form-title").textContent = "Nuevo usuario";
  renderPermissionInputs();
};

const editPlatformUser = (user) => {
  if (!user) return;
  qs("#admin-user-id").value = user.id || "";
  qs("#admin-user-name").value = user.name || "";
  qs("#admin-user-email").value = user.email || "";
  qs("#admin-user-password").value = "";
  qs("#admin-user-role").value = user.role || "user";
  qs("#admin-user-blocked").checked = Boolean(user.blocked);
  qs("#admin-user-form-title").textContent = `Editar ${user.name || user.email}`;
  renderPermissionInputs(user.permissions || [], user.role === "admin");
};

const renderPlatformUsers = () => {
  const list = qs("#admin-users-list");
  if (!list) return;
  list.innerHTML = state.auth.users.map((user) => `
    <article class="admin-user-row ${user.blocked ? "is-blocked" : ""}">
      <div><strong>${escapeHtml(user.name)}</strong><span>${escapeHtml(user.email)}</span></div>
      <div class="admin-user-badges"><span>${user.role === "admin" ? "Administrador" : "Usuario"}</span>${user.blocked ? "<span>Bloqueado</span>" : ""}</div>
      <div class="biwenger-actions"><button class="ghost-button" type="button" data-edit-platform-user="${user.id}">Editar</button><button class="danger-button" type="button" data-delete-platform-user="${user.id}" ${user.id === state.auth.user?.id ? "disabled" : ""}>Eliminar</button></div>
    </article>
  `).join("") || `<p class="muted-empty">No hay usuarios.</p>`;
};

const loadPlatformUsers = async () => {
  if (state.auth.user?.role !== "admin") return;
  try {
    const payload = await platformAuthRequest("/api/admin/users");
    state.auth.users = payload.users || [];
    renderPlatformUsers();
  } catch (error) {
    const status = qs("#admin-users-status span:last-child");
    if (status) status.textContent = error.message;
  }
};

const bindPlatformAuthEvents = () => {
  qs("#biwenger-onboarding-form")?.addEventListener("submit", async (event) => {
    event.preventDefault();
    const refreshAll = qs("#biwenger-onboarding-refresh")?.checked !== false;
    state.preferences.startupSync = refreshAll;
    await connectBiwenger({
      email: qs("#biwenger-onboarding-email")?.value.trim(),
      password: qs("#biwenger-onboarding-password")?.value || "",
      refreshAll,
      onboarding: true
    });
  });
  qs("#show-forgot-password")?.addEventListener("click", () => { showAuthPanel("forgot"); setAuthStatus("Indica el correo de tu cuenta."); });
  qs("#back-to-login")?.addEventListener("click", () => { showAuthPanel("login"); setAuthStatus("Introduce tus credenciales."); });
  qs("#login-form")?.addEventListener("submit", async (event) => {
    event.preventDefault(); setAuthStatus("Comprobando credenciales...", "busy");
    try {
      const payload = await platformAuthRequest("/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: qs("#login-email").value, password: qs("#login-password").value }) });
      await startAuthenticatedApplication(payload.user, { cacheEntitlement: true, entitlement: payload.entitlement || "" });
    } catch (error) { setAuthStatus(error.message, "error"); }
  });
  qs("#bootstrap-form")?.addEventListener("submit", async (event) => {
    event.preventDefault(); setAuthStatus("Creando la cuenta administradora...", "busy");
    try {
      const payload = await platformAuthRequest("/api/auth/bootstrap", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: qs("#bootstrap-name").value, email: qs("#bootstrap-email").value, password: qs("#bootstrap-password").value }) });
      await startAuthenticatedApplication(payload.user, { cacheEntitlement: true, entitlement: payload.entitlement || "" });
    } catch (error) { setAuthStatus(error.message, "error"); }
  });
  qs("#forgot-form")?.addEventListener("submit", async (event) => {
    event.preventDefault(); setAuthStatus("Enviando enlace...", "busy");
    try {
      const payload = await platformAuthRequest("/api/auth/forgot-password", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: qs("#forgot-email").value }) });
      setAuthStatus(payload.message || "Revisa tu correo electrónico.", "ready");
    } catch (error) { setAuthStatus(error.message, "error"); }
  });
  qs("#reset-form")?.addEventListener("submit", async (event) => {
    event.preventDefault();
    const password = qs("#reset-password").value;
    if (password !== qs("#reset-password-confirm").value) { setAuthStatus("Las contraseñas no coinciden.", "error"); return; }
    try {
      await platformAuthRequest("/api/auth/reset-password", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token: new URLSearchParams(window.location.search).get("resetToken"), password }) });
      window.history.replaceState({}, "", window.location.pathname);
      showAuthPanel("login"); setAuthStatus("Contraseña actualizada. Ya puedes entrar.", "ready");
    } catch (error) { setAuthStatus(error.message, "error"); }
  });
  qs("#platform-logout")?.addEventListener("click", async () => {
    decisionSessions.clear();
    decisionSimulations.clear();
    try { await platformAuthRequest("/api/auth/logout", { method: "POST" }); }
    catch (error) { /* Local logout must still complete when the server is unavailable. */ }
    finally {
      await clearOfflineEntitlement().catch(() => null);
      window.location.reload();
    }
  });
  qs("#new-platform-user")?.addEventListener("click", resetPlatformUserForm);
  qs("#cancel-platform-user")?.addEventListener("click", resetPlatformUserForm);
  qs("#admin-user-role")?.addEventListener("change", (event) => renderPermissionInputs(
    event.target.value === "admin" ? Object.keys(PLATFORM_PERMISSION_META) : qsa("#admin-user-permissions input:checked").map((input) => input.value),
    event.target.value === "admin"
  ));
  qs("#admin-user-form")?.addEventListener("submit", async (event) => {
    event.preventDefault();
    const body = {
      id: qs("#admin-user-id").value, name: qs("#admin-user-name").value, email: qs("#admin-user-email").value,
      password: qs("#admin-user-password").value, role: qs("#admin-user-role").value,
      blocked: qs("#admin-user-blocked").checked,
      permissions: qsa("#admin-user-permissions input:checked").map((input) => input.value)
    };
    try { await platformAuthRequest("/api/admin/users/save", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }); resetPlatformUserForm(); await loadPlatformUsers(); }
    catch (error) { const status = qs("#admin-users-status span:last-child"); if (status) status.textContent = error.message; }
  });
  qs("#admin-users-list")?.addEventListener("click", async (event) => {
    const edit = event.target.closest("[data-edit-platform-user]");
    if (edit) { editPlatformUser(state.auth.users.find((user) => user.id === edit.dataset.editPlatformUser)); return; }
    const remove = event.target.closest("[data-delete-platform-user]");
    if (!remove || !window.confirm("¿Eliminar definitivamente este usuario?")) return;
    try { await platformAuthRequest("/api/admin/users/delete", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: remove.dataset.deletePlatformUser }) }); await loadPlatformUsers(); }
    catch (error) { const status = qs("#admin-users-status span:last-child"); if (status) status.textContent = error.message; }
  });
};

let startupRefreshPromise = null;
let startupFullRefreshPromise = null;
let startupSyncWaitingForLeagueSelection = false;
let startupSyncCompletedForSession = false;

const startupLeagueSelectionReady = () => Boolean(
  state.auth.authenticated
  && activeLeague()
  && Number(activeLeague()?.biwengerLeagueId || 0) > 0
  && state.biwenger.authenticated
);

const runStartupFullRefreshIfReady = () => {
  if (state.preferences.startupSync === false || startupSyncCompletedForSession) {
    startupSyncWaitingForLeagueSelection = false;
    return Promise.resolve(startupSyncCompletedForSession);
  }
  if (!startupLeagueSelectionReady()) {
    startupSyncWaitingForLeagueSelection = true;
    state.autoSync.status = "waiting-league";
    const status = qs("#daily-plan-status");
    if (status) status.textContent = state.biwenger.authenticated
      ? "Selecciona una liga de Biwenger para cargar todos sus datos."
      : "Inicia sesión en Biwenger y selecciona una liga para cargar todos sus datos.";
    renderDailyPlanIfVisible();
    return Promise.resolve(false);
  }
  if (startupFullRefreshPromise) return startupFullRefreshPromise;
  startupSyncWaitingForLeagueSelection = false;
  startupFullRefreshPromise = runAutomaticSync({ force: false, reason: "startup" })
    .then((success) => {
      startupSyncCompletedForSession = Boolean(success);
      state.autoSync.status = success ? "ready" : "error";
      return Boolean(success);
    })
    .finally(() => {
      startupFullRefreshPromise = null;
    });
  return startupFullRefreshPromise;
};

const refreshStartupDataInBackground = (localPayload) => {
  if (startupRefreshPromise) return startupRefreshPromise;
  startupRefreshPromise = withVisibleBackgroundDataSync(async () => {
    await waitForInterfaceIdle(1500);
    beginDataSync("Carga inicial en curso. Ya puedes usar los datos guardados y seguir navegando.");
    updateDataSyncProgress(1, 5, "1 de 5 · Recuperando tu sesión");
    try {
      await restoreRememberedBiwengerAccount();
      updateDataSync("Sesión preparada. Sincronizando tus ligas…");
      updateDataSyncProgress(2, 5, "2 de 5 · Sincronizando ligas");
      await syncLeaguesFromServer(localPayload);
      updateDataSync("Ligas disponibles. Comprobando la conexión con Biwenger…");
      updateDataSyncProgress(3, 5, "3 de 5 · Comprobando Biwenger");
      await refreshBiwengerStatus("", { refreshFixtures: false });
      const shouldRefreshAtStartup = state.preferences.startupSync !== false;
      const hasCachedData = Boolean(state.players.length || state.teamPlayers.length || state.leagueOverview || state.leagueFixtures);
      if (shouldRefreshAtStartup) {
        // La caché se pinta primero. La carga completa solo comienza cuando la
        // plataforma está autenticada y existe una liga de Biwenger seleccionada.
        await runStartupFullRefreshIfReady();
        updateDataSyncProgress(5, 5, "5 de 5 · Carga inicial terminada");
      } else {
        startupSyncWaitingForLeagueSelection = false;
        state.autoSync.status = "startup-skipped";
        const status = qs("#daily-plan-status");
        if (status) status.textContent = hasCachedData
          ? "Datos guardados cargados. La actualización al iniciar está desactivada."
          : "La actualización al iniciar está desactivada en Ajustes.";
        renderDailyPlanIfVisible();
      }
    } catch (error) {
      state.autoSync.status = "error";
      const message = error?.message || "No se pudo completar la actualización en segundo plano.";
      setLeagueStatus(`${message} Se mantienen los datos guardados.`);
    } finally {
      const shouldRefreshDeferredSources = state.autoSync.deferredSources && state.autoSync.status !== "error";
      endDataSync({
        error: state.autoSync.status === "error"
          ? "La actualización en segundo plano quedó incompleta; puedes seguir usando los datos guardados."
          : ""
      });
      startupRefreshPromise = null;
      if (shouldRefreshDeferredSources) {
        window.setTimeout(() => {
          void refreshDeferredSourcesInBackground({ enrich: false });
        }, 1200);
      }
    }
  });
  return startupRefreshPromise;
};

const init = async () => {
  initAppTheme();
  bindPlatformAuthEvents();
  try {
    await initializeLocalDatabase();
  } catch (error) {
    localDatabaseReady = false;
    showAuthPanel("login");
    setAuthStatus("No se pudo abrir el almacenamiento local. Puedes reintentar sin perder los datos originales.", "error");
    return;
  }
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") void checkpointLocalDatabase().catch(() => null);
  });
  window.addEventListener("pagehide", () => { void checkpointLocalDatabase().catch(() => null); });
  await refreshPlatformAuth();
};

const marketAIRivals = new Map();
let marketAINews = [], marketAINewsAt = '', marketAINewsScope = '', marketAISourceCoverage = null, marketAIWarnings = [];
const marketAIScope = () => state.auth.authenticated && platformUserCanAccess("market") ? `${state.auth.user?.id}:${state.auth.user?.role}:${[...state.auth.permissions].sort().join(',')}:${state.activeLeagueId}:${state.biwenger.leagueId}:${state.biwenger.competition}:${state.biwenger.scoring}` : "";
const marketAIController = window.RadarMarketAI?.mount({
  fetch: apiFetch,
  plan: smartBidPlan,
  fixtures: (player) => upcomingMatchesForPlayer(player, 3),
  scope: marketAIScope,
  availability: (enabled) => {marketAIEnabled=enabled;qsa("[data-player-ai-id]").forEach(button=>{button.hidden=!enabled;});},
  prepare: async (signal, focus) => {
    const scope=marketAIScope();marketAIWarnings=[];
    if(focus){const player=(focus.origin==='squad'?state.teamPlayers:state.players).find(p=>marketAIPlayerId(p)===focus.id);if(player&&!await ensureRecentHistoryForPlayer(player,signal))marketAIWarnings.push('La racha oficial del jugador consultado no pudo completarse; no se interpreta como ausencia de minutos.');if(signal.aborted||scope!==marketAIScope())return;}
    for (const [key,r] of marketAIRivals) if(r.scope!==scope||Date.now()-r.fetchedAt>=21600000)marketAIRivals.delete(key);
    const selected=window.RadarMarketAI.newsSample(assistantMarketPlayers(),platformUserCanAccess("team")?assistantTeamPlayers():[],focus);
    marketAIWarnings.push('Actualización de noticias limitada a 8 candidatos y 8 jugadores propios; se reutilizan también noticias recientes ya disponibles.');
    const hasFocusNews=!focus||marketAINews.some(p=>String(p.biwengerPlayerId || p.playerId || p.id)===focus.id);
    if(marketAINewsScope!==scope||Date.now()-Date.parse(marketAINewsAt)>300000||!hasFocusNews){
      try{const r=await apiFetch('/api/market-advisor/news',{method:'POST',headers:{'Content-Type':'application/json'},signal,body:JSON.stringify({competition:state.competition,knownArticles:[...(platformUserCanAccess("team")?state.teamNews:[]),...(platformUserCanAccess("favorites")?state.favoriteNews:[]),...(marketAINewsScope===scope?marketAINews:[])].flatMap(p=>p.articles||[]).map(a=>a.link).filter(url=>typeof url==="string" && /^https:\/\/(www\.)?jornadaperfecta\.com\/blog\//.test(url)).slice(0,16),players:selected.map(p=>({key:favoritePlayerKey(p),name:p.name,team:p.team,clubTeam:p.clubTeam||p.baseTeam||'',nationalTeam:p.nationalTeam||'',position:p.position,biwengerPlayerId:Number(p.biwengerPlayerId)||null}))})});const data=await r.json();if(!r.ok)throw new Error('news_unavailable');if(scope!==marketAIScope())return;marketAINews=data.players||[];marketAISourceCoverage=data.coverage||null;marketAIWarnings.push(...(data.coverage?.warnings||[]));marketAINewsAt=data.generatedAt||new Date().toISOString();marketAINewsScope=scope;}catch(_){marketAIWarnings.push(focus?'No se pudieron actualizar las noticias del jugador consultado; se usan sólo evidencias disponibles, sin garantizar cobertura reciente.':'No se pudieron actualizar todas las noticias.');}
    }
    if(!platformUserCanAccess('league')||!state.biwenger.connected)return;
    const rows=(state.leagueOverview?.standings||[]).filter(r=>!r.isMe&&Number(r.userId)!==Number(state.biwenger.userId));const start=Date.now();
    let cursor=0;
    const load=async()=>{while(cursor<rows.length&&Date.now()-start<18000&&!signal.aborted){const row=rows[cursor++];const id=Number(row.userId||row.id);if(!id)continue;const key=`${scope}:${id}`;const cached=marketAIRivals.get(key);if(cached&&Date.now()-cached.fetchedAt<21600000)continue;try{const boundedSignal=AbortSignal.any([signal,AbortSignal.timeout(Math.max(1,18000-(Date.now()-start)))]);const r=await apiFetch('/api/biwenger/rival-team',{method:'POST',headers:{'Content-Type':'application/json'},signal:boundedSignal,body:JSON.stringify({userId:id})});if(r.status===429){cursor=rows.length;marketAIWarnings.push('Cobertura rival parcial por límite de Biwenger.');break;}const data=await r.json();if(r.ok&&scope===marketAIScope()&&Array.isArray(data.players))marketAIRivals.set(key,{scope,fetchedAt:Date.now(),data:{...data,userId:id,rank:row.rank||row.position,points:row.points}});}catch(_){marketAIWarnings.push('Alguna plantilla rival no está disponible.');break;}}};await Promise.all([load(),load()]);
  },
  signature: () => JSON.stringify([marketAIScope(),state.players.map(p=>[p.id,p.price,p.biwengerDiff,p.marketIntelligence?.expectedPoints,p.health,p.starter,p.sourceSummary?.recentMatches,p.sourceSummary?.biwenger?.recentMatches]),state.teamPlayers.map(p=>[p.id,p.price,p.biwengerDiff,p.marketIntelligence?.expectedPoints,p.health,p.starter,p.sourceSummary?.recentMatches,p.sourceSummary?.biwenger?.recentMatches]),state.leagueFixtures,state.finance,state.biwengerOperations,state.leagueOverview,state.rivalTeam,state.teamNews,state.favoriteNews,marketAINewsAt]),
  read: () => {
    const scope=marketAIScope();
    if (platformUserCanAccess("league") && state.rivalTeam?.players?.length) marketAIRivals.set(`${scope}:${state.rivalTeam.userId || state.rivalTeam.id || 'visible'}`,{scope,fetchedAt:Date.now(),data:state.rivalTeam});
    const standings=platformUserCanAccess("league") ? state.leagueOverview?.standings || [] : [];
    const myStanding=window.RadarMarketAI.standing(standings,state.biwenger.userId);
    const rivals=[...marketAIRivals.values()].filter(r=>r.scope===scope&&Date.now()-r.fetchedAt<21600000).sort((a,b)=>Math.abs(Number(a.data.rank||100)-Number(myStanding?.rank||1))-Math.abs(Number(b.data.rank||100)-Number(myStanding?.rank||1))).slice(0,20).map((r,i)=>{
      const counts={},absent={};for(const p of r.data.players){const pos=p.position||'?';counts[pos]=(counts[pos]||0)+1;if(['injured','suspended','doubtful'].includes(p.health?.status))absent[pos]=(absent[pos]||0)+1;}
      const ordered=[...r.data.players].sort((a,b)=>Number(b.points||b.totalPoints||0)-Number(a.points||a.totalPoints||0));
      const relevant=[...ordered.slice(0,3),...ordered.filter(p=>['injured','suspended','doubtful'].includes(p.health?.status)),...ordered];const seen=new Set();const names=[];let diffTotal=0,diffKnown=0,minutes=0,minutesKnown=0;
      for(const p of r.data.players){const d=p.biwengerDiff??p.sourceSummary?.fantasy?.biwengerDiff;if(typeof d==='number'&&Number.isFinite(d)){diffTotal+=d;diffKnown++;}for(const m of (p.sourceSummary?.recentMatches||p.sourceSummary?.biwenger?.recentMatches||[]).slice(0,3))if(typeof m.minutes==='number'&&Number.isFinite(m.minutes)){minutes+=m.minutes;minutesKnown++;}}
      for(const p of relevant){const id=String(p.biwengerPlayerId||p.id||p.name);if(seen.has(id))continue;seen.add(id);names.push(`${p.name} ${p.position} ${p.points??p.totalPoints??'?'}pts ${p.health?.status||'estado desconocido'}`);if(names.length>=6)break;}const threats=names.join('; ');
      return {alias:`R${i+1}`,name:String(r.data.name||''),rank:r.data.rank || null,points:r.data.points ?? null,summary:`Plantilla visible ${r.data.players.length}. Por posición ${JSON.stringify(counts)}. Bajas/dudas ${JSON.stringify(absent)}. Jugadores destacados/bajas (máximo 6) ${threats}. Variación valor conocida ${diffKnown}/${r.data.players.length}: ${diffKnown?diffTotal:'desconocida'}; media minutos de registros recientes ${minutesKnown?Math.round(minutes/minutesKnown):'desconocida'}. Fecha ${new Date(r.fetchedAt).toISOString()}. Necesidades inferidas de cobertura, saldo y pujas ocultos desconocidos.`.slice(0,1000)};
    });
    if(marketAIRivals.size>20)marketAIWarnings.push('Se resumen las 20 plantillas rivales más cercanas; se agregan todos sus jugadores visibles y se citan hasta 6 destacados por rival.');
    const max=currentMaximumBid();
    return {market:assistantMarketPlayers(),squad:platformUserCanAccess("team")?assistantTeamPlayers():[],finance:{...state.finance,maximumBid:max},budget:Number.isFinite(assistantBidBudget())?Math.floor(assistantBidBudget()):null,leagueId:String(state.biwenger.leagueId||state.activeLeagueId||''),competition:state.biwenger.competition,scoring:state.biwenger.scoring,myStanding,rivals,rivalsTotal:Math.max(0,standings.length-1),news:[...(marketAINewsScope===scope?marketAINews:[]),...(platformUserCanAccess('team')?state.teamNews:[]),...(platformUserCanAccess('favorites')?state.favoriteNews:[])],newsFetchedAt:marketAINewsAt,sourceCoverage:marketAINewsScope===scope?marketAISourceCoverage:null,warnings:marketAIWarnings};
  }
});

// Capture before card/row handlers so pointer and keyboard activation only consults IA.
if(typeof document==='object'){
document.addEventListener("click", event => {
  const button=event.target.closest?.("[data-player-ai-id]");if(!button)return;
  event.preventDefault();event.stopPropagation();
  marketAIController?.consult(button.dataset.playerAiId,button.dataset.playerAiOrigin);
}, true);
document.addEventListener("keydown", event => {
  const button=event.target.closest?.("[data-player-ai-id]");if(button&&["Enter"," "].includes(event.key))event.stopPropagation();
}, true);
}

void init();
