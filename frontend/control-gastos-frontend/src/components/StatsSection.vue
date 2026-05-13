<script setup>
import { ref, onMounted, computed } from 'vue'

const props = defineProps({
  gastos: { type: Array, default: () => [] }
})

const periodoActivo = ref('mes')

// Datos de ejemplo — reemplaza con datos reales de tu API
const datosSemanales = [
  { label: 'Lun', valor: 32000 },
  { label: 'Mar', valor: 58000 },
  { label: 'Mié', valor: 41000 },
  { label: 'Jue', valor: 75000 },
  { label: 'Vie', valor: 62000 },
  { label: 'Sáb', valor: 89000 },
  { label: 'Dom', valor: 47000 },
]

const datosMensuales = [
  { label: 'Ene', valor: 120000 },
  { label: 'Feb', valor: 185000 },
  { label: 'Mar', valor: 142000 },
  { label: 'Abr', valor: 210000 },
  { label: 'May', valor: 178000 },
  { label: 'Jun', valor: 320000 },
  { label: 'Jul', valor: 265000 },
  { label: 'Ago', valor: 198000 },
  { label: 'Sep', valor: 240000 },
  { label: 'Oct', valor: 155000 },
  { label: 'Nov', valor: 290000 },
  { label: 'Dic', valor: 340000 },
]

const datos = computed(() =>
  periodoActivo.value === 'semana' ? datosSemanales : datosMensuales
)

const W = 780
const H = 220
const PAD = { top: 20, right: 24, bottom: 36, left: 52 }

const chartW = computed(() => W - PAD.left - PAD.right)
const chartH = computed(() => H - PAD.top - PAD.bottom)

const maxValor = computed(() => Math.max(...datos.value.map(d => d.valor)) * 1.15)
const minValor = computed(() => 0)

const scaleX = computed(() => (i) =>
  PAD.left + (i / (datos.value.length - 1)) * chartW.value
)
const scaleY = computed(() => (v) =>
  PAD.top + chartH.value - ((v - minValor.value) / (maxValor.value - minValor.value)) * chartH.value
)

const linePath = computed(() => {
  return datos.value.map((d, i) => {
    const x = scaleX.value(i)
    const y = scaleY.value(d.valor)
    return i === 0 ? `M ${x} ${y}` : `C ${scaleX.value(i - 0.5)} ${scaleY.value(datos.value[i-1].valor)}, ${scaleX.value(i - 0.5)} ${y}, ${x} ${y}`
  }).join(' ')
})

const areaPath = computed(() => {
  const base = PAD.top + chartH.value
  const first = `M ${scaleX.value(0)} ${base}`
  const line = datos.value.map((d, i) => {
    const x = scaleX.value(i)
    const y = scaleY.value(d.valor)
    return i === 0 ? `L ${x} ${y}` : `C ${scaleX.value(i - 0.5)} ${scaleY.value(datos.value[i-1].valor)}, ${scaleX.value(i - 0.5)} ${y}, ${x} ${y}`
  }).join(' ')
  const last = `L ${scaleX.value(datos.value.length - 1)} ${base} Z`
  return `${first} ${line} ${last}`
})

const yTicks = computed(() => {
  const steps = 5
  return Array.from({ length: steps + 1 }, (_, i) =>
    Math.round((maxValor.value / steps) * i)
  )
})

const hoveredIndex = ref(null)
const tooltipX = ref(0)
const tooltipY = ref(0)

const onMouseMove = (e) => {
  const svg = e.currentTarget
  const rect = svg.getBoundingClientRect()
  const mx = (e.clientX - rect.left) * (W / rect.width)
  let closest = 0
  let minDist = Infinity
  datos.value.forEach((_, i) => {
    const dist = Math.abs(scaleX.value(i) - mx)
    if (dist < minDist) { minDist = dist; closest = i }
  })
  hoveredIndex.value = closest
  tooltipX.value = scaleX.value(closest)
  tooltipY.value = scaleY.value(datos.value[closest].valor)
}

const onMouseLeave = () => { hoveredIndex.value = null }

const formatCOP = (val) =>
  Number(val).toLocaleString('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 })

// Stats resumen
const totalPeriodo = computed(() => datos.value.reduce((a, d) => a + d.valor, 0))
const promedioP = computed(() => Math.round(totalPeriodo.value / datos.value.length))
const maximo = computed(() => Math.max(...datos.value.map(d => d.valor)))
const minimo = computed(() => Math.min(...datos.value.map(d => d.valor)))
</script>

<template>
  <div class="stats-section">

    <!-- Header -->
    <div class="stats-header">
      <div>
        <h2 class="stats-title">Estadísticas de gastos</h2>
        <p class="stats-sub">Análisis visual de tu actividad financiera</p>
      </div>
      <div class="periodo-tabs">
        <button
          class="tab-btn"
          :class="{ active: periodoActivo === 'semana' }"
          @click="periodoActivo = 'semana'"
        >Semana</button>
        <button
          class="tab-btn"
          :class="{ active: periodoActivo === 'mes' }"
          @click="periodoActivo = 'mes'"
        >Año</button>
      </div>
    </div>

    <!-- KPIs -->
    <div class="kpi-row">
      <div class="kpi-card">
        <div class="kpi-icon">💸</div>
        <div>
          <div class="kpi-label">Total periodo</div>
          <div class="kpi-val">{{ formatCOP(totalPeriodo) }}</div>
          <div class="kpi-badge up">+12%</div>
        </div>
      </div>
      <div class="kpi-card">
        <div class="kpi-icon">📊</div>
        <div>
          <div class="kpi-label">Promedio</div>
          <div class="kpi-val">{{ formatCOP(promedioP) }}</div>
          <div class="kpi-badge up">+4%</div>
        </div>
      </div>
      <div class="kpi-card">
        <div class="kpi-icon">📈</div>
        <div>
          <div class="kpi-label">Mayor gasto</div>
          <div class="kpi-val">{{ formatCOP(maximo) }}</div>
          <div class="kpi-badge down">-2%</div>
        </div>
      </div>
      <div class="kpi-card">
        <div class="kpi-icon">📉</div>
        <div>
          <div class="kpi-label">Menor gasto</div>
          <div class="kpi-val">{{ formatCOP(minimo) }}</div>
          <div class="kpi-badge up">+8%</div>
        </div>
      </div>
    </div>

    <!-- Gráfico -->
    <div class="chart-card">
      <svg
        :viewBox="`0 0 ${W} ${H}`"
        preserveAspectRatio="xMidYMid meet"
        style="width:100%;height:auto;display:block;overflow:visible"
        @mousemove="onMouseMove"
        @mouseleave="onMouseLeave"
      >
        <defs>
          <linearGradient id="lineGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#7c3aed"/>
            <stop offset="100%" stop-color="#a855f7"/>
          </linearGradient>
          <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#a855f7" stop-opacity="0.35"/>
            <stop offset="100%" stop-color="#7c3aed" stop-opacity="0"/>
          </linearGradient>
          <filter id="glow">
            <feGaussianBlur stdDeviation="3" result="blur"/>
            <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
          </filter>
        </defs>

        <!-- Grid lines -->
        <g>
          <line
            v-for="(tick, i) in yTicks"
            :key="'grid'+i"
            :x1="PAD.left"
            :y1="scaleY(tick)"
            :x2="PAD.left + chartW"
            :y2="scaleY(tick)"
            stroke="rgba(130,90,255,0.1)"
            stroke-width="1"
          />
        </g>

        <!-- Y axis labels -->
        <g>
          <text
            v-for="(tick, i) in yTicks"
            :key="'ylabel'+i"
            :x="PAD.left - 8"
            :y="scaleY(tick) + 4"
            text-anchor="end"
            font-size="10"
            fill="rgba(180,160,220,0.5)"
            font-family="Inter, sans-serif"
          >{{ tick >= 1000 ? (tick/1000).toFixed(0)+'k' : tick }}</text>
        </g>

        <!-- Area fill -->
        <path :d="areaPath" fill="url(#areaGrad)" />

        <!-- Line -->
        <path
          :d="linePath"
          fill="none"
          stroke="url(#lineGrad)"
          stroke-width="2.5"
          stroke-linecap="round"
          filter="url(#glow)"
        />

        <!-- X axis labels -->
        <g>
          <text
            v-for="(d, i) in datos"
            :key="'xlabel'+i"
            :x="scaleX(i)"
            :y="PAD.top + chartH + 22"
            text-anchor="middle"
            font-size="10"
            :fill="hoveredIndex === i ? '#c4a8ff' : 'rgba(180,160,220,0.5)'"
            font-family="Inter, sans-serif"
          >{{ d.label }}</text>
        </g>

        <!-- Dots -->
        <g>
          <circle
            v-for="(d, i) in datos"
            :key="'dot'+i"
            :cx="scaleX(i)"
            :cy="scaleY(d.valor)"
            :r="hoveredIndex === i ? 6 : 3"
            :fill="hoveredIndex === i ? '#fff' : '#a855f7'"
            :stroke="hoveredIndex === i ? '#a855f7' : 'none'"
            :stroke-width="hoveredIndex === i ? 2 : 0"
            style="transition: r 0.15s"
            filter="url(#glow)"
          />
        </g>

        <!-- Tooltip vertical line -->
        <g v-if="hoveredIndex !== null">
          <line
            :x1="tooltipX"
            :y1="PAD.top"
            :x2="tooltipX"
            :y2="PAD.top + chartH"
            stroke="rgba(168,85,247,0.4)"
            stroke-width="1"
            stroke-dasharray="4 3"
          />
          <!-- Tooltip box -->
          <g :transform="`translate(${tooltipX > W - 160 ? tooltipX - 130 : tooltipX + 10}, ${tooltipY - 36})`">
            <rect x="0" y="0" width="118" height="38" rx="7"
              fill="#1e1730" stroke="rgba(130,90,255,0.4)" stroke-width="1"/>
            <text x="10" y="14" font-size="10" fill="rgba(180,160,220,0.7)" font-family="Inter,sans-serif">
              {{ datos[hoveredIndex]?.label }}
            </text>
            <text x="10" y="30" font-size="12" font-weight="600" fill="#e2ddf2" font-family="Inter,sans-serif">
              {{ formatCOP(datos[hoveredIndex]?.valor) }}
            </text>
          </g>
        </g>
      </svg>
    </div>

  </div>
</template>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&display=swap');

.stats-section {
  display: flex;
  flex-direction: column;
  gap: 16px;
  font-family: 'Inter', sans-serif;
}

.stats-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.stats-title {
  font-size: 16px;
  font-weight: 600;
  color: #e2ddf2;
  letter-spacing: -0.3px;
}
.stats-sub {
  font-size: 12px;
  color: #7a6fa0;
  margin-top: 2px;
}

.periodo-tabs {
  display: flex;
  gap: 4px;
  background: rgba(130,90,255,0.08);
  border: 1px solid rgba(130,90,255,0.15);
  border-radius: 8px;
  padding: 3px;
}
.tab-btn {
  padding: 5px 14px;
  border-radius: 6px;
  font-size: 12px;
  font-family: 'Inter', sans-serif;
  font-weight: 500;
  border: none;
  cursor: pointer;
  color: #7a6fa0;
  background: transparent;
  transition: all 0.15s;
}
.tab-btn.active {
  background: linear-gradient(135deg, #7c3aed, #a855f7);
  color: #fff;
}

/* KPIs */
.kpi-row {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 10px;
}
.kpi-card {
  background: #17132a;
  border: 1px solid rgba(130,90,255,0.15);
  border-radius: 10px;
  padding: 14px;
  display: flex;
  align-items: center;
  gap: 12px;
}
.kpi-icon {
  font-size: 20px;
  width: 38px;
  height: 38px;
  background: rgba(130,90,255,0.12);
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.kpi-label {
  font-size: 10px;
  color: #7a6fa0;
  text-transform: uppercase;
  letter-spacing: 0.4px;
  margin-bottom: 3px;
}
.kpi-val {
  font-size: 14px;
  font-weight: 600;
  color: #e2ddf2;
  letter-spacing: -0.3px;
}
.kpi-badge {
  display: inline-block;
  font-size: 10px;
  font-weight: 500;
  padding: 1px 6px;
  border-radius: 10px;
  margin-top: 3px;
}
.kpi-badge.up {
  background: rgba(34,197,94,0.15);
  color: #4ade80;
}
.kpi-badge.down {
  background: rgba(224,92,122,0.15);
  color: #e05c7a;
}

/* Chart */
.chart-card {
  background: #17132a;
  border: 1px solid rgba(130,90,255,0.15);
  border-radius: 12px;
  padding: 20px 16px 12px;
}
</style>