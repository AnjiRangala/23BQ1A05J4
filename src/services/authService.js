import { Log, setLoggerAuthToken } from "../middleware/logger.js";
import apiService from "./apiService.js";

const extractToken = (data) => {
  return (
    data?.access_token ||
    data?.token ||
    data?.accessToken ||
    data?.access_token ||
    data?.jwt ||
    data?.data?.access_token ||
    data?.data?.token ||
    data?.data?.accessToken ||
    data?.data?.access_token ||
    data?.data?.jwt ||
    null
  );
};

const extractTokenType = (data) => {
  return (
    data?.token_type ||
    data?.tokenType ||
    data?.data?.token_type ||
    data?.data?.tokenType ||
    "Bearer"
  );
};

export const loginUser = async (email, password) => {
  try {
    if (!email || !password) {
      await Log("frontend", "warn", "api", `Attempted login with missing credentials from ${email || "unknown"}`);
      throw new Error("Email and password are required");
    }
    const data = await apiService.post("https://test-server-url/login", { email, password });
    const token = extractToken(data);
    const tokenType = extractTokenType(data);
    if (typeof window !== "undefined" && token) {
      window.localStorage.setItem("token", token);
      window.localStorage.setItem("authToken", token);
      window.localStorage.setItem("access_token", token);
      window.localStorage.setItem("token_type", tokenType);
      try {
        setLoggerAuthToken(token, tokenType, "local");
      } catch (e) {
        // non-fatal
      }
    }
    await Log("frontend", "info", "api", `User ${email} authenticated successfully`);
    return data;
  } catch (error) {
    await Log("frontend", "error", "api", `Login failed: ${error.message}`);
    throw error;
  }
};

export const checkMultipleFailedAttempts = async (email, attemptCount) => {
  if (attemptCount > 3) {
    await Log("frontend", "warn", "api", `Multiple failed login attempts detected for user ${email} (${attemptCount} attempts)`);
  }
};
