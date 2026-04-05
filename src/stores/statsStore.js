import { ref } from 'vue';
import { defineStore } from 'pinia';
import api from '../services/api';

const safeNumber = (value) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
};

const pickFirstDefined = (...values) => values.find((value) => value !== undefined && value !== null);

const normalizeStats = (payload = {}) => {
  const lifetime = payload.lifetime || payload.stats || payload;
  const rawHistory = payload.top_games || payload.topGames || payload.game_history || payload.history || [];

  const gameHistory = Array.isArray(rawHistory)
    ? rawHistory.map((game, index) => ({
        id: game.id || game.game_id || `${index}-${game.played_at || game.playedAt || Date.now()}`,
        score: safeNumber(game.score),
        bricks: safeNumber(game.bricks || game.bricks_broken || game.bricksKilled),
        waves: safeNumber(game.waves || game.wave_count),
        timeSeconds: safeNumber(game.time_seconds || game.timePlayedSeconds || game.time || 0),
        playedAt: game.played_at || game.playedAt || new Date().toISOString(),
      }))
    : [];

  return {
    stats: {
      bricksBroken: safeNumber(
        pickFirstDefined(lifetime.bricks_broken, lifetime.totalBricksKilled, lifetime.bricksBroken)
      ),
      totalScore: safeNumber(
        pickFirstDefined(lifetime.total_score, lifetime.totalScore, lifetime.score_total, lifetime.scoreTotal)
      ),
      gamesPlayed: safeNumber(
        pickFirstDefined(
          lifetime.games_played,
          lifetime.gamesPlayed,
          lifetime.total_games,
          lifetime.totalGames,
          lifetime.matches_played,
          lifetime.matchesPlayed
        )
      ),
      timePlayedSeconds: safeNumber(
        pickFirstDefined(
          lifetime.time_played_seconds,
          lifetime.timePlayedSeconds,
          lifetime.time_played,
          lifetime.timePlayed,
          0
        )
      ),
      highScore: safeNumber(
        pickFirstDefined(
          lifetime.high_score,
          lifetime.highScore,
          lifetime.best_score,
          lifetime.bestScore,
          Math.max(0, ...gameHistory.map((game) => safeNumber(game.score)))
        )
      ),
    },
    gameHistory,
  };
};

export const useStatsStore = defineStore('stats', () => {
  const stats = ref({
    bricksBroken: 0,
    totalScore: 0,
    gamesPlayed: 0,
    timePlayedSeconds: 0,
    highScore: 0,
  });
  const gameHistory = ref([]);
  const isLoading = ref(false);
  const error = ref('');

  const fetchStats = async (userId) => {
    if (!userId) {
      error.value = 'Missing user id for stats request.';
      return;
    }

    isLoading.value = true;
    error.value = '';

    try {
      const response = await api.getUserStats(userId);
      const normalized = normalizeStats(response);
      stats.value = normalized.stats;
      gameHistory.value = normalized.gameHistory;
    } catch (requestError) {
      stats.value = {
        bricksBroken: 0,
        totalScore: 0,
        gamesPlayed: 0,
        timePlayedSeconds: 0,
        highScore: 0,
      };
      gameHistory.value = [];
      error.value = requestError?.message || 'Failed to load player stats.';
    } finally {
      isLoading.value = false;
    }
  };

  return {
    stats,
    gameHistory,
    isLoading,
    error,
    fetchStats,
  };
});

export default useStatsStore;
