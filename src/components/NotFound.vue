<template>
  <div class="not-found-container">
    <div class="not-found-card">
      <h1 class="error-code">404</h1>
      <p class="error-message">Page Not Found</p>
      <p class="error-description">
        The page you're looking for doesn't exist or has been moved.
      </p>
      <RouterLink to="/" class="btn btn-back">← Return to Dashboard</RouterLink>
    </div>
  </div>
</template>

<script>
export default {
  name: 'NotFound',
};
</script>

<style scoped>
.not-found-container {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  background: linear-gradient(135deg, #0f1419 0%, #1a1f2e 100%);
  background-attachment: fixed;
  font-family: 'Courier New', monospace;
}

.not-found-card {
  background: #131820;
  border: 2px solid #2d3f5f;
  border-radius: 4px;
  padding: 3rem 2rem;
  text-align: center;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
  max-width: 400px;
}

.error-code {
  color: #ff6b6b;
  font-size: 4rem;
  font-weight: bold;
  margin: 0 0 1rem 0;
  text-shadow: 0 0 20px rgba(255, 107, 107, 0.3);
}

.error-message {
  color: #00d4d4;
  font-size: 1.5rem;
  font-weight: 600;
  margin: 0 0 1rem 0;
  letter-spacing: 1px;
}

.error-description {
  color: #8899cc;
  font-size: 0.95rem;
  margin: 0 0 2rem 0;
}

.btn-back {
  display: inline-block;
  background: linear-gradient(135deg, #00d4d4 0%, #0099cc 100%);
  color: #0a0e14;
  padding: 0.75rem 1.5rem;
  border-radius: 2px;
  text-decoration: none;
  font-weight: 600;
  letter-spacing: 1px;
  text-transform: uppercase;
  transition: all 0.2s ease;
  box-shadow: 0 4px 15px rgba(0, 212, 212, 0.3);
  font-size: 0.95rem;
}

.btn-back:hover {
  background: linear-gradient(135deg, #00e6e6 0%, #00aadd 100%);
  box-shadow: 0 6px 20px rgba(0, 212, 212, 0.4);
  transform: translateY(-2px);
}
</style>
