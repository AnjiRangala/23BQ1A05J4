import NotificationRanker from './notification_ranker.js';

const sampleNotifications = [
  { id: 'd146095a-0d86-4a34-9e69-3900a14576bc', type: 'Result', message: 'mid-sem', timestamp: '2026-04-22 17:51:30' },
  { id: 'b283218f-ea5a-4b7c-93a9-1f2f240d64b0', type: 'Placement', message: 'CSX Corporation hiring', timestamp: '2026-04-22 17:51:18' },
  { id: '81589ada-0ad3-4f77-9554-f52fb558e09d', type: 'Event', message: 'Seminar', timestamp: '2026-04-22 17:51:00' },
  { id: 'a1b2c3d4-e5f6-7g8h-9i1j-k2l3m4n5o6p7', type: 'Placement', message: 'Amazon internship', timestamp: '2026-06-05 12:00:00' },
  { id: 'b2c3d4e5-f6g7-8h9i-1j2k-l3m4n5o6p7q8', type: 'Event', message: 'Hackathon', timestamp: '2026-06-05 11:30:00' }
];

const ranker = new NotificationRanker(10);

for (const notification of sampleNotifications) {
  ranker.add(notification);
}

console.log(JSON.stringify({ notifications: ranker.topN() }, null, 2));