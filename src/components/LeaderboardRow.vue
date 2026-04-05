<template>
  <tr :class="['leaderboard-row', { current: isCurrentUser }]">
    <td class="rank">#{{ rank }}</td>
    <td>
      <span class="username">{{ entry.username }}</span>
      <span v-if="isCurrentUser" class="tag">you</span>
    </td>
    <td>{{ entry.highScore.toLocaleString() }}</td>
    <td>{{ entry.gamesPlayed.toLocaleString() }}</td>
  </tr>
</template>

<script setup>
defineProps({
  entry: {
    type: Object,
    required: true,
  },
  rank: {
    type: Number,
    required: true,
  },
  isCurrentUser: {
    type: Boolean,
    default: false,
  },
});
</script>

<style scoped>
.leaderboard-row {
  background: rgba(10, 22, 39, 0.7);
  transition: background-color 0.2s ease;
  padding: 0.75rem 1rem;
}

.leaderboard-row:hover {
  background: rgba(14, 34, 58, 0.95);
}

.leaderboard-row.current {
  background: linear-gradient(90deg, rgba(15, 78, 90, 0.35), rgba(10, 35, 58, 0.85));
}

.rank {
  color: var(--text-soft);
}

.username {
  font-weight: 600;
}

.tag {
  margin-left: 0.45rem;
  color: #031622;
  background: var(--accent);
  border-radius: 999px;
  padding: 0.1rem 0.45rem;
  font-size: 0.72rem;
  text-transform: uppercase;
  font-weight: 700;
}
</style>
