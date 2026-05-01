import React, { createContext, useContext, useEffect, useState } from 'react'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { api, TOKEN_KEY, USER_KEY } from '@/api/client'
import { registerForPushNotifications, savePushToken } from '@/services/notifications'
import { stopLocationTracking } from '@/services/locationTracking'

export type Role = 'superadmin' | 'admin' | 'manager' | 'employee'
export interface User {
  id: string
  name: string
  email: string
  role: Role
  companyId?: string | null
  teamId?: string | null
}

interface AuthState {
  loading: boolean
  user: User | null
  company: any | null
  signIn: (email: string, password: string) => Promise<void>
  signOut: () => Promise<void>
  refresh: () => Promise<void>
}

const Ctx = createContext<AuthState>({} as any)

const registerPush = async () => {
  try {
    const token = await registerForPushNotifications()
    if (token) await savePushToken(token)
  } catch (e) { console.log('push setup failed:', e) }
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [loading, setLoading] = useState(true)
  const [user, setUser] = useState<User | null>(null)
  const [company, setCompany] = useState<any | null>(null)

  const refresh = async () => {
    try {
      const r = await api.me()
      setUser(r.user)
      setCompany(r.company)
      await AsyncStorage.setItem(USER_KEY, JSON.stringify(r.user))
    } catch {
      await AsyncStorage.multiRemove([TOKEN_KEY, USER_KEY])
      setUser(null); setCompany(null)
    }
  }

  useEffect(() => {
    (async () => {
      const t = await AsyncStorage.getItem(TOKEN_KEY)
      if (t) {
        await refresh()
        registerPush()
      }
      setLoading(false)
    })()
  }, [])

  const signIn = async (email: string, password: string) => {
    const r = await api.login(email, password)
    await AsyncStorage.setItem(TOKEN_KEY, r.token)
    await AsyncStorage.setItem(USER_KEY, JSON.stringify(r.user))
    setUser(r.user)
    try { const me = await api.me(); setCompany(me.company) } catch {}
    registerPush()
  }

  const signOut = async () => {
    await stopLocationTracking()
    await AsyncStorage.multiRemove([TOKEN_KEY, USER_KEY])
    setUser(null); setCompany(null)
  }

  return (
    <Ctx.Provider value={{ loading, user, company, signIn, signOut, refresh }}>
      {children}
    </Ctx.Provider>
  )
}

export const useAuth = () => useContext(Ctx)
