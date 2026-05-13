<script setup>
import { onMounted, ref, computed } from 'vue'
import { useAuthStore } from '../stores/auth'
import api from '../services/api'
import sidebarImg from '../assets/tiburon.png'

const user = ref('')
const gastos = ref([])
const descripcion = ref('')
const monto = ref('')
const categoriaSeleccionada = ref('')

const categorias = [
  { name: 'Comida', icon: '🍔' },
  { name: 'Transporte', icon: '🚗' },
  { name: 'Entretenimiento', icon: '🎮' },
  { name: 'Salud', icon: '🏥' },
  { name: 'Educación', icon: '📚' },
  { name: 'Otros', icon: '📦' }
]

const auth = useAuthStore()
const token = auth.token
if (!token) window.location.href = '/'

const totalGastado = computed(() =>
  gastos.value.reduce((acc, g) => acc + Number(g.monto), 0)
)

const promedioGasto = computed(() =>
  gastos.value.length ? totalGastado.value / gastos.value.length : 0
)

const userInitial = computed(() => user.value?.[0]?.toUpperCase() || '?')

const formatCOP = (val) =>
  Number(val).toLocaleString('es-CO', { 
    style: 'currency', 
    currency: 'COP', 
    maximumFractionDigits: 0 
  })

const mesActual = new Date().toLocaleDateString('es-CO', { 
  month: 'long', 
  year: 'numeric' 
})

const cargarGastos = async () => {
  try {
    const res = await api.get('/gastos')
    gastos.value = res.data
  } catch (error) {
    console.error('Error cargando gastos:', error)
  }
}

const cargarUsuario = async () => {
  try {
    const res = await api.get('/dashboard')
    user.value = res.data.user.email
  } catch (error) {
    console.error('Error cargando usuario:', error)
  }
}

const crearGasto = async () => {
  if (!descripcion.value || !monto.value) return

  try {
    await api.post('/gastos', {
      descripcion: descripcion.value,
      monto: monto.value,
      categoria: categoriaSeleccionada.value
    })

    descripcion.value = ''
    monto.value = ''
    categoriaSeleccionada.value = ''
    cargarGastos()
  } catch (error) {
    console.error('Error creando gasto:', error)
  }
}

const logout = () => {
  auth.logout()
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
        <div class="db-user-info">
          <div class="db-user-label">Mi cuenta</div>
          <div class="db-user-email" :title="user">{{ user }}</div>
        </div>
      </div>

      <nav class="db-nav">
        <div class="db-nav-item db-active" @click="$router.push('/dashboard')">
          <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5">
            <rect x="1" y="1" width="6" height="6" rx="1"/>
            <rect x="9" y="1" width="6" height="6" rx="1"/>
            <rect x="1" y="9" width="6" height="6" rx="1"/>
            <rect x="9" y="9" width="6" height="6" rx="1"/>
          </svg>
          Dashboard
        </div>
        <div class="db-nav-item" @click="$router.push('/historial')">
          <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round">
            <path d="M2 4h12M2 8h12M2 12h8"/>
          </svg>
          Historial
        </div>
        <div class="db-nav-item" @click="$router.push('/reportes')">
          <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round">
            <polyline points="2,12 6,7 9,10 14,4"/>
          </svg>
          Reportes
        </div>
        <div class="db-nav-item" @click="$router.push('/ajustes')">
          <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5">
            <circle cx="8" cy="8" r="6"/><circle cx="8" cy="8" r="2"/>
          </svg>
          Ajustes
        </div>
      </nav>

      <div class="db-sidebar-img-wrap">
        <img :src="sidebarImg" alt="Finanzas" class="db-sidebar-img" />
      </div>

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

            <div class="db-cat-selector">
              <div class="db-cat-title">Selecciona categoría</div>
              <div class="db-cat-buttons">
                <button
                  v-for="cat in categorias"
                  :key="cat.name"
                  @click.prevent="categoriaSeleccionada = cat.name"
                  :class="{ active: categoriaSeleccionada === cat.name }"
                >
                  {{ cat.icon }} {{ cat.name }}
                </button>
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
                    <div class="db-exp-cat">{{ g.categoria || 'Gasto' }}</div>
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
              <div class="db-bar-track"><div class="db-bar-fill" style="width:68%"></div></div>
            </div>
            <div class="db-cat-item">
              <div class="db-cat-header"><span>Compras</span><span>32%</span></div>
              <div class="db-bar-track"><div class="db-bar-fill" style="width:32%;opacity:0.5"></div></div>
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
  background: #0d0a1a;
  color: #e2ddf2;
}

.db-sidebar {
  background: #110e20;
  border-right: 1px solid rgba(130, 90, 255, 0.15);
  padding: 24px 16px;
  display: flex;
  flex-direction: column;
  gap: 22px;
  position: sticky;
  top: 0;
  height: 100vh;
  overflow: hidden;
}

.db-brand {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 2px 6px;
}

.db-brand-mark {
  width: 28px;
  height: 28px;
  border-radius: 6px;
  background: linear-gradient(135deg, #7c3aed, #a855f7);
  display: flex;
  align-items: center;
  justify-content: center;
}

.db-brand-mark svg {
  width: 14px;
  height: 14px;
}

.db-brand-name {
  font-size: 15px;
  font-weight: 600;
  letter-spacing: -0.3px;
}

.db-user-row {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px;
  background: rgba(130, 90, 255, 0.1);
  border: 1px solid rgba(130, 90, 255, 0.2);
  border-radius: 10px;
}

.db-avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: linear-gradient(135deg, #7c3aed, #a855f7);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: 600;
  flex-shrink: 0;
}

.db-user-info {
  overflow: hidden;
  min-width: 0;
}

.db-user-label {
  font-size: 11px;
  font-weight: 500;
  color: #c4a8ff;
}

.db-user-email {
  font-size: 11px;
  color: #7a6fa0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.db-nav {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.db-nav-item {
  padding: 9px 12px;
  border-radius: 8px;
  font-size: 13px;
  color: #7a6fa0;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 10px;
  transition: all 0.15s;
}

.db-nav-item svg {
  width: 15px;
  height: 15px;
  flex-shrink: 0;
}

.db-nav-item.db-active {
  background: rgba(130, 90, 255, 0.2);
  color: #c4a8ff;
  font-weight: 500;
}

.db-nav-item:not(.db-active):hover {
  background: rgba(130, 90, 255, 0.08);
  color: #b09ee0;
}

.db-sidebar-img-wrap {
  flex: 1;
  min-height: 0;
  border-radius: 12px;
  overflow: hidden;
}

.db-sidebar-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.db-logout {
  padding: 9px 12px;
  border-radius: 8px;
  font-size: 13px;
  color: #e05c7a;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 10px;
  border: none;
  background: none;
  font-family: 'Inter', sans-serif;
  width: 100%;
  transition: background 0.15s;
  flex-shrink: 0;
}

.db-logout svg {
  width: 15px;
  height: 15px;
}

.db-logout:hover {
  background: rgba(224, 92, 122, 0.1);
}

.db-main {
  padding: 32px;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.db-topbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.db-page-title {
  font-size: 28px;
  font-weight: 600;
  letter-spacing: -0.4px;
}

.db-page-sub {
  font-size: 13px;
  color: #7a6fa0;
  margin-top: 2px;
}

.db-month-tag {
  font-size: 12px;
  color: #9585c0;
  background: rgba(130, 90, 255, 0.12);
  border: 1px solid rgba(130, 90, 255, 0.2);
  border-radius: 8px;
  padding: 6px 14px;
  text-transform: capitalize;
}

.db-stats {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
}

.db-stat {
  background: rgba(130, 90, 255, 0.1);
  border: 1px solid rgba(130, 90, 255, 0.18);
  border-radius: 12px;
  padding: 18px;
}

.db-stat-label {
  font-size: 11px;
  color: #7a6fa0;
  text-transform: uppercase;
  letter-spacing: 0.4px;
  margin-bottom: 8px;
}

.db-stat-val {
  font-size: 22px;
  font-weight: 600;
  letter-spacing: -0.5px;
}

.db-stat-sub {
  font-size: 11px;
  color: #5a5070;
  margin-top: 4px;
}

.db-content {
  display: grid;
  grid-template-columns: 1fr 260px;
  gap: 16px;
}

.db-left-col {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.db-card {
  background: #17132a;
  border: 1px solid rgba(130, 90, 255, 0.15);
  border-radius: 12px;
  padding: 20px;
}

.db-card-title {
  font-size: 11px;
  font-weight: 500;
  color: #7a6fa0;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin-bottom: 16px;
}

.db-side-card {
  align-self: start;
}

.db-form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
  margin-bottom: 14px;
}

.db-field {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.db-field label {
  font-size: 11px;
  color: #7a6fa0;
  text-transform: uppercase;
  letter-spacing: 0.4px;
  font-weight: 500;
}

.db-field input {
  background: rgba(130, 90, 255, 0.08);
  border: 1px solid rgba(130, 90, 255, 0.2);
  border-radius: 8px;
  padding: 9px 12px;
  color: #e2ddf2;
  font-size: 13px;
  font-family: 'Inter', sans-serif;
  outline: none;
  transition: border-color 0.15s;
}

.db-field input:focus {
  border-color: rgba(168, 85, 247, 0.6);
}

.db-field input::placeholder {
  color: #4a4060;
}

.db-cat-selector {
  margin-bottom: 14px;
}

.db-cat-title {
  font-size: 11px;
  color: #7a6fa0;
  text-transform: uppercase;
  letter-spacing: 0.4px;
  margin-bottom: 10px;
}

.db-cat-buttons {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.db-cat-buttons button {
  background: rgba(130, 90, 255, 0.08);
  border: 1px solid rgba(130, 90, 255, 0.2);
  color: #a855f7;
  padding: 7px 12px;
  border-radius: 8px;
  font-size: 12px;
  cursor: pointer;
  transition: all 0.15s;
  font-family: 'Inter', sans-serif;
}

.db-cat-buttons button:hover {
  background: rgba(130, 90, 255, 0.15);
}

.db-cat-buttons button.active {
  background: linear-gradient(135deg, #7c3aed, #a855f7);
  border-color: transparent;
  color: white;
}

.db-add-btn {
  width: 100%;
  background: linear-gradient(135deg, #7c3aed, #a855f7);
  border: none;
  border-radius: 8px;
  padding: 10px;
  font-size: 13px;
  font-weight: 500;
  color: #fff;
  cursor: pointer;
  font-family: 'Inter', sans-serif;
  transition: opacity 0.15s;
}

.db-add-btn:hover {
  opacity: 0.88;
}

.db-expense-list {
  display: flex;
  flex-direction: column;
}

.db-exp-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 11px 4px;
  border-bottom: 1px solid rgba(130, 90, 255, 0.08);
}

.db-exp-item:last-child {
  border-bottom: none;
}

.db-exp-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.db-exp-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: rgba(168, 85, 247, 0.6);
  flex-shrink: 0;
}

.db-exp-name {
  font-size: 13px;
}

.db-exp-cat {
  font-size: 11px;
  color: #5a5070;
  margin-top: 1px;
}

.db-exp-amt {
  font-size: 13px;
  font-weight: 500;
  color: #e05c7a;
}

.db-empty {
  padding: 26px 0;
  text-align: center;
  font-size: 13px;
  color: #4a4060;
}

.db-cat-list {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.db-cat-item {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.db-cat-header {
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  color: #9585c0;
}

.db-bar-track {
  height: 4px;
  background: rgba(130, 90, 255, 0.12);
  border-radius: 2px;
}

.db-bar-fill {
  height: 100%;
  background: linear-gradient(90deg, #7c3aed, #a855f7);
  border-radius: 2px;
}
</style>