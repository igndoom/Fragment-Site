<template>
  <div class="auth-container">
    <div class="auth-card login-card">
      <div class="card-header">
        <h1 class="app-title">GAME ACCOUNT MANAGER</h1>
        <p class="subtitle">Login to Your Account</p>
      </div>

      <form @submit.prevent="handleLogin" class="auth-form">
        <!-- Error Message -->
        <div v-if="authStore.error" class="error-message">
          <span class="error-icon">⚠</span>
          {{ authStore.error }}
        </div>

        <!-- Username Field -->
        <div class="form-group">
          <label for="username" class="form-label">Username</label>
          <input
            id="username"
            v-model="username"
            type="text"
            class="form-input"
            placeholder="Enter your username"
            :disabled="authStore.isLoading"
            required
          />
        </div>

        <!-- Password Field -->
        <div class="form-group">
          <label for="password" class="form-label">Password</label>
          <input
            id="password"
            v-model="password"
            type="password"
            class="form-input"
            placeholder="Enter your password"
            :disabled="authStore.isLoading"
            required
          />
        </div>

        <!-- Submit Button -->
        <button
          type="submit"
          class="btn btn-primary"
          :disabled="authStore.isLoading"
        >
          <span v-if="authStore.isLoading" class="spinner"></span>
          {{ authStore.isLoading ? 'Logging in...' : 'Login' }}
        </button>
      </form>

      <!-- Register Link -->
      <div class="auth-footer">
        <p>New player? <RouterLink to="/register" class="link">Create account</RouterLink></p>
      </div>
    </div>
  </div>
</template>

<script>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../stores/authStore';

export default {
  name: 'LoginForm',
  setup() {
    const router = useRouter();
    const authStore = useAuthStore();
    
    const username = ref('');
    const password = ref('');

    const handleLogin = async () => {
      authStore.clearError();
      
      if (!username.value.trim() || !password.value.trim()) {
        return;
      }

      const success = await authStore.login(username.value, password.value);
      
      if (success) {
        router.push('/dashboard');
      }
    };

    return {
      username,
      password,
      handleLogin,
      authStore,
    };
  },
};
</script>

<style scoped>
.auth-container {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  background: linear-gradient(135deg, #0f1419 0%, #1a1f2e 100%);
  background-attachment: fixed;
  font-family: 'Courier New', monospace;
}

.auth-card {
  background: #131820;
  border: 2px solid #2d3f5f;
  border-radius: 4px;
  padding: 2rem;
  width: 100%;
  max-width: 400px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.05);
  position: relative;
  background-image: 
    linear-gradient(0deg, transparent 24%, rgba(45, 63, 95, 0.05) 25%, rgba(45, 63, 95, 0.05) 26%, transparent 27%, transparent 74%, rgba(45, 63, 95, 0.05) 75%, rgba(45, 63, 95, 0.05) 76%, transparent 77%, transparent),
    linear-gradient(90deg, transparent 24%, rgba(45, 63, 95, 0.05) 25%, rgba(45, 63, 95, 0.05) 26%, transparent 27%, transparent 74%, rgba(45, 63, 95, 0.05) 75%, rgba(45, 63, 95, 0.05) 76%, transparent 77%, transparent);
  background-size: 40px 40px;
}

.card-header {
  text-align: center;
  margin-bottom: 2rem;
  border-bottom: 1px solid #2d3f5f;
  padding-bottom: 1rem;
}

.app-title {
  color: #00d4d4;
  font-size: 1.25rem;
  font-weight: bold;
  letter-spacing: 2px;
  margin: 0 0 0.5rem 0;
  text-shadow: 0 0 10px rgba(0, 212, 212, 0.3);
}

.subtitle {
  color: #8899cc;
  font-size: 0.9rem;
  margin: 0;
  letter-spacing: 1px;
}

.auth-form {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.form-label {
  color: #6699cc;
  font-size: 0.85rem;
  font-weight: 600;
  letter-spacing: 1px;
  text-transform: uppercase;
}

.form-input {
  background: #0a0e14;
  border: 1px solid #2d3f5f;
  color: #00d4d4;
  padding: 0.75rem;
  font-family: 'Courier New', monospace;
  font-size: 0.95rem;
  border-radius: 2px;
  transition: all 0.2s ease;
  outline: none;
}

.form-input:focus {
  border-color: #00d4d4;
  box-shadow: 0 0 10px rgba(0, 212, 212, 0.2), inset 0 0 5px rgba(0, 212, 212, 0.1);
}

.form-input:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.error-message {
  background: #2a1a1a;
  border: 1px solid #8b3a3a;
  border-radius: 2px;
  color: #ff6b6b;
  padding: 0.75rem;
  font-size: 0.9rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 0.5rem;
}

.error-icon {
  font-size: 1.1rem;
}

.btn {
  padding: 0.75rem 1rem;
  border: none;
  border-radius: 2px;
  font-family: 'Courier New', monospace;
  font-size: 0.95rem;
  font-weight: 600;
  letter-spacing: 1px;
  text-transform: uppercase;
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
}

.btn-primary {
  background: linear-gradient(135deg, #00d4d4 0%, #0099cc 100%);
  color: #0a0e14;
  text-shadow: none;
  box-shadow: 0 4px 15px rgba(0, 212, 212, 0.3);
}

.btn-primary:hover:not(:disabled) {
  background: linear-gradient(135deg, #00e6e6 0%, #00aadd 100%);
  box-shadow: 0 6px 20px rgba(0, 212, 212, 0.4);
  transform: translateY(-2px);
}

.btn-primary:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.spinner {
  display: inline-block;
  width: 14px;
  height: 14px;
  border: 2px solid rgba(10, 14, 20, 0.3);
  border-top-color: #0a0e14;
  border-radius: 50%;
  animation: spin 0.6s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.auth-footer {
  text-align: center;
  margin-top: 1.5rem;
  padding-top: 1rem;
  border-top: 1px solid #2d3f5f;
  color: #8899cc;
  font-size: 0.9rem;
}

.link {
  color: #00d4d4;
  text-decoration: none;
  font-weight: 600;
  transition: all 0.2s ease;
}

.link:hover {
  color: #00e6e6;
  text-shadow: 0 0 10px rgba(0, 212, 212, 0.3);
}
</style>
