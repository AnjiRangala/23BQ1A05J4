import express from 'express';
import NotificationRanker from './src/notification_ranker.js';

const app = express();
const PORT = Number(process.env.PORT) || 3000;

// Middleware for authentication (protected route)
const authMiddleware = (req, res, next) => {
  const token = req.headers.authorization;
  if (!token) {
    return res.status(401).json({ error: 'Unauthorized: Missing token' });
  }
  next();
};

// Sample notifications data
const sampleNotifications = [
  { id: "d146095a-0d86-4a34-9e69-3900a14576bc", type: "Result", message: "mid-sem", timestamp: "2026-04-22 17:51:30" },
  { id: "b283218f-ea5a-4b7c-93a9-1f2f240d64b0", type: "Placement", message: "CSX Corporation hiring", timestamp: "2026-04-22 17:51:18" },
  { id: "81589ada-0ad3-4f77-9554-f52fb558e09d", type: "Event", message: "Seminar", timestamp: "2026-04-22 17:51:00" },
  { id: "a1b2c3d4-e5f6-7g8h-9i1j-k2l3m4n5o6p7", type: "Placement", message: "Amazon internship", timestamp: "2026-06-05 12:00:00" },
  { id: "b2c3d4e5-f6g7-8h9i-1j2k-l3m4n5o6p7q8", type: "Event", message: "Hackathon", timestamp: "2026-06-05 11:30:00" }
];

const SUPPORTED_TYPES = new Set(['event', 'result', 'placement']);

const parsePositiveInt = (value, fallback) => {
  if (value === undefined || value === null || value === '') {
    return fallback;
  }

  const parsed = Number.parseInt(value, 10);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : NaN;
};

const formatNotification = (notification) => ({
  ID: notification.id,
  Type: notification.type,
  Message: notification.message,
  Timestamp: notification.timestamp
});

const getFilteredNotifications = (req, res) => {
  const limit = parsePositiveInt(req.query.limit, 10);
  const page = parsePositiveInt(req.query.page, 1);
  const notificationType = String(req.query.notification_type || '').trim().toLowerCase();

  if (!Number.isInteger(limit) || !Number.isInteger(page)) {
    return res.status(400).json({ error: 'Invalid query parameters. limit and page must be positive integers.' });
  }

  if (notificationType && !SUPPORTED_TYPES.has(notificationType)) {
    return res.status(400).json({
      error: 'Invalid notification_type. Supported values are Event, Result, and Placement.'
    });
  }

  const ranker = new NotificationRanker(sampleNotifications.length);

  for (const notification of sampleNotifications) {
    if (notificationType && String(notification.type).toLowerCase() !== notificationType) {
      continue;
    }

    ranker.add(notification);
  }

  const ranked = ranker.topN();
  const start = (page - 1) * limit;
  const notifications = ranked.slice(start, start + limit).map(formatNotification);

  return res.json({
    page,
    limit,
    notification_type: notificationType || null,
    total: ranked.length,
    notifications
  });
};

// Protected GET endpoint for notifications (as per guide)
app.get('/evaluation-service/notifications', authMiddleware, getFilteredNotifications);
app.get('/evaluation-service/notification', authMiddleware, getFilteredNotifications);

// Demo endpoint (for testing without auth)
app.get('/notifications_demo', getFilteredNotifications);

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'Server is running' });
});

// Start server
const server = app.listen(PORT, () => {
  console.log(`Notification server running on http://localhost:${PORT}`);
  console.log(`Try: http://localhost:${PORT}/evaluation-service/notifications`);
  console.log(`Remember: This is a protected route - add Authorization header`);
});

server.on('error', (error) => {
  if (error.code === 'EADDRINUSE') {
    console.error(`Port ${PORT} is already in use. Stop the other process or set a different PORT.`);
    process.exit(1);
  }

  throw error;
});
