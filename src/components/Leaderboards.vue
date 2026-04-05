<template>
  <section class="panel">
    <header class="panel-head leaderboard-head">
      <div>
        <p class="mono-label">Global Leaderboards</p>
        <h1>Top Fragment Players</h1>
      </div>
      <div class="pill-tabs">
        <button
          v-for="option in periodOptions"
          :key="option.value"
          class="pill"
          :class="{ active: option.value === period }"
          type="button"
          @click="setPeriod(option.value)"
        >
          {{ option.label }}
        </button>
      </div>
    </header>

    <div class="panel-body">
      <div class="toolbar">
        <input
          v-model="query"
          class="input"
          type="search"
          placeholder="Filter by username..."
          aria-label="Filter leaderboard by username"
        />
      </div>

      <div v-if="isMock" class="info-strip">Showing mock leaderboard data until backend endpoint is ready.</div>
      <div v-if="error" class="error-strip">{{ error }}</div>

      <div v-if="isLoading" class="state-block">Loading leaderboard...</div>
      <div v-else-if="filteredEntries.length === 0" class="state-block">No leaderboard entries found.</div>

      <div v-else class="table-wrap" role="region" aria-label="Leaderboard table">
        <table class="leaderboard-table">
          <thead>
            <tr>
              <th>Rank</th>
              <th>Player</th>
              <th>Score</th>
              <th>Total Bricks Killed</th>
              <th>Win Rate</th>
              <th>Playtime</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="entry in filteredEntries" :key="`${period}-${entry.rank}-${entry.username}`">
              <td>#{{ entry.rank }}</td>
              <td>{{ entry.username }}</td>
              <td>{{ entry.score.toLocaleString() }}</td>
              <td>{{ entry.bricksKilled.toLocaleString() }}</td>
              <td>{{ entry.winRate }}</td>
              <td>{{ entry.playtime }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </section>
</template>

<script>
import { computed, onMounted, ref } from 'vue';
import gameService from '../services/gameService';

export default {
  name: 'Leaderboards',
  setup() {
    const entries = ref([]);
    const isLoading = ref(false);
    const error = ref('');
    const period = ref('all');
    const isMock = ref(false);
    const query = ref('');

    const periodOptions = [
      { label: 'All Time', value: 'all' },
      { label: 'Weekly', value: 'weekly' },
      { label: 'Daily', value: 'daily' },
    ];

    const filteredEntries = computed(() => {
      const term = query.value.trim().toLowerCase();
      if (!term) return entries.value;
      return entries.value.filter((entry) => entry.username.toLowerCase().includes(term));
    });

    const loadLeaderboard = async () => {
      isLoading.value = true;
      error.value = '';
      try {
        const response = await gameService.getLeaderboard(period.value);
        entries.value = response.entries || [];
        isMock.value = Boolean(response.isMock);
      } catch {
        entries.value = [];
        error.value = 'Failed to load leaderboard data.';
      } finally {
        isLoading.value = false;
      }
    };

    const setPeriod = (newPeriod) => {
      period.value = newPeriod;
      loadLeaderboard();
    };

    onMounted(loadLeaderboard);

    return {
      entries,
      period,
      periodOptions,
      query,
      filteredEntries,
      isLoading,
      error,
      isMock,
      setPeriod,
    };
  },
};
</script>

<style scoped>
.leaderboard-head {
  align-items: flex-start;
}

.toolbar {
  margin-bottom: 0.75rem;
}

.table-wrap {
  overflow: auto;
  border: 1px solid rgba(43, 80, 112, 0.7);
  border-radius: 10px;
}

.leaderboard-table {
  width: 100%;
  border-collapse: collapse;
  min-width: 780px;
}

.leaderboard-table th,
.leaderboard-table td {
  padding: 0.72rem 0.8rem;
  text-align: left;
  border-bottom: 1px solid rgba(39, 73, 105, 0.5);
}

.leaderboard-table th {
  color: var(--text-soft);
  text-transform: uppercase;
  letter-spacing: 0.06em;
  font-size: 0.75rem;
}

.leaderboard-table tbody tr {
  background: rgba(9, 19, 36, 0.65);
}

.leaderboard-table tbody tr:hover {
  background: rgba(15, 35, 62, 0.92);
}

.state-block {
  border: 1px dashed rgba(61, 101, 137, 0.6);
  border-radius: 10px;
  padding: 1.4rem;
  color: var(--text-dim);
  text-align: center;
}
</style>