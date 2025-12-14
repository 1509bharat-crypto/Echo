const SwipePage = {
  inject: ['api'],

  data() {
    return {
      currentPhoto: null,
      loading: false,
      noMorePhotos: false,
      swipeDirection: null,
      touchStartX: 0,
      touchStartY: 0,
      currentX: 0,
      currentY: 0,
      isDragging: false
    };
  },

  async mounted() {
    await this.loadNextPhoto();
    this.setupSwipeListeners();
  },

  beforeUnmount() {
    this.removeSwipeListeners();
  },

  methods: {
    async loadNextPhoto() {
      this.loading = true;
      this.swipeDirection = null;

      try {
        const photo = await this.api.request('GET', '/photos/pending');
        if (photo) {
          this.currentPhoto = photo;
          this.noMorePhotos = false;
        } else {
          this.noMorePhotos = true;
        }
      } catch (err) {
        console.error('Failed to load photo:', err);
      } finally {
        this.loading = false;
      }
    },

    async handleDecision(decision) {
      if (!this.currentPhoto || this.loading) return;

      this.swipeDirection = decision;
      this.loading = true;

      try {
        const endpoint = `/photos/${this.currentPhoto.id}/${decision}`;
        await this.api.request('PUT', endpoint);

        // Animate card off screen
        await new Promise(resolve => setTimeout(resolve, 300));

        // Load next photo
        await this.loadNextPhoto();
      } catch (err) {
        console.error('Failed to save decision:', err);
        this.loading = false;
        this.swipeDirection = null;
      }
    },

    setupSwipeListeners() {
      const card = this.$refs.photoCard;
      if (!card) return;

      card.addEventListener('touchstart', this.handleTouchStart);
      card.addEventListener('touchmove', this.handleTouchMove);
      card.addEventListener('touchend', this.handleTouchEnd);
      card.addEventListener('mousedown', this.handleTouchStart);
      document.addEventListener('mousemove', this.handleTouchMove);
      document.addEventListener('mouseup', this.handleTouchEnd);
    },

    removeSwipeListeners() {
      const card = this.$refs.photoCard;
      if (!card) return;

      card.removeEventListener('touchstart', this.handleTouchStart);
      card.removeEventListener('touchmove', this.handleTouchMove);
      card.removeEventListener('touchend', this.handleTouchEnd);
      card.removeEventListener('mousedown', this.handleTouchStart);
      document.removeEventListener('mousemove', this.handleTouchMove);
      document.removeEventListener('mouseup', this.handleTouchEnd);
    },

    handleTouchStart(e) {
      if (this.loading) return;

      this.isDragging = true;
      const touch = e.touches ? e.touches[0] : e;
      this.touchStartX = touch.clientX;
      this.touchStartY = touch.clientY;
    },

    handleTouchMove(e) {
      if (!this.isDragging || this.loading) return;

      const touch = e.touches ? e.touches[0] : e;
      this.currentX = touch.clientX - this.touchStartX;
      this.currentY = touch.clientY - this.touchStartY;

      const card = this.$refs.photoCard;
      if (card) {
        const rotate = this.currentX / 20;
        card.style.transform = \`translate(\${this.currentX}px, \${this.currentY}px) rotate(\${rotate}deg)\`;
        card.style.transition = 'none';
      }
    },

    handleTouchEnd() {
      if (!this.isDragging || this.loading) return;

      this.isDragging = false;

      const card = this.$refs.photoCard;
      if (!card) return;

      const swipeThreshold = 100;

      if (Math.abs(this.currentX) > swipeThreshold) {
        // Swiped far enough
        if (this.currentX > 0) {
          this.handleDecision('like');
        } else {
          this.handleDecision('dislike');
        }
      } else {
        // Not far enough - snap back
        card.style.transform = '';
        card.style.transition = 'transform 0.3s ease';
      }

      this.currentX = 0;
      this.currentY = 0;
    }
  },

  template: `
    <div class="swipe-container">
      <header class="swipe-header">
        <router-link to="/upload" class="back-button">← Back</router-link>
        <h2>Swipe</h2>
        <div></div>
      </header>

      <div class="swipe-area">
        <div v-if="loading && !currentPhoto" class="loading">
          Loading...
        </div>

        <div v-else-if="noMorePhotos" class="empty-state">
          <h3>No more photos to review!</h3>
          <p>Upload more photos or check your gallery</p>
          <router-link to="/upload" class="btn-primary">Upload More</router-link>
          <router-link to="/gallery" class="btn-secondary">View Gallery</router-link>
        </div>

        <div
          v-else-if="currentPhoto"
          ref="photoCard"
          class="photo-card"
          :class="{ 'swipe-left': swipeDirection === 'dislike', 'swipe-right': swipeDirection === 'like' }"
        >
          <img :src="currentPhoto.file_url" alt="Photo" />
        </div>
      </div>

      <div v-if="currentPhoto && !noMorePhotos" class="swipe-buttons">
        <button
          @click="handleDecision('dislike')"
          class="btn-dislike"
          :disabled="loading"
        >
          ✕
        </button>
        <button
          @click="handleDecision('like')"
          class="btn-like"
          :disabled="loading"
        >
          ♥
        </button>
      </div>
    </div>
  `
};
