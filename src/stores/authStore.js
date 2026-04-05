import { computed, ref } from 'vue';
import { defineStore } from 'pinia';
import authService from '../services/authService';

const normalizeUser = (payloadUser) => {
  if (!payloadUser) {
    return null;
  }

  const username = payloadUser.username || payloadUser.name || '';

  return {
    ...payloadUser,
    id: payloadUser.id ?? payloadUser.user_id ?? payloadUser.userId ?? null,
    user_id: payloadUser.user_id ?? payloadUser.id ?? payloadUser.userId ?? null,
    username,
    role: payloadUser.role || payloadUser.user_role || (username.toLowerCase() === 'admin' ? 'admin' : 'user'),
  };
};

export const useAuthStore = defineStore('auth', () => {
  const user = ref(authService.getCurrentUser());
  const token = ref(authService.getToken());
  const isLoading = ref(false);
  const error = ref('');

  const userId = computed(() => user.value?.id ?? user.value?.user_id ?? null);
  const role = computed(() => user.value?.role || user.value?.user_role || 'user');
  const isAdmin = computed(() => role.value === 'admin');
  const isAuthenticated = computed(() => Boolean(token.value));

  // Backward-compat aliases for existing components until fully migrated.
  const currentUser = computed(() => user.value);
  const isLoggedIn = computed(() => isAuthenticated.value);

  const persistSession = (payload) => {
    token.value = payload.token || null;
    user.value = normalizeUser(payload.user);

    if (token.value) {
      localStorage.setItem('authToken', token.value);
    } else {
      localStorage.removeItem('authToken');
    }

    if (user.value) {
      localStorage.setItem('currentUser', JSON.stringify(user.value));
    } else {
      localStorage.removeItem('currentUser');
    }
  };

  const login = async (usernameOrCredentials, password) => {
    const credentials = typeof usernameOrCredentials === 'object' && usernameOrCredentials !== null
      ? usernameOrCredentials
      : { username: usernameOrCredentials, password };

    isLoading.value = true;
    error.value = '';

    try {
      const response = await authService.login(credentials.username, credentials.password);
      persistSession(response);
      return true;
    } catch (requestError) {
      error.value = requestError?.message || String(requestError) || 'Login failed';
      return false;
    } finally {
      isLoading.value = false;
    }
  };

  const register = async (usernameOrCredentials, password) => {
    const credentials = typeof usernameOrCredentials === 'object' && usernameOrCredentials !== null
      ? usernameOrCredentials
      : { username: usernameOrCredentials, password };

    isLoading.value = true;
    error.value = '';

    try {
      const response = await authService.register(credentials.username, credentials.password);
      persistSession(response);
      return true;
    } catch (requestError) {
      error.value = requestError?.message || String(requestError) || 'Registration failed';
      return false;
    } finally {
      isLoading.value = false;
    }
  };

  const clearError = () => {
    error.value = '';
  };

  const logout = () => {
    authService.logout();
    token.value = null;
    user.value = null;
    error.value = '';
  };

  return {
    user,
    token,
    userId,
    role,
    isAdmin,
    isAuthenticated,
    isLoading,
    error,
    currentUser,
    isLoggedIn,
    login,
    register,
    logout,
    clearError,
  };
});

export default useAuthStore;
