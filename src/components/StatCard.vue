<template>
  <article class="stat-card">
    <div class="stat-head">
      <div class="icon-wrap">
        <slot name="icon" />
      </div>
      <p class="mono-label">{{ label }}</p>
    </div>
    <p class="stat-value">{{ displayValue }}</p>
  </article>
</template>

<script setup>
import { computed, onMounted, ref, watch } from 'vue';

const props = defineProps({
  label: {
    type: String,
    required: true,
  },
  value: {
    type: Number,
    default: 0,
  },
  duration: {
    type: Number,
    default: 850,
  },
  formatter: {
    type: Function,
    default: null,
  },
});

const animatedValue = ref(0);

const formatNumber = (value) => Math.round(value).toLocaleString();

const displayValue = computed(() => {
  if (props.formatter) {
    return props.formatter(animatedValue.value);
  }
  return formatNumber(animatedValue.value);
});

const animateTo = (target) => {
  const startValue = animatedValue.value;
  const startTime = performance.now();

  const tick = (timestamp) => {
    const elapsed = timestamp - startTime;
    const progress = Math.min(elapsed / props.duration, 1);

    animatedValue.value = startValue + (target - startValue) * progress;

    if (progress < 1) {
      requestAnimationFrame(tick);
    }
  };

  requestAnimationFrame(tick);
};

watch(
  () => props.value,
  (nextValue) => {
    animateTo(nextValue);
  }
);

onMounted(() => {
  animateTo(props.value);
});
</script>

<style scoped>
.stat-card {
  border: 1px solid rgba(49, 93, 128, 0.72);
  border-radius: var(--radius-md);
  background: linear-gradient(180deg, rgba(10, 26, 46, 0.9), rgba(7, 18, 33, 0.93));
  padding: 1rem;
  min-height: 120px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  transition: transform 0.2s ease, border-color 0.2s ease;
}

.stat-card:hover {
  transform: translateY(-2px);
  border-color: var(--accent);
}

.stat-head {
  display: flex;
  align-items: center;
  gap: 0.6rem;
}

.icon-wrap {
  width: 30px;
  height: 30px;
  border-radius: 8px;
  display: grid;
  place-items: center;
  color: var(--accent-strong);
  background: rgba(10, 66, 84, 0.28);
  border: 1px solid rgba(30, 124, 154, 0.44);
}

.stat-value {
  font-size: clamp(1.25rem, 3vw, 2rem);
  color: var(--text-main);
  font-weight: 700;
}
</style>
