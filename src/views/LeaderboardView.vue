<template>
  <section class="leaderboard-view panel panel-body">
    <header class="view-head">
      <div>
        <p class="mono-label">Global Board</p>
        <h1>Top 10 High Scores</h1>
      </div>
    </header>

    <ErrorBanner v-if="leaderboardStore.error" :message="leaderboardStore.error" :show-retry="true" @retry="loadLeaderboard" />

    <LoadingSpinner v-else-if="leaderboardStore.isLoading" label="Loading leaderboard..." :overlay="true" />

    <div v-else class="table-wrap" role="region" aria-label="Leaderboard table">
      <table class="leaderboard-table">
        <thead>
          <tr>
            <th>Rank</th>
            <th>Player</th>
            <th>High Score</th>
            <th>Games Played</th>
          </tr>
        </thead>
        <tbody>
          <LeaderboardRow
            v-for="entry in leaderboardStore.entries"
            :key="`${entry.rank}-${entry.userId || entry.username}`"
            :entry="entry"
            :rank="entry.rank"
            :is-current-user="isCurrentUser(entry)"
          />
        </tbody>
      </table>
    </div>
  </section>
</template>

<script setup>
import { onMounted, onUnmounted } from 'vue';
import ErrorBanner from '../components/ErrorBanner.vue';
import LeaderboardRow from '../components/LeaderboardRow.vue';
import LoadingSpinner from '../components/LoadingSpinner.vue';
import { useAuthStore } from '../stores/authStore';
import { useLeaderboardStore } from '../stores/leaderboardStore';

const leaderboardStore = useLeaderboardStore();
const authStore = useAuthStore();

let refreshTimer = null;

const loadLeaderboard = async () => {
  await leaderboardStore.fetchLeaderboard();
};

const isCurrentUser = (entry) => {
  if (!authStore.isAuthenticated) {
    return false;
  }

  if (authStore.userId && entry.userId) {
    return Number(authStore.userId) === Number(entry.userId);
  }

  return entry.username === authStore.user?.username;
};

onMounted(async () => {
  await loadLeaderboard();

  refreshTimer = window.setInterval(() => {
    loadLeaderboard();
  }, 60000);
});

onUnmounted(() => {
  if (refreshTimer) {
    clearInterval(refreshTimer);
  }
});
</script>

<style scoped>
.leaderboard-view {
  display: grid;
  gap: 0.9rem;
}

.view-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.7rem;
}

.table-wrap {
  overflow: auto;
  border: 1px solid rgba(43, 80, 112, 0.7);
  border-radius: 10px;
}

.leaderboard-table {
  width: 100%;
  min-width: 620px;
  border-collapse: collapse;
}

.leaderboard-table th,
.leaderboard-table td {
  text-align: left;
  padding: 0.72rem 0.8rem;
  border-bottom: 1px solid rgba(39, 73, 105, 0.5);
}

.leaderboard-table th {
  color: var(--text-soft);
  text-transform: uppercase;
  letter-spacing: 0.06em;
  font-size: 0.75rem;
}

@media (max-width: 680px) {
  .view-head {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>
