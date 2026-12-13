<template>
  <div class="layout">
    <Sidebar :active="active" @navigate="active = $event" />

    <div class="main">
      <Header :title="currentMeta.title" :subtitle="currentMeta.subtitle" :icon="currentMeta.icon" />

      <main class="content">
        <div class="content-inner">
          <!-- Bandeau info -->
          <div class="banner">
            <div class="banner-icon">
              <Sparkles :size="20" />
            </div>
            <div class="banner-text">
              <strong>Interface prête à être connectée</strong>
              <span>Les tables ci-dessous sont vides — prêtes à recevoir vos données via l'API.</span>
            </div>
            <span class="banner-badge">Étape 1 · MEA</span>
          </div>

          <!-- Table principale -->
          <DataTable
            :key="active"
            :title="currentMeta.title"
            :subtitle="currentMeta.subtitle"
            :icon="currentMeta.icon"
            :columns="currentMeta.columns"
            :accent="currentMeta.accent"
            :rows="rows"
          />
        </div>
      </main>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import Sidebar from './components/Sidebar.vue'
import Header from './components/Header.vue'
import DataTable from './components/DataTable.vue'
import api from './services/api'
import { Sparkles } from 'lucide-vue-next'

import {
  ShieldCheck, Users, HeartPulse, Stethoscope, Building2,
  CalendarDays, FileText, ScrollText,
} from 'lucide-vue-next'

const active = ref('roles')

const tables = {
  roles: {
    title: 'Rôles',
    subtitle: 'Les droits d\'accès de la clinique',
    icon: ShieldCheck,
    accent: '#0d9488',
    columns: [
      { key: 'id', label: 'ID', type: 'id' },
      { key: 'nom', label: 'Nom', type: 'text' },
      { key: 'description', label: 'Description', type: 'text' },
    ],
  },
  utilisateurs: {
    title: 'Utilisateurs',
    subtitle: 'Tous les comptes — personnel et patients',
    icon: Users,
    accent: '#0ea5e9',
    columns: [
      { key: 'id', label: 'ID', type: 'id' },
      { key: 'nom', label: 'Nom', type: 'text' },
      { key: 'email', label: 'Email', type: 'email' },
      { key: 'mot_de_passe', label: 'Mot de passe (haché)', type: 'password' },
      { key: 'photo', label: 'Photo', type: 'image' },
      { key: 'roleId', label: 'Rôle (FK)', type: 'fk' },
    ],
  },
  patients: {
    title: 'Patients',
    subtitle: 'Le profil médical, relié à un compte',
    icon: HeartPulse,
    accent: '#ec4899',
    columns: [
      { key: 'id', label: 'ID', type: 'id' },
      { key: 'date_naissance', label: 'Date naissance', type: 'date' },
      { key: 'sexe', label: 'Sexe', type: 'text' },
      { key: 'telephone', label: 'Téléphone', type: 'text' },
      { key: 'adresse', label: 'Adresse', type: 'text' },
      { key: 'numero_assurance_maladie', label: 'N° assurance', type: 'text' },
      { key: 'allergies', label: 'Allergies', type: 'text' },
      { key: 'antecedents', label: 'Antécédents', type: 'text' },
      { key: 'utilisateurId', label: 'Utilisateur (FK)', type: 'fk' },
    ],
  },
  medecins: {
    title: 'Médecins',
    subtitle: 'Le profil du médecin, relié à un compte',
    icon: Stethoscope,
    accent: '#8b5cf6',
    columns: [
      { key: 'id', label: 'ID', type: 'id' },
      { key: 'numero_licence', label: 'N° licence', type: 'text' },
      { key: 'telephone', label: 'Téléphone', type: 'text' },
      { key: 'photo', label: 'Photo', type: 'image' },
      { key: 'utilisateurId', label: 'Utilisateur (FK)', type: 'fk' },
      { key: 'departementId', label: 'Département (FK)', type: 'fk' },
    ],
  },
  departments: {
    title: 'Départements',
    subtitle: 'Les services de la clinique',
    icon: Building2,
    accent: '#f59e0b',
    columns: [
      { key: 'id', label: 'ID', type: 'id' },
      { key: 'nom', label: 'Nom du service', type: 'text' },
      { key: 'description', label: 'Description', type: 'text' },
      { key: 'image', label: 'Image', type: 'image' },
    ],
  },
  rendezvous: {
    title: 'Rendez-vous',
    subtitle: 'Les rendez-vous et les demandes',
    icon: CalendarDays,
    accent: '#06b6d4',
    columns: [
      { key: 'id', label: 'ID', type: 'id' },
      { key: 'date', label: 'Date', type: 'date' },
      { key: 'heure', label: 'Heure', type: 'time' },
      { key: 'statut', label: 'Statut', type: 'status' },
      { key: 'patientId', label: 'Patient (FK)', type: 'fk' },
      { key: 'medecinId', label: 'Médecin (FK)', type: 'fk' },
    ],
  },
  consultations: {
    title: 'Consultations',
    subtitle: 'Ordonnances, notes et soins donnés',
    icon: FileText,
    accent: '#22c55e',
    columns: [
      { key: 'id', label: 'ID', type: 'id' },
      { key: 'description', label: 'Description', type: 'text' },
      { key: 'instructions', label: 'Instructions', type: 'text' },
      { key: 'document', label: 'Ordonnance', type: 'file' },
      { key: 'rendezVousId', label: 'Rendez-vous (FK)', type: 'fk' },
    ],
  },
  journal: {
    title: 'Journal d\'accès',
    subtitle: 'Traçabilité — signature cybersécurité / Loi 25',
    icon: ScrollText,
    accent: '#ef4444',
    columns: [
      { key: 'id', label: 'ID', type: 'id' },
      { key: 'action', label: 'Action', type: 'text' },
      { key: 'date', label: 'Date', type: 'datetime' },
      { key: 'utilisateurId', label: 'Utilisateur (FK)', type: 'fk' },
      { key: 'patientId', label: 'Patient (FK)', type: 'fk' },
    ],
  },
}

const currentMeta = computed(() => tables[active.value])

// Connexion à l'API pour les modules de Chaimae
const rows = ref([])
const endpoints = {
  utilisateurs: '/utilisateurs',
  patients: '/patients',
  medecins: '/medecins',
}

async function loadRows() {
  const url = endpoints[active.value]
  if (!url) {
    rows.value = []
    return
  }
  try {
    const res = await api.get(url)
    rows.value = Array.isArray(res.data) ? res.data : res.data.data || []
  } catch (e) {
    rows.value = []
  }
}

watch(active, loadRows)
onMounted(loadRows)
</script>

<style scoped>
.layout {
  display: flex;
  height: 100vh;
  overflow: hidden;
}

.main {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  min-width: 0;
}

.content {
  flex: 1;
  overflow-y: auto;
  padding: 32px;
}

.content-inner {
  max-width: 1400px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.banner {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px 20px;
  background: linear-gradient(135deg, rgba(13, 148, 136, 0.06), rgba(14, 165, 233,  0.06));
  border: 1px solid rgba(13, 148, 136, 0.15);
  border-radius: var(--radius);
}

.banner-icon {
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, var(--primary), var(--accent));
  color: white;
  border-radius: 12px;
  flex-shrink: 0;
}

.banner-text {
  display: flex;
  flex-direction: column;
  gap: 2px;
  flex: 1;
}

.banner-text strong {
  font-size: 14px;
  color: var(--text);
}

.banner-text span {
  font-size: 13px;
  color: var(--text-muted);
}

.banner-badge {
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  padding: 6px 12px;
  background: white;
  border: 1px solid var(--border);
  border-radius: 20px;
  color: var(--primary-dark);
  flex-shrink: 0;
}

@media (max-width: 768px) {
  .content { padding: 16px; }
  .banner { flex-wrap: wrap; }
  .banner-badge { display: none; }
}
</style>