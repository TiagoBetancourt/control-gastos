<script setup>
import { ref, onMounted, computed } from 'vue'

// --- ESTADO ---
const gastos = ref([])
const token = localStorage.getItem('token')
const busqueda = ref('')
const confirmandoId = ref(null) // ID del gasto que está esperando confirmación de borrado

// Redirige al login si no hay sesión activa
if (!token) window.location.href = '/'

// Fecha formateada para mostrar en el calendario lateral
const fechaHoy = new Date().toLocaleDateString('es-CO', { day: 'numeric', month: 'long' })

// Formatea números a pesos colombianos: 42000 → $42.000
const formatCOP = (val) =>
  Number(val).toLocaleString('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 })

// --- API ---
const cargarGastos = async () => {
  try {
    const res = await fetch('http://localhost:3000/gastos', {
      headers: { Authorization: `Bearer ${token}` }
    })
    gastos.value = await res.json()
  } catch (e) {
    console.error('Error cargando gastos:', e)
  }
}

const eliminarGasto = async (id) => {
  await fetch(`http://localhost:3000/gastos/${id}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` }
  })
  confirmandoId.value = null
  cargarGastos() // Recarga la lista tras eliminar
}

// --- COMPUTED ---
// Filtra la lista en tiempo real según lo que escribe el usuario
const gastosFiltrados = computed(() => {
  if (!busqueda.value.trim()) return gastos.value
  return gastos.value.filter(g =>
    g.descripcion.toLowerCase().includes(busqueda.value.toLowerCase())
  )
})

// Genera la inicial del nombre para el ícono de cada gasto (ej: "Burger" → "B")
const getInitial = (texto) => texto?.[0]?.toUpperCase() || '?'

// Asigna un color consistente a cada gasto según su descripción
const getColor = (texto) => {
  const colores = ['#7c3aed', '#a855f7', '#6366f1', '#8b5cf6', '#c084fc']
  let hash = 0
  for (let c of texto) hash = c.charCodeAt(0) + hash
  return colores[hash % colores.length]
}

const esIngreso = (gasto) => gasto.tipo === 'ingreso'

const getMontoFormateado = (gasto) => {
  const signo = esIngreso(gasto) ? '+' : '-'
  return `${signo}${formatCOP(gasto.monto)}`
}


onMounted(cargarGastos)
</script>

<template>
  <div class="page">
    <div class="dashboard-layout">

      <!-- ===== COLUMNA PRINCIPAL ===== -->
      <main class="main-content">

        <!-- Encabezado con botón de volver y título -->
        <header class="page-header">
          <button @click="$router.push('/dashboard')" class="btn-back">← Dashboard</button>
          <div>
            <h1 class="page-title">Historial de gastos</h1>
            <p class="page-sub">Gestión detallada de tus movimientos</p>
          </div>
          <div class="header-badge">{{ gastos.length }} registros</div>
        </header>

        <!-- Buscador — contenido dentro del grid, no se sale -->
        <div class="search-wrap">
          <svg class="search-icon" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5">
            <circle cx="6.5" cy="6.5" r="4.5"/>
            <path d="M10.5 10.5l3 3"/>
          </svg>
          <input
            v-model="busqueda"
            class="search-input"
            placeholder="Buscar por descripción..."
          />
        </div>

        <!-- Estado vacío -->
        <div v-if="gastos.length === 0" class="empty-state">
          <div class="empty-icon">💸</div>
          <p>Sin movimientos registrados</p>
        </div>

        <!-- Lista de gastos -->
        <div v-else class="lista">
          <div
            v-for="g in gastosFiltrados"
            :key="g.id"
            class="item"
            :class="{ 'item-confirmando': confirmandoId === g.id }"
          >
            <!-- Ícono con inicial y color único por descripción -->
            <div
              class="item-icon"
              :style="{
                background: getColor(g.descripcion) + '22',
                borderColor: getColor(g.descripcion) + '55',
                color: getColor(g.descripcion)
              }"
            >
              {{ getInitial(g.descripcion) }}
            </div>

            <div class="item-info">
              <div class="item-nombre">{{ g.descripcion }}</div>
              <span class="item-tag"> 
              {{ esIngreso(g) ? 'INGRESO' : 'GASTO' }}
              </span>
            </div>

            <div class="item-monto"
            :class="{ ingreso: esIngreso(g) }"
            >
            {{ getMontoFormateado(g) }}
            </div>

            <!-- Botón eliminar con confirmación inline -->
            <div class="item-actions">
              <template v-if="confirmandoId !== g.id">
                <button class="btn-delete" @click="confirmandoId = g.id">
                  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5">
                    <path d="M2 4h12M5 4V2h6v2M6 7v5M10 7v5M3 4l1 9a1 1 0 001 1h6a1 1 0 001-1l1-9"/>
                  </svg>
                </button>
              </template>
              <template v-else>
                <div class="confirm-row">
                  <button class="btn-yes" @click="eliminarGasto(g.id)">Sí</button>
                  <button class="btn-no" @click="confirmandoId = null">No</button>
                </div>
              </template>
            </div>
          </div>
        </div>

      </main>

      <!-- ===== SIDEBAR DERECHO ===== -->
      <aside class="sidebar">

        <!-- Imagen decorativa -->
        <div class="image-card">
          <img src="../assets/historial.png" alt="Ilustración finanzas" class="sidebar-img" />
        </div>

        <!-- Mini calendario que resalta el día actual -->
        <div class="calendar-card">
          <div class="cal-header">
            <span class="cal-title">Hoy</span>
            <span class="cal-date">{{ fechaHoy }}</span>
          </div>
          <div class="cal-grid">
            <div
              v-for="n in 31"
              :key="n"
              class="cal-day"
              :class="{ 'is-today': n === new Date().getDate() }"
            >
              {{ n }}
            </div>
          </div>
        </div>

      </aside>
    </div>
  </div>
</template>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap');

/* ===== BASE ===== */
.page {
  min-height: 100vh;
  background: #090711;
  font-family: 'Plus Jakarta Sans', sans-serif;
  color: #e2ddf2;
  padding: 40px;
  display: flex;
  justify-content: center;
}

/* Grid de dos columnas: contenido | sidebar */
.dashboard-layout {
  display: grid;
  grid-template-columns: 1fr 340px;
  gap: 40px;
  width: 100%;
  max-width: 1200px;
  align-items: start; /* Evita que el sidebar estire la columna principal */
}

/* La columna principal no puede crecer más allá de su celda del grid */
.main-content {
  min-width: 0; /* Fix clave: evita que el contenido desborde su columna */
}

/* ===== HEADER ===== */
.page-header {
  display: flex;
  align-items: center;
  gap: 1.25rem;
  margin-bottom: 1.75rem;
  flex-wrap: wrap;
}

.btn-back {
  display: flex;
  align-items: center;
  gap: 8px;
  background: rgba(168, 85, 247, 0.08);
  border: 1px solid rgba(168, 85, 247, 0.2);
  color: #a855f7;
  padding: 8px 16px;
  border-radius: 10px;
  font-weight: 600;
  font-size: 0.85rem;
  cursor: pointer;
  white-space: nowrap;
  transition: all 0.2s ease;
}
.btn-back:hover {
  background: rgba(168, 85, 247, 0.15);
  transform: translateX(-3px);
}

.page-title { font-size: 1.5rem; font-weight: 700; margin: 0; }
.page-sub   { color: #7a6fa0; font-size: 0.9rem; margin: 4px 0 0; }

.header-badge {
  margin-left: auto;
  background: rgba(168, 85, 247, 0.1);
  border: 1px solid rgba(168, 85, 247, 0.2);
  color: #a855f7;
  padding: 5px 14px;
  border-radius: 20px;
  font-size: 0.8rem;
  font-weight: 600;
  white-space: nowrap;
}

/* ===== BUSCADOR ===== */
/* width:100% respeta la columna del grid gracias al min-width:0 del padre */
.search-wrap {
  position: relative;
  width: 100%;
  margin-bottom: 1.5rem;
}
.search-icon {
  position: absolute;
  left: 14px;
  top: 50%;
  transform: translateY(-50%);
  width: 16px;
  color: #7a6fa0;
  pointer-events: none;
}
.search-input {
  width: 100%;
  box-sizing: border-box; /* Incluye padding en el 100% — evita el desbordamiento */
  background: #120f1f;
  border: 1px solid rgba(130, 90, 255, 0.15);
  border-radius: 12px;
  padding: 12px 12px 12px 42px;
  color: white;
  font-family: inherit;
  font-size: 0.9rem;
  outline: none;
  transition: border-color 0.2s;
}
.search-input::placeholder { color: #4a4060; }
.search-input:focus { border-color: rgba(168, 85, 247, 0.4); }

/* ===== LISTA DE GASTOS ===== */
.lista { display: flex; flex-direction: column; gap: 10px; }

.item {
  background: #120f1f;
  border: 1px solid rgba(255, 255, 255, 0.03);
  border-radius: 16px;
  padding: 14px 16px;
  display: flex;
  align-items: center;
  gap: 14px;
  transition: background 0.2s, border-color 0.2s;
}
.item:hover { background: #17132a; border-color: rgba(168, 85, 247, 0.2); }
.item-confirmando { border-color: rgba(239, 68, 68, 0.3); background: rgba(239, 68, 68, 0.04); }

.item-icon {
  width: 42px; height: 42px;
  border-radius: 12px;
  display: flex; align-items: center; justify-content: center;
  font-weight: 700; font-size: 1rem;
  border: 1px solid;
  flex-shrink: 0;
}

.item-info  { flex: 1; min-width: 0; } /* min-width:0 para que el texto no empuje el monto */
.item-nombre {
  font-weight: 600;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis; /* Corta con "..." si el nombre es muy largo */
}
.item-tag {
  font-size: 0.7rem;
  color: #7a6fa0;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.item-monto {
  font-weight: 700;
  white-space: nowrap;
  color: #ff4d7d;
}

.item-monto.ingreso {
  color: #22c55e;
}

/* Botón de papelera */
.btn-delete {
  background: transparent;
  border: 1px solid rgba(239, 68, 68, 0.15);
  color: #f87171;
  border-radius: 8px;
  padding: 7px;
  cursor: pointer;
  display: flex; align-items: center; justify-content: center;
  transition: background 0.2s;
}
.btn-delete svg { width: 14px; height: 14px; }
.btn-delete:hover { background: rgba(239, 68, 68, 0.1); }

/* Confirmación inline "¿Estás seguro?" */
.confirm-row { display: flex; gap: 6px; }
.btn-yes {
  background: rgba(239, 68, 68, 0.15);
  border: 1px solid rgba(239, 68, 68, 0.3);
  color: #f87171; border-radius: 8px;
  padding: 6px 12px; font-size: 0.8rem; font-weight: 600; cursor: pointer;
}
.btn-no {
  background: rgba(255,255,255,0.05);
  border: 1px solid rgba(255,255,255,0.08);
  color: #7a6fa0; border-radius: 8px;
  padding: 6px 12px; font-size: 0.8rem; font-weight: 600; cursor: pointer;
}

/* ===== SIDEBAR ===== */
.sidebar { display: flex; flex-direction: column; gap: 20px; }

.image-card {
  border-radius: 20px;
  overflow: hidden;
  border: 1px solid rgba(255, 255, 255, 0.05);
  aspect-ratio: 16 / 10;
}
.sidebar-img { width: 100%; height: 100%; object-fit: cover; display: block; }

.calendar-card {
  background: #120f1f;
  border-radius: 20px;
  padding: 22px;
  border: 1px solid rgba(255, 255, 255, 0.05);
}
.cal-header { margin-bottom: 14px; }
.cal-title  { color: #a855f7; font-weight: 700; font-size: 0.78rem; display: block; margin-bottom: 2px; }
.cal-date   { font-size: 1.15rem; font-weight: 600; }
.cal-grid   { display: grid; grid-template-columns: repeat(7, 1fr); gap: 5px; }
.cal-day    { font-size: 10px; color: #4a4060; text-align: center; padding: 5px 0; border-radius: 5px; }
.is-today   { background: #a855f7; color: white; font-weight: 700; }

/* ===== EMPTY STATE ===== */
.empty-state {
  text-align: center; padding: 4rem;
  background: rgba(255,255,255,0.02);
  border-radius: 20px; border: 2px dashed rgba(255,255,255,0.07);
  color: #7a6fa0;
}
.empty-icon { font-size: 2.5rem; margin-bottom: 1rem; }

/* ===== RESPONSIVE ===== */
@media (max-width: 1024px) {
  .dashboard-layout { grid-template-columns: 1fr; }
  .sidebar { order: -1; }
}
@media (max-width: 600px) {
  .page { padding: 20px; }
  .page-title { font-size: 1.25rem; }
}
</style>