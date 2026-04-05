import { ref } from 'vue';
import { defineStore } from 'pinia';
import api from '../services/api';

const safeNumber = (value) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
};

const pickFirstDefined = (...values) => values.find((value) => value !== undefined && value !== null);

const normalizeEntries = (payload) => {
  const rawEntries = Array.isArray(payload)
    ? payload
    : Array.isArray(payload?.entries)
      ? payload.entries
      : Array.isArray(payload?.leaderboard)
        ? payload.leaderboard
        : [];

  return rawEntries
    .map((entry, index) => ({
      rank: safeNumber(entry.rank || index + 1),
      userId: entry.user_id ?? entry.userId ?? null,
      username: entry.username || entry.player || 'Unknown',
      highScore: safeNumber(entry.high_score || entry.highScore || entry.score),
      gamesPlayed: safeNumber(
        pickFirstDefined(
          entry.games_played,
          entry.gamesPlayed,
          entry.total_games,
          entry.totalGames,
          entry.matches_played,
          entry.matchesPlayed
        )
      ),
    }))
    .sort((a, b) => a.rank - b.rank)
    .slice(0, 10);
};

export const useLeaderboardStore = defineStore('leaderboard', () => {
  const entries = ref([]);
  const isLoading = ref(false);
  const error = ref('');

  const fetchLeaderboard = async () => {
    isLoading.value = true;
    error.value = '';

    try {
      const response = await api.getLeaderboard();
      entries.value = normalizeEntries(response);
    } catch (requestError) {
      entries.value = [];
      error.value = requestError?.message || 'Failed to load leaderboard.';
    } finally {
      isLoading.value = false;
    }
  };

  return {
    entries,
    isLoading,
    error,
    fetchLeaderboard,
  };
});

export default useLeaderboardStore;
