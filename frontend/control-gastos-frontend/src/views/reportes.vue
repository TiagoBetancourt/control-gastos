<script setup>
import { ref, onMounted, computed, nextTick } from 'vue'
import {
  Chart,
  LineController,
  LineElement,
  PointElement,
  LinearScale,
  CategoryScale,
  Filler,
  Tooltip,
  DoughnutController,
  ArcElement,
  Legend
} from 'chart.js'

Chart.register(
  LineController, LineElement, PointElement, LinearScale, CategoryScale, Filler, Tooltip,
  DoughnutController, ArcElement, Legend
)

const gastos = ref([])
const token = localStorage.getItem('token')
let chart = null
let chartDonut = null

if (!token) window.location.href = '/'

const totalGastos = computed(() => gastos.value.reduce((acc, g) => acc + Number(g.monto), 0))

const mayorGasto = computed(() => {
  if (!gastos.value.length) return { monto: 0, descripcion: 'N/A' }
  return gastos.value.reduce((max, g) => Number(g.monto) > Number(max.monto) ? g : max)
})

const promedioGasto = computed(() =>
  gastos.value.length ? totalGastos.value / gastos.value.length : 0
)

const gastosPorCategoria = computed(() => {
  const mapa = {}
  gastos.value.forEach(g => {
    const cat = g.categoria || 'Otros'
    if (!mapa[cat]) mapa[cat] = 0
    mapa[cat] += Number(g.monto)
  })
  return Object.entries(mapa).map(([categoria, total]) => ({ categoria, total }))
})

const formatCOP = (val) =>
  Number(val).toLocaleString('es-CO', {
    style: 'currency', currency: 'COP', maximumFractionDigits: 0
  })

const cargarGastos = async () => {
  try {
    const res = await fetch('http://localhost:3000/gastos', {
      headers: { Authorization: `Bearer ${token}` }
    })
    gastos.value = await res.json()
  } catch (e) {
    console.error('Error cargando datos', e)
  }
}

const COLORS = [
  '#a855f7', '#6366f1', '#3b82f6', '#10b981',
  '#f59e0b', '#ef4444', '#ec4899', '#14b8a6'
]

const crearGrafica = () => {
  const canvas = document.getElementById('grafica')
  if (!canvas || !gastos.value.length) return
  const ctx = canvas.getContext('2d')
  if (chart) chart.destroy()

  const gradient = ctx.createLinearGradient(0, 0, 0, 400)
  gradient.addColorStop(0, 'rgba(168, 85, 247, 0.25)')
  gradient.addColorStop(1, 'rgba(168, 85, 247, 0)')

  chart = new Chart(ctx, {
    type: 'line',
    data: {
      labels: gastos.value.map(g => g.descripcion),
      datasets: [{
        label: 'Monto',
        data: gastos.value.map(g => Number(g.monto)),
        borderColor: '#a855f7',
        borderWidth: 3,
        tension: 0.4,
        fill: true,
        backgroundColor: gradient,
        pointRadius: 5,
        pointBackgroundColor: '#a855f7',
        pointHoverRadius: 8,
        pointHoverBackgroundColor: '#fff'
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: '#17132a',
          titleColor: '#a855f7',
          bodyColor: '#e2ddf2',
          borderColor: 'rgba(168, 85, 247, 0.3)',
          borderWidth: 1,
          padding: 12,
          displayColors: false,
          callbacks: { label: (ctx) => `Gasto: ${formatCOP(ctx.raw)}` }
        }
      },
      scales: {
        x: { grid: { display: false }, ticks: { color: '#7a6fa0', font: { size: 10 } } },
        y: {
          grid: { color: 'rgba(255,255,255,0.03)' },
          ticks: { color: '#7a6fa0', font: { size: 10 }, callback: (v) => '$' + v / 1000 + 'k' }
        }
      }
    }
  })
}

const crearGraficaDonut = () => {
  const canvas = document.getElementById('graficaDonut')
  if (!canvas || !gastosPorCategoria.value.length) return
  const ctx = canvas.getContext('2d')
  if (chartDonut) chartDonut.destroy()

  const labels = gastosPorCategoria.value.map(c => c.categoria)
  const data   = gastosPorCategoria.value.map(c => c.total)
  const colors = labels.map((_, i) => COLORS[i % COLORS.length])

  chartDonut = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels,
      datasets: [{
        data,
        backgroundColor: colors.map(c => c + '33'),   // relleno semitransparente
        borderColor: colors,
        borderWidth: 2,
        hoverBackgroundColor: colors.map(c => c + '66'),
        hoverOffset: 8
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: '65%',
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: '#17132a',
          titleColor: '#a855f7',
          bodyColor: '#e2ddf2',
          borderColor: 'rgba(168, 85, 247, 0.3)',
          borderWidth: 1,
          padding: 12,
          displayColors: true,
          callbacks: {
            label: (ctx) => {
              const pct = ((ctx.raw / totalGastos.value) * 100).toFixed(1)
              return ` ${formatCOP(ctx.raw)}  (${pct}%)`
            }
          }
        }
      }
    }
  })
}

const volver = () => { window.location.href = '/dashboard' }

onMounted(async () => {
  await cargarGastos()
  await nextTick()
  crearGrafica()
  crearGraficaDonut()
})
</script>

<template>
  <div class="reportes-container">
    <header class="header">
      <button @click="volver" class="btn-back">
        <span class="icon">←</span>
        Volver
      </button>
      <div class="header-text">
        <h1 class="titulo">Reportes de Gastos</h1>
        <span class="badge">Análisis en vivo</span>
      </div>
    </header>

    <div v-if="gastos.length === 0" class="empty-state">
      <p>No hay transacciones registradas para analizar.</p>
    </div>

    <div v-else class="dashboard-grid">

      <!-- STATS -->
      <div class="stats-row">
        <div class="stat-card">
          <span class="label">Gasto Total</span>
          <h2 class="value">{{ formatCOP(totalGastos) }}</h2>
          <div class="indicator">Resumen total</div>
        </div>
        <div class="stat-card highlight">
          <span class="label">Mayor Gasto</span>
          <h2 class="value">{{ formatCOP(mayorGasto.monto) }}</h2>
          <p class="subtext">{{ mayorGasto.descripcion }}</p>
        </div>
        <div class="stat-card">
          <span class="label">Promedio Registrado</span>
          <h2 class="value">{{ formatCOP(promedioGasto) }}</h2>
          <div class="indicator">Por transacción</div>
        </div>
      </div>

      <!-- GRÁFICA DE LÍNEA -->
      <div class="chart-section">
        <div class="chart-info">
          <h3>Historial de Movimientos</h3>
          <p>Visualiza tus hábitos de consumo y detecta variaciones inusuales.</p>
        </div>
        <div class="canvas-wrapper">
          <canvas id="grafica"></canvas>
        </div>
      </div>

      <!-- GRÁFICA DE DONUT -->
      <div class="chart-section">
        <div class="chart-info">
          <h3>Distribución por Categoría</h3>
          <p>Descubre en qué categorías concentras más tu dinero. Identifica patrones y decide dónde ajustar tu presupuesto.</p>
        </div>

        <div class="donut-layout">
          <!-- Canvas -->
          <div class="canvas-wrapper donut-canvas">
            <canvas id="graficaDonut"></canvas>
          </div>

          <!-- Leyenda personalizada -->
          <div class="donut-legend">
            <div
              v-for="(item, i) in gastosPorCategoria"
              :key="item.categoria"
              class="legend-item"
            >
              <span class="legend-dot" :style="{ background: COLORS[i % COLORS.length] }"></span>
              <div class="legend-info">
                <span class="legend-cat">{{ item.categoria }}</span>
                <span class="legend-val">{{ formatCOP(item.total) }}</span>
              </div>
              <span class="legend-pct">
                {{ ((item.total / totalGastos) * 100).toFixed(1) }}%
              </span>
            </div>
          </div>
        </div>
      </div>

    </div>
  </div>
</template>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;600;700&display=swap');

.reportes-container {
  background: #0d0a1a;
  min-height: 100vh;
  padding: 2.5rem;
  color: #e2ddf2;
  font-family: 'Plus Jakarta Sans', sans-serif;
}

/* HEADER */
.header {
  display: flex;
  align-items: center;
  gap: 2rem;
  margin-bottom: 3rem;
}
.header-text {
  display: flex;
  align-items: center;
  gap: 12px;
}
.btn-back {
  display: flex;
  align-items: center;
  gap: 8px;
  background: rgba(168, 85, 247, 0.05);
  border: 1px solid rgba(168, 85, 247, 0.2);
  color: #a855f7;
  padding: 10px 20px;
  border-radius: 12px;
  font-family: inherit;
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}
.btn-back:hover {
  background: rgba(168, 85, 247, 0.15);
  transform: translateX(-5px);
}
.titulo {
  font-size: 1.75rem;
  font-weight: 700;
  margin: 0;
  letter-spacing: -0.5px;
}
.badge {
  background: rgba(52, 211, 153, 0.1);
  color: #34d399;
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 0.75rem;
  font-weight: 600;
  border: 1px solid rgba(52, 211, 153, 0.2);
}

/* GRID */
.dashboard-grid {
  display: flex;
  flex-direction: column;
  gap: 2rem;
}

/* STAT CARDS */
.stats-row {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 1.5rem;
}
.stat-card {
  background: #17132a;
  padding: 1.5rem;
  border-radius: 20px;
  border: 1px solid rgba(255,255,255,0.05);
  transition: all 0.3s ease;
}
.stat-card:hover { border-color: rgba(168,85,247,0.3); background: #1c1733; }
.stat-card.highlight {
  background: linear-gradient(145deg, #17132a 0%, #211a45 100%);
  border: 1px solid rgba(168,85,247,0.2);
}
.label  { color: #7a6fa0; font-size: 0.85rem; font-weight: 600; }
.value  { font-size: 2rem; margin: 0.5rem 0; color: #fff; font-weight: 700; }
.subtext { font-size: 0.85rem; color: #a855f7; opacity: 0.9; }
.indicator {
  font-size: 0.75rem; color: #7a6fa0;
  border-top: 1px solid rgba(255,255,255,0.05);
  padding-top: 10px; margin-top: 10px;
}

/* CHART SECTIONS */
.chart-section {
  background: #17132a;
  padding: 2rem;
  border-radius: 24px;
  border: 1px solid rgba(255,255,255,0.05);
}
.chart-info { margin-bottom: 2rem; }
.chart-info h3 { font-size: 1.25rem; margin-bottom: 0.5rem; }
.chart-info p  { color: #7a6fa0; font-size: 0.95rem; line-height: 1.6; }

.canvas-wrapper { height: 400px; width: 100%; }

/* DONUT LAYOUT */
.donut-layout {
  display: flex;
  gap: 2.5rem;
  align-items: center;
}
.donut-canvas {
  flex: 1;
  min-width: 0;
}

/* LEYENDA */
.donut-legend {
  width: 260px;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.legend-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 14px;
  border-radius: 12px;
  background: rgba(255,255,255,0.03);
  border: 1px solid rgba(255,255,255,0.05);
  transition: background 0.2s;
}
.legend-item:hover { background: rgba(168,85,247,0.07); }
.legend-dot {
  width: 10px; height: 10px;
  border-radius: 50%;
  flex-shrink: 0;
}
.legend-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 1px;
}
.legend-cat { font-size: 13px; font-weight: 600; color: #e2ddf2; }
.legend-val { font-size: 11px; color: #7a6fa0; }
.legend-pct {
  font-size: 12px;
  font-weight: 700;
  color: #a855f7;
  white-space: nowrap;
}

/* EMPTY */
.empty-state {
  text-align: center;
  padding: 5rem;
  background: rgba(255,255,255,0.02);
  border-radius: 24px;
  border: 2px dashed rgba(255,255,255,0.1);
  color: #7a6fa0;
}

/* RESPONSIVE */
@media (max-width: 768px) {
  .reportes-container { padding: 1.5rem; }
  .header { flex-direction: column; align-items: flex-start; gap: 1rem; }
  .canvas-wrapper { height: 300px; }
  .donut-layout { flex-direction: column; }
  .donut-legend { width: 100%; }
}
</style>