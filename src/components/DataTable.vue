<template>
  <div class="card" :style="{ '--accent': accent }">
    <div class="card-head">
      <div class="card-head-left">
        <h3>{{ title }}</h3>
        <span class="count-badge">{{ rows.length }} ligne{{ rows.length > 1 ? 's' : '' }}</span>
      </div>
      <div class="card-head-actions">
        <button class="btn btn-ghost">
          <Filter :size="15" />
          Filtrer
        </button>
        <button v-if="crudEnabled" class="btn btn-primary" @click="$emit('create')">
          <Plus :size="15" />
          Ajouter
        </button>
      </div>
    </div>

    <div class="table-wrap">
      <table class="data-table">
        <thead>
          <tr>
            <th class="check-col">
              <input type="checkbox" disabled />
            </th>
            <th v-for="col in columns" :key="col.key">
              <div class="th-inner">
                <span>{{ col.label }}</span>
              </div>
            </th>
            <th class="actions-col">Actions</th>
          </tr>
        </thead>
        <tbody>
          <template v-if="loading">
            <tr class="empty-row">
              <td :colspan="columns.length + 2">
                <div class="empty-state">
                  <div class="loading-spinner" />
                  <h4>Chargement des données</h4>
                  <p>Récupération des {{ title.toLowerCase() }} depuis le serveur.</p>
                </div>
              </td>
            </tr>
          </template>
          <template v-else-if="error">
            <tr class="empty-row">
              <td :colspan="columns.length + 2">
                <div class="empty-state error-state">
                  <h4>Les données ne peuvent pas être chargées</h4>
                  <p>{{ error }}</p>
                </div>
              </td>
            </tr>
          </template>
          <template v-else-if="rows.length">
            <tr v-for="row in rows" :key="row.id">
              <td class="check-col">
                <input type="checkbox" />
              </td>
              <td v-for="col in columns" :key="col.key">
                <img
                  v-if="col.type === 'image' && rawValue(row, col)"
                  :src="imageUrl(rawValue(row, col))"
                  class="cell-img"
                  alt=""
                />
                <span v-else-if="col.type === 'image'" class="cell-empty">—</span>
                <span v-else-if="col.type === 'password'" class="cell-password">••••••••</span>
                <span v-else>{{ displayValue(row, col) }}</span>
              </td>
              <td class="actions-col">
                <div class="row-actions">
                  <button v-if="crudEnabled" class="icon-btn" title="Modifier" @click="$emit('edit', row)">
                    <Pencil :size="15" />
                  </button>
                  <button v-if="crudEnabled" class="icon-btn danger" title="Supprimer" @click="$emit('delete', row)">
                    <Trash2 :size="15" />
                  </button>
                </div>
              </td>
            </tr>
          </template>
          <tr v-else class="empty-row">
            <td :colspan="columns.length + 2">
              <div class="empty-state">
                <div class="empty-illustration">
                  <component :is="icon" :size="42" />
                  <span class="spark spark-1" />
                  <span class="spark spark-2" />
                  <span class="spark spark-3" />
                </div>
                <h4>Aucune donnée pour l'instant</h4>
                <p v-if="crudEnabled">Cette table est vide. Cliquez sur <strong>Ajouter</strong> ou connectez votre API pour afficher les {{ title.toLowerCase() }}.</p>
                <p v-else>Aucune entrée n’est disponible pour le moment.</p>
                <div class="empty-tags">
                  <span v-for="col in columns.slice(0, 4)" :key="col.key" class="empty-tag">
                    {{ col.label }}
                  </span>
                  <span v-if="columns.length > 4" class="empty-tag more">
                    +{{ columns.length - 4 }}
                  </span>
                </div>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="card-foot">
      <span class="foot-info">Affichage de <strong>{{ rows.length ? 1 : 0 }}</strong> à <strong>{{ rows.length }}</strong> sur <strong>{{ rows.length }}</strong> entrées</span>
      <div class="pagination">
        <button class="page-btn" disabled>
          <ChevronLeft :size="15" />
        </button>
        <button class="page-btn active">1</button>
        <button class="page-btn" disabled>
          <ChevronRight :size="15" />
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { Filter, Plus, ChevronLeft, ChevronRight, Pencil, Trash2 } from 'lucide-vue-next'

defineProps({
  title: String,
  subtitle: String,
  icon: [Object, Function],
  accent: { type: String, default: '#0d9488' },
  columns: { type: Array, default: () => [] },
  rows: { type: Array, default: () => [] },
  loading: { type: Boolean, default: false },
  error: { type: String, default: '' },
  crudEnabled: { type: Boolean, default: false },
})

defineEmits(['create', 'edit', 'delete'])

// L'API renvoie parfois RoleId alors que la colonne s'appelle roleId :
// on essaie la clé exacte, puis avec une majuscule.
function rawValue(row, col) {
  if (row[col.key] !== undefined) return row[col.key]
  const cap = col.key.charAt(0).toUpperCase() + col.key.slice(1)
  return row[cap]
}

function displayValue(row, col) {
  const v = rawValue(row, col)
  if (v === null || v === undefined || v === '') return '—'
  if (col.type === 'date' || col.type === 'datetime') {
    const d = new Date(v)
    return isNaN(d) ? v : d.toLocaleDateString('fr-CA')
  }
  return v
}

function imageUrl(name) {
  return `http://localhost:5000/uploads/${name}`
}
</script>

<style scoped>
.card {
  background: var(--card);
  border-radius: var(--radius);
  border: 1px solid var(--border);
  box-shadow: var(--shadow);
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 20px 24px;
  border-bottom: 1px solid var(--border);
}

.card-head-left {
  display: flex;
  align-items: center;
  gap: 12px;
}
.card-head-left h3 {
  font-size: 16px;
  font-weight: 700;
}

.count-badge {
  font-size: 11px;
  font-weight: 600;
  padding: 3px 10px;
  background: var(--bg);
  border: 1px solid var(--border);
  border-radius: 20px;
  color: var(--text-muted);
}

.card-head-actions {
  display: flex;
  gap: 8px;
}

.btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 14px;
  font-family: inherit;
  font-size: 13px;
  font-weight: 600;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.15s;
  border: 1px solid transparent;
}

.btn-ghost {
  background: white;
  border-color: var(--border);
  color: var(--text-muted);
}
.btn-ghost:hover { border-color: var(--accent); color: var(--accent); }

.btn-primary {
  background: linear-gradient(135deg, var(--accent), color-mix(in srgb, var(--accent) 70%, #0ea5e9));
  color: white;
  box-shadow: 0 4px 14px color-mix(in srgb, var(--accent) 35%, transparent);
}
.btn-primary:hover { transform: translateY(-1px); box-shadow: 0 8px 20px color-mix(in srgb, var(--accent) 45%, transparent); }

.table-wrap {
  overflow-x: auto;
}

.data-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 13px;
}

.data-table thead th {
  background: #fafbfc;
  text-align: left;
  padding: 14px 16px;
  font-weight: 600;
  font-size: 11px;
  color: var(--text-muted);
  text-transform: uppercase;
  letter-spacing: 0.04em;
  border-bottom: 1px solid var(--border);
  white-space: nowrap;
}

.th-inner {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.type-tag {
  font-size: 9px;
  font-weight: 700;
  padding: 2px 6px;
  border-radius: 4px;
  width: fit-content;
  letter-spacing: 0.04em;
}
.type-id { background: #fef3c7; color: #b45309; }
.type-text { background: #e0f2fe; color: #0369a1; }
.type-email { background: #ede9fe; color: #6d28d9; }
.type-password { background: #fce7f3; color: #be185d; }
.type-image { background: #dcfce7; color: #15803d; }
.type-fk { background: #ffedd5; color: #c2410c; }
.type-date, .type-time, .type-datetime { background: #cffafe; color: #0e7490; }
.type-status { background: #f3e8ff; color: #7c3aed; }
.type-file { background: #fef2f2; color: #b91c1c; }

.check-col, .actions-col { width: 48px; }
.check-col input { accent-color: var(--accent); }

.data-table tbody td {
  padding: 14px 16px;
  border-bottom: 1px solid var(--border);
  color: var(--text);
  white-space: nowrap;
  vertical-align: middle;
}
.data-table tbody tr:hover { background: #fafbfc; }

.cell-img {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  object-fit: cover;
  display: block;
}
.cell-empty { color: var(--text-muted); }
.cell-password { color: var(--text-muted); letter-spacing: 2px; }

.row-actions {
  display: flex;
  gap: 4px;
}
.icon-btn {
  width: 30px;
  height: 30px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid var(--border);
  background: white;
  border-radius: 8px;
  color: var(--text-muted);
  cursor: pointer;
  transition: all 0.15s;
}
.icon-btn:hover { border-color: var(--accent); color: var(--accent); }
.icon-btn.danger:hover { border-color: #ef4444; color: #ef4444; }

.empty-row td {
  padding: 0;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  padding: 60px 24px;
}

.empty-illustration {
  position: relative;
  width: 88px;
  height: 88px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, color-mix(in srgb, var(--accent) 12%, white), color-mix(in srgb, var(--accent) 4%, white));
  border-radius: 24px;
  color: var(--accent);
  margin-bottom: 20px;
}

.spark {
  position: absolute;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--accent);
  opacity: 0.6;
}
.spark-1 { top: 10px; right: 12px; }
.spark-2 { bottom: 14px; left: 8px; width: 4px; height: 4px; }
.spark-3 { top: 20px; left: 10px; width: 4px; height: 4px; opacity: 0.4; }

.empty-state h4 {
  font-size: 15px;
  font-weight: 700;
  color: var(--text);
  margin-bottom: 6px;
}

.empty-state p {
  font-size: 13px;
  color: var(--text-muted);
  max-width: 380px;
  line-height: 1.5;
  margin-bottom: 20px;
}

.empty-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  justify-content: center;
}

.empty-tag {
  font-size: 11px;
  padding: 4px 10px;
  background: var(--bg);
  border: 1px solid var(--border);
  border-radius: 20px;
  color: var(--text-muted);
  font-weight: 500;
}
.empty-tag.more { background: color-mix(in srgb, var(--accent) 10%, white); color: var(--accent); border-color: color-mix(in srgb, var(--accent) 30%, white); }

.loading-spinner {
  width: 44px;
  height: 44px;
  border: 4px solid color-mix(in srgb, var(--accent) 15%, white);
  border-top-color: var(--accent);
  border-radius: 50%;
  margin-bottom: 20px;
  animation: spin 0.8s linear infinite;
}

.error-state {
  border: 1px solid #fecaca;
  background: #fff7f7;
  border-radius: 10px;
  margin: 24px;
  padding: 28px 20px;
}

.error-state h4 { color: #b91c1c; }

@keyframes spin {
  to { transform: rotate(360deg); }
}

.card-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 24px;
  border-top: 1px solid var(--border);
  background: #fafbfc;
}

.foot-info {
  font-size: 12px;
  color: var(--text-muted);
}
.foot-info strong { color: var(--text); }

.pagination {
  display: flex;
  gap: 4px;
}

.page-btn {
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid var(--border);
  background: white;
  border-radius: 8px;
  color: var(--text-muted);
  font-family: inherit;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
}
.page-btn.active {
  background: var(--accent);
  border-color: var(--accent);
  color: white;
}
.page-btn:disabled { opacity: 0.5; cursor: not-allowed; }

@media (max-width: 640px) {
  .card-head { flex-wrap: wrap; padding: 16px; }
  .card-head-actions { width: 100%; }
  .btn { flex: 1; justify-content: center; }
  .card-foot { align-items: flex-start; gap: 12px; flex-direction: column; padding: 12px 16px; }
  .empty-state { padding: 44px 16px; }
}
</style>