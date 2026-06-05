const TYPE_WEIGHTS = {
  placement: 3000000000000,
  result: 2000000000000,
  event: 1000000000000,
};

const normalizeType = (type) => String(type || '').trim().toLowerCase();

export const getPriorityScore = (notification) => {
  const typeWeight = TYPE_WEIGHTS[normalizeType(notification?.type)] || 0;
  const timestamp = Date.parse(notification?.timestamp || '') || 0;
  return typeWeight + timestamp;
};

export const sortByPriority = (notifications = []) => {
  return [...notifications].sort((left, right) => {
    const rightScore = getPriorityScore(right);
    const leftScore = getPriorityScore(left);

    if (rightScore !== leftScore) {
      return rightScore - leftScore;
    }

    return String(right?.id || '').localeCompare(String(left?.id || ''));
  });
};

export const takeTopPriority = (notifications = [], count = 10) => {
  return sortByPriority(notifications).slice(0, count);
};

export default {
  getPriorityScore,
  sortByPriority,
  takeTopPriority,
};
