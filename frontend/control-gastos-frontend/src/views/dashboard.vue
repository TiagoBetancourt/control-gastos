<script setup>
import { onMounted, ref, computed } from 'vue'
import { useAuthStore } from '../stores/auth'
import api from '../services/api'
import sidebarImg from '../assets/tiburon.png'
import guiaImg from '../assets/guia.png'

const user = ref('')
const gastos = ref([])
const descripcion = ref('')
const monto = ref('')
const categoriaSeleccionada = ref('')
const tipo = ref('gasto')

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

const totalIngresos = computed(() =>
  gastos.value
    .filter(g => g.tipo === 'ingreso')
    .reduce((acc, g) => acc + Number(g.monto), 0)
)

const totalGastos = computed(() =>
  gastos.value
    .filter(g => g.tipo === 'gasto')
    .reduce((acc, g) => acc + Number(g.monto), 0)
)

const balanceTotal = computed(() =>
  totalIngresos.value - totalGastos.value
)

const userInitial = computed(() => user.value?.[0]?.toUpperCase() || '?')

const userName = computed(() => {
  const email = user.value || ''
  const raw = email.split('@')[0]
  return raw.charAt(0).toUpperCase() + raw.slice(1)
})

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
      categoria: categoriaSeleccionada.value,
      tipo: tipo.value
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

        <div
  v-if="auth.user?.rol === 'admin'"
  class="db-nav-item"
  @click="$router.push('/admin')"
>
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5">
    <path d="M8 1L14 4V8C14 11.5 11.5 14 8 15C4.5 14 2 11.5 2 8V4L8 1Z"/>
  </svg>

  Admin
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
        <div class="db-topbar-left">
          <div class="db-greeting-badge"> Bienvenido de nuevo</div>
          <h1 class="db-page-title">Hola, <span class="db-name-highlight">{{ userName }}</span></h1>
          <p class="db-page-sub">Este es el panorama general de tus finanzas.
  Administra tus ingresos, controla tus gastos y mantén el balance de tu dinero en un solo lugar.</p>
        </div>
        <div class="db-month-tag">{{ mesActual }}</div>
      </div>

      <div class="db-stats">
        <div class="db-stat ingreso">
          <div class="db-stat-label">Ingresos</div>
          <div class="db-stat-val">{{ formatCOP(totalIngresos) }}</div>
          <div class="db-stat-sub">Dinero recibido</div>
        </div>
        <div class="db-stat gasto">
          <div class="db-stat-label">Gastos</div>
          <div class="db-stat-val">{{ formatCOP(totalGastos) }}</div>
          <div class="db-stat-sub">Dinero gastado</div>
        </div>
        <div class="db-stat balance">
          <div class="db-stat-label">Balance</div>
          <div class="db-stat-val">{{ formatCOP(balanceTotal) }}</div>
          <div class="db-stat-sub">Disponible</div>
        </div>
      </div>

      <div class="db-content">
        <div class="db-left-col">
          <div class="db-card">
            <div class="db-card-title">Nuevo movimiento</div>

            <div class="db-type-selector">
              <button :class="{ active: tipo === 'gasto' }" @click="tipo = 'gasto'">Gasto</button>
              <button :class="{ active: tipo === 'ingreso' }" @click="tipo = 'ingreso'">Ingreso</button>
            </div>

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

            <button class="db-add-btn" @click="crearGasto">Agregar movimiento</button>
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
                <div class="db-exp-amt" :class="{ ingreso: g.tipo === 'ingreso' }">
                  {{ g.tipo === 'ingreso' ? '+' : '-' }}
                  {{ formatCOP(g.monto) }}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="db-right-col">
          <div class="db-card db-cat-card">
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

          <div class="db-guia-card">
            <img :src="guiaImg" alt="Guía" class="db-guia-img" />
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
  align-items: flex-start;
}

.db-topbar-left {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.db-greeting-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 11px;
  font-weight: 500;
  color: #a78bfa;
  background: rgba(130, 90, 255, 0.12);
  border: 1px solid rgba(130, 90, 255, 0.25);
  border-radius: 20px;
  padding: 4px 12px;
  width: fit-content;
  margin-bottom: 4px;
  letter-spacing: 0.3px;
}

.db-page-title {
  font-size: 28px;
  font-weight: 600;
  letter-spacing: -0.4px;
  line-height: 1.1;
}

.db-name-highlight {
  background: linear-gradient(90deg, #a855f7, #7c3aed);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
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
  white-space: nowrap;
  margin-top: 6px;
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

.db-stat.ingreso {
  border-color: rgba(34, 197, 94, 0.3);
}

.db-stat.gasto {
  border-color: rgba(239, 68, 68, 0.3);
}

.db-stat.balance {
  border-color: rgba(59, 130, 246, 0.3);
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
  grid-template-columns: 1fr 280px;
  gap: 16px;
}

.db-left-col {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.db-right-col {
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

.db-cat-card {
  flex-shrink: 0;
}

.db-guia-card {
  border-radius: 12px;
  overflow: hidden;
  border: 1px solid rgba(130, 90, 255, 0.15);
  background: #17132a;
  height: 240px;
  flex-shrink: 0;
}

.db-guia-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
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

.db-exp-amt.ingreso {
  color: #4ade80;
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
  gap: 16px;
}

.db-cat-item {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.db-cat-header {
  display: flex;
  justify-content: space-between;
  font-size: 13px;
  color: #9585c0;
  font-weight: 500;
}

.db-bar-track {
  height: 6px;
  background: rgba(130, 90, 255, 0.12);
  border-radius: 3px;
}

.db-bar-fill {
  height: 100%;
  background: linear-gradient(90deg, #7c3aed, #a855f7);
  border-radius: 3px;
}

.db-type-selector {
  display: flex;
  gap: 10px;
  margin-bottom: 16px;
}

.db-type-selector button {
  flex: 1;
  padding: 10px;
  border-radius: 8px;
  border: 1px solid rgba(130, 90, 255, 0.2);
  background: rgba(130, 90, 255, 0.08);
  color: #c4a8ff;
  cursor: pointer;
  transition: 0.2s;
  font-family: 'Inter', sans-serif;
}

.db-type-selector button.active {
  background: linear-gradient(135deg, #7c3aed, #a855f7);
  color: white;
  border-color: transparent;
}
</style>