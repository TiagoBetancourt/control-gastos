import { createRouter, createWebHistory } from 'vue-router' 
import Admin from '../views/Admin.vue'

import Login from '../views/Login.vue'
import Register from '../views/Register.vue' 
import Dashboard from '../views/dashboard.vue'

// NUEVAS VISTAS
import Historial from '../views/historial.vue'
import Reportes from '../views/reportes.vue'
import Ajustes from '../views/ajustes.vue'

const routes = [
  { path: '/', component: Login },
  { path: '/register', component: Register },
  { path: '/dashboard', component: Dashboard },

  // NUEVAS RUTAS
  { path: '/historial', component: Historial },
  { path: '/reportes', component: Reportes },
  { path: '/ajustes', component: Ajustes },

  { path: '/admin', component: Admin },
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router