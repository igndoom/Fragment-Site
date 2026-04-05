<template>
  <section class="dashboard-grid">
    <article class="panel">
      <header class="panel-head">
        <div>
          <p class="mono-label">Player</p>
          <h1 class="title">Welcome back, <span>{{ username }}</span></h1>
        </div>
        <!-- <p class="mono-label">Account Level {{ stats.accountLevel }}</p> -->
      </header>
      <!-- <div class="panel-body">
        <div v-if="apiError" class="error-strip">
          {{ apiError }}
        </div>
        <div v-else-if="stats.isMock" class="info-strip">
          Showing mock data. Connect to backend for live stats.
        </div>
        <div class="stats-grid">
          <div class="stat-card" v-for="item in statCards" :key="item.label">
            <p class="mono-label">{{ item.label }}</p>
            <p class="stat-value">{{ item.value }}</p>
          </div>
        </div>
      </div> -->
    </article>

    <article class="panel">
      <header class="panel-head">
        <h2>Performance Stats</h2>
      </header>
      <div class="panel-body">
        <div class="fun-grid">
          <div class="fun-item">
            <p class="mono-label">Current Streak</p>
            <p>{{ stats.currentStreak }} wins</p>
          </div>
          <div class="fun-item">
            <p class="mono-label">Fastest Clear (first boss kill)</p>
            <p>{{ stats.fastestClear }}</p>
          </div>
          <div class="fun-item">
            <p class="mono-label">Total Saves</p>
            <p>{{ saveCount }}</p>
          </div>
        </div>
      </div>
    </article>

    <!-- <article class="panel download-card">
      <header class="panel-head">
        <div>
          <p class="mono-label">Game Client</p>
          <h2>Download Fragment</h2>
        </div>
        <span class="pill platform-pill">{{ download.platform }}</span>
      </header>
      <div class="panel-body">
        <div v-if="download.isMock" class="info-strip">
          download button still unavailable
        </div>
        <div class="download-meta">
          <p><span class="mono-label">Version</span> {{ download.version }}</p>
          <p><span class="mono-label">Size</span> {{ download.fileSize }}</p>
          <p><span class="mono-label">Checksum</span> {{ download.checksum }}</p>
        </div>
        <a v-if="download.url" :href="download.url" class="btn btn-accent cta" download>
          Download Game Client
        </a>
        <p v-else class="error-strip">
          Game download URL is not configured yet. Ask backend to return a `url` field.
        </p>
      </div>
    </article> -->
  </section>
</template>

<script>
import { computed, onMounted, ref } from 'vue';
import { useAuthStore } from '../stores/authStore';
import saveService from '../services/saveService';
import gameService from '../services/gameService';

export default {
  name: 'Dashboard',
  setup() {
    const authStore = useAuthStore();
    const stats = ref({
      totalBricksKilled: 0,
      gamesPlayed: 0,
      highestCombo: 0,
      totalScore: 0,
      accountLevel: 1,
      currentStreak: 0,
      favoriteMode: '-',
      fastestClear: '-',
      isMock: false,
    });
    const globalStats = ref({
      totalBricksKilled: 0,
      gamesPlayed: 0,
      isMock: false,
    });
    const download = ref({
      version: '-',
      platform: '-',
      fileSize: '-',
      url: '',
      checksum: '-',
      isMock: false,
    });
    const saveCount = ref(0);
    const apiError = ref('');

    const username = computed(() => authStore.currentUser?.username || 'Player');

    const statCards = computed(() => [
      { label: 'Total Bricks Killed', value: globalStats.value.totalBricksKilled.toLocaleString() },
      { label: 'Games Played', value: globalStats.value.gamesPlayed.toLocaleString() },
      { label: 'Highest Combo', value: `x${stats.value.highestCombo}` },
      { label: 'Total Score', value: stats.value.totalScore.toLocaleString() },
      { label: 'Account Level', value: stats.value.accountLevel },
    ]);

    const loadData = async () => {
      apiError.value = '';

      const results = await Promise.allSettled([
        gameService.getPlayerStats(authStore.userId),
        gameService.getGameDownloadInfo(),
        gameService.getGlobalStats(),
      ]);

      const [statsResult, downloadResult, globalStatsResult] = results;
      const failures = [];

      if (statsResult.status === 'fulfilled') {
        stats.value = statsResult.value;
      } else {
        failures.push(`player stats: ${statsResult.reason?.message || 'request failed'}`);
      }

      if (downloadResult.status === 'fulfilled') {
        download.value = downloadResult.value;
      } else {
        failures.push(`download info: ${downloadResult.reason?.message || 'request failed'}`);
      }

      if (globalStatsResult.status === 'fulfilled') {
        globalStats.value = globalStatsResult.value;
      } else {
        failures.push(`global stats: ${globalStatsResult.reason?.message || 'request failed'}`);
      }

      if (failures.length > 0) {
        apiError.value = `Some dashboard data failed to load (${failures.join(' | ')})`;
      }

      try {
        const savesResponse = await saveService.getSaves();
        const saves = Array.isArray(savesResponse) ? savesResponse : savesResponse.saves || [];
        saveCount.value = saves.length;
      } catch (error) {
        saveCount.value = 0;
      }
    };

    onMounted(loadData);

    return {
      username,
      stats,
      download,
      statCards,
      saveCount,
      apiError,
    };
  },
};
</script>

<style scoped>
.dashboard-grid {
  display: grid;
  gap: 1.15rem;
}

.title {
  font-size: clamp(1.15rem, 1.6vw, 1.6rem);
}

.title span {
  color: var(--accent-strong);
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 0.75rem;
}

.stat-card {
  background: rgba(7, 22, 42, 0.84);
  border: 1px solid rgba(48, 85, 122, 0.6);
  border-radius: 10px;
  padding: 0.9rem;
  transition: transform 0.16s ease, border-color 0.2s ease;
}

.stat-card:hover {
  transform: translateY(-2px);
  border-color: var(--accent);
}

.stat-value {
  margin-top: 0.45rem;
  font-weight: 700;
  color: var(--accent-strong);
}

.fun-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 0.75rem;
}

.fun-item {
  padding: 0.9rem;
  border-radius: 10px;
  border: 1px solid rgba(42, 76, 109, 0.7);
  background: rgba(9, 23, 39, 0.75);
}

.fun-item p:last-child {
  margin-top: 0.35rem;
  color: var(--text-main);
  font-weight: 600;
}

.download-card {
  border-color: rgba(14, 173, 165, 0.45);
}

.platform-pill {
  border-color: rgba(18, 245, 232, 0.5);
  color: var(--accent-strong);
}

.download-meta {
  display: grid;
  gap: 0.45rem;
  margin-bottom: 0.95rem;
}

.download-meta p {
  color: var(--text-main);
}

.cta {
  width: fit-content;
}

@media (max-width: 1200px) {
  .stats-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  .fun-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 780px) {
  .stats-grid,
  .fun-grid {
    grid-template-columns: 1fr;
  }

  .cta {
    width: 100%;
    text-align: center;
  }
}
</style>