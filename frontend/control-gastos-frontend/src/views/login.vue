<template>
  <div class="ln-container">

    <!-- Fondo decorativo -->
    <div class="ln-bg-orb ln-orb1"></div>
    <div class="ln-bg-orb ln-orb2"></div>

    <div class="ln-split">

      <!-- Panel izquierdo: branding financiero -->
      <div class="ln-left" :style="{ backgroundImage: `linear-gradient(rgba(17, 14, 32, 0.75), rgba(17, 14, 32, 0.77)), url(${fondo})` }">
        <div class="ln-brand">
          <div class="ln-brand-icon">
            <svg viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.5">
              <rect x="1" y="1" width="5" height="5" rx="1"/>
              <rect x="8" y="1" width="5" height="5" rx="1"/>
              <rect x="1" y="8" width="5" height="5" rx="1"/>
              <rect x="8" y="8" width="5" height="5" rx="1"/>
            </svg>
          </div>
          <span class="ln-brand-name">BetaCash</span>
        </div>

        <div class="ln-left-content">
          <h1 class="ln-headline">Toma el control<br/>de tus finanzas</h1>
          <p class="ln-tagline">Registra, analiza y optimiza cada peso<br/>que gastas. Simple, visual y poderoso.</p>

          <div class="ln-features">
            <div class="ln-feature">
              <div class="ln-feat-icon">📉​</div>
              <div>
                <div class="ln-feat-title">Reportes en tiempo real</div>
                <div class="ln-feat-sub">Visualiza tus gastos con gráficas interactivas</div>
              </div>
            </div>
            <div class="ln-feature">
              <div class="ln-feat-icon">💷​​</div>
              <div>
                <div class="ln-feat-title">Sistema de ranking</div>
                <div class="ln-feat-sub">Sube de nivel mejorando tus hábitos financieros</div>
              </div>
            </div>
            <div class="ln-feature">
              <div class="ln-feat-icon">🔐​</div>
              <div>
                <div class="ln-feat-title">Seguro y privado</div>
                <div class="ln-feat-sub">Tus datos protegidos con autenticación JWT</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Panel derecho: formulario -->
      <div class="ln-right">
        <div class="ln-card">

          <div class="ln-card-header">
            <h2 class="ln-title">Iniciar sesión</h2>
            <p class="ln-subtitle">Accede a tu panel financiero</p>
          </div>

          <div class="ln-form">
            <div class="ln-field">
              <label class="ln-label">Correo electrónico</label>
              <div class="ln-input-wrap">
                <svg class="ln-input-icon" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round">
                  <rect x="1" y="3" width="14" height="10" rx="2"/>
                  <path d="M1 6l7 4 7-4"/>
                </svg>
                <input v-model="email" type="email" placeholder="tu@correo.com" class="ln-input" />
              </div>
            </div>

            <div class="ln-field">
              <label class="ln-label">Contraseña</label>
              <div class="ln-input-wrap">
                <svg class="ln-input-icon" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round">
                  <rect x="3" y="7" width="10" height="7" rx="1.5"/>
                  <path d="M5 7V5a3 3 0 016 0v2"/>
                </svg>
                <input v-model="password" type="password" placeholder="••••••••" class="ln-input" />
              </div>
            </div>
          </div>

          <div class="ln-forgot">
            <span>¿Olvidaste tu contraseña?</span>
          </div>

          <button class="ln-btn" @click="login">
            <span>Ingresar a mi cuenta</span>
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
              <path d="M3 8h10M9 4l4 4-4 4"/>
            </svg>
          </button>

          <p class="ln-error" v-if="error">
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round">
              <circle cx="8" cy="8" r="6"/>
              <path d="M8 5v3M8 11v.5"/>
            </svg>
            {{ error }}
          </p>

          <div class="ln-divider"><span>¿No tienes cuenta?</span></div>

          <button class="ln-btn-secondary" @click="goRegister">
            Crear cuenta gratis
          </button>

        </div>
      </div>

    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import api from '../services/api'

import fondo from '../assets/imagen-fondo.png'

const email = ref('')
const password = ref('')
const error = ref('')

const router = useRouter()
const auth = useAuthStore()

const goRegister = () => router.push('/register')

const login = async () => {
  error.value = ''

  try {
    const res = await fetch('http://localhost:3000/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: email.value,
        password: password.value
      })
    })

    const data = await res.json()

    if (!res.ok) {
      error.value = data.error
      return
    }

    // Pinia: token
    auth.setToken(data.token) 
    auth.setUser({ 
    email: data.user.email,
    rol: data.user.rol 
    }) 
    
    router.push('/dashboard')

  } catch {
    error.value = 'Error de conexión con el servidor'
  }
}
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&display=swap');

/* ── ROOT ── */
.ln-container {
  min-height: 100vh;
  background: #0d0a1a;
  font-family: 'Inter', sans-serif;
  display: flex;
  align-items: stretch;
  position: relative;
  overflow: hidden;
}

/* orbes de fondo */
.ln-bg-orb {
  position: absolute;
  border-radius: 50%;
  filter: blur(80px);
  pointer-events: none;
  z-index: 0;
}
.ln-orb1 {
  width: 400px; height: 400px;
  background: rgba(124,58,237,0.18);
  top: -100px; left: -100px;
}
.ln-orb2 {
  width: 300px; height: 300px;
  background: rgba(168,85,247,0.12);
  bottom: -80px; right: 200px;
}

/* ── SPLIT ── */
.ln-split {
  display: grid;
  grid-template-columns: 1fr 1fr;
  width: 100%;
  position: relative;
  z-index: 1;
}

/* ── LEFT ── */
.ln-left {
  background: 
    linear-gradient(rgba(17,14,32,0.85), rgba(17,14,32,0.85)),
    url('@/assets/imagen fondo.png');

  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;

  border-right: 1px solid rgba(130,90,255,0.15);
  padding: 48px 52px;
  display: flex;
  flex-direction: column;
  gap: 48px;
}

.ln-brand {
  display: flex;
  align-items: center;
  gap: 10px;
}
.ln-brand-icon {
  width: 32px; height: 32px; border-radius: 8px;
  background: linear-gradient(135deg,#7c3aed,#a855f7);
  display: flex; align-items: center; justify-content: center;
}
.ln-brand-icon svg { width: 15px; height: 15px; color: #fff }
.ln-brand-name { font-size: 16px; font-weight: 600; color: #e2ddf2; letter-spacing: -0.3px }

.ln-left-content { display: flex; flex-direction: column; gap: 20px; flex: 1; justify-content: center }

.ln-headline {
  font-size: 36px;
  font-weight: 600;
  letter-spacing: -0.8px;
  line-height: 1.2;
  color: #e2ddf2;
  margin: 0;
}
.ln-tagline {
  font-size: 14px;
  color: #7a6fa0;
  line-height: 1.7;
  margin: 0;
}

.ln-features {
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin-top: 8px;
}
.ln-feature {
  display: flex;
  align-items: flex-start;
  gap: 14px;
  padding: 14px 16px;
  background: rgba(130,90,255,0.07);
  border: 1px solid rgba(130,90,255,0.13);
  border-radius: 10px;
}
.ln-feat-icon {
  font-size: 18px;
  width: 36px; height: 36px;
  background: rgba(130,90,255,0.12);
  border-radius: 8px;
  display: flex; align-items: center; justify-content: center;
  flex-shrink: 0;
}
.ln-feat-title { font-size: 13px; font-weight: 500; color: #e2ddf2 }
.ln-feat-sub   { font-size: 12px; color: #7a6fa0; margin-top: 2px }

/* ── RIGHT ── */
.ln-right {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 48px 52px;
  background: #0d0a1a;
}

.ln-card {
  width: 100%;
  max-width: 380px;
  display: flex;
  flex-direction: column;
  gap: 0;
}

.ln-card-header { margin-bottom: 28px }
.ln-title    { font-size: 22px; font-weight: 600; color: #e2ddf2; letter-spacing: -0.4px; margin: 0 }
.ln-subtitle { font-size: 13px; color: #7a6fa0; margin-top: 4px }

/* form */
.ln-form { display: flex; flex-direction: column; gap: 14px; margin-bottom: 10px }
.ln-field { display: flex; flex-direction: column; gap: 6px }
.ln-label { font-size: 11px; font-weight: 500; color: #7a6fa0; text-transform: uppercase; letter-spacing: 0.5px }

.ln-input-wrap {
  position: relative;
}
.ln-input-icon {
  position: absolute;
  left: 13px; top: 50%; transform: translateY(-50%);
  width: 15px; height: 15px;
  color: #5a5070;
  pointer-events: none;
}
.ln-input {
  width: 100%;
  padding: 11px 14px 11px 40px;
  border-radius: 10px;
  border: 1px solid rgba(130,90,255,0.2);
  background: #17132a;
  color: #e2ddf2;
  font-size: 13px;
  font-family: 'Inter', sans-serif;
  outline: none;
  transition: border-color 0.15s, background 0.15s;
  box-sizing: border-box;
}
.ln-input::placeholder { color: #4a4060 }
.ln-input:focus {
  border-color: rgba(168,85,247,0.55);
  background: rgba(130,90,255,0.08);
}

.ln-forgot {
  text-align: right;
  font-size: 12px;
  color: #7a6fa0;
  cursor: pointer;
  margin-bottom: 20px;
  transition: color 0.15s;
}
.ln-forgot:hover { color: #c4a8ff }

/* botón principal */
.ln-btn {
  width: 100%;
  padding: 12px 16px;
  border: none;
  border-radius: 10px;
  background: linear-gradient(135deg, #7c3aed, #a855f7);
  color: #fff;
  font-weight: 600;
  font-size: 14px;
  font-family: 'Inter', sans-serif;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  transition: opacity 0.15s, transform 0.15s;
  margin-bottom: 4px;
}
.ln-btn svg { width: 15px; height: 15px }
.ln-btn:hover { opacity: 0.88; transform: translateY(-1px) }

/* error */
.ln-error {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: #e05c7a;
  background: rgba(224,92,122,0.08);
  border: 1px solid rgba(224,92,122,0.2);
  border-radius: 8px;
  padding: 8px 12px;
  margin-top: 8px;
}
.ln-error svg { width: 13px; height: 13px; flex-shrink: 0 }

/* divider */
.ln-divider {
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 20px 0 12px;
}
.ln-divider::before,
.ln-divider::after {
  content: '';
  flex: 1;
  height: 1px;
  background: rgba(130,90,255,0.15);
}
.ln-divider span { font-size: 12px; color: #5a5070; white-space: nowrap }

/* botón secundario */
.ln-btn-secondary {
  width: 100%;
  padding: 11px 16px;
  border: 1px solid rgba(130,90,255,0.25);
  border-radius: 10px;
  background: rgba(130,90,255,0.08);
  color: #c4a8ff;
  font-weight: 500;
  font-size: 13px;
  font-family: 'Inter', sans-serif;
  cursor: pointer;
  transition: all 0.15s;
}
.ln-btn-secondary:hover {
  background: rgba(130,90,255,0.15);
  border-color: rgba(130,90,255,0.4);
}

/* ── RESPONSIVE ── */
@media (max-width: 768px) {
  .ln-split { grid-template-columns: 1fr }
  .ln-left  { display: none }
  .ln-right { padding: 40px 24px }
}
</style>