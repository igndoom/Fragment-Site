<template>
  <header class="app-nav-wrap">
    <nav class="app-nav page-wrap">
      <div class="brand-block">
        <div class="brand-mark">FR</div>
        <div>
          <p class="brand-title">Fragment</p>
          <p class="brand-subtitle">yeah its the game</p>
        </div>
      </div>

      <button
        class="btn nav-toggle"
        type="button"
        @click="menuOpen = !menuOpen"
        aria-label="Toggle navigation"
      >
        {{ menuOpen ? 'Close' : 'Menu' }}
      </button>

      <div class="nav-actions" :class="{ open: menuOpen }">
        <RouterLink class="nav-link" to="/dashboard" @click="menuOpen = false">Dashboard</RouterLink>
        <RouterLink class="nav-link" to="/leaderboard" @click="menuOpen = false">Leaderboard</RouterLink>
        <RouterLink class="nav-link" to="/saves" @click="menuOpen = false">Saves</RouterLink>
        <RouterLink class="nav-link" to="/profile" @click="menuOpen = false">Profile</RouterLink>
        <RouterLink v-if="isAdmin" class="nav-link" to="/admin" @click="menuOpen = false">Admin</RouterLink>
        <button class="btn btn-danger" type="button" @click="onLogout">Logout</button>
      </div>
    </nav>
  </header>
</template>

<script setup>
import { computed, ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../stores/authStore';

const menuOpen = ref(false);
const router = useRouter();
const authStore = useAuthStore();

const isAdmin = computed(() => authStore.isAdmin);

const onLogout = () => {
  menuOpen.value = false;
  authStore.logout();
  router.push('/login');
};
</script>

<style scoped>
.app-nav-wrap {
  position: sticky;
  top: 0;
  z-index: 40;
  padding-top: 0.55rem;
}

.app-nav {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 0.8rem 1.5rem;
  border: 1px solid var(--line-soft);
  border-radius: 14px;
  background: rgba(5, 14, 27, 0.9);
  backdrop-filter: blur(8px);
}

.brand-block {
  display: flex;
  align-items: center;
  gap: 0.8rem;
}

.brand-mark {
  width: 34px;
  height: 34px;
  border-radius: 10px;
  display: grid;
  place-items: center;
  font-weight: 800;
  font-size: 0.85rem;
  color: #082335;
  background: linear-gradient(135deg, var(--accent), #9df6ff);
}

.brand-title {
  color: var(--text-main);
  font-weight: 700;
  letter-spacing: 0.04em;
}

.brand-subtitle {
  color: var(--text-soft);
  font-size: 0.74rem;
}

.nav-actions {
  display: flex;
  align-items: center;
  gap: 0.45rem;
}

.nav-link {
  padding: 0.55rem 0.8rem;
  border-radius: 999px;
  border: 1px solid transparent;
  color: var(--text-dim);
}

.nav-link.router-link-active {
  border-color: var(--line-strong);
  color: var(--accent-strong);
  background: rgba(6, 27, 42, 0.75);
}

.nav-toggle {
  display: none;
}

@media (max-width: 980px) {
  .app-nav {
    flex-wrap: wrap;
  }

  .nav-toggle {
    display: inline-block;
  }

  .nav-actions {
    width: 100%;
    display: none;
    padding-top: 0.55rem;
    border-top: 1px solid rgba(42, 76, 109, 0.42);
    flex-wrap: wrap;
  }

  .nav-actions.open {
    display: flex;
  }

  .nav-link,
  .nav-actions .btn {
    width: 100%;
    text-align: center;
    justify-content: center;
  }
}
</style>