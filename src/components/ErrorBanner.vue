<template>
  <div class="error-banner" role="alert">
    <span>{{ message }}</span>
    <button v-if="showRetry" class="btn" type="button" @click="$emit('retry')">Retry</button>
  </div>
</template>

<script setup>
defineProps({
  message: {
    type: String,
    default: 'Something went wrong.',
  },
  showRetry: {
    type: Boolean,
    default: false,
  },
});

defineEmits(['retry']);
</script>

<style scoped>
.error-banner {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.9rem;
  padding: 0.8rem 1rem;
  border-radius: var(--radius-sm);
  border: 1px solid #ad3b58;
  background: rgba(110, 30, 50, 0.34);
  color: #ffbdd0;
}
</style>
