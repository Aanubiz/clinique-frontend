<template>
  <div v-if="open" class="dialog-backdrop" @click.self="$emit('cancel')">
    <section class="dialog" role="dialog" aria-modal="true" aria-labelledby="login-title">
      <header class="dialog-head">
        <div>
          <h2 id="login-title">Connexion</h2>
          <p>Authentifiez-vous avec un compte autorisé.</p>
        </div>
        <button class="close-btn" type="button" title="Fermer" :disabled="busy" @click="$emit('cancel')">
          <X :size="18" />
        </button>
      </header>

      <form class="login-form" @submit.prevent="submit">
        <label>
          <span>Courriel</span>
          <input v-model="email" type="email" autocomplete="email" required placeholder="admin@clinique.ca" />
        </label>
        <label>
          <span>Mot de passe</span>
          <input v-model="motDePasse" type="password" autocomplete="current-password" required />
        </label>
        <p v-if="error" class="form-error" role="alert">{{ error }}</p>
        <footer>
          <button class="btn btn-ghost" type="button" :disabled="busy" @click="$emit('cancel')">Annuler</button>
          <button class="btn btn-primary" type="submit" :disabled="busy">
            {{ busy ? 'Connexion…' : 'Se connecter' }}
          </button>
        </footer>
      </form>
    </section>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue'
import { X } from 'lucide-vue-next'

const props = defineProps({
  open: Boolean,
  busy: Boolean,
  error: String,
})

const emit = defineEmits(['submit', 'cancel'])
const email = ref('')
const motDePasse = ref('')

watch(() => props.open, (open) => {
  if (!open) motDePasse.value = ''
})

function submit() {
  emit('submit', { email: email.value, mot_de_passe: motDePasse.value })
}
</script>

<style scoped>
.dialog-backdrop { position: fixed; inset: 0; z-index: 1100; display: grid; place-items: center; padding: 20px; background: rgba(15,23,42,.52); }
.dialog { width: min(100%, 440px); background: white; border: 1px solid var(--border); border-radius: 12px; box-shadow: var(--shadow-lg); }
.dialog-head { display: flex; justify-content: space-between; gap: 16px; padding: 22px 24px; border-bottom: 1px solid var(--border); }
.dialog-head h2 { font-size: 19px; }
.dialog-head p { margin-top: 4px; color: var(--text-muted); font-size: 13px; }
.close-btn { display: grid; place-items: center; width: 36px; height: 36px; border: 1px solid var(--border); border-radius: 8px; background: white; color: var(--text-muted); cursor: pointer; }
.login-form { display: grid; gap: 16px; padding: 22px 24px 24px; }
.login-form label { display: grid; gap: 6px; font-size: 13px; font-weight: 600; }
.login-form input { width: 100%; padding: 10px 12px; border: 1px solid var(--border); border-radius: 7px; font: inherit; }
.login-form input:focus { outline: 2px solid color-mix(in srgb, var(--primary) 25%, transparent); border-color: var(--primary); }
.form-error { color: #b91c1c; font-size: 13px; }
.login-form footer { display: flex; justify-content: flex-end; gap: 8px; }
@media (max-width: 600px) { .dialog-backdrop { padding: 12px; } .dialog-head, .login-form { padding-left: 18px; padding-right: 18px; } }
</style>
