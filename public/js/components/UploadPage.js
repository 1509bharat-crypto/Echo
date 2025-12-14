const UploadPage = {
  inject: ['api'],

  data() {
    return {
      dragOver: false,
      selectedFiles: [],
      uploadProgress: {},
      stats: { total: 0, pending: 0, liked: 0, disliked: 0 },
      loading: false
    };
  },

  async mounted() {
    await this.loadStats();
  },

  methods: {
    async loadStats() {
      try {
        this.stats = await this.api.request('GET', '/photos/stats');
      } catch (err) {
        console.error('Failed to load stats:', err);
      }
    },

    handleDragOver(e) {
      e.preventDefault();
      this.dragOver = true;
    },

    handleDragLeave() {
      this.dragOver = false;
    },

    handleDrop(e) {
      e.preventDefault();
      this.dragOver = false;
      const files = Array.from(e.dataTransfer.files).filter(f =>
        f.type.startsWith('image/')
      );
      this.addFiles(files);
    },

    handleFileSelect(e) {
      const files = Array.from(e.target.files);
      this.addFiles(files);
    },

    addFiles(files) {
      this.selectedFiles = files.map(f => ({
        file: f,
        preview: URL.createObjectURL(f),
        uploaded: false
      }));
    },

    async uploadPhotos() {
      this.loading = true;

      for (const fileObj of this.selectedFiles) {
        const formData = new FormData();
        formData.append('photo', fileObj.file);

        try {
          await this.api.request('POST', '/upload', formData);
          fileObj.uploaded = true;
        } catch (err) {
          console.error('Upload failed:', err);
        }
      }

      this.loading = false;
      await this.loadStats();
      this.selectedFiles = [];
    },

    logout() {
      this.api.clearToken();
      this.$router.push('/');
    }
  },

  template: `
    <div class="upload-container">
      <header class="app-header">
        <h1>Echo</h1>
        <button @click="logout" class="btn-secondary">Logout</button>
      </header>

      <div class="stats-card">
        <div class="stat">
          <span class="stat-value">{{ stats.total }}</span>
          <span class="stat-label">Total</span>
        </div>
        <div class="stat">
          <span class="stat-value">{{ stats.pending }}</span>
          <span class="stat-label">Pending</span>
        </div>
        <div class="stat">
          <span class="stat-value">{{ stats.liked }}</span>
          <span class="stat-label">Liked</span>
        </div>
        <div class="stat">
          <span class="stat-value">{{ stats.disliked }}</span>
          <span class="stat-label">Disliked</span>
        </div>
      </div>

      <div
        class="upload-zone"
        :class="{ 'drag-over': dragOver }"
        @dragover="handleDragOver"
        @dragleave="handleDragLeave"
        @drop="handleDrop"
        @click="$refs.fileInput.click()"
      >
        <div class="upload-icon">📸</div>
        <p>Drag & drop photos here</p>
        <p class="upload-hint">or click to select files</p>
        <input
          type="file"
          ref="fileInput"
          accept="image/*"
          multiple
          @change="handleFileSelect"
          style="display: none;"
        />
      </div>

      <div v-if="selectedFiles.length > 0" class="preview-grid">
        <div
          v-for="(fileObj, index) in selectedFiles"
          :key="index"
          class="preview-item"
        >
          <img :src="fileObj.preview" alt="Preview" />
          <div v-if="fileObj.uploaded" class="upload-success">✓</div>
        </div>
      </div>

      <div v-if="selectedFiles.length > 0" class="upload-actions">
        <button
          @click="uploadPhotos"
          class="btn-primary"
          :disabled="loading"
        >
          {{ loading ? 'Uploading...' : \`Upload \${selectedFiles.length} photo\${selectedFiles.length > 1 ? 's' : ''}\` }}
        </button>
      </div>

      <div class="navigation-buttons">
        <router-link v-if="stats.pending > 0" to="/swipe" class="btn-primary">
          Start Swiping ({{ stats.pending }} photos)
        </router-link>
        <router-link v-if="stats.liked > 0" to="/gallery" class="btn-secondary">
          View Gallery ({{ stats.liked }} liked)
        </router-link>
      </div>
    </div>
  `
};
