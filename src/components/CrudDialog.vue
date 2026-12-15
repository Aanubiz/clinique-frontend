<template>
  <div v-if="open" class="dialog-backdrop" @click.self="$emit('cancel')">
    <section class="dialog" role="dialog" aria-modal="true" :aria-labelledby="'dialog-title'">
      <header class="dialog-head">
        <div>
          <h2 id="dialog-title">{{ row ? 'Modifier' : 'Ajouter' }} {{ title.toLowerCase() }}</h2>
          <p>Renseigne les informations puis enregistre.</p>
        </div>
        <button class="close-btn" type="button" title="Fermer" :disabled="busy" @click="$emit('cancel')">
          <X :size="18" />
        </button>
      </header>

      <form class="dialog-form" @submit.prevent="submit">
        <label v-for="field in fields" :key="field.key" class="form-field">
          <span>{{ field.label }}</span>
          <textarea
            v-if="field.key === 'description' || field.key === 'instructions' || field.key === 'antecedents' || field.key === 'allergies' || field.key === 'adresse'"
            v-model="values[field.key]"
            rows="3"
          />
          <input
            v-else-if="field.type === 'file'"
            type="file"
            @change="values[field.key] = $event.target.files?.[0] || null"
          />
          <input
            v-else
            v-model="values[field.key]"
            :type="inputType(field)"
            :step="field.type === 'time' ? '60' : undefined"
            :min="field.type === 'number' || field.type === 'fk' ? 1 : undefined"
          />
        </label>

        <p v-if="error" class="form-error" role="alert">{{ error }}</p>

        <footer class="dialog-actions">
          <button class="btn btn-ghost" type="button" :disabled="busy" @click="$emit('cancel')">Annuler</button>
          <button class="btn btn-primary" type="submit" :disabled="busy">
            {{ busy ? 'Enregistrement…' : 'Enregistrer' }}
          </button>
        </footer>
      </form>
    </section>
  </div>
</template>

<script setup>
import { computed, reactive, watch } from 'vue'
import { X } from 'lucide-vue-next'

const props = defineProps({
  open: { type: Boolean, default: false },
  title: { type: String, default: '' },
  columns: { type: Array, default: () => [] },
  row: { type: Object, default: null },
  busy: { type: Boolean, default: false },
  error: { type: String, default: '' },
})

const emit = defineEmits(['save', 'cancel'])
const values = reactive({})
const fields = computed(() => props.columns.filter((field) => field.key !== 'id'))

watch([() => props.open, () => props.row, fields], () => {
  if (!props.open) return
  for (const key of Object.keys(values)) delete values[key]
  for (const field of fields.value) {
    if (props.row && field.type === 'password') {
      values[field.key] = ''
    } else {
      values[field.key] = field.type === 'file' ? null : normalizeValue(props.row?.[field.key], field.type)
    }
  }
}, { immediate: true })

function normalizeValue(value, type) {
  if (value === null || value === undefined) return ''
  if (type === 'date') return String(value).slice(0, 10)
  if (type === 'time') return String(value).slice(0, 5)
  if (type === 'datetime') return String(value).slice(0, 16)
  return value
}

function inputType(field) {
  if (field.type === 'email') return 'email'
  if (field.type === 'password') return 'password'
  if (field.type === 'date' || field.type === 'time') return field.type
  if (field.type === 'fk' || field.key === 'id') return 'number'
  return 'text'
}

function submit() {
  emit('save', { ...values })
}
</script>

<style scoped>
.dialog-backdrop {
  position: fixed;
  inset: 0;
  z-index: 1000;
  display: grid;
  place-items: center;
  padding: 20px;
  background: rgba(15, 23, 42, 0.52);
}

.dialog {
  width: min(100%, 560px);
  max-height: min(90vh, 760px);
  overflow: auto;
  background: white;
  border: 1px solid var(--border);
  border-radius: 12px;
  box-shadow: var(--shadow-lg);
}

.dialog-head {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  align-items: flex-start;
  padding: 22px 24px;
  border-bottom: 1px solid var(--border);
}

.dialog-head h2 { font-size: 19px; }
.dialog-head p { margin-top: 4px; color: var(--text-muted); font-size: 13px; }

.close-btn {
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  border: 1px solid var(--border);
  border-radius: 8px;
  color: var(--text-muted);
  background: white;
  cursor: pointer;
}

.dialog-form { display: grid; gap: 16px; padding: 22px 24px 24px; }
.form-field { display: grid; gap: 6px; color: var(--text); font-size: 13px; font-weight: 600; }
.form-field input, .form-field textarea {
  width: 100%;
  min-width: 0;
  padding: 10px 12px;
  border: 1px solid var(--border);
  border-radius: 7px;
  background: white;
  color: var(--text);
  font: inherit;
  font-weight: 400;
}
.form-field textarea { resize: vertical; }
.form-field input:focus, .form-field textarea:focus { outline: 2px solid color-mix(in srgb, var(--primary) 25%, transparent); border-color: var(--primary); }
.form-error { color: #b91c1c; font-size: 13px; line-height: 1.5; }
.dialog-actions { display: flex; justify-content: flex-end; gap: 8px; padding-top: 8px; }
.dialog-actions button:disabled, .close-btn:disabled { opacity: 0.6; cursor: wait; }

@media (max-width: 600px) {
  .dialog-backdrop { padding: 12px; }
  .dialog-head, .dialog-form { padding-left: 18px; padding-right: 18px; }
  .dialog-actions { flex-direction: column-reverse; }
  .dialog-actions button { justify-content: center; }
}
</style>
