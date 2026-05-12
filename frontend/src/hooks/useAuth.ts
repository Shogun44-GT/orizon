import { create } from 'zustand'
import api from '../services/api'

interface User {
  id: number
  nom: string
  prenom: string
  email: string
}

interface AuthState {
  user: User | null
  token: string | null
  isLoading: boolean
  login: (email: string, password: string) => Promise<void>
  register: (nom: string, prenom: string, email: string, password: string) => Promise<void>
  logout: () => void
  init: () => void
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: null,
  isLoading: false,

  init: () => {
    const token = localStorage.getItem('orizon_token')
    const userStr = localStorage.getItem('orizon_user')
    if (token && userStr) {
      set({ token, user: JSON.parse(userStr) })
    }
  },

  login: async (email, password) => {
    set({ isLoading: true })
    const form = new FormData()
    form.append('username', email)
    form.append('password', password)
    const { data } = await api.post('/auth/login', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    localStorage.setItem('orizon_token', data.access_token)
    localStorage.setItem('orizon_user', JSON.stringify(data.user))
    set({ user: data.user, token: data.access_token, isLoading: false })
  },

  register: async (nom, prenom, email, password) => {
    set({ isLoading: true })
    const { data } = await api.post('/auth/register', { nom, prenom, email, password })
    localStorage.setItem('orizon_token', data.access_token)
    localStorage.setItem('orizon_user', JSON.stringify(data.user))
    set({ user: data.user, token: data.access_token, isLoading: false })
  },

  logout: () => {
    localStorage.removeItem('orizon_token')
    localStorage.removeItem('orizon_user')
    set({ user: null, token: null })
  },
}))
