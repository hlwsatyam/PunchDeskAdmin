import * as Notifications from 'expo-notifications'
import * as Device from 'expo-device'
import { Platform } from 'react-native'
import Constants from 'expo-constants'
import client from '@/api/client'

// Foreground notification handler
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  } as any),
})

export async function registerForPushNotifications(): Promise<string | null> {
  // Setup Android notification channel
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'PunchDesk',
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#FFD600',
      sound: 'default',
      enableVibrate: true,
    })
    await Notifications.setNotificationChannelAsync('tracking', {
      name: 'Location Tracking',
      importance: Notifications.AndroidImportance.LOW,
      lightColor: '#FFD600',
      enableVibrate: false,
    })
  }

  if (!Device.isDevice) {
    console.log('Push notifications require a physical device')
    return null
  }

  const { status: existingStatus } = await Notifications.getPermissionsAsync()
  let finalStatus = existingStatus
  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync()
    finalStatus = status
  }
  if (finalStatus !== 'granted') {
    console.log('Push permission denied')
    return null
  }

  try {
    const projectId = (Constants.expoConfig?.extra as any)?.eas?.projectId
    const tokenData = await Notifications.getExpoPushTokenAsync(projectId && projectId !== 'REPLACE_WITH_EAS_PROJECT_ID' ? { projectId } : undefined)
    return tokenData.data
  } catch (e) {
    console.log('Failed to get Expo push token:', e)
    return null
  }
}

export async function savePushToken(token: string) {
  try { await client.post('/me/push-token', { token, platform: Platform.OS }) } catch (e) { console.log('save push token failed:', e) }
}

export function addNotificationReceivedListener(cb: (notification: Notifications.Notification) => void) {
  return Notifications.addNotificationReceivedListener(cb)
}

export function addNotificationResponseListener(cb: (response: Notifications.NotificationResponse) => void) {
  return Notifications.addNotificationResponseReceivedListener(cb)
}
