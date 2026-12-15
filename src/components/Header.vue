<template>
  <header class="header">
    <div class="header-left">
      <div class="header-icon" :style="{ background: `linear-gradient(135deg, ${accent}, ${accent}cc)` }">
        <component :is="icon" :size="22" />
      </div>
      <div class="header-titles">
        <h2>{{ title }}</h2>
        <p>{{ subtitle }}</p>
      </div>
    </div>

    <div class="header-right">
      <button v-if="authenticated" class="user-chip user-chip-button" type="button" title="Se déconnecter" @click="$emit('logout')">
        <div class="avatar">{{ initials }}</div>
        <div class="user-info">
          <strong>{{ displayName }}</strong>
          <span>Déconnexion</span>
        </div>
      </button>
      <button v-else class="login-button" type="button" @click="$emit('login')">Se connecter</button>
    </div>
  </header>
</template>

<script setup>
defineProps({
  title: String,
  subtitle: String,
  icon: [Object, Function],
  accent: { type: String, default: '#0d9488' },
  authenticated: { type: Boolean, default: false },
  displayName: { type: String, default: 'Utilisateur' },
  initials: { type: String, default: 'US' },
})

defineEmits(['login', 'logout'])
</script>

<style scoped>
.header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  padding: 20px 32px;
  background: white;
  border-bottom: 1px solid var(--border);
  flex-shrink: 0;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 16px;
  min-width: 0;
}

.header-icon {
  width: 48px;
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  border-radius: 14px;
  flex-shrink: 0;
  box-shadow: 0 6px 20px rgba(13, 148, 136, 0.2);
}

.header-titles h2 {
  font-size: 20px;
  font-weight: 700;
  color: var(--text);
  line-height: 1.2;
}
.header-titles p {
  font-size: 13px;
  color: var(--text-muted);
  margin-top: 2px;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-shrink: 0;
}

.search-box {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 14px;
  background: var(--bg);
  border: 1px solid var(--border);
  border-radius: 10px;
  color: var(--text-muted);
  min-width: 220px;
}
.search-box input {
  border: none;
  background: transparent;
  outline: none;
  font-family: inherit;
  font-size: 13px;
  flex: 1;
  color: var(--text);
}
.search-box kbd {
  font-size: 10px;
  padding: 2px 6px;
  background: white;
  border: 1px solid var(--border);
  border-radius: 4px;
  color: var(--text-muted);
  font-family: inherit;
}

.icon-btn {
  position: relative;
  width: 42px;
  height: 42px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--bg);
  border: 1px solid var(--border);
  border-radius: 10px;
  color: var(--text-muted);
  cursor: pointer;
  transition: all 0.15s;
}
.icon-btn:hover { background: white; color: var(--primary); }

.notif-dot {
  position: absolute;
  top: 10px;
  right: 10px;
  width: 8px;
  height: 8px;
  background: #ef4444;
  border-radius: 50%;
  border: 2px solid white;
}

user-chip-button, .login-button {
  font-family: inherit;
  cursor: pointer;
}

.login-button {
  min-height: 42px;
  padding: 0 16px;
  border: 1px solid var(--border);
  border-radius: 8px;
  background: white;
  color: var(--text);
  font-size: 13px;
  font-weight: 700;
}

.login-button:hover { border-color: var(--primary); color: var(--primary-dark); }

.user-chip {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 6px 14px 6px 6px;
  background: var(--bg);
  border: 1px solid var(--border);
  border-radius: 30px;
}

.avatar {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background: linear-gradient(135deg, var(--primary), var(--accent));
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: 700;
}

.user-info strong {
  display: block;
  font-size: 12px;
  color: var(--text);
  line-height: 1.2;
}
.user-info span {
  font-size: 10px;
  color: var(--text-muted);
}

@media (max-width: 900px) {
  .header { padding: 16px; }
  .search-box, .user-info { display: none; }
}
</style>