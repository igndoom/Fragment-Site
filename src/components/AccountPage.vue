<template>
  <section class="account-layout">
    <article class="panel">
      <header class="panel-head">
        <div>
          <p class="mono-label">Account</p>
          <h1>Profile</h1>
        </div>
      </header>
      <div class="panel-body">
        <div class="profile-block">
          <p class="mono-label">Username</p>
          <p class="value">{{ user?.username || 'Unknown' }}</p>
        </div>
        <div class="profile-block">
          <p class="mono-label">Session</p>
          <p class="value">Authenticated</p>
        </div>
        <div class="profile-block">
          <p class="mono-label">Storage</p>
          <p class="value">JWT in localStorage</p>
        </div>
      </div>
    </article>

    <article class="panel">
      <header class="panel-head">
        <h2>Account Notes</h2>
      </header>
      <div class="panel-body">
        <ul class="notes">
          <li>Profile editing does not exist yet.</li>
          <li>To change passwords, ask doom.</li>
        </ul>
      </div>
    </article>
  </section>
</template>

<script>
import { computed } from 'vue';
import { useAuthStore } from '../stores/authStore';

export default {
  name: 'AccountPage',
  setup() {
    const authStore = useAuthStore();
    const user = computed(() => authStore.currentUser);

    return {
      user,
    };
  },
};
</script>

<style scoped>
.account-layout {
  display: grid;
  gap: 1rem;
  grid-template-columns: 1.4fr 1fr;
}

.profile-block + .profile-block {
  margin-top: 0.85rem;
}

.value {
  color: var(--accent-strong);
  font-weight: 700;
  margin-top: 0.35rem;
}

.notes {
  list-style: none;
  display: grid;
  gap: 0.65rem;
}

.notes li {
  border: 1px solid rgba(50, 88, 123, 0.7);
  border-radius: 10px;
  background: rgba(8, 20, 36, 0.75);
  padding: 0.7rem;
  color: var(--text-dim);
}

@media (max-width: 980px) {
  .account-layout {
    grid-template-columns: 1fr;
  }
}
</style>