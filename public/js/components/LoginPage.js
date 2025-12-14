const LoginPage = {
  inject: ['api'],

  data() {
    return {
      isLogin: true,
      email: '',
      password: '',
      confirmPassword: '',
      error: '',
      loading: false
    };
  },

  methods: {
    toggleMode() {
      this.isLogin = !this.isLogin;
      this.error = '';
      this.password = '';
      this.confirmPassword = '';
    },

    async handleSubmit() {
      this.error = '';

      // Validation
      if (!this.email || !this.password) {
        this.error = 'Please fill in all fields';
        return;
      }

      if (!this.isLogin && this.password !== this.confirmPassword) {
        this.error = 'Passwords do not match';
        return;
      }

      this.loading = true;

      try {
        const endpoint = this.isLogin ? '/auth/login' : '/auth/signup';
        const data = await this.api.request('POST', endpoint, {
          email: this.email,
          password: this.password
        });

        this.api.setToken(data.token);
        this.$router.push('/upload');
      } catch (err) {
        this.error = err.error || 'Authentication failed';
      } finally {
        this.loading = false;
      }
    }
  },

  template: `
    <div class="login-container">
      <div class="login-card">
        <h1 class="logo">Echo</h1>
        <p class="tagline">Curate your digital memories</p>

        <form @submit.prevent="handleSubmit">
          <h2>{{ isLogin ? 'Login' : 'Sign Up' }}</h2>

          <div class="form-group">
            <input
              type="email"
              v-model="email"
              placeholder="Email"
              required
            />
          </div>

          <div class="form-group">
            <input
              type="password"
              v-model="password"
              placeholder="Password"
              required
            />
          </div>

          <div v-if="!isLogin" class="form-group">
            <input
              type="password"
              v-model="confirmPassword"
              placeholder="Confirm Password"
              required
            />
          </div>

          <div v-if="error" class="error-message">
            {{ error }}
          </div>

          <button type="submit" class="btn-primary" :disabled="loading">
            {{ loading ? 'Please wait...' : (isLogin ? 'Login' : 'Sign Up') }}
          </button>
        </form>

        <p class="toggle-mode">
          {{ isLogin ? "Don't have an account?" : "Already have an account?" }}
          <a href="#" @click.prevent="toggleMode">
            {{ isLogin ? 'Sign Up' : 'Login' }}
          </a>
        </p>
      </div>
    </div>
  `
};
