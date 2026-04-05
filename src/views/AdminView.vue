<template>
  <section class="admin-view">
    <header class="panel panel-headline">
      <div>
        <p class="mono-label">Control Center</p>
        <h1>Admin Panel</h1>
        <p class="admin-subtitle">Logged in as {{ authStore.user?.username || 'Admin' }}</p>
      </div>

      <div class="admin-badge">
        <span class="mono-label">Role</span>
        <strong>admin</strong>
      </div>
    </header>

    <ErrorBanner
      v-if="adminStore.error"
      :message="adminStore.error"
      :show-retry="true"
      @retry="loadAdminData"
    />

    <LoadingSpinner v-else-if="adminStore.isLoading" label="Loading admin controls..." :overlay="true" />

    <template v-else>
      <section class="summary-grid">
        <article class="panel summary-card">
          <p class="mono-label">Users</p>
          <strong>{{ adminStore.users.length }}</strong>
        </article>

        <article class="panel summary-card">
          <p class="mono-label">Records</p>
          <strong>{{ adminStore.records.length }}</strong>
        </article>
      </section>

      <div v-if="statusMessage" :class="['info-strip', statusTone === 'error' ? 'error-strip' : 'success-strip']">
        {{ statusMessage }}
      </div>

      <article class="panel panel-body section-card">
        <div class="section-head">
          <div>
            <p class="mono-label">Users</p>
            <h2>Manage Accounts</h2>
          </div>
          <p class="section-note">Deleting a user also removes their records.</p>
        </div>

        <div class="table-wrap" role="region" aria-label="User management table">
          <table class="admin-table">
            <thead>
              <tr>
                <th>User</th>
                <th>Role</th>
                <th>Created</th>
                <th>Last Active</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="user in adminStore.users"
                :key="user.id"
                :class="{ current: Number(user.id) === Number(authStore.userId) }"
              >
                <td>
                  <strong>{{ user.username }}</strong>
                  <span v-if="Number(user.id) === Number(authStore.userId)" class="current-tag">you</span>
                </td>
                <td>
                  <span class="role-pill" :class="user.role">{{ user.role }}</span>
                </td>
                <td>{{ formatDate(user.createdAt) }}</td>
                <td>{{ formatDate(user.lastActiveAt) }}</td>
                <td>
                  <button
                    class="btn btn-danger btn-small"
                    type="button"
                    :disabled="pendingDeletion === `user:${user.id}`"
                    @click="handleDeleteUser(user)"
                  >
                    {{ pendingDeletion === `user:${user.id}` ? 'Deleting...' : 'Delete' }}
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </article>

      <article class="panel panel-body section-card">
        <div class="section-head">
          <div>
            <p class="mono-label">Records</p>
            <h2>Manage Game Records</h2>
          </div>
          <p class="section-note">These are the stat submission records that feed profile and leaderboard views.</p>
        </div>

        <div class="table-wrap" role="region" aria-label="Record management table">
          <table class="admin-table records-table">
            <thead>
              <tr>
                <th>Player</th>
                <th>Score</th>
                <th>Bricks</th>
                <th>Waves</th>
                <th>Time</th>
                <th>Created</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="record in adminStore.records" :key="record.id">
                <td><strong>{{ record.username }}</strong></td>
                <td>{{ record.score.toLocaleString() }}</td>
                <td>{{ record.bricks.toLocaleString() }}</td>
                <td>{{ record.waves }}</td>
                <td>{{ formatDuration(record.timeSeconds) }}</td>
                <td>{{ formatDate(record.createdAt) }}</td>
                <td>
                  <button
                    class="btn btn-danger btn-small"
                    type="button"
                    :disabled="pendingDeletion === `record:${record.id}`"
                    @click="handleDeleteRecord(record)"
                  >
                    {{ pendingDeletion === `record:${record.id}` ? 'Deleting...' : 'Delete' }}
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </article>
    </template>
  </section>
</template>

<script setup>
import { onMounted, ref } from 'vue';
import ErrorBanner from '../components/ErrorBanner.vue';
import LoadingSpinner from '../components/LoadingSpinner.vue';
import { useAuthStore } from '../stores/authStore';
import { useAdminStore } from '../stores/adminStore';

const authStore = useAuthStore();
const adminStore = useAdminStore();

const pendingDeletion = ref('');
const statusMessage = ref('');
const statusTone = ref('success');

const formatDate = (value) => {
  if (!value) {
    return 'n/a';
  }

  return new Date(value).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const formatDuration = (seconds) => {
  const totalSeconds = Number(seconds) || 0;
  const minutes = Math.floor(totalSeconds / 60);
  const remainingSeconds = totalSeconds % 60;
  return `${minutes}m ${remainingSeconds}s`;
};

const setFeedback = (message, tone = 'success') => {
  statusMessage.value = message;
  statusTone.value = tone;
};

const clearFeedback = () => {
  statusMessage.value = '';
};

const confirmDelete = (label) => window.confirm(`Delete ${label}? This action cannot be undone.`);

const handleDeleteUser = async (user) => {
  if (!confirmDelete(`user "${user.username}"`)) {
    return;
  }

  pendingDeletion.value = `user:${user.id}`;
  clearFeedback();

  const deleted = await adminStore.deleteUser(user.id);
  pendingDeletion.value = '';

  if (deleted) {
    setFeedback(`User "${user.username}" deleted successfully.`);
  }
};

const handleDeleteRecord = async (record) => {
  if (!confirmDelete(`record from "${record.username}"`)) {
    return;
  }

  pendingDeletion.value = `record:${record.id}`;
  clearFeedback();

  const deleted = await adminStore.deleteRecord(record.id);
  pendingDeletion.value = '';

  if (deleted) {
    setFeedback(`Record ${record.id} deleted successfully.`);
  }
};

const loadAdminData = async () => {
  await adminStore.fetchAdminData();
};

onMounted(loadAdminData);
</script>

<style scoped>
.admin-view {
  display: grid;
  gap: 1rem;
}

.panel-headline {
  padding: 1rem 1.2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.8rem;
}

.admin-subtitle {
  margin-top: 0.25rem;
  color: var(--text-dim);
}

.admin-badge {
  text-align: right;
  border-radius: var(--radius-sm);
  border: 1px solid rgba(46, 98, 127, 0.7);
  background: rgba(6, 29, 42, 0.9);
  padding: 0.5rem 0.8rem;
}

.admin-badge strong {
  display: block;
  color: var(--accent-strong);
  text-transform: uppercase;
  letter-spacing: 0.08em;
  margin-top: 0.18rem;
}

.summary-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.8rem;
}

.summary-card {
  padding: 1rem 1.2rem;
}

.summary-card strong {
  display: block;
  margin-top: 0.35rem;
  font-size: clamp(1.2rem, 3vw, 2rem);
  color: var(--accent-strong);
}

.section-card {
  display: grid;
  gap: 0.8rem;
}

.section-head {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  gap: 0.8rem;
}

.section-note {
  color: var(--text-dim);
  text-align: right;
  max-width: 28rem;
}

.table-wrap {
  overflow: auto;
  border: 1px solid rgba(43, 80, 112, 0.7);
  border-radius: var(--radius-sm);
}

.admin-table {
  width: 100%;
  min-width: 760px;
  border-collapse: collapse;
}

.records-table {
  min-width: 920px;
}

.admin-table th,
.admin-table td {
  text-align: left;
  padding: 0.72rem 0.8rem;
  border-bottom: 1px solid rgba(39, 73, 105, 0.5);
}

.admin-table th {
  color: var(--text-soft);
  text-transform: uppercase;
  letter-spacing: 0.06em;
  font-size: 0.75rem;
}

.admin-table tbody tr:nth-child(odd) {
  background: rgba(10, 22, 39, 0.52);
}

.admin-table tbody tr:nth-child(even) {
  background: rgba(11, 25, 44, 0.72);
}

.admin-table tbody tr.current {
  background: linear-gradient(90deg, rgba(15, 78, 90, 0.35), rgba(10, 35, 58, 0.85));
}

.current-tag {
  margin-left: 0.45rem;
  color: #031622;
  background: var(--accent);
  border-radius: 999px;
  padding: 0.1rem 0.45rem;
  font-size: 0.72rem;
  text-transform: uppercase;
  font-weight: 700;
}

.role-pill {
  display: inline-flex;
  align-items: center;
  border-radius: 999px;
  padding: 0.18rem 0.55rem;
  font-size: 0.72rem;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  border: 1px solid rgba(69, 106, 145, 0.65);
  color: var(--text-dim);
}

.role-pill.admin {
  color: #031622;
  border-color: rgba(18, 245, 232, 0.5);
  background: linear-gradient(135deg, var(--accent), #98effa);
}

.btn-small {
  padding: 0.45rem 0.75rem;
  font-size: 0.85rem;
}

@media (max-width: 900px) {
  .summary-grid {
    grid-template-columns: 1fr;
  }

  .section-head {
    flex-direction: column;
    align-items: flex-start;
  }

  .section-note {
    text-align: left;
  }
}

@media (max-width: 640px) {
  .panel-headline {
    flex-direction: column;
    align-items: flex-start;
  }

  .admin-badge {
    text-align: left;
  }
}
</style>
