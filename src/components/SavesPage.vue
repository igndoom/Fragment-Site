<template>
  <section class="saves-layout">
    <article class="panel">
      <header class="panel-head">
        <div>
          <p class="mono-label">Cloud Save Control</p>
          <h1>Upload Save</h1>
        </div>
      </header>

      <div class="panel-body">
        <div
          class="dropzone"
          @dragover.prevent
          @drop.prevent="handleFilesDrop"
        >
          <input
            ref="fileInput"
            class="hidden-input"
            type="file"
            accept=".bin,.save,.dat"
            @change="handleFileSelect"
          />
          <button class="btn btn-accent" type="button" :disabled="isUploading" @click="fileInput.click()">
            {{ isUploading ? 'Uploading...' : 'Choose Save File' }}
          </button>
          <p class="hint">or drag and drop a file here</p>
          <p class="mono-label">Accepted: .bin .save .dat (Max 50MB)</p>
        </div>

        <div v-if="uploadError" class="error-strip">{{ uploadError }}</div>
        <div v-if="uploadSuccess" class="success-strip">{{ uploadSuccess }}</div>
      </div>
    </article>

    <SaveList :refreshTrigger="refreshTrigger" @save-count="saveCount = $event" />
  </section>
</template>

<script>
import { ref } from 'vue';
import saveService from '../services/saveService';
import SaveList from './SaveList.vue';

export default {
  name: 'SavesPage',
  components: {
    SaveList,
  },
  setup() {
    const fileInput = ref(null);
    const isUploading = ref(false);
    const uploadError = ref('');
    const uploadSuccess = ref('');
    const refreshTrigger = ref(0);
    const saveCount = ref(0);

    const uploadFiles = async (files) => {
      uploadError.value = '';
      uploadSuccess.value = '';

      for (const file of files) {
        if (file.size > 50 * 1024 * 1024) {
          uploadError.value = `File too large: ${file.name}`;
          continue;
        }

        isUploading.value = true;
        try {
          const formData = new FormData();
          formData.append('file', file);
          await saveService.uploadSave(formData);
          uploadSuccess.value = `Uploaded ${file.name}`;
          refreshTrigger.value += 1;
        } catch (error) {
          uploadError.value = typeof error === 'string' ? error : 'Upload failed';
        } finally {
          isUploading.value = false;
        }
      }

      if (uploadSuccess.value) {
        setTimeout(() => {
          uploadSuccess.value = '';
        }, 2500);
      }
    };

    const handleFileSelect = async (event) => {
      const files = event.target.files;
      if (!files?.length) return;
      await uploadFiles(files);
      fileInput.value.value = '';
    };

    const handleFilesDrop = async (event) => {
      const files = event.dataTransfer.files;
      if (!files?.length) return;
      await uploadFiles(files);
    };

    return {
      fileInput,
      isUploading,
      uploadError,
      uploadSuccess,
      refreshTrigger,
      saveCount,
      handleFileSelect,
      handleFilesDrop,
    };
  },
};
</script>

<style scoped>
.saves-layout {
  display: grid;
  gap: 1rem;
}

.dropzone {
  border: 1px dashed rgba(59, 104, 138, 0.8);
  border-radius: 12px;
  padding: 2rem 1rem;
  text-align: center;
  background: rgba(7, 20, 37, 0.65);
  transition: border-color 0.2s ease, transform 0.15s ease;
}

.dropzone:hover {
  border-color: var(--accent);
  transform: translateY(-1px);
}

.hidden-input {
  display: none;
}

.hint {
  margin-top: 0.7rem;
  margin-bottom: 0.35rem;
  color: var(--text-dim);
}
</style>