<template>
  <div class="spinner-wrap" :class="{ overlay }" role="status" aria-live="polite" aria-label="Loading">
    <span class="spinner"></span>
    <span v-if="label" class="label">{{ label }}</span>
  </div>
</template>

<script setup>
defineProps({
  label: {
    type: String,
    default: '',
  },
  overlay: {
    type: Boolean,
    default: false,
  },
});
</script>

<style scoped>
.spinner-wrap {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.6rem;
  color: var(--text-dim);
}

.spinner-wrap.overlay {
  width: 100%;
  min-height: 160px;
}

.spinner {
  width: 18px;
  height: 18px;
  border: 2px solid rgba(112, 181, 214, 0.35);
  border-top-color: var(--accent-strong);
  border-radius: 50%;
  animation: spin 0.7s linear infinite;
}

.label {
  letter-spacing: 0.03em;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
