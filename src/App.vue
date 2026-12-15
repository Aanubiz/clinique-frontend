<template>
  <div class="layout">
    <Sidebar :active="active" @navigate="active = $event" />

    <div class="main">
      <Header
        :title="currentMeta.title"
        :subtitle="currentMeta.subtitle"
        :icon="currentMeta.icon"
        :accent="currentMeta.accent"
        :authenticated="authenticated"
        :display-name="displayName"
        :initials="initials"
        @login="loginDialogOpen = true"
        @logout="logout"
      />

      <main class="content">
        <div class="content-inner">
          <!-- Table principale -->
          <DataTable
            :key="active"
            :title="currentMeta.title"
            :subtitle="currentMeta.subtitle"
            :icon="currentMeta.icon"
            :columns="currentMeta.columns"
            :accent="currentMeta.accent"
            :rows="rows"
            :loading="loading"
            :error="error"
            :crud-enabled="canMutate"
            @create="openCreateDialog"
            @edit="openEditDialog"
            @delete="deleteRow"
          />
        </div>
      </main>
    </div>

    <LoginDialog
      :open="loginDialogOpen"
      :busy="loggingIn"
      :error="loginError"
      @submit="login"
      @cancel="closeLoginDialog"
    />

    <CrudDialog
      :open="dialogOpen"
      :title="currentMeta.title"
      :columns="currentMeta.columns"
      :row="editingRow"
      :busy="saving"
      :error="crudError"
      @save="saveRow"
      @cancel="closeDialog"
    />
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import Sidebar from './components/Sidebar.vue'
import Header from './components/Header.vue'
import DataTable from './components/DataTable.vue'
import CrudDialog from './components/CrudDialog.vue'
import LoginDialog from './components/LoginDialog.vue'
import api from './services/api'

import {
  ShieldCheck, 
  Users, 
  HeartPulse, 
  Stethoscope, 
  Building2,
  CalendarDays, 
  FileText, 
  ScrollText,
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
const crudModules = new Set([
  'utilisateurs',
  'patients',
  'medecins',
  'roles',
  'departments',
  'rendezvous',
  'consultations',
])
const crudEnabled = computed(() => crudModules.has(active.value))

// Connexion à l'API pour les modules de Chaimae
const rows = ref([])
const loading = ref(false)
const error = ref('')
const dialogOpen = ref(false)
const loginDialogOpen = ref(false)
const loggingIn = ref(false)
const loginError = ref('')
const token = ref(localStorage.getItem('token') || '')
const authName = ref(localStorage.getItem('authName') || '')
const authenticated = computed(() => Boolean(token.value))
const canMutate = computed(() => crudEnabled.value && authenticated.value)
const displayName = computed(() => {
  if (authName.value) return authName.value
  const email = localStorage.getItem('authEmail')
  return email ? email.split('@')[0] : 'Utilisateur'
})
const initials = computed(() => {
  const name = displayName.value
  return name === 'Utilisateur'
    ? 'US'
    : name.split(/[._-]/).filter(Boolean).slice(0, 2).map(part => part[0].toUpperCase()).join('')
})
const editingRow = ref(null)
const saving = ref(false)
const crudError = ref('')
const endpoints = {
  utilisateurs: '/utilisateurs',
  patients: '/patients',
  medecins: '/medecins',
  //Ajouter d'autres endpoints si nécessaire pour les modules d'Idris
  roles: '/roles',
  departments: '/departements',
  rendezvous: '/rendez-vous',
  consultations: '/consultations',
  journal: '/journal-acces'
}

async function login(credentials) {
  loggingIn.value = true
  loginError.value = ''
  try {
    const res = await api.post('/auth/login', credentials)
    token.value = res.data.token
    localStorage.setItem('token', token.value)
    localStorage.setItem('authEmail', credentials.email)

    try {
      const payload = JSON.parse(atob(token.value.split('.')[1]))
      if (payload.id) {
        const userRes = await api.get(`/utilisateurs/${payload.id}`)
        authName.value = userRes.data.nom || ''
        if (authName.value) localStorage.setItem('authName', authName.value)
      }
    } catch {
      authName.value = ''
      localStorage.removeItem('authName')
    }

    loginDialogOpen.value = false
    await loadRows()
  } catch (e) {
    loginError.value = e.response?.data?.message || 'Connexion impossible. Vérifiez vos identifiants.'
  } finally {
    loggingIn.value = false
  }
}

//Ferme la boite de dialoque de connexion et réinitialise le mot de passe et l'erreur
function closeLoginDialog() {
  if (loggingIn.value) return
  loginDialogOpen.value = false
  loginError.value = ''
}

//Se déconnecter de l'application
function logout() {
  token.value = ''
  authName.value = ''
  localStorage.removeItem('token')//réinitialise le token
  localStorage.removeItem('authEmail')//Supprime les infos de connexion
  localStorage.removeItem('authName')
  rows.value = []
  if (crudEnabled.value) loadRows() 
}

// Charge les données de la table active depuis l'API
async function loadRows() {
  const url = endpoints[active.value]
  if (!url) {
    rows.value = []
    loading.value = false
    error.value = ''
    return
  }

  loading.value = true
  error.value = ''
  try {
    const res = await api.get(url)
    rows.value = Array.isArray(res.data) ? res.data : res.data.data || []
  } catch (e) {
    rows.value = []
    error.value = e.response?.data?.message || 'Impossible de charger les données. Vérifiez que le serveur API et la base de données sont accessibles.'
  } finally {
    loading.value = false
  }
}

// Ouvre la boîte de dialogue pour créer une nouvelle entrée
function openCreateDialog() {
  editingRow.value = null
  crudError.value = ''
  dialogOpen.value = true
}

// Ouvre la boîte de dialogue pour modifier une entrée existante
function openEditDialog(row) {
  editingRow.value = row
  crudError.value = ''
  dialogOpen.value = true
}

// Ferme la boîte de dialogue 
function closeDialog() {
  if (saving.value) return
  dialogOpen.value = false
  editingRow.value = null
  crudError.value = ''
}

// Enregistre les modifications d'une entrée
async function saveRow(values) {
  const url = endpoints[active.value]
  if (!url || !canMutate.value) return

  saving.value = true
  crudError.value = ''
  try {
    const hasFile = Object.values(values).some((value) => value instanceof File)
    let payload = values
    if (hasFile) {
      payload = new FormData()
      for (const [key, value] of Object.entries(values)) {
        if (value !== null && value !== undefined && value !== '') payload.append(key, value)
      }
    }

    if (editingRow.value) {
      await api.put(`${url}/${editingRow.value.id}`, payload)
    } else {
      await api.post(url, payload)
    }

    dialogOpen.value = false
    editingRow.value = null
    await loadRows()
  } catch (e) {
    crudError.value = e.response?.data?.message || 'Enregistrement impossible. Vérifiez vos droits et les champs saisis.'
  } finally {
    saving.value = false
  }
}

// Supprime une entrée
async function deleteRow(row) {
  const url = endpoints[active.value]
  if (!url || !canMutate.value) return
  if (!window.confirm(`Supprimer cette entrée de ${currentMeta.value.title.toLowerCase()} ? Cette action est irréversible.`)) return

  error.value = ''
  try {
    await api.delete(`${url}/${row.id}`)
    await loadRows()
  } catch (e) {
    error.value = e.response?.data?.message || 'Suppression impossible. Vérifiez vos droits et réessayez.'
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

@media (max-width: 768px) {
  .content { padding: 16px; }
}
</style>