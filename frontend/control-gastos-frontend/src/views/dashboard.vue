<script setup>
import { onMounted, ref, computed } from 'vue'

const user = ref('')
const gastos = ref([])
const descripcion = ref('')
const monto = ref('')

const token = localStorage.getItem('token')
if (!token) window.location.href = '/'

const totalGastado = computed(() =>
  gastos.value.reduce((acc, g) => acc + Number(g.monto), 0)
)
const promedioGasto = computed(() =>
  gastos.value.length ? totalGastado.value / gastos.value.length : 0
)
const userInitial = computed(() => user.value?.[0]?.toUpperCase() || '?')

const formatCOP = (val) =>
  Number(val).toLocaleString('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 })

const mesActual = new Date().toLocaleDateString('es-CO', { month: 'long', year: 'numeric' })

const cargarGastos = async () => {
  const res = await fetch('http://localhost:3000/gastos', {
    headers: { Authorization: `Bearer ${token}` }
  })
  gastos.value = await res.json()
}

const crearGasto = async () => {
  if (!descripcion.value || !monto.value) return
  await fetch('http://localhost:3000/gastos', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ descripcion: descripcion.value, monto: monto.value })
  })
  descripcion.value = ''
  monto.value = ''
  cargarGastos()
}

const cargarUsuario = async () => {
  const res = await fetch('http://localhost:3000/dashboard', {
    headers: { Authorization: `Bearer ${token}` }
  })
  const data = await res.json()
  user.value = data.user.email
}

const logout = () => {
  localStorage.removeItem('token')
  window.location.href = '/'
}

onMounted(() => {
  cargarUsuario()
  cargarGastos()
})
</script>

<template>
  <div class="db-app">
    <aside class="db-sidebar">
      <div class="db-brand">
        <div class="db-brand-mark">
          <svg viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.5">
            <rect x="1" y="1" width="5" height="5" rx="1"/>
            <rect x="8" y="1" width="5" height="5" rx="1"/>
            <rect x="1" y="8" width="5" height="5" rx="1"/>
            <rect x="8" y="8" width="5" height="5" rx="1"/>
          </svg>
        </div>
        <span class="db-brand-name">BetaCash</span>
      </div>

      <div class="db-user-row">
        <div class="db-avatar">{{ userInitial }}</div>
        <div class="db-user-email" :title="user">{{ user }}</div>
      </div>

      <nav class="db-nav">
        <div class="db-nav-item db-active">
          <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5">
            <rect x="1" y="1" width="6" height="6" rx="1"/>
            <rect x="9" y="1" width="6" height="6" rx="1"/>
            <rect x="1" y="9" width="6" height="6" rx="1"/>
            <rect x="9" y="9" width="6" height="6" rx="1"/>
          </svg>
          Dashboard
        </div>
        <div class="db-nav-item">
          <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round">
            <path d="M2 4h12M2 8h12M2 12h8"/>
          </svg>
          Historial
        </div>
        <div class="db-nav-item">
          <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round">
            <polyline points="2,12 6,7 9,10 14,4"/>
          </svg>
          Reportes
        </div>
        <div class="db-nav-item">
          <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5">
            <circle cx="8" cy="8" r="6"/><circle cx="8" cy="8" r="2"/>
          </svg>
          Ajustes
        </div>
      </nav>

      <button class="db-logout" @click="logout">
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
          <path d="M6 2H3a1 1 0 00-1 1v10a1 1 0 001 1h3M10 11l4-4-4-4M14 8H6"/>
        </svg>
        Cerrar sesión
      </button>
    </aside>

    <main class="db-main">
      <div class="db-topbar">
        <div>
          <h1 class="db-page-title">Mis gastos</h1>
          <p class="db-page-sub">Resumen del mes</p>
        </div>
        <div class="db-month-tag">{{ mesActual }}</div>
      </div>

      <div class="db-stats">
        <div class="db-stat">
          <div class="db-stat-label">Total gastado</div>
          <div class="db-stat-val">{{ formatCOP(totalGastado) }}</div>
          <div class="db-stat-sub">Este mes</div>
        </div>
        <div class="db-stat">
          <div class="db-stat-label">Transacciones</div>
          <div class="db-stat-val">{{ gastos.length }}</div>
          <div class="db-stat-sub">Registradas</div>
        </div>
        <div class="db-stat">
          <div class="db-stat-label">Promedio</div>
          <div class="db-stat-val">{{ formatCOP(promedioGasto) }}</div>
          <div class="db-stat-sub">Por transacción</div>
        </div>
      </div>

      <div class="db-content">
        <div class="db-left-col">
          <div class="db-card">
            <div class="db-card-title">Nuevo gasto</div>
            <div class="db-form-row">
              <div class="db-field">
                <label>Descripción</label>
                <input v-model="descripcion" placeholder="Ej: Almuerzo" />
              </div>
              <div class="db-field">
                <label>Monto</label>
                <input v-model="monto" type="number" placeholder="0" />
              </div>
            </div>
            <button class="db-add-btn" @click="crearGasto">Agregar gasto</button>
          </div>

          <div class="db-card">
            <div class="db-card-title">Últimos gastos</div>
            <div v-if="gastos.length === 0" class="db-empty">Sin gastos registrados</div>
            <div v-else class="db-expense-list">
              <div v-for="g in gastos" :key="g.id" class="db-exp-item">
                <div class="db-exp-left">
                  <div class="db-exp-dot"></div>
                  <div>
                    <div class="db-exp-name">{{ g.descripcion }}</div>
                    <div class="db-exp-cat">Gasto</div>
                  </div>
                </div>
                <div class="db-exp-amt">−{{ formatCOP(g.monto) }}</div>
              </div>
            </div>
          </div>
        </div>

        <div class="db-card db-side-card">
          <div class="db-card-title">Por categoría</div>
          <div class="db-cat-list">
            <div class="db-cat-item">
              <div class="db-cat-header"><span>Alimentación</span><span>68%</span></div>
              <div class="db-bar-track"><div class="db-bar-fill" style="width:68%;opacity:0.7"></div></div>
            </div>
            <div class="db-cat-item">
              <div class="db-cat-header"><span>Compras</span><span>32%</span></div>
              <div class="db-bar-track"><div class="db-bar-fill" style="width:32%;opacity:0.35"></div></div>
            </div>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&display=swap');

.db-app {
  display: grid;
  grid-template-columns: 220px 1fr;
  min-height: 100vh;
  font-family: 'Inter', sans-serif;
  background: #f5f5f3;
  color: #1a1a1a;
}

.db-sidebar {
  background: #ffffff;
  border-right: 0.5px solid rgba(0,0,0,0.08);
  padding: 24px 16px;
  display: flex;
  flex-direction: column;
  gap: 24px;
  position: sticky;
  top: 0;
  height: 100vh;
}

.db-brand { display: flex; align-items: center; gap: 10px; padding: 4px 8px; }
.db-brand-mark {
  width: 28px; height: 28px; border-radius: 6px;
  background: #f0efed; border: 0.5px solid rgba(0,0,0,0.14);
  display: flex; align-items: center; justify-content: center;
}
.db-brand-mark svg { width: 14px; height: 14px; }
.db-brand-name { font-size: 15px; font-weight: 600; letter-spacing: -0.3px; }

.db-user-row {
  display: flex; align-items: center; gap: 10px;
  padding: 10px; border: 0.5px solid rgba(0,0,0,0.08);
  border-radius: 10px; background: #f0efed;
}
.db-avatar {
  width: 32px; height: 32px; border-radius: 50%;
  background: #e4e3e0; border: 0.5px solid rgba(0,0,0,0.14);
  display: flex; align-items: center; justify-content: center;
  font-size: 12px; font-weight: 500; flex-shrink: 0; color: #737370;
}
.db-user-email {
  font-size: 12px; color: #737370;
  overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
}

.db-nav { display: flex; flex-direction: column; gap: 2px; flex: 1; }
.db-nav-item {
  padding: 9px 12px; border-radius: 8px; font-size: 13px;
  color: #737370; cursor: pointer;
  display: flex; align-items: center; gap: 10px;
  transition: background 0.15s;
}
.db-nav-item svg { width: 15px; height: 15px; flex-shrink: 0; }
.db-nav-item.db-active { background: #f0efed; color: #1a1a1a; font-weight: 500; }
.db-nav-item:not(.db-active):hover { background: #f0efed; }

.db-logout {
  padding: 9px 12px; border-radius: 8px; font-size: 13px;
  color: #c0392b; cursor: pointer;
  display: flex; align-items: center; gap: 10px;
  border: none; background: none; font-family: 'Inter', sans-serif;
  width: 100%; transition: background 0.15s;
}
.db-logout svg { width: 15px; height: 15px; }
.db-logout:hover { background: #fef2f2; }

.db-main { padding: 32px; display: flex; flex-direction: column; gap: 24px; }

.db-topbar { display: flex; justify-content: space-between; align-items: center; }
.db-page-title { font-size: 18px; font-weight: 600; letter-spacing: -0.3px; }
.db-page-sub { font-size: 13px; color: #737370; margin-top: 2px; }
.db-month-tag {
  font-size: 12px; color: #737370;
  background: #ffffff; border: 0.5px solid rgba(0,0,0,0.08);
  border-radius: 8px; padding: 6px 12px; text-transform: capitalize;
}

.db-stats { display: grid; grid-template-columns: repeat(3,1fr); gap: 12px; }
.db-stat { background: #f0efed; border-radius: 8px; padding: 16px; }
.db-stat-label { font-size: 11px; color: #737370; text-transform: uppercase; letter-spacing: 0.4px; margin-bottom: 8px; }
.db-stat-val { font-size: 22px; font-weight: 600; letter-spacing: -0.5px; }
.db-stat-sub { font-size: 11px; color: #a8a8a5; margin-top: 4px; }

.db-content { display: grid; grid-template-columns: 1fr 280px; gap: 16px; }
.db-left-col { display: flex; flex-direction: column; gap: 16px; }

.db-card {
  background: #ffffff; border: 0.5px solid rgba(0,0,0,0.08);
  border-radius: 12px; padding: 20px;
}
.db-card-title {
  font-size: 11px; font-weight: 500; color: #737370;
  text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 16px;
}

.db-form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 10px; }
.db-field { display: flex; flex-direction: column; gap: 5px; }
.db-field label { font-size: 11px; color: #737370; text-transform: uppercase; letter-spacing: 0.4px; font-weight: 500; }
.db-field input {
  background: #f0efed; border: 0.5px solid rgba(0,0,0,0.08);
  border-radius: 8px; padding: 9px 12px; color: #1a1a1a;
  font-size: 13px; font-family: 'Inter', sans-serif;
  outline: none; transition: border-color 0.15s;
}
.db-field input:focus { border-color: rgba(0,0,0,0.25); }
.db-field input::placeholder { color: #a8a8a5; }

.db-add-btn {
  width: 100%; background: #f0efed; border: 0.5px solid rgba(0,0,0,0.14);
  border-radius: 8px; padding: 10px; font-size: 13px; font-weight: 500;
  color: #1a1a1a; cursor: pointer; font-family: 'Inter', sans-serif;
  margin-top: 4px; transition: background 0.15s;
}
.db-add-btn:hover { background: #e4e3e0; }

.db-expense-list { display: flex; flex-direction: column; }
.db-exp-item {
  display: flex; align-items: center; justify-content: space-between;
  padding: 12px 4px; border-bottom: 0.5px solid rgba(0,0,0,0.06);
}
.db-exp-item:last-child { border-bottom: none; }
.db-exp-left { display: flex; align-items: center; gap: 12px; }
.db-exp-dot { width: 7px; height: 7px; border-radius: 50%; background: rgba(0,0,0,0.2); flex-shrink: 0; }
.db-exp-name { font-size: 14px; }
.db-exp-cat { font-size: 11px; color: #a8a8a5; margin-top: 2px; }
.db-exp-amt { font-size: 13px; font-weight: 500; color: #c0392b; }
.db-empty { padding: 28px 0; text-align: center; font-size: 13px; color: #a8a8a5; }

.db-side-card { align-self: start; }
.db-cat-list { display: flex; flex-direction: column; gap: 14px; }
.db-cat-header { display: flex; justify-content: space-between; font-size: 12px; color: #737370; margin-bottom: 6px; }
.db-bar-track { height: 4px; background: #f0efed; border-radius: 2px; }
.db-bar-fill { height: 100%; background: #1a1a1a; border-radius: 2px; }
</style>