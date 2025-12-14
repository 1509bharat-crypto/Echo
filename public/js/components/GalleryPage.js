const GalleryPage = {
  inject: ['api'],

  data() {
    return {
      photos: [],
      loading: false,
      selectedPhoto: null
    };
  },

  async mounted() {
    await this.loadLikedPhotos();
  },

  methods: {
    async loadLikedPhotos() {
      this.loading = true;
      try {
        this.photos = await this.api.request('GET', '/photos/liked');
      } catch (err) {
        console.error('Failed to load photos:', err);
      } finally {
        this.loading = false;
      }
    },

    openPhoto(photo) {
      this.selectedPhoto = photo;
    },

    closePhoto() {
      this.selectedPhoto = null;
    }
  },

  template: `
    <div class="gallery-container">
      <header class="gallery-header">
        <router-link to="/upload" class="back-button">← Back</router-link>
        <h2>Gallery</h2>
        <div></div>
      </header>

      <div v-if="loading" class="loading">
        Loading your collection...
      </div>

      <div v-else-if="photos.length === 0" class="empty-state">
        <h3>No liked photos yet</h3>
        <p>Start swiping to build your collection!</p>
        <router-link to="/upload" class="btn-primary">Upload Photos</router-link>
      </div>

      <div v-else class="gallery-grid">
        <div
          v-for="photo in photos"
          :key="photo.id"
          class="gallery-item"
          @click="openPhoto(photo)"
        >
          <img :src="photo.file_url" alt="Liked photo" />
        </div>
      </div>

      <!-- Lightbox -->
      <div v-if="selectedPhoto" class="lightbox" @click="closePhoto">
        <div class="lightbox-content" @click.stop>
          <img :src="selectedPhoto.file_url" alt="Photo" />
          <button @click="closePhoto" class="close-button">✕</button>
        </div>
      </div>
    </div>
  `
};
