<template>
  <section>
    <div class="table-wrap">
      <table class="history-table">
        <thead>
          <tr>
            <th>
              <button class="th-btn" type="button" @click="setSort('playedAt')">
                Date {{ sortIndicator('playedAt') }}
              </button>
            </th>
            <th>
              <button class="th-btn" type="button" @click="setSort('score')">
                Score {{ sortIndicator('score') }}
              </button>
            </th>
            <th>Bricks</th>
            <th>Waves</th>
            <th>Time</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="row in paginatedRows" :key="row.id">
            <td>{{ formatDate(row.playedAt) }}</td>
            <td>{{ row.score.toLocaleString() }}</td>
            <td>{{ row.bricks.toLocaleString() }}</td>
            <td>{{ row.waves }}</td>
            <td>{{ formatTime(row.timeSeconds) }}</td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="pager" v-if="totalPages > 1">
      <button class="btn" type="button" @click="goToPage(page - 1)" :disabled="page === 1">Prev</button>
      <span>Page {{ page }} / {{ totalPages }}</span>
      <button class="btn" type="button" @click="goToPage(page + 1)" :disabled="page === totalPages">Next</button>
    </div>
  </section>
</template>

<script setup>
import { computed, ref, watch } from 'vue';

const props = defineProps({
  rows: {
    type: Array,
    default: () => [],
  },
  pageSize: {
    type: Number,
    default: 8,
  },
});

const sortBy = ref('playedAt');
const sortDirection = ref('desc');
const page = ref(1);

const sortedRows = computed(() => {
  const copy = [...props.rows];

  copy.sort((a, b) => {
    const factor = sortDirection.value === 'asc' ? 1 : -1;

    if (sortBy.value === 'playedAt') {
      return (new Date(a.playedAt).getTime() - new Date(b.playedAt).getTime()) * factor;
    }

    return ((a[sortBy.value] || 0) - (b[sortBy.value] || 0)) * factor;
  });

  return copy;
});

const totalPages = computed(() => Math.max(1, Math.ceil(sortedRows.value.length / props.pageSize)));

const paginatedRows = computed(() => {
  const start = (page.value - 1) * props.pageSize;
  return sortedRows.value.slice(start, start + props.pageSize);
});

const setSort = (field) => {
  if (sortBy.value === field) {
    sortDirection.value = sortDirection.value === 'asc' ? 'desc' : 'asc';
    return;
  }

  sortBy.value = field;
  sortDirection.value = 'desc';
};

const sortIndicator = (field) => {
  if (sortBy.value !== field) {
    return '';
  }
  return sortDirection.value === 'asc' ? '↑' : '↓';
};

const goToPage = (targetPage) => {
  if (targetPage < 1 || targetPage > totalPages.value) {
    return;
  }
  page.value = targetPage;
};

const formatDate = (value) => {
  return new Date(value).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

const formatTime = (seconds) => {
  const totalSeconds = Number(seconds) || 0;
  const minutes = Math.floor(totalSeconds / 60);
  const remSeconds = totalSeconds % 60;
  return `${minutes}m ${remSeconds}s`;
};

watch(
  () => props.rows,
  () => {
    page.value = 1;
  }
);
</script>

<style scoped>
.table-wrap {
  overflow: auto;
  border-radius: var(--radius-sm);
  border: 1px solid rgba(45, 88, 120, 0.7);
}

.history-table {
  width: 100%;
  border-collapse: collapse;
  min-width: 640px;
}

.history-table th,
.history-table td {
  text-align: left;
  padding: 0.72rem 0.8rem;
  border-bottom: 1px solid rgba(35, 74, 105, 0.5);
}

.history-table tbody tr:nth-child(odd) {
  background: rgba(10, 22, 39, 0.52);
}

.history-table tbody tr:nth-child(even) {
  background: rgba(11, 25, 44, 0.72);
}

.th-btn {
  all: unset;
  cursor: pointer;
  color: var(--text-soft);
  text-transform: uppercase;
  font-size: 0.74rem;
  letter-spacing: 0.06em;
}

.pager {
  margin-top: 0.8rem;
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 0.6rem;
}
</style>
