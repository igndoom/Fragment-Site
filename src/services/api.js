import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

const isTruthyEnvFlag = (value) => {
  if (typeof value !== 'string') {
    return false;
  }

  const normalized = value.trim().toLowerCase();
  return normalized === '1' || normalized === 'true' || normalized === 'yes' || normalized === 'on';
};

export const useMockApi = import.meta.env.DEV && isTruthyEnvFlag(import.meta.env.VITE_USE_MOCKS);

export const mockLeaderboardEntries = [
  { rank: 1, user_id: 17, username: 'ShardKnight', score: 982400, gamesPlayed: 822 },
  { rank: 2, user_id: 34, username: 'NebulaFox', score: 931150, gamesPlayed: 744 },
  { rank: 3, user_id: 1, username: 'admin', score: 905500, gamesPlayed: 633 },
  { rank: 4, user_id: 55, username: 'HexRunner', score: 852460, gamesPlayed: 598 },
  { rank: 5, user_id: 62, username: 'VortexByte', score: 809920, gamesPlayed: 541 },
  { rank: 6, user_id: 73, username: 'QuasarNail', score: 760710, gamesPlayed: 496 },
  { rank: 7, user_id: 82, username: 'CryoVolley', score: 703300, gamesPlayed: 462 },
  { rank: 8, user_id: 94, username: 'SignalPulse', score: 690215, gamesPlayed: 447 },
  { rank: 9, user_id: 103, username: 'AegisPaddle', score: 644510, gamesPlayed: 401 },
  { rank: 10, user_id: 114, username: 'ZeroBounce', score: 620090, gamesPlayed: 379 },
];

const mockUserStatsById = {
  1: {
    user_id: 1,
    lifetime: {
      bricks_broken: 17209,
      total_score: 905500,
      games_played: 633,
      time_played_seconds: 515400,
      high_score: 905500,
    },
    top_games: [
      { score: 905500, bricks: 17209, waves: 47, time_seconds: 7640, played_at: '2026-03-29T15:18:00Z' },
      { score: 812460, bricks: 15106, waves: 42, time_seconds: 6880, played_at: '2026-03-23T10:02:00Z' },
      { score: 780100, bricks: 14993, waves: 40, time_seconds: 6420, played_at: '2026-03-12T22:30:00Z' },
      { score: 731880, bricks: 13118, waves: 38, time_seconds: 6190, played_at: '2026-03-07T09:27:00Z' },
      { score: 704420, bricks: 12440, waves: 36, time_seconds: 5880, played_at: '2026-02-25T19:43:00Z' },
    ],
  },
};

const defaultMockStats = {
  user_id: 999,
  lifetime: {
    bricks_broken: 6220,
    total_score: 284200,
    games_played: 206,
    time_played_seconds: 133800,
    high_score: 148900,
  },
  top_games: [
    { score: 148900, bricks: 2901, waves: 21, time_seconds: 3140, played_at: '2026-03-22T14:00:00Z' },
    { score: 119300, bricks: 2408, waves: 19, time_seconds: 2860, played_at: '2026-03-15T18:25:00Z' },
    { score: 110540, bricks: 2300, waves: 18, time_seconds: 2740, played_at: '2026-03-11T08:17:00Z' },
  ],
};

const clone = (value) => JSON.parse(JSON.stringify(value));

const mockStatsForUser = (userId) => {
  const numericUserId = Number(userId);
  if (!Number.isNaN(numericUserId) && mockUserStatsById[numericUserId]) {
    return clone(mockUserStatsById[numericUserId]);
  }

  const fallbackStats = clone(defaultMockStats);
  if (!Number.isNaN(numericUserId)) {
    fallbackStats.user_id = numericUserId;
  }
  return fallbackStats;
};

let mockAdminUsers = [
  { id: 1, username: 'admin', role: 'admin', createdAt: '2026-01-02T11:00:00Z', lastActiveAt: '2026-04-05T18:10:00Z' },
  { id: 17, username: 'ShardKnight', role: 'user', createdAt: '2026-01-10T16:20:00Z', lastActiveAt: '2026-04-05T12:40:00Z' },
  { id: 34, username: 'NebulaFox', role: 'user', createdAt: '2026-01-14T09:15:00Z', lastActiveAt: '2026-04-04T21:18:00Z' },
  { id: 55, username: 'HexRunner', role: 'user', createdAt: '2026-01-20T08:00:00Z', lastActiveAt: '2026-04-04T17:32:00Z' },
  { id: 62, username: 'VortexByte', role: 'user', createdAt: '2026-02-01T13:50:00Z', lastActiveAt: '2026-04-03T20:05:00Z' },
];

let mockAdminRecords = [
  { id: 9001, userId: 1, username: 'admin', score: 905500, bricks: 17209, waves: 47, timeSeconds: 7640, createdAt: '2026-03-29T15:18:00Z' },
  { id: 9002, userId: 17, username: 'ShardKnight', score: 812460, bricks: 15106, waves: 42, timeSeconds: 6880, createdAt: '2026-03-23T10:02:00Z' },
  { id: 9003, userId: 34, username: 'NebulaFox', score: 780100, bricks: 14993, waves: 40, timeSeconds: 6420, createdAt: '2026-03-12T22:30:00Z' },
  { id: 9004, userId: 55, username: 'HexRunner', score: 731880, bricks: 13118, waves: 38, timeSeconds: 6190, createdAt: '2026-03-07T09:27:00Z' },
  { id: 9005, userId: 62, username: 'VortexByte', score: 704420, bricks: 12440, waves: 36, timeSeconds: 5880, createdAt: '2026-02-25T19:43:00Z' },
];

const mockDeleteById = (collection, idKey, value) => collection.filter((item) => String(item[idKey]) !== String(value));

const apiError = (error) => {
  if (error?.response?.status === 401) {
    localStorage.removeItem('authToken');
    localStorage.removeItem('currentUser');

    if (typeof window !== 'undefined' && !window.location.pathname.startsWith('/login')) {
      window.location.replace('/login');
    }
  }

  const apiMessage = error?.response?.data?.message;
  const fallbackMessage = error?.message || 'Request failed';
  const normalizedError = new Error(apiMessage || fallbackMessage);
  normalizedError.status = error?.response?.status;
  return normalizedError;
};

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

apiClient.interceptors.response.use(
  (response) => response,
  (error) => Promise.reject(apiError(error))
);

export const api = {
  async login(credentials) {
    const response = await apiClient.post('/auth/login', credentials);
    return response.data;
  },

  async register(credentials) {
    const response = await apiClient.post('/auth/register', credentials);
    return response.data;
  },

  async getUserStats(userId) {
    if (useMockApi) {
      return mockStatsForUser(userId);
    }

    const response = await apiClient.get(`/api/stats/${userId}`);
    return response.data;
  },

  async getLeaderboard() {
    if (useMockApi) {
      return clone(mockLeaderboardEntries);
    }

    const response = await apiClient.get('/api/leaderboard');
    return response.data;
  },

  async getAdminUsers() {
    if (useMockApi) {
      return clone(mockAdminUsers);
    }

    const response = await apiClient.get('/api/admin/users');
    return response.data;
  },

  async getAdminRecords() {
    if (useMockApi) {
      return clone(mockAdminRecords);
    }

    const response = await apiClient.get('/api/admin/records');
    return response.data;
  },

  async deleteUser(userId) {
    if (useMockApi) {
      mockAdminUsers = mockDeleteById(mockAdminUsers, 'id', userId);
      mockAdminRecords = mockAdminRecords.filter((record) => String(record.userId) !== String(userId));
      return { message: 'User deleted successfully' };
    }

    const response = await apiClient.delete(`/api/admin/users/${userId}`);
    return response.data;
  },

  async deleteRecord(recordId) {
    if (useMockApi) {
      mockAdminRecords = mockDeleteById(mockAdminRecords, 'id', recordId);
      return { message: 'Record deleted successfully' };
    }

    const response = await apiClient.delete(`/api/admin/records/${recordId}`);
    return response.data;
  },
};

export default api;
