import { Log } from "../middleware/logger.js";
import apiService from "./apiService.js";

export const registerUser = async (email, password, name) => {
  try {
    await Log("frontend", "debug", "api", `Registration validation started for email ${email}`);
    if (!email || !password || !name) {
      await Log("frontend", "warn", "api", `Registration attempted with incomplete data. Email: ${email}, Name: ${name}`);
      throw new Error("All fields are required");
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      await Log("frontend", "warn", "api", `Invalid email format provided: ${email}`);
      throw new Error("Invalid email format");
    }
    await Log("frontend", "debug", "api", `Validation passed for user ${email}`);
    const data = await apiService.post("https://test-server-url/register", { email, password, name });
    await Log("frontend", "info", "api", `User registration completed successfully for ${email}`);
    return data;
  } catch (error) {
    await Log("frontend", "error", "api", `Registration error: ${error.message}`);
    throw error;
  }
};
