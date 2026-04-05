<template>
  <section class="profile-view">
    <header class="panel panel-headline">
      <div>
        <p class="mono-label">Pilot Record</p>
        <h1>{{ displayName }} Profile</h1>
      </div>
      <div v-if="showRank" class="rank-chip">
        <span class="mono-label">Rank</span>
        <strong>{{ rankLabel }}</strong>
      </div>
    </header>

    <ErrorBanner v-if="statsStore.error" :message="statsStore.error" :show-retry="true" @retry="loadData" />

    <LoadingSpinner v-else-if="statsStore.isLoading" label="Syncing battle stats..." :overlay="true" />

    <template v-else>
      <section class="stats-grid">
        <StatCard label="Bricks Broken" :value="statsStore.stats.bricksBroken">
          <template #icon>▣</template>
        </StatCard>

        <StatCard label="Total Score" :value="statsStore.stats.totalScore">
          <template #icon>◎</template>
        </StatCard>

        <StatCard label="Games Played" :value="displayedGamesPlayed">
          <template #icon>◈</template>
        </StatCard>

        <StatCard label="Time Played" :value="timePlayedMinutes" :formatter="formatHoursMinutes">
          <template #icon>◷</template>
        </StatCard>
      </section>

      <article class="panel high-score-panel">
        <p class="mono-label">High Score</p>
        <p class="high-score">🏆 {{ statsStore.stats.highScore.toLocaleString() }}</p>
      </article>

      <article class="panel panel-body history-panel">
        <div class="history-head">
          <h2>Recent Runs</h2>
          <p class="mono-label">Sortable and paginated</p>
        </div>
        <GameHistoryTable :rows="statsStore.gameHistory" />
      </article>
    </template>
  </section>
</template>

<script setup>
import { computed, onMounted } from 'vue';
import { storeToRefs } from 'pinia';
import ErrorBanner from '../components/ErrorBanner.vue';
import GameHistoryTable from '../components/GameHistoryTable.vue';
import LoadingSpinner from '../components/LoadingSpinner.vue';
import StatCard from '../components/StatCard.vue';
import { useAuthStore } from '../stores/authStore';
import { useLeaderboardStore } from '../stores/leaderboardStore';
import { useStatsStore } from '../stores/statsStore';

const authStore = useAuthStore();
const statsStore = useStatsStore();
const leaderboardStore = useLeaderboardStore();

const { entries } = storeToRefs(leaderboardStore);

const displayName = computed(() => authStore.user?.username || 'Player');
const showRank = computed(() => {
  const username = authStore.user?.username?.trim().toLowerCase();
  return Boolean(username && username !== 'player');
});

const timePlayedMinutes = computed(() => Math.floor((statsStore.stats.timePlayedSeconds || 0) / 60));

const formatHoursMinutes = (minutes) => {
  const rounded = Math.round(minutes);
  const hours = Math.floor(rounded / 60);
  const mins = rounded % 60;
  return `${hours}h ${mins}m`;
};

const rankLabel = computed(() => {
  const foundEntry = entries.value.find((entry) => {
    if (authStore.userId && entry.userId) {
      return Number(entry.userId) === Number(authStore.userId);
    }
    return entry.username === authStore.user?.username;
  });

  return foundEntry ? `#${foundEntry.rank}` : 'Unranked';
});

const displayedGamesPlayed = computed(() => {
  const foundEntry = entries.value.find((entry) => {
    if (authStore.userId && entry.userId) {
      return Number(entry.userId) === Number(authStore.userId);
    }
    return entry.username === authStore.user?.username;
  });

  // Prefer user-specific stats endpoint first; fallback to leaderboard only if needed.
  return statsStore.stats.gamesPlayed ?? foundEntry?.gamesPlayed ?? 0;
});

const loadData = async () => {
  if (!authStore.userId) {
    return;
  }

  await Promise.all([
    statsStore.fetchStats(authStore.userId),
    leaderboardStore.fetchLeaderboard(),
  ]);
};

onMounted(() => {
  loadData();
});
</script>

<style scoped>
.profile-view {
  display: grid;
  gap: 1rem;
}

.panel-headline {
  padding: 1rem 1.2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.rank-chip {
  text-align: right;
  border-radius: var(--radius-sm);
  border: 1px solid rgba(46, 98, 127, 0.7);
  background: rgba(6, 29, 42, 0.9);
  padding: 0.5rem 0.8rem;
}

.rank-chip strong {
  color: var(--accent-strong);
  font-size: 1.2rem;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 0.8rem;
}

.high-score-panel {
  padding: 1rem 1.2rem;
}

.high-score {
  margin-top: 0.4rem;
  font-size: clamp(1.2rem, 4vw, 2.1rem);
  color: #ffe6a3;
  text-shadow: 0 0 18px rgba(255, 214, 110, 0.25);
  font-weight: 800;
}

.history-panel {
  display: grid;
  gap: 0.8rem;
}

.history-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

@media (max-width: 980px) {
  .stats-grid {
    grid-template-columns: 1fr 1fr;
  }
}

@media (max-width: 640px) {
  .panel-headline {
    flex-direction: column;
    align-items: flex-start;
    gap: 0.8rem;
  }

  .rank-chip {
    text-align: left;
  }

  .stats-grid {
    grid-template-columns: 1fr;
  }
}
</style>
