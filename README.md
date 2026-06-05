# Logging System Documentation

## Overview

This is a reusable logging system that sends log information to a Test Server via API requests. Every log call is asynchronous and automatically includes a timestamp.

## Core Function

```javascript
Log(stack, level, packageName, message)
```

### Parameters

| Parameter   | Type   | Description                                          |
|------------|--------|------------------------------------------------------|
| `stack`    | string | The stack layer (e.g., "frontend", "backend")       |
| `level`    | string | Log level: "debug", "info", "warn", "error", "fatal"|
| `packageName` | string | Package/module name (e.g., "auth", "api")          |
| `message`  | string | Detailed log message                                |

## Log Levels

| Level  | Usage                    | Example                              |
|--------|--------------------------|--------------------------------------|
| debug  | Development details      | Validation started, processing begun |
| info   | Successful operations    | User logged in, data fetched         |
| warn   | Suspicious behavior      | Multiple failed attempts, low storage|
| error  | Failures and exceptions  | Server error, invalid credentials    |
| fatal  | Application crash        | Out of memory, database connection lost|

## File Structure

```
src/
├── middleware/
│   └── logger.js              # Core logging function
├── services/
│   ├── authService.js         # Authentication with logging
│   ├── registrationService.js # Registration with logging
│   └── apiService.js          # API requests with logging
├── USAGE_EXAMPLES.js          # Usage examples
└── README.md                  # This file
```

## Quick Start

### 1. Import the Logger

```javascript
import { Log } from "../middleware/logger.js";
```

### 2. Basic Usage

```javascript
// Log a successful operation
await Log(
  "frontend",
  "info",
  "auth",
  "User logged in successfully"
);

// Log an error
await Log(
  "frontend",
  "error",
  "auth",
  `Login failed: Invalid credentials`
);
```

## Usage Examples

### Registration with Logging

```javascript
import { registerUser } from "../services/registrationService.js";

const result = await registerUser(email, password, name);
// Logs automatically included:
// - debug: Validation started
// - debug: Validation passed
// - info: Registration completed successfully
```

### Authentication with Logging

```javascript
import { loginUser } from "../services/authService.js";

try {
  const user = await loginUser(email, password);
  // Logs automatically included:
  // - info: User authenticated successfully
} catch (error) {
  // Logs automatically included:
  // - error: Login failed with error message
}
```

### API Requests with Logging

```javascript
import apiService from "../services/apiService.js";

// GET request
const data = await apiService.get("/users/123");
// Logs automatically included:
// - debug: Request sent
// - info/warn/error: Response status

// POST request
const result = await apiService.post("/posts", { title: "Hello" });
// Logs automatically included with request payload and response status

// PUT request
const updated = await apiService.put("/users/123", { name: "John" });

// DELETE request
await apiService.delete("/users/123");
```

### Manual Logging Examples

```javascript
import { Log } from "../middleware/logger.js";

// Info level - successful operations
await Log(
  "frontend",
  "info",
  "auth",
  "User registration completed successfully"
);

// Debug level - development details
await Log(
  "frontend",
  "debug",
  "registration",
  "Email validation started"
);

// Warn level - suspicious behavior
await Log(
  "frontend",
  "warn",
  "auth",
  "5 failed login attempts detected for user john@example.com"
);

// Error level - failures
await Log(
  "frontend",
  "error",
  "api",
  "Server returned 500 error for GET /users"
);

// Fatal level - crashes
await Log(
  "frontend",
  "fatal",
  "app",
  "Application crashed: Database connection lost"
);
```

## Best Practices

### ✅ Good Logging

- **Be descriptive**: Include user identifiers, request details, etc.
  ```javascript
  await Log(
    "frontend",
    "info",
    "auth",
    `User ${email} authenticated successfully`
  );
  ```

- **Use appropriate log levels**: Match severity to the situation
  ```javascript
  await Log("frontend", "warn", "auth", "3 failed login attempts");
  ```

- **Include context in error messages**: Help with debugging
  ```javascript
  await Log(
    "frontend",
    "error",
    "api",
    `Failed to fetch users: ${error.message}`
  );
  ```

- **Log before and after operations**: Track flow
  ```javascript
  await Log("frontend", "debug", "api", "Starting data sync");
  // ... perform operation
  await Log("frontend", "info", "api", "Data sync completed");
  ```

### ❌ Bad Logging

- **Too vague**: Not helpful for debugging
  ```javascript
  await Log("frontend", "info", "auth", "Success");
  ```

- **Wrong log level**: Misleads about severity
  ```javascript
  await Log("frontend", "error", "auth", "User clicked logout"); // Should be info
  ```

- **Missing context**: Hard to trace issues
  ```javascript
  await Log("frontend", "error", "api", "Failed");
  ```

## API Endpoint Format

The logger sends data to the Test Server in the following format:

```json
{
  "stack": "frontend",
  "level": "info",
  "package": "auth",
  "message": "User john@example.com authenticated successfully",
  "timestamp": "2026-06-05T14:30:45.123Z"
}
```

## Configuration

To change the API endpoint, update the `LOG_API_URL` in [src/middleware/logger.js](src/middleware/logger.js):

```javascript
const LOG_API_URL = "https://your-new-server-url/logs";
```

## Error Handling

The logging system gracefully handles errors:

- If the API request fails, it logs to the browser console without throwing an error
- Your application continues running even if logging fails
- Network failures won't break your application

```javascript
try {
  // This will catch and log network errors to console
  await Log("frontend", "info", "app", "User action");
} catch (error) {
  // This will NOT be thrown - errors are handled gracefully
  console.error("Logging failed:", error);
}
```

## Summary

| Feature | Details |
|---------|---------|
| **Function** | `Log(stack, level, packageName, message)` |
| **Async** | All calls are async - use `await` |
| **Auto-timestamp** | Every log includes ISO timestamp |
| **Error handling** | Gracefully handles API failures |
| **Log levels** | debug, info, warn, error, fatal |
| **Best practice** | Be descriptive, include context |
