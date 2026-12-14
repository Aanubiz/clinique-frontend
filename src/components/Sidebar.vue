<template>
  <aside class="sidebar">
    <div class="brand">
      <div class="brand-logo">
        <HeartPulse :size="22" />
      </div>
      <div class="brand-text">
        <h1>Clinique</h1>
        <span>Santé</span>
      </div>
    </div>

    <nav class="nav">
      <p class="nav-label">Modèle de données</p>
      <button
        v-for="item in items"
        :key="item.key"
        class="nav-item"
        :class="{ active: active === item.key }"
        @click="$emit('navigate', item.key)"
      >
        <component :is="item.icon" :size="18" class="nav-icon" />
        <span class="nav-text">{{ item.label }}</span>
        <span v-if="active === item.key" class="nav-dot" />
      </button>
    </nav>

    <div class="sidebar-footer">
      <div class="footer-card">
        <div class="footer-icon">
          <ShieldCheck :size="18" />
        </div>
        <div>
          <strong>Loi 25</strong>
          <span>Conforme</span>
        </div>
      </div>
      <p class="version">v1.0 · MEA</p>
    </div>
  </aside>
</template>

<script setup>
import {
  HeartPulse, 
  ShieldCheck, 
  Users, 
  Stethoscope, 
  Building2,
  CalendarDays, 
  FileText, 
  ScrollText, 
  HeartHandshake,
} from 'lucide-vue-next'

defineProps({
  active: { type: String, default: 'roles' },
})
defineEmits(['navigate'])

const items = [
  { key: 'roles', label: 'Rôles', icon: ShieldCheck },
  { key: 'utilisateurs', label: 'Utilisateurs', icon: Users },
  { key: 'patients', label: 'Patients', icon: HeartHandshake },
  { key: 'medecins', label: 'Médecins', icon: Stethoscope },
  { key: 'departments', label: 'Départements', icon: Building2 },
  { key: 'rendezvous', label: 'Rendez-vous', icon: CalendarDays },
  { key: 'consultations', label: 'Consultations', icon: FileText },
  { key: 'journal', label: 'Journal d\'accès', icon: ScrollText },
]
</script>

<style scoped>
.sidebar {
  width: 260px;
  flex-shrink: 0;
  background: var(--sidebar-bg);
  border-right: 1px solid rgba(255, 255, 255, 0.08);
  display: flex;
  flex-direction: column;
  padding: 24px 16px;
  color: #cbd5e1;
  overflow-y: auto;
}

.brand {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 0 8px 24px;
  border-bottom: 1px solid rgba(255,255,255,0.06);
  margin-bottom: 24px;
}

.brand-logo {
  width: 44px;
  height: 44px;
  border-radius: 12px;
  background: linear-gradient(135deg, var(--primary), var(--accent));
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  box-shadow: 0 6px 20px rgba(13, 148, 136, 0.35);
}

.brand-text h1 {
  font-size: 16px;
  font-weight: 800;
  color: white;
  line-height: 1.1;
}
.brand-text span {
  font-size: 12px;
  color: var(--primary-light);
  font-weight: 600;
  letter-spacing: 0.05em;
  text-transform: uppercase;
}

.nav {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.nav-label {
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: #475569;
  padding: 0 12px 8px;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 11px 12px;
  border: none;
  background: transparent;
  color: #94a3b8;
  font-family: inherit;
  font-size: 14px;
  font-weight: 500;
  border-radius: 10px;
  cursor: pointer;
  transition: all 0.18s ease;
  text-align: left;
  position: relative;
}

.nav-item:hover {
  background: var(--sidebar-hover);
  color: white;
}

.nav-item.active {
  background: linear-gradient(135deg, rgba(13, 148, 136, 0.9), rgba(14, 165, 233, 0.9));
  color: white;
  font-weight: 600;
  box-shadow: 0 6px 20px rgba(13, 148, 136, 0.35);
}

.nav-icon { flex-shrink: 0; }
.nav-text { flex: 1; }

.nav-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: white;
  box-shadow: 0 0 8px white;
}

.sidebar-footer {
  padding-top: 16px;
  border-top: 1px solid rgba(255,255,255,0.06);
}

.footer-card {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  background: rgba(13, 148, 136, 0.1);
  border: 1px solid rgba(13, 148, 136, 0.2);
  border-radius: 10px;
}

.footer-icon {
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(13, 148, 136, 0.2);
  color: var(--primary-light);
  border-radius: 8px;
  flex-shrink: 0;
}

.footer-card strong {
  display: block;
  font-size: 12px;
  color: white;
}
.footer-card span {
  font-size: 11px;
  color: var(--primary-light);
}

.version {
  font-size: 10px;
  color: #475569;
  text-align: center;
  margin-top: 12px;
  letter-spacing: 0.05em;
}

@media (max-width: 900px) {
  .sidebar { width: 72px; padding: 20px 8px; }
  .brand-text, .nav-text, .nav-label, .nav-dot, .sidebar-footer { display: none; }
  .brand { justify-content: center; padding: 0 0 20px; }
  .nav-item { justify-content: center; padding: 12px; }
}
</style>