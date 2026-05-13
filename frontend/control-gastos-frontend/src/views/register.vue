<template>
  <div class="rg-container">
    <div class="rg-left">
      <!-- Logo -->
      <div class="rg-logo">
        <div class="rg-logo-icon">
          <svg viewBox="0 0 14 14" fill="none" stroke="white" stroke-width="1.5">
            <rect x="1" y="1" width="5" height="5" rx="1"/>
            <rect x="8" y="1" width="5" height="5" rx="1"/>
            <rect x="1" y="8" width="5" height="5" rx="1"/>
            <rect x="8" y="8" width="5" height="5" rx="1"/>
          </svg>
        </div>
        <span class="rg-logo-name">BetaCash</span>
      </div>

      <h1 class="rg-headline">Toma el control<br>de tus finanzas</h1>
      <p class="rg-sub">Registra, analiza y optimiza cada peso<br>que gastas. Simple, visual y poderoso.</p>

      <div class="rg-feature" v-for="f in features" :key="f.title">
        <div class="rg-feat-icon"></div>
        <div>
          <p class="rg-feat-title">{{ f.title }}</p>
          <p class="rg-feat-desc">{{ f.desc }}</p>
        </div>
      </div>
    </div>

    <div class="rg-right">
      <h2 class="rg-form-title">Crear cuenta</h2>
      <p class="rg-form-sub">Regístrate para comenzar</p>

      <label class="rg-label">Nombre</label>
      <div class="rg-field-wrap">
        <span class="rg-icon">
          <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5">
            <circle cx="8" cy="5" r="3"/>
            <path d="M2 14c0-3.3 2.7-6 6-6s6 2.7 6 6"/>
          </svg>
        </span>
        <input v-model="name" type="text" placeholder="Tu nombre" class="rg-input" />
      </div>

      <label class="rg-label">Correo electrónico</label>
      <div class="rg-field-wrap">
        <span class="rg-icon">
          <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5">
            <rect x="2" y="4" width="12" height="9" rx="1.5"/>
            <path d="M2 5l6 4 6-4"/>
          </svg>
        </span>
        <input v-model="email" type="email" placeholder="tu@correo.com" class="rg-input" />
      </div>

      <label class="rg-label">Contraseña</label>
      <div class="rg-field-wrap">
        <span class="rg-icon">
          <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5">
            <rect x="3" y="7" width="10" height="7" rx="1.5"/>
            <path d="M5 7V5a3 3 0 0 1 6 0v2"/>
          </svg>
        </span>
        <input v-model="password" type="password" placeholder="••••••••" class="rg-input" />
      </div>

      <button class="rg-btn-primary" @click="register">Crear mi cuenta →</button>

      <div class="rg-divider">
        <span class="rg-divider-line"></span>
        <span class="rg-divider-text">¿Ya tienes cuenta?</span>
        <span class="rg-divider-line"></span>
      </div>

      <button class="rg-btn-secondary" @click="goLogin">Inicia sesión</button>

      <p class="rg-error" v-if="error">{{ error }}</p>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const name = ref('')
const email = ref('')
const password = ref('')
const error = ref('')
const router = useRouter()

const features = [
  { title: 'Reportes en tiempo real', desc: 'Visualiza tus gastos con gráficas interactivas' },
  { title: 'Sistema de ranking', desc: 'Sube de nivel mejorando tus hábitos financieros' },
  { title: 'Seguro y privado', desc: 'Tus datos protegidos con autenticación JWT' },
]

const goLogin = () => router.push('/')

const register = async () => {
  try {
    const res = await fetch('http://localhost:3000/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: name.value, email: email.value, password: password.value })
    })
    const data = await res.json()
    if (!res.ok) { error.value = data.error; return }
    alert('Usuario registrado')
    router.push('/')
  } catch {
    error.value = 'Error de conexión'
  }
}
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');

.rg-container {
  display: flex;
  height: 100vh;
  background: #0f0f1a;
  font-family: 'Inter', sans-serif;
}

/* ── LEFT ── */
.rg-left {
  flex: 1;
  padding: 48px 52px;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.rg-logo {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 40px;
}
.rg-logo-icon {
  width: 38px; height: 38px;
  background: #7c3aed;
  border-radius: 10px;
  display: flex; align-items: center; justify-content: center;
}
.rg-logo-icon svg { width: 20px; height: 20px; }
.rg-logo-name { color: white; font-size: 17px; font-weight: 600; }

.rg-headline {
  color: white;
  font-size: 36px;
  font-weight: 700;
  line-height: 1.2;
  margin-bottom: 14px;
}
.rg-sub {
  color: rgba(255,255,255,0.45);
  font-size: 14px;
  line-height: 1.6;
  margin-bottom: 32px;
}

.rg-feature {
  display: flex;
  align-items: center;
  gap: 14px;
  background: rgba(255,255,255,0.05);
  border: 1px solid rgba(255,255,255,0.07);
  border-radius: 12px;
  padding: 14px 16px;
  margin-bottom: 10px;
}
.rg-feat-icon {
  width: 40px; height: 40px;
  background: rgba(124,58,237,0.2);
  border-radius: 10px;
  flex-shrink: 0;
}
.rg-feat-title { color: white; font-size: 14px; font-weight: 600; margin: 0 0 2px; }
.rg-feat-desc  { color: rgba(255,255,255,0.4); font-size: 12px; margin: 0; }

/* ── RIGHT ── */
.rg-right {
  width: 440px;
  background: #13131f;
  border-left: 1px solid rgba(255,255,255,0.06);
  padding: 48px 52px;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.rg-form-title { color: white; font-size: 22px; font-weight: 700; text-align: center; margin: 0 0 6px; }
.rg-form-sub   { color: rgba(255,255,255,0.4); font-size: 13px; text-align: center; margin: 0 0 28px; }

.rg-label {
  display: block;
  color: rgba(255,255,255,0.45);
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  margin: 14px 0 7px;
}

.rg-field-wrap { position: relative; }
.rg-icon {
  position: absolute;
  left: 13px; top: 50%;
  transform: translateY(-50%);
  color: rgba(255,255,255,0.35);
  display: flex;
}
.rg-icon svg { width: 15px; height: 15px; }

.rg-input {
  width: 100%;
  padding: 12px 14px 12px 40px;
  background: rgba(255,255,255,0.05);
  border: 1px solid rgba(255,255,255,0.1);
  border-radius: 10px;
  color: rgba(255,255,255,0.9);
  font-size: 14px;
  font-family: 'Inter', sans-serif;
  outline: none;
  box-sizing: border-box;
  transition: border-color 0.2s, background 0.2s;
}
.rg-input::placeholder { color: rgba(255,255,255,0.25); }
.rg-input:focus {
  border-color: rgba(139,92,246,0.6);
  background: rgba(255,255,255,0.08);
}

.rg-btn-primary {
  width: 100%;
  padding: 13px;
  border: none;
  border-radius: 10px;
  background: #8b5cf6;
  color: white;
  font-weight: 600;
  font-size: 14px;
  font-family: 'Inter', sans-serif;
  cursor: pointer;
  margin-top: 20px;
  transition: opacity 0.2s, transform 0.15s;
}
.rg-btn-primary:hover { opacity: 0.88; transform: translateY(-1px); }

.rg-divider {
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 18px 0 14px;
}
.rg-divider-line { flex: 1; height: 1px; background: rgba(255,255,255,0.08); }
.rg-divider-text { color: rgba(255,255,255,0.3); font-size: 12px; white-space: nowrap; }

.rg-btn-secondary {
  width: 100%;
  padding: 12px;
  border: 1px solid rgba(255,255,255,0.12);
  border-radius: 10px;
  background: transparent;
  color: #a78bfa;
  font-weight: 600;
  font-size: 14px;
  font-family: 'Inter', sans-serif;
  cursor: pointer;
  transition: background 0.2s;
}
.rg-btn-secondary:hover { background: rgba(139,92,246,0.08); }

.rg-error { margin-top: 12px; color: #f87171; font-size: 12px; text-align: center; }
</style>