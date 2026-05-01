import * as Location from 'expo-location'
import * as TaskManager from 'expo-task-manager'
import client from '@/api/client'

export const LOCATION_TASK = 'punchdesk-location-task'

// Define the task at module load (must be top-level)
TaskManager.defineTask(LOCATION_TASK, async ({ data, error }) => {
  if (error) { console.log('Location task error:', error.message); return }
  if (data) {
    const { locations } = data as { locations: Location.LocationObject[] }
    const loc = locations?.[0]
    if (loc) {
      try {
        await client.post('/employee/ping', { lat: loc.coords.latitude, lng: loc.coords.longitude, speed: loc.coords.speed || 0 })
        console.log('Location ping sent:', loc.coords.latitude, loc.coords.longitude)
      } catch (e: any) { console.log('Ping failed:', e.message) }
    }
  }
})

export async function startLocationTracking(): Promise<{ ok: boolean; reason?: string }> {
  const { status: fg } = await Location.requestForegroundPermissionsAsync()
  if (fg !== 'granted') return { ok: false, reason: 'Foreground permission denied' }

  const isRunning = await Location.hasStartedLocationUpdatesAsync(LOCATION_TASK).catch(() => false)
  if (isRunning) return { ok: true }

  await Location.startLocationUpdatesAsync(LOCATION_TASK, {
    accuracy: Location.Accuracy.Balanced,
    timeInterval: 60000, // every 60s
    distanceInterval: 50, // or every 50m
    showsBackgroundLocationIndicator: true,
    foregroundService: {
      notificationTitle: '🟡 PunchDesk — Tracking Active',
      notificationBody: 'You are clocked in. Location is being tracked. Stops when you punch out.',
      notificationColor: '#FFD600',
    },
    pausesUpdatesAutomatically: false,
  })
  return { ok: true }
}

export async function stopLocationTracking() {
  try {
    const isRunning = await Location.hasStartedLocationUpdatesAsync(LOCATION_TASK).catch(() => false)
    if (isRunning) await Location.stopLocationUpdatesAsync(LOCATION_TASK)
  } catch (e) { console.log('stop tracking error:', e) }
}

export async function isTracking(): Promise<boolean> {
  try { return await Location.hasStartedLocationUpdatesAsync(LOCATION_TASK) } catch { return false }
}
