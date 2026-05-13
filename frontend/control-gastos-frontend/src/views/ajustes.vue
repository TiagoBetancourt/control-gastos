<script setup>
import { ref, onMounted } from 'vue'

const user = ref('')
const limite = ref('')
const mes = ref(new Date().getMonth() + 1)
const anio = ref(new Date().getFullYear())

const token = localStorage.getItem('token')
if (!token) window.location.href = '/'

const meses = [
  'Enero','Febrero','Marzo','Abril','Mayo','Junio',
  'Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'
]

const cargarUsuario = async () => {
  const res = await fetch('http://localhost:3000/dashboard', {
    headers: { Authorization: `Bearer ${token}` }
  })
  const data = await res.json()
  user.value = data.user.email
}

const guardarConfiguracion = () => {
  localStorage.setItem('limite', limite.value)
  localStorage.setItem('mes', mes.value)
  localStorage.setItem('anio', anio.value)
  alert('Configuración guardada')
}

const logout = () => {
  localStorage.removeItem('token')
  window.location.href = '/'
}

onMounted(cargarUsuario)
</script>

<template>
  <div class="aj-layout">

    <!-- SIDEBAR -->
    <aside class="aj-sidebar">
      <div class="aj-logo">
        <div class="aj-logo-icon">
          <svg viewBox="0 0 14 14" fill="none" stroke="white" stroke-width="1.5">
            <rect x="1" y="1" width="5" height="5" rx="1"/>
            <rect x="8" y="1" width="5" height="5" rx="1"/>
            <rect x="1" y="8" width="5" height="5" rx="1"/>
            <rect x="8" y="8" width="5" height="5" rx="1"/>
          </svg>
        </div>
        <span class="aj-logo-name">BetaCash</span>
      </div>

      <nav class="aj-nav-list">
        <router-link to="/dashboard" class="aj-nav-item">
          <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5">
            <rect x="2" y="2" width="5" height="5" rx="1"/>
            <rect x="9" y="2" width="5" height="5" rx="1"/>
            <rect x="2" y="9" width="5" height="5" rx="1"/>
            <rect x="9" y="9" width="5" height="5" rx="1"/>
          </svg>
          Dashboard
        </router-link>
        <router-link to="/ajustes" class="aj-nav-item" active-class="active">
          <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5">
            <circle cx="8" cy="8" r="2.5"/>
            <path d="M8 1v2M8 13v2M1 8h2M13 8h2M3.22 3.22l1.42 1.42M11.36 11.36l1.42 1.42M3.22 12.78l1.42-1.42M11.36 4.64l1.42-1.42"/>
          </svg>
          Ajustes
        </router-link>
      </nav>
    </aside>

    <!-- MAIN -->
    <main class="aj-main">
      <div class="aj-topbar">
        <div>
          <h1 class="aj-page-title">Ajustes</h1>
          <p class="aj-page-sub">Personaliza tu experiencia en BetaCash</p>
        </div>
        <div class="aj-avatar">{{ user.charAt(0).toUpperCase() }}</div>
      </div>

      <!-- CUENTA -->
      <p class="aj-section-label">Tu cuenta</p>
      <div class="aj-card">
        <div class="aj-card-row">
          <div class="aj-card-icon purple">
            <svg viewBox="0 0 16 16" fill="none" stroke="#a78bfa" stroke-width="1.5">
              <circle cx="8" cy="5" r="3"/>
              <path d="M2 14c0-3.3 2.7-6 6-6s6 2.7 6 6"/>
            </svg>
          </div>
          <div class="aj-card-info">
            <p class="aj-card-label">Cuenta activa</p>
            <p class="aj-card-desc">{{ user }}</p>
          </div>
          <div class="aj-badge">Pro</div>
        </div>
      </div>

      <!-- PRESUPUESTO -->
      <p class="aj-section-label">Finanzas</p>
      <div class="aj-card">
        <div class="aj-card-row">
          <div class="aj-card-icon green">
            <svg viewBox="0 0 16 16" fill="none" stroke="#10b981" stroke-width="1.5">
              <path d="M8 2v12M5 5h4.5a2.5 2.5 0 0 1 0 5H5"/><path d="M5 10h5"/>
            </svg>
          </div>
          <div class="aj-card-info">
            <p class="aj-card-label">Presupuesto mensual</p>
            <p class="aj-card-desc">Define el límite de gasto para recibir alertas</p>
          </div>
        </div>
        <div class="aj-divider"></div>
        <p class="aj-input-label">Monto en pesos</p>
        <div class="aj-field-wrap">
          <span class="aj-field-icon">
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5">
              <path d="M8 2v12M5 5h4.5a2.5 2.5 0 0 1 0 5H5"/>
            </svg>
          </span>
          <input
            type="number"
            v-model="limite"
            placeholder="Ej: 500000"
            class="aj-input"
          />
        </div>
      </div>

      <!-- PERIODO -->
      <div class="aj-card">
        <div class="aj-card-row">
          <div class="aj-card-icon blue">
            <svg viewBox="0 0 16 16" fill="none" stroke="#60a5fa" stroke-width="1.5">
              <rect x="2" y="3" width="12" height="11" rx="1.5"/>
              <path d="M5 3V1M11 3V1M2 7h12"/>
            </svg>
          </div>
          <div class="aj-card-info">
            <p class="aj-card-label">Periodo de control</p>
            <p class="aj-card-desc">Mes y año que deseas analizar</p>
          </div>
        </div>
        <div class="aj-divider"></div>
        <div class="aj-period-row">
          <div class="aj-select-wrap">
            <select v-model="mes" class="aj-select">
              <option v-for="(nombre, i) in meses" :key="i+1" :value="i+1">
                Mes {{ i+1 }} — {{ nombre }}
              </option>
            </select>
            <span class="aj-select-arrow">
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.5">
                <path d="M3 4.5l3 3 3-3"/>
              </svg>
            </span>
          </div>
          <input type="number" v-model="anio" class="aj-input aj-year-input" />
        </div>
      </div>

      <!-- ACCIONES -->
      <div class="aj-actions">
        <button class="aj-btn-save" @click="guardarConfiguracion">
          <svg width="15" height="15" viewBox="0 0 15 15" fill="none" stroke="white" stroke-width="1.5">
            <path d="M2 7.5l4 4 7-7"/>
          </svg>
          Guardar configuración
        </button>
        <button class="aj-btn-logout" @click="logout">
          <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5">
            <path d="M10 8H3M6 5l-3 3 3 3M10 3h2a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1h-2"/>
          </svg>
          Cerrar sesión
        </button>
      </div>
    </main>
  </div>
</template>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');

*, *::before, *::after { box-sizing: border-box; }

.aj-layout {
  display: flex;
  min-height: 100vh;
  background: #0f0f1a;
  font-family: 'Inter', sans-serif;
  color: white;
}

/* ── SIDEBAR ── */
.aj-sidebar {
  width: 220px;
  background: #13131f;
  border-right: 1px solid rgba(255,255,255,0.06);
  padding: 28px 16px;
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
}

.aj-logo {
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 0 8px;
  margin-bottom: 28px;
}
.aj-logo-icon {
  width: 32px; height: 32px;
  background: #7c3aed;
  border-radius: 8px;
  display: flex; align-items: center; justify-content: center;
}
.aj-logo-icon svg { width: 16px; height: 16px; }
.aj-logo-name { font-size: 15px; font-weight: 700; }

.aj-nav-list { display: flex; flex-direction: column; gap: 3px; }
.aj-nav-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 9px 12px;
  border-radius: 9px;
  font-size: 13px;
  font-weight: 500;
  color: rgba(255,255,255,0.4);
  text-decoration: none;
  transition: background 0.15s, color 0.15s;
}
.aj-nav-item svg { width: 15px; height: 15px; flex-shrink: 0; }
.aj-nav-item:hover { color: rgba(255,255,255,0.7); background: rgba(255,255,255,0.04); }
.aj-nav-item.active { background: rgba(124,58,237,0.15); color: #a78bfa; }

/* ── MAIN ── */
.aj-main {
  flex: 1;
  padding: 40px 52px;
  max-width: 760px;
}

.aj-topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 36px;
}
.aj-page-title { font-size: 22px; font-weight: 700; margin: 0 0 4px; }
.aj-page-sub { font-size: 13px; color: rgba(255,255,255,0.35); margin: 0; }

.aj-avatar {
  width: 38px; height: 38px;
  border-radius: 50%;
  background: linear-gradient(135deg, #7c3aed, #4f46e5);
  display: flex; align-items: center; justify-content: center;
  font-weight: 700; font-size: 14px;
}

.aj-section-label {
  font-size: 11px;
  font-weight: 600;
  letter-spacing: .1em;
  text-transform: uppercase;
  color: rgba(255,255,255,0.3);
  margin: 0 0 12px;
}
.aj-section-label + .aj-card { margin-bottom: 24px; }

/* ── CARDS ── */
.aj-card {
  background: #13131f;
  border: 1px solid rgba(255,255,255,0.07);
  border-radius: 16px;
  padding: 22px 26px;
  margin-bottom: 14px;
}

.aj-card-row {
  display: flex;
  align-items: center;
}

.aj-card-icon {
  width: 42px; height: 42px;
  border-radius: 12px;
  display: flex; align-items: center; justify-content: center;
  margin-right: 16px; flex-shrink: 0;
}
.aj-card-icon.purple { background: rgba(124,58,237,0.2); }
.aj-card-icon.blue   { background: rgba(59,130,246,0.12); }
.aj-card-icon.green  { background: rgba(16,185,129,0.12); }
.aj-card-icon svg { width: 18px; height: 18px; }

.aj-card-info { flex: 1; }
.aj-card-label { font-size: 14px; font-weight: 600; margin: 0 0 2px; }
.aj-card-desc  { font-size: 12px; color: rgba(255,255,255,0.35); margin: 0; }

.aj-badge {
  background: rgba(124,58,237,0.15);
  color: #a78bfa;
  font-size: 11px; font-weight: 600;
  padding: 4px 10px; border-radius: 20px;
}

.aj-divider {
  height: 1px;
  background: rgba(255,255,255,0.06);
  margin: 18px 0;
}

/* ── INPUTS ── */
.aj-input-label {
  font-size: 11px; font-weight: 600;
  letter-spacing: .08em; text-transform: uppercase;
  color: rgba(255,255,255,0.35);
  margin-bottom: 8px;
}

.aj-field-wrap { position: relative; }
.aj-field-icon {
  position: absolute; left: 13px; top: 50%;
  transform: translateY(-50%);
  color: rgba(255,255,255,0.3);
  display: flex;
}
.aj-field-icon svg { width: 15px; height: 15px; }

.aj-input {
  width: 100%;
  padding: 12px 14px 12px 40px;
  background: rgba(255,255,255,0.04);
  border: 1px solid rgba(255,255,255,0.09);
  border-radius: 10px;
  color: rgba(255,255,255,0.85);
  font-size: 14px;
  font-family: 'Inter', sans-serif;
  outline: none;
  transition: border-color 0.2s;
}
.aj-input::placeholder { color: rgba(255,255,255,0.2); }
.aj-input:focus { border-color: rgba(139,92,246,0.5); }

.aj-period-row { display: flex; gap: 12px; }
.aj-select-wrap { flex: 2; position: relative; }
.aj-year-input  { flex: 1; padding-left: 14px; }

.aj-select {
  width: 100%;
  padding: 12px 36px 12px 14px;
  background: rgba(255,255,255,0.04);
  border: 1px solid rgba(255,255,255,0.09);
  border-radius: 10px;
  color: rgba(255,255,255,0.7);
  font-size: 14px;
  font-family: 'Inter', sans-serif;
  appearance: none; outline: none;
}
.aj-select-arrow {
  position: absolute; right: 12px; top: 50%;
  transform: translateY(-50%);
  pointer-events: none; color: rgba(255,255,255,0.3);
}

/* ── ACCIONES ── */
.aj-actions { display: flex; gap: 12px; margin-top: 28px; }

.aj-btn-save {
  flex: 1;
  display: flex; align-items: center; justify-content: center; gap: 8px;
  padding: 13px;
  border: none; border-radius: 12px;
  background: linear-gradient(135deg, #7c3aed, #4f46e5);
  color: white; font-weight: 600; font-size: 14px;
  font-family: 'Inter', sans-serif; cursor: pointer;
  transition: opacity 0.2s, transform 0.15s;
}
.aj-btn-save:hover { opacity: 0.88; transform: translateY(-1px); }

.aj-btn-logout {
  display: flex; align-items: center; gap: 8px;
  padding: 13px 20px;
  border: 1px solid rgba(239,68,68,0.25);
  border-radius: 12px;
  background: rgba(239,68,68,0.07);
  color: #f87171; font-weight: 600; font-size: 14px;
  font-family: 'Inter', sans-serif; cursor: pointer;
  transition: background 0.2s;
}
.aj-btn-logout svg { width: 15px; height: 15px; }
.aj-btn-logout:hover { background: rgba(239,68,68,0.13); }
</style>