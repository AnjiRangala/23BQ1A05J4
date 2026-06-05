import { Log } from "../middleware/logger.js";

class APIService {
  constructor() {
    this.baseURL = "https://test-server-url/api";
  }

  getAuthToken() {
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
  }

  getTokenType() {
    if (typeof window === "undefined") {
      return "Bearer";
    }

    return (
      window.localStorage.getItem("token_type") ||
      window.sessionStorage.getItem("token_type") ||
      "Bearer"
    );
  }

  tryExtractTokenFromJson(rawValue) {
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
  }

  formatAuthorizationHeader(token) {
    if (!token) {
      return null;
    }

    const extractedToken = this.tryExtractTokenFromJson(token) || token;
    const trimmedToken = String(extractedToken).trim();
    if (!trimmedToken) {
      return null;
    }

    const tokenType = String(this.getTokenType() || "Bearer").trim();

    return /^Bearer\s+/i.test(trimmedToken) ? trimmedToken : `${tokenType} ${trimmedToken}`;
  }

  buildHeaders() {
    const authorization = this.formatAuthorizationHeader(this.getAuthToken());

    return {
      "Content-Type": "application/json",
      ...(authorization ? { Authorization: authorization } : {})
    };
  }

  async logRequest(method, url, data = null) {
    await Log("frontend", "debug", "api", `Request sent to ${method} ${url}`);
    if (data) {
      await Log("frontend", "debug", "api", `Request payload: ${JSON.stringify(data)}`);
    }
  }

  async logResponse(method, url, statusCode) {
    if (statusCode >= 200 && statusCode < 300) {
      await Log("frontend", "info", "api", `Request successful: ${method} ${url} returned ${statusCode}`);
    } else if (statusCode >= 400 && statusCode < 500) {
      await Log("frontend", "warn", "api", `Client error: ${method} ${url} returned ${statusCode}`);
    } else if (statusCode >= 500) {
      await Log("frontend", "error", "api", `Server error: ${method} ${url} returned ${statusCode}`);
    }
  }

  async get(endpoint) {
    const url = endpoint && /^https?:\/\//i.test(endpoint) ? endpoint : `${this.baseURL}${endpoint}`;
    try {
      await this.logRequest("GET", url);
      const response = await fetch(url, { method: "GET", headers: this.buildHeaders() });
      await this.logResponse("GET", url, response.status);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      await Log("frontend", "error", "api", `GET request failed: ${url} - ${error.message}`);
      throw error;
    }
  }

  async post(endpoint, data) {
    const url = endpoint && /^https?:\/\//i.test(endpoint) ? endpoint : `${this.baseURL}${endpoint}`;
    try {
      await this.logRequest("POST", url, data);
      const response = await fetch(url, { method: "POST", headers: this.buildHeaders(), body: JSON.stringify(data) });
      await this.logResponse("POST", url, response.status);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      await Log("frontend", "error", "api", `POST request failed: ${url} - ${error.message}`);
      throw error;
    }
  }

  async put(endpoint, data) {
    const url = endpoint && /^https?:\/\//i.test(endpoint) ? endpoint : `${this.baseURL}${endpoint}`;
    try {
      await this.logRequest("PUT", url, data);
      const response = await fetch(url, { method: "PUT", headers: this.buildHeaders(), body: JSON.stringify(data) });
      await this.logResponse("PUT", url, response.status);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      await Log("frontend", "error", "api", `PUT request failed: ${url} - ${error.message}`);
      throw error;
    }
  }

  async delete(endpoint) {
    const url = endpoint && /^https?:\/\//i.test(endpoint) ? endpoint : `${this.baseURL}${endpoint}`;
    try {
      await this.logRequest("DELETE", url);
      const response = await fetch(url, { method: "DELETE", headers: this.buildHeaders() });
      await this.logResponse("DELETE", url, response.status);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      await Log("frontend", "error", "api", `DELETE request failed: ${url} - ${error.message}`);
      throw error;
    }
  }
}

export default new APIService();
