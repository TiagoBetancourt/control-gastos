import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useAuthStore = defineStore('auth', () => {

  const token = ref(
    localStorage.getItem('token') || ''
  )

  const user = ref(
    JSON.parse(localStorage.getItem('user')) || null
  )

  // Guardar token
  const setToken = (newToken) => {

    token.value = newToken

    localStorage.setItem(
      'token',
      newToken
    )
  }

  // Guardar usuario
  const setUser = (newUser) => {

    user.value = newUser

    localStorage.setItem(
      'user',
      JSON.stringify(newUser)
    )
  }

  // Logout
  const logout = () => {

    token.value = ''
    user.value = null

    localStorage.removeItem('token')
    localStorage.removeItem('user')
  }

  return {
    token,
    user,
    setToken,
    setUser,
    logout
  }
})
