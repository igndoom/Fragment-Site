import { ref } from 'vue';
import { defineStore } from 'pinia';
import api from '../services/api';

const safeNumber = (value) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
};

const normalizeUsers = (payload) => {
  const rawUsers = Array.isArray(payload)
    ? payload
    : Array.isArray(payload?.users)
      ? payload.users
      : Array.isArray(payload?.adminUsers)
        ? payload.adminUsers
        : [];

  return rawUsers
    .map((user) => ({
      id: user.id ?? user.user_id ?? user.userId ?? null,
      username: user.username || user.name || 'Unknown',
      role: user.role || user.user_role || 'user',
      createdAt: user.createdAt || user.created_at || null,
      lastActiveAt: user.lastActiveAt || user.last_active_at || user.updated_at || null,
    }))
    .filter((user) => user.id !== null);
};

const normalizeRecords = (payload) => {
  const rawRecords = Array.isArray(payload)
    ? payload
    : Array.isArray(payload?.records)
      ? payload.records
      : Array.isArray(payload?.adminRecords)
        ? payload.adminRecords
        : Array.isArray(payload?.gameRecords)
          ? payload.gameRecords
          : [];

  return rawRecords
    .map((record, index) => ({
      id: record.id ?? record.record_id ?? record.game_id ?? `${index}-${record.createdAt || record.created_at || Date.now()}`,
      userId: record.userId ?? record.user_id ?? record.playerId ?? null,
      username: record.username || record.player || 'Unknown',
      score: safeNumber(record.score || record.high_score),
      bricks: safeNumber(record.bricks || record.bricks_broken),
      waves: safeNumber(record.waves || record.wave_count),
      timeSeconds: safeNumber(record.timeSeconds || record.time_seconds || record.playtime_seconds),
      createdAt: record.createdAt || record.created_at || record.played_at || null,
    }))
    .filter((record) => record.id !== null);
};

export const useAdminStore = defineStore('admin', () => {
  const users = ref([]);
  const records = ref([]);
  const isLoading = ref(false);
  const error = ref('');

  const fetchAdminData = async () => {
    isLoading.value = true;
    error.value = '';

    try {
      const [usersResponse, recordsResponse] = await Promise.all([
        api.getAdminUsers(),
        api.getAdminRecords(),
      ]);

      users.value = normalizeUsers(usersResponse);
      records.value = normalizeRecords(recordsResponse);
    } catch (requestError) {
      users.value = [];
      records.value = [];
      error.value = requestError?.message || 'Failed to load admin data.';
    } finally {
      isLoading.value = false;
    }
  };

  const deleteUser = async (userId) => {
    error.value = '';

    try {
      await api.deleteUser(userId);
      users.value = users.value.filter((user) => String(user.id) !== String(userId));
      records.value = records.value.filter((record) => String(record.userId) !== String(userId));
      return true;
    } catch (requestError) {
      error.value = requestError?.message || 'Failed to delete user.';
      return false;
    }
  };

  const deleteRecord = async (recordId) => {
    error.value = '';

    try {
      await api.deleteRecord(recordId);
      records.value = records.value.filter((record) => String(record.id) !== String(recordId));
      return true;
    } catch (requestError) {
      error.value = requestError?.message || 'Failed to delete record.';
      return false;
    }
  };

  return {
    users,
    records,
    isLoading,
    error,
    fetchAdminData,
    deleteUser,
    deleteRecord,
  };
});

export default useAdminStore;
