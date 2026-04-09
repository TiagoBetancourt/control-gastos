<template>
  <div class="ln-container">
    <div class="ln-card">
      <div class="ln-icon">
        <svg viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.5">
          <rect x="1" y="1" width="5" height="5" rx="1"/>
          <rect x="8" y="1" width="5" height="5" rx="1"/>
          <rect x="1" y="8" width="5" height="5" rx="1"/>
          <rect x="8" y="8" width="5" height="5" rx="1"/>
        </svg>
      </div>

      <h2 class="ln-title">Bienvenido a BetaCash</h2>
      <p class="ln-subtitle">Gestiona tus gastos fácil</p>

      <div class="ln-form">
        <input v-model="email" type="email" placeholder="Correo electrónico" class="ln-input" />
        <input v-model="password" type="password" placeholder="Contraseña" class="ln-input" />
      </div>

      <button class="ln-btn" @click="login">Iniciar sesión</button>

      <p class="ln-link">¿Olvidaste tu contraseña?</p>

      <p class="ln-register-text">
        ¿No tienes cuenta?
        <span @click="goRegister">Regístrate</span>
      </p>

      <p class="ln-error" v-if="error">{{ error }}</p>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const email = ref('')
const password = ref('')
const error = ref('')
const router = useRouter()

const goRegister = () => router.push('/register')

const login = async () => {
  try {
    const res = await fetch('http://localhost:3000/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: email.value, password: password.value })
    })
    const data = await res.json()
    if (!res.ok) { error.value = data.error; return }
    localStorage.setItem('token', data.token)
    router.push('/dashboard')
  } catch {
    error.value = 'Error de conexión'
  }
}
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&display=swap');

.ln-container {
  height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  background: radial-gradient(ellipse at 30% 70%, #3b1fa8 0%, #0d0d1f 60%);
  font-family: 'Inter', sans-serif;
}

.ln-card {
  background: rgba(255,255,255,0.06);
  border: 0.5px solid rgba(255,255,255,0.12);
  backdrop-filter: blur(24px);
  padding: 48px 36px;
  border-radius: 24px;
  width: 340px;
  display: flex;
  flex-direction: column;
  align-items: center;
  color: white;
}

.ln-icon {
  width: 48px; height: 48px;
  background: rgba(139,92,246,0.2);
  border: 1px solid rgba(139,92,246,0.4);
  border-radius: 14px;
  display: flex; align-items: center; justify-content: center;
  margin-bottom: 20px;
}
.ln-icon svg { width: 20px; height: 20px; }

.ln-title { font-size: 20px; font-weight: 600; letter-spacing: -0.3px; margin-bottom: 6px; }
.ln-subtitle { font-size: 13px; color: rgba(255,255,255,0.4); margin-bottom: 28px; }

.ln-form { width: 100%; display: flex; flex-direction: column; gap: 12px; }

.ln-input {
  width: 100%;
  padding: 13px 16px;
  border-radius: 12px;
  border: 1px solid rgba(255,255,255,0.1);
  background: rgba(255,255,255,0.05);
  color: rgba(255,255,255,0.9);
  font-size: 14px;
  font-family: 'Inter', sans-serif;
  outline: none;
  transition: border-color 0.2s, background 0.2s;
  box-sizing: border-box;
}
.ln-input::placeholder { color: rgba(255,255,255,0.3); }
.ln-input:focus {
  border-color: rgba(139,92,246,0.6);
  background: rgba(255,255,255,0.08);
}

.ln-btn {
  width: 100%;
  padding: 13px;
  border: none;
  border-radius: 12px;
  background: linear-gradient(135deg, #7c3aed, #4f46e5);
  color: white;
  font-weight: 600;
  font-size: 14px;
  font-family: 'Inter', sans-serif;
  cursor: pointer;
  margin-top: 8px;
  transition: opacity 0.2s, transform 0.2s;
}
.ln-btn:hover { opacity: 0.88; transform: translateY(-1px); }

.ln-link {
  margin-top: 18px;
  font-size: 13px;
  color: rgba(255,255,255,0.35);
  cursor: pointer;
}
.ln-link:hover { color: rgba(255,255,255,0.65); }

.ln-register-text { margin-top: 10px; font-size: 13px; color: rgba(255,255,255,0.35); }
.ln-register-text span { color: #a78bfa; cursor: pointer; font-weight: 500; }
.ln-register-text span:hover { text-decoration: underline; }

.ln-error { margin-top: 12px; color: #f87171; font-size: 12px; }
</style>