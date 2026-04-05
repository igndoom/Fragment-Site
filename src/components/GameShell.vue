<template>
  <div>
    <AppNav />
    <main class="page-wrap">
      <RouterView />
    </main>
  </div>
</template>

<script>
import AppNav from './AppNav.vue';

export default {
  name: 'GameShell',
  components: {
    AppNav,
  },
};
</script>