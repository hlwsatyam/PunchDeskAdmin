import axios, { AxiosInstance } from 'axios'
import AsyncStorage from '@react-native-async-storage/async-storage'
import Constants from 'expo-constants'

const BASE_URL = (Constants.expoConfig?.extra as any)?.apiBaseUrl || 'https://employee-punch-5.preview.emergentagent.com'

export const TOKEN_KEY = 'pd_token'
export const USER_KEY = 'pd_user'

const client: AxiosInstance = axios.create({
  baseURL: `${BASE_URL}/api`,
  timeout: 30000,
})

client.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem(TOKEN_KEY)
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

client.interceptors.response.use(
  (r) => r,
  (e) => {
    const message = e?.response?.data?.error || e?.message || 'Request failed'
    return Promise.reject(new Error(message))
  }
)

export const api = {
  // auth
  login: (email: string, password: string) => client.post('/auth/login', { email, password }).then(r => r.data),
  me: () => client.get('/auth/me').then(r => r.data),
  // employee
  empOverview: () => client.get('/employee/overview').then(r => r.data),
  punchIn: (lat?: number, lng?: number, selfieUrl?: string | null) => client.post('/employee/punch-in', { lat, lng, selfieUrl }).then(r => r.data),
  punchOut: (lat?: number, lng?: number, selfieUrl?: string | null) => client.post('/employee/punch-out', { lat, lng, selfieUrl }).then(r => r.data),
  ping: (lat: number, lng: number, battery?: number) => client.post('/employee/ping', { lat, lng, battery }).then(r => r.data),
  submitVisit: (data: any) => client.post('/employee/visit', data).then(r => r.data),
  applyLeave: (from: string, to: string, reason: string) => client.post('/employee/leave', { from, to, reason }).then(r => r.data),
  // manager
  mgrOverview: () => client.get('/manager/overview').then(r => r.data),
  mgrAttendance: () => client.get('/manager/attendance').then(r => r.data),
  mgrVisits: () => client.get('/manager/visits').then(r => r.data),
  mgrLivemap: () => client.get('/manager/livemap').then(r => r.data),
  mgrEmployees: () => client.get('/manager/employees').then(r => r.data),
  // admin
  adminOverview: () => client.get('/admin/overview').then(r => r.data),
  adminLivemap: () => client.get('/admin/livemap').then(r => r.data),
  adminAttendance: () => client.get('/admin/attendance').then(r => r.data),
  adminVisits: () => client.get('/admin/visits').then(r => r.data),
  adminAudit: () => client.get('/admin/audit').then(r => r.data),
  // superadmin
  saStats: () => client.get('/superadmin/stats').then(r => r.data),
  saCompanies: () => client.get('/superadmin/companies').then(r => r.data),
  // upload
  upload: async (uri: string) => {
    const fd = new FormData()
    const filename = uri.split('/').pop() || `photo-${Date.now()}.jpg`
    const ext = filename.split('.').pop() || 'jpg'
    // @ts-ignore - RN FormData file shape
    fd.append('file', { uri, name: filename, type: `image/${ext}` })
    const r = await client.post('/upload', fd, { headers: { 'Content-Type': 'multipart/form-data' } })
    return r.data
  },
}

export default client
export { BASE_URL }
