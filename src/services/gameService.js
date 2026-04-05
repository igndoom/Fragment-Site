import apiClient from './apiClient';

const mockLeaderboard = {
  all: [
    { rank: 1, username: 'ShardKnight', user_id: 17, score: 982400, high_score: 982400, bricks_broken: 19320, games_played: 822, win_rate: 77 },
    { rank: 2, username: 'NebulaFox', user_id: 34, score: 931150, high_score: 931150, bricks_broken: 18142, games_played: 744, win_rate: 73 },
    { rank: 3, username: 'admin', user_id: 1, score: 905500, high_score: 905500, bricks_broken: 17209, games_played: 633, win_rate: 71 },
    { rank: 4, username: 'HexRunner', user_id: 55, score: 852460, high_score: 852460, bricks_broken: 16870, games_played: 598, win_rate: 69 },
    { rank: 5, username: 'VortexByte', user_id: 62, score: 809920, high_score: 809920, bricks_broken: 15980, games_played: 541, win_rate: 65 },
  ],
  weekly: [
    { rank: 1, username: 'admin', user_id: 1, score: 92500, high_score: 92500, bricks_broken: 1120, games_played: 12, win_rate: 75 },
    { rank: 2, username: 'ShardKnight', user_id: 17, score: 89300, high_score: 89300, bricks_broken: 1060, games_played: 10, win_rate: 72 },
    { rank: 3, username: 'NebulaFox', user_id: 34, score: 85040, high_score: 85040, bricks_broken: 1018, games_played: 9, win_rate: 70 },
  ],
  daily: [
    { rank: 1, username: 'admin', user_id: 1, score: 16120, high_score: 16120, bricks_broken: 202, games_played: 3, win_rate: 80 },
    { rank: 2, username: 'HexRunner', user_id: 55, score: 15020, high_score: 15020, bricks_broken: 185, games_played: 2, win_rate: 77 },
    { rank: 3, username: 'ShardKnight', user_id: 17, score: 14600, high_score: 14600, bricks_broken: 179, games_played: 2, win_rate: 75 },
  ],
};

const mockStats = {
  totalBricksKilled: 17209,
  gamesPlayed: 822,
  highestCombo: 89,
  totalScore: 905500,
  accountLevel: 37,
  currentStreak: 9,
  favoriteMode: 'Classic Survival',
  fastestClear: '02:14',
  isMock: true,
};

// Helper function to calculate stats from user_stats and game_history
const normalizePlayerStats = (response) => {
  if (!response) return mockStats;

  // Extract stats from user_stats table
  const stats = response.stats || response;
  const history = response.history || [];

  // Calculate account level based on score (rough progression)
  const calculateLevel = (score) => Math.floor(Math.sqrt(score / 5000)) + 1;

  // Calculate current win streak from recent game history
  const calculateStreak = (games) => {
    let streak = 0;
    for (let i = 0; i < Math.min(games.length, 20); i++) {
      if (games[i].score > 0) streak++;
      else break;
    }
    return streak;
  };

  // Calculate fastest clear (lowest time to complete a wave)
  const calculateFastestClear = (games) => {
    if (games.length === 0) return '-';
    const fastest = games.reduce((min, g) => {
      const time = (g.time_played || g.timeSeconds || 0) / 60; // Convert to minutes
      return time > 0 && time < min ? time : min;
    }, Infinity);
    return fastest === Infinity ? '-' : `${Math.floor(fastest)}:${String(Math.floor((fastest % 1) * 60)).padStart(2, '0')}`;
  };

  return {
    totalBricksKilled: stats.bricks_broken || 0,
    gamesPlayed: stats.games_played || 0,
    highestCombo: stats.waves_completed || 0,
    totalScore: stats.high_score || 0,
    accountLevel: calculateLevel(stats.high_score || 0),
    currentStreak: calculateStreak(history),
    favoriteMode: 'Classic Survival',
    fastestClear: calculateFastestClear(history),
    isMock: false,
  };
};

const mockDownload = {
  version: 'v0.0.1-alpha',
  platform: 'Windows x64',
  fileSize: '28 MB',
  url: '',
  checksum: 'SHA256: 43d9...a1ee',
  isMock: true,
};

const unwrap = (response) => response.data;

const toNumber = (value) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
};

const pickFirstDefined = (...values) => values.find((value) => value !== undefined && value !== null);

const normalizeLeaderboardPayload = (payload) => {
  const rawEntries = Array.isArray(payload)
    ? payload
    : Array.isArray(payload?.entries)
      ? payload.entries
      : Array.isArray(payload?.leaderboard)
        ? payload.leaderboard
        : [];

  return rawEntries.map((entry, index) => ({
    rank: toNumber(entry.rank || index + 1),
    username: entry.username || entry.player || 'Unknown',
    userId: entry.user_id ?? entry.userId ?? null,
    score: toNumber(entry.high_score || entry.highScore || entry.score),
    bricksKilled: toNumber(entry.bricks_broken || entry.bricksKilled || entry.bricks),
    gamesPlayed: toNumber(
      pickFirstDefined(
        entry.games_played,
        entry.gamesPlayed,
        entry.total_games,
        entry.totalGames,
        entry.matches_played,
        entry.matchesPlayed
      )
    ),
    winRate: entry.win_rate ? `${Math.round(Number(entry.win_rate))}%` : '-',
    playtime: entry.playtime || '-',
  }));
};

export const gameService = {
  // Fetch player stats from backend: GET /api/stats/:userId
  getPlayerStats: async (userId) => {
    const numericUserId = Number(userId);
    if (!Number.isFinite(numericUserId) || numericUserId <= 0) {
      throw new Error('Missing or invalid user id for stats request');
    }

    try {
      const response = await apiClient.get(`/api/stats/${numericUserId}`);
      // Backend returns { stats: {...}, history: [...] } structure
      return normalizePlayerStats(response.data);
    } catch (error) {
      const message = error?.response?.data?.message || error?.message || 'Failed to fetch player stats';
      throw new Error(message);
    }
  },

  // Fetch leaderboard from backend: GET /api/leaderboard?period=all|weekly|daily
  getLeaderboard: async (period = 'all') => {
    try {
      const response = await apiClient.get('/api/leaderboard', {
        params: { period },
      });

      const entries = normalizeLeaderboardPayload(response.data);
      return {
        entries,
        isMock: false,
      };
    } catch (error) {
      const message = error?.response?.data?.message || error?.message || 'Failed to fetch leaderboard';
      throw new Error(message);
    }
  },

  // Fetch game download info from backend: GET /api/game/download
  getGameDownloadInfo: async () => {
    try {
      const response = await apiClient.get('/api/game/download');
      return { ...response.data, isMock: false };
    } catch (error) {
      const message = error?.response?.data?.message || error?.message || 'Failed to fetch download info';
      throw new Error(message);
    }
  },

  // Get global stats aggregated from all players
  getGlobalStats: async () => {
    try {
      const leaderboardResponse = await gameService.getLeaderboard('all');
      const entries = leaderboardResponse.entries || [];
      
      // Sum up bricks and games from all players
      const totalBricks = entries.reduce((sum, entry) => sum + (entry.bricksKilled || 0), 0);
      const totalGames = entries.reduce((sum, entry) => sum + (entry.gamesPlayed || 0), 0);
      
      return {
        totalBricksKilled: totalBricks,
        gamesPlayed: totalGames,
        isMock: leaderboardResponse.isMock,
      };
    } catch (error) {
      const message = error?.message || String(error) || 'Failed to fetch global stats';
      throw new Error(message);
    }
  },
};

export default gameService;