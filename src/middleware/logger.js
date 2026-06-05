const LOG_API_URL = "http://4.224.186.213/evaluation-service/logs";

const ALLOWED_STACKS = new Set(["frontend", "backend"]);
const ALLOWED_LEVELS = new Set(["debug", "info", "warn", "error", "fatal"]);

const FRONTEND_ALLOWED_PACKAGES = new Set(["api", "component", "hook", "page", "state", "style"]);

const sanitizeValue = (value) => String(value || "").trim().toLowerCase();

const sanitizeStack = (stack) => {
  const normalized = sanitizeValue(stack);
  return ALLOWED_STACKS.has(normalized) ? normalized : "frontend";
};

const sanitizeLevel = (level) => {
  const normalized = sanitizeValue(level);
  return ALLOWED_LEVELS.has(normalized) ? normalized : "info";
};

const sanitizePackage = (packageName, stack) => {
  const normalized = sanitizeValue(packageName);
  if (stack === "frontend") {
    return FRONTEND_ALLOWED_PACKAGES.has(normalized) ? normalized : "api";
  }
  return normalized || "api";
};

const getAuthToken = () => {
  if (typeof window === "undefined") {
    return null;
  }

  return (
    window.localStorage.getItem("access_token") ||
    window.localStorage.getItem("accessToken") ||
    window.localStorage.getItem("jwt") ||
    window.localStorage.getItem("token") ||
    window.localStorage.getItem("authToken") ||
    window.sessionStorage.getItem("access_token") ||
    window.sessionStorage.getItem("accessToken") ||
    window.sessionStorage.getItem("jwt") ||
    window.sessionStorage.getItem("token") ||
    window.sessionStorage.getItem("authToken")
  );
};

const getTokenType = () => {
  if (typeof window === "undefined") {
    return "Bearer";
  }

  return (
    window.localStorage.getItem("token_type") ||
    window.sessionStorage.getItem("token_type") ||
    "Bearer"
  );
};

const tryExtractTokenFromJson = (rawValue) => {
  if (!rawValue || typeof rawValue !== "string") {
    return null;
  }

  try {
    const parsed = JSON.parse(rawValue);
    return (
      parsed?.access_token ||
      parsed?.accessToken ||
      parsed?.token ||
      parsed?.jwt ||
      null
    );
  } catch {
    return null;
  }
};

const formatAuthorizationHeader = (token) => {
  if (!token) {
    return null;
  }

  const extractedToken = tryExtractTokenFromJson(token) || token;
  const trimmedToken = String(extractedToken).trim();
  if (!trimmedToken) {
    return null;
  }

  const tokenType = String(getTokenType() || "Bearer").trim();

  return /^Bearer\s+/i.test(trimmedToken)
    ? trimmedToken
    : `${tokenType} ${trimmedToken}`;
};

const buildHeaders = () => {
  const authorization = formatAuthorizationHeader(getAuthToken());

  return {
    "Content-Type": "application/json",
    ...(authorization ? { Authorization: authorization } : {})
  };
};

export const setLoggerAuthToken = (accessToken, tokenType = "Bearer", storage = "local") => {
  if (typeof window === "undefined" || !accessToken) {
    return;
  }

  const targetStorage = storage === "session"
    ? window.sessionStorage
    : window.localStorage;

  targetStorage.setItem("access_token", accessToken);
  targetStorage.setItem("token", accessToken);
  targetStorage.setItem("authToken", accessToken);
  targetStorage.setItem("token_type", tokenType || "Bearer");
};

export const clearLoggerAuthToken = () => {
  if (typeof window === "undefined") {
    return;
  }

  const keys = ["access_token", "accessToken", "token", "authToken", "token_type", "jwt"];
  for (const key of keys) {
    window.localStorage.removeItem(key);
    window.sessionStorage.removeItem(key);
  }
};

/**
 * Reusable logging function that sends log information to the Test Server
 * @param {string} stack - The stack (e.g., "frontend", "backend")
 * @param {string} level - Log level: "debug", "info", "warn", "error", "fatal"
 * @param {string} packageName - The package/module name (e.g., "auth", "registration", "api")
 * @param {string} message - Detailed log message
 */
export const Log = async (stack, level, packageName, message) => {
  const sanitizedStack = sanitizeStack(stack);
  const sanitizedLevel = sanitizeLevel(level);
  const sanitizedPackage = sanitizePackage(packageName, sanitizedStack);
  const logData = {
    stack: sanitizedStack,
    level: sanitizedLevel,
    package: sanitizedPackage,
    message: String(message || ""),
    timestamp: new Date().toISOString()
  };
  try {
    const response = await fetch(LOG_API_URL, {
      method: "POST",
      headers: buildHeaders(),
      body: JSON.stringify(logData)
    });
    if (!response.ok) {
      const responseText = await response.text();
      console.error("Logging failed:", response.status, responseText);
    }
  } catch (error) {
    console.error("Logging failed:", error);
  }
};
