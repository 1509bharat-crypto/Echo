const { createApp } = Vue;
const { createRouter, createWebHistory } = VueRouter;

// API helper
const api = {
  baseURL: '/api',
  token: localStorage.getItem('token'),

  setToken(token) {
    this.token = token;
    localStorage.setItem('token', token);
  },

  clearToken() {
    this.token = null;
    localStorage.removeItem('token');
  },

  async request(method, endpoint, data = null) {
    const config = {
      method,
      url: `${this.baseURL}${endpoint}`,
      headers: {}
    };

    if (this.token) {
      config.headers['Authorization'] = `Bearer ${this.token}`;
    }

    if (data) {
      if (data instanceof FormData) {
        config.data = data;
      } else {
        config.headers['Content-Type'] = 'application/json';
        config.data = JSON.stringify(data);
      }
    }

    try {
      const response = await axios(config);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  }
};

// Router
const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', component: LoginPage },
    { path: '/upload', component: UploadPage, meta: { requiresAuth: true } },
    { path: '/swipe', component: SwipePage, meta: { requiresAuth: true } },
    { path: '/gallery', component: GalleryPage, meta: { requiresAuth: true } }
  ]
});

// Navigation guard
router.beforeEach((to, from, next) => {
  const isAuthenticated = !!api.token;

  if (to.meta.requiresAuth && !isAuthenticated) {
    next('/');
  } else if (to.path === '/' && isAuthenticated) {
    next('/upload');
  } else {
    next();
  }
});

// Root App Component
const app = createApp({
  data() {
    return {
      api
    };
  },

  template: `
    <div class="app-container">
      <router-view></router-view>
    </div>
  `,

  provide() {
    return {
      api: this.api
    };
  }
});

app.use(router);
app.mount('#app');
