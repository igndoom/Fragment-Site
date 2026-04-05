<template>
  <div class="saves-section">
    <div class="section-header">
      <h2 class="section-title">Save History</h2>
      <div class="header-actions">
        <button class="btn btn-small" @click="refreshSaves" :disabled="isLoading">
          ↻ Refresh
        </button>
      </div>
    </div>

    <!-- Error Message -->
    <div v-if="error" class="error-banner">
      <span>⚠</span> {{ error }}
    </div>

    <!-- Success Message -->
    <div v-if="successMessage" class="success-banner">
      <span>✓</span> {{ successMessage }}
    </div>

    <!-- Loading State -->
    <div v-if="isLoading" class="loading-state">
      <div class="loader"></div>
      <p>Loading saves...</p>
    </div>

    <!-- Empty State -->
    <div v-else-if="saves.length === 0" class="empty-state">
      <p>No saves found. Upload your first save to get started!</p>
    </div>

    <!-- Saves List -->
    <div v-else class="saves-grid">
      <div v-for="save in saves" :key="save.id" class="save-card">
        <div class="save-info">
          <div class="save-name">{{ save.filename || `Save ${save.id}` }}</div>
          <div class="save-meta">
            <span class="meta-item">
              {{ formatDate(save.updated_at) }}
            </span>
            <span class="meta-item">
              size: {{ formatFileSize(save.size || 0) }}
            </span>
          </div>
        </div>
        <div class="save-actions">
          <button
            class="btn btn-icon"
            title="Download save"
            @click="downloadSave(save.id)"
            :disabled="isLoading || save.isDownloading"
          >
            <span v-if="save.isDownloading" class="spinner-small"></span>
            <span v-else>📥</span>
          </button>
          <button
            class="btn btn-icon btn-danger"
            title="Delete save"
            @click="deleteSave(save.id)"
            :disabled="isLoading || save.isDeleting"
          >
            <span v-if="save.isDeleting" class="spinner-small"></span>
            <span v-else>🗑</span>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, onMounted, watch } from 'vue';
import saveService from '../services/saveService';

export default {
  name: 'SaveList',
  props: {
    refreshTrigger: Number,
  },
  emits: ['save-count'],
  setup(props, { emit }) {
    const saves = ref([]);
    const isLoading = ref(false);
    const error = ref(null);
    const successMessage = ref(null);

    const formatDate = (dateString) => {
      return saveService.formatDate(dateString);
    };

    const formatFileSize = (bytes) => {
      return saveService.formatFileSize(bytes);
    };

    const fetchSaves = async () => {
      isLoading.value = true;
      error.value = null;
      
      try {
        const response = await saveService.getSaves();
        saves.value = Array.isArray(response) ? response : response.saves || [];
        emit('save-count', saves.value.length);
      } catch (err) {
        error.value = typeof err === 'string' ? err : 'Failed to load saves';
        saves.value = [];
        emit('save-count', 0);
      } finally {
        isLoading.value = false;
      }
    };

    const downloadSave = async (saveId) => {
      error.value = null;
      successMessage.value = null;
      
      // Find the save and mark it as downloading
      const save = saves.value.find(s => s.id === saveId);
      if (save) save.isDownloading = true;

      try {
        const data = await saveService.downloadSave(saveId);
        
        // Create download link
        const url = window.URL.createObjectURL(data);
        const link = document.createElement('a');
        link.href = url;
        link.download = `save-${saveId}.bin`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
        
        successMessage.value = 'Save downloaded successfully!';
        setTimeout(() => { successMessage.value = null; }, 3000);
      } catch (err) {
        error.value = typeof err === 'string' ? err : 'Download failed';
      } finally {
        if (save) save.isDownloading = false;
      }
    };

    const deleteSave = async (saveId) => {
      if (!confirm('Delete this save? This action cannot be undone.')) {
        return;
      }

      error.value = null;
      successMessage.value = null;
      
      const save = saves.value.find(s => s.id === saveId);
      if (save) save.isDeleting = true;

      try {
        await saveService.deleteSave(saveId);
        saves.value = saves.value.filter(s => s.id !== saveId);
        emit('save-count', saves.value.length);
        successMessage.value = 'Save deleted successfully!';
        setTimeout(() => { successMessage.value = null; }, 3000);
      } catch (err) {
        error.value = typeof err === 'string' ? err : 'Deletion failed';
      } finally {
        if (save) save.isDeleting = false;
      }
    };

    const refreshSaves = () => {
      fetchSaves();
    };

    onMounted(() => {
      fetchSaves();
    });

    watch(
      () => props.refreshTrigger,
      () => {
        fetchSaves();
      }
    );

    return {
      saves,
      isLoading,
      error,
      successMessage,
      formatDate,
      formatFileSize,
      downloadSave,
      deleteSave,
      refreshSaves,
    };
  },
};
</script>

<style scoped>
.saves-section {
  background: #0f1419;
  border: 1px solid #2d3f5f;
  border-radius: 4px;
  padding: 1.5rem;
  margin-bottom: 1.5rem;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
  padding-bottom: 1rem;
  border-bottom: 1px solid #2d3f5f;
}

.section-title {
  color: #00d4d4;
  font-size: 1.1rem;
  font-weight: 600;
  letter-spacing: 1px;
  margin: 0;
}

.header-actions {
  display: flex;
  gap: 0.5rem;
}

.error-banner {
  background: #2a1a1a;
  border: 1px solid #8b3a3a;
  border-radius: 2px;
  color: #ff6b6b;
  padding: 0.75rem;
  margin-bottom: 1rem;
  display: flex;
  gap: 0.5rem;
  font-size: 0.9rem;
}

.success-banner {
  background: #1a2a1a;
  border: 1px solid #3a8b3a;
  border-radius: 2px;
  color: #6bff6b;
  padding: 0.75rem;
  margin-bottom: 1rem;
  display: flex;
  gap: 0.5rem;
  font-size: 0.9rem;
}

.loading-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 2rem;
  gap: 1rem;
  color: #8899cc;
}

.loader {
  width: 30px;
  height: 30px;
  border: 3px solid #2d3f5f;
  border-top-color: #00d4d4;
  border-radius: 50%;
  animation: spin 0.6s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.empty-state {
  text-align: center;
  padding: 2rem;
  color: #8899cc;
}

.saves-grid {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.save-card {
  background: #0a0e14;
  border: 1px solid #2d3f5f;
  border-radius: 2px;
  padding: 1rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  transition: all 0.2s ease;
  gap: 1rem;
}

.save-card:hover {
  border-color: #00d4d4;
  background: #131820;
  box-shadow: 0 0 10px rgba(0, 212, 212, 0.1);
}

.save-info {
  flex: 1;
  min-width: 0;
}

.save-name {
  color: #00d4d4;
  font-weight: 600;
  font-size: 0.95rem;
  margin-bottom: 0.3rem;
  word-break: break-word;
}

.save-meta {
  display: flex;
  gap: 1.5rem;
  flex-wrap: wrap;
}

.meta-item {
  color: #6699cc;
  font-size: 0.85rem;
}

.save-actions {
  display: flex;
  gap: 0.5rem;
  flex-shrink: 0;
}

.btn {
  padding: 0.5rem 0.75rem;
  border: 1px solid #2d3f5f;
  background: #131820;
  color: #00d4d4;
  border-radius: 2px;
  font-family: 'Courier New', monospace;
  cursor: pointer;
  transition: all 0.2s ease;
  font-size: 0.85rem;
  font-weight: 600;
  letter-spacing: 0.5px;
  text-transform: uppercase;
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
}

.btn:hover:not(:disabled) {
  border-color: #00d4d4;
  background: #0f1419;
  box-shadow: 0 0 8px rgba(0, 212, 212, 0.2);
}

.btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.btn-small {
  padding: 0.4rem 0.6rem;
  font-size: 0.8rem;
}

.btn-icon {
  padding: 0.5rem;
  min-width: 40px;
  justify-content: center;
  border: 1px solid #2d3f5f;
}

.btn-danger:hover:not(:disabled) {
  border-color: #ff6b6b;
  color: #ff6b6b;
  box-shadow: 0 0 8px rgba(255, 107, 107, 0.2);
}

.spinner-small {
  display: inline-block;
  width: 12px;
  height: 12px;
  border: 1.5px solid rgba(0, 212, 212, 0.3);
  border-top-color: #00d4d4;
  border-radius: 50%;
  animation: spin 0.6s linear infinite;
}
</style>
