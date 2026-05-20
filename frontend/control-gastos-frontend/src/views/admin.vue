```vue
<script setup>
import { ref, onMounted } from 'vue'
import api from '../services/api'

const users = ref([])
const stats = ref({})

const cargarUsuarios = async () => {

  try {

    const res = await api.get('/admin/users')

    users.value = res.data

  } catch (error) {

    console.log(error)
  }
}

const cargarStats = async () => {

  try {

    const res = await api.get('/admin/stats')

    stats.value = res.data

  } catch (error) {

    console.log(error)
  }
}

const eliminarUsuario = async (id) => {

  const confirmar = confirm(
    '¿Eliminar este usuario?'
  )

  if (!confirmar) return

  try {

    await api.delete(`/admin/users/${id}`)

    cargarUsuarios()
    cargarStats()

  } catch (error) {

    console.log(error)
  }
}

onMounted(() => {

  cargarUsuarios()
  cargarStats()
})
</script>

<template>

<div class="admin-page">

  <div class="admin-header">

    <h1>Panel Administrador</h1>

    <p>
      Gestiona usuarios y monitorea
      las estadísticas generales de BetaCash
    </p>

  </div>

  <div class="admin-stats">

    <div class="stat-card">

      <h3>Usuarios</h3>

      <span>
        {{ stats.usuarios || 0 }}
      </span>

    </div>

    <div class="stat-card">

      <h3>Movimientos</h3>

      <span>
        {{ stats.gastos || 0 }}
      </span>

    </div>

    <div class="stat-card">

      <h3>Dinero total</h3>

      <span>
        ${{
  Number(stats.dinero || 0)
    .toLocaleString('es-CO')
}}
      </span>

    </div>

  </div>

  <div class="users-card">

    <div class="users-title">
      Usuarios registrados
    </div>

    <div
      v-for="user in users"
      :key="user.id"
      class="user-item"
    >

      <div>

        <div class="user-email">
          {{ user.email }}
        </div>

        <div
  class="user-role"
  :class="{ admin: user.rol === 'admin' }"
>
  {{ user.rol }}
</div>

      </div>

      <button
  v-if="user.rol !== 'admin'"
  class="delete-btn"
  @click="eliminarUsuario(user.id)"
>
        Eliminar
      </button>

    </div>

  </div>

</div>

</template>

<style scoped>

.admin-page {
  min-height: 100vh;
  padding: 40px;
  background: #0d0a1a;
  color: white;
  font-family: 'Inter', sans-serif;
}

.admin-header {
  margin-bottom: 30px;
}

.admin-header h1 {
  font-size: 42px;
  margin-bottom: 10px;
}

.admin-header p {
  color: #8d7db4;
  font-size: 15px;
}

.admin-stats {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
  margin-bottom: 30px;
}

.stat-card {
  background: #17132a;
  border: 1px solid rgba(130,90,255,0.15);
  border-radius: 18px;
  padding: 25px;
}

.stat-card h3 {
  color: #8d7db4;
  font-size: 13px;
  margin-bottom: 14px;
  text-transform: uppercase;
}

.stat-card span {
  font-size: 34px;
  font-weight: 700;
}

.users-card {
  background: #17132a;
  border: 1px solid rgba(130,90,255,0.15);
  border-radius: 18px;
  padding: 25px;
}

.users-title {
  font-size: 18px;
  margin-bottom: 25px;
  font-weight: 600;
}

.user-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 18px 0;
  border-bottom: 1px solid rgba(130,90,255,0.1);
}

.user-item:last-child {
  border-bottom: none;
}

.user-email {
  font-size: 15px;
  margin-bottom: 5px;
}

.user-role {
  color: #8d7db4;
  font-size: 13px;
}

.delete-btn {
  background: rgba(239,68,68,0.15);
  border: 1px solid rgba(239,68,68,0.3);
  color: #ff7b97;
  padding: 10px 16px;
  border-radius: 10px;
  cursor: pointer;
  transition: 0.2s;
}

.delete-btn:hover {
  background: rgba(239,68,68,0.25);
}

@media (max-width: 900px) {

  .admin-stats {
    grid-template-columns: 1fr;
  }

  .user-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 15px;
  }
}

.user-role.admin {
  color: #c084fc;
  font-weight: 600;
}
</style>

