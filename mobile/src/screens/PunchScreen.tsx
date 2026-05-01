import React, { useState, useEffect } from 'react'
import { View, Text, ScrollView, StyleSheet, Image, Alert, TouchableOpacity } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import * as Location from 'expo-location'
import * as ImagePicker from 'expo-image-picker'
import Toast from 'react-native-toast-message'
import { Button } from '@/components/Button'
import { Card } from '@/components/Card'
import { Chip } from '@/components/Chip'
import { api } from '@/api/client'
import { startLocationTracking, stopLocationTracking } from '@/services/locationTracking'
import { colors, font, radii, spacing } from '@/theme'

export const PunchScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const [today, setToday] = useState<any>(null)
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null)
  const [selfieUri, setSelfieUri] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [locating, setLocating] = useState(false)

  const load = async () => {
    try { const r = await api.empOverview(); setToday(r.todayAtt) } catch {}
  }
  useEffect(() => { load() }, [])

  const fetchLocation = async () => {
    setLocating(true)
    try {
      const { status } = await Location.requestForegroundPermissionsAsync()
      if (status !== 'granted') { Toast.show({ type: 'error', text1: 'Location permission denied' }); setLocating(false); return }
      const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High })
      setCoords({ lat: loc.coords.latitude, lng: loc.coords.longitude })
      Toast.show({ type: 'success', text1: 'Location captured', text2: `${loc.coords.latitude.toFixed(4)}, ${loc.coords.longitude.toFixed(4)}` })
    } catch (e: any) { Toast.show({ type: 'error', text1: 'Location failed', text2: e.message }) }
    setLocating(false)
  }

  const captureSelfie = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync()
    if (status !== 'granted') { Toast.show({ type: 'error', text1: 'Camera permission denied' }); return }
    const result = await ImagePicker.launchCameraAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images, quality: 0.6, cameraType: ImagePicker.CameraType.front, allowsEditing: false })
    if (!result.canceled && result.assets[0]) {
      setSelfieUri(result.assets[0].uri)
    }
  }

  const action = async (kind: 'in' | 'out') => {
    setBusy(true)
    try {
      let selfieUrl: string | null = null
      if (selfieUri) {
        try { const up = await api.upload(selfieUri); selfieUrl = up.url } catch (e: any) { Toast.show({ type: 'error', text1: 'Selfie upload failed', text2: e.message }) }
      }
      if (kind === 'in') {
        await api.punchIn(coords?.lat, coords?.lng, selfieUrl)
        // Start foreground location tracking automatically
        const tr = await startLocationTracking()
        if (tr.ok) Toast.show({ type: 'success', text1: 'Punched in!', text2: 'Location tracking active' })
        else Toast.show({ type: 'success', text1: 'Punched in!', text2: 'Location tracking unavailable' })
      } else {
        await api.punchOut(coords?.lat, coords?.lng, selfieUrl)
        await stopLocationTracking()
        Toast.show({ type: 'success', text1: 'Punched out!', text2: 'Tracking stopped' })
      }
      setSelfieUri(null)
      await load()
    } catch (e: any) { Toast.show({ type: 'error', text1: 'Failed', text2: e.message }) }
    setBusy(false)
  }

  const status = !today ? 'Ready to start' : today.checkOut ? 'Day completed' : 'You are punched in'

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScrollView contentContainerStyle={{ padding: spacing.lg }}>
        <Text style={styles.title}>Attendance</Text>
        <Text style={styles.subtitle}>{status}</Text>

        <Card yellow={today && !today.checkOut} style={{ marginTop: 16, alignItems: 'center', paddingVertical: 28 }}>
          <Text style={{ fontSize: 56 }}>{today?.checkOut ? '✅' : today ? '🟢' : '⏰'}</Text>
          {today?.checkIn ? <Text style={styles.timeLabel}>In: {new Date(today.checkIn.time).toLocaleTimeString()}</Text> : null}
          {today?.checkOut ? <Text style={styles.timeLabel}>Out: {new Date(today.checkOut.time).toLocaleTimeString()} · {today.workHours}h</Text> : null}
          {today?.status ? <View style={{ marginTop: 8 }}><Chip label={today.status} variant={today.status === 'present' ? 'green' : 'yellow'} /></View> : null}
        </Card>

        {!today || (today && !today.checkOut) ? (
          <>
            <Card style={{ marginTop: 12 }}>
              <Text style={styles.label}>📍 Location</Text>
              {coords ? (
                <Text style={styles.value}>{coords.lat.toFixed(5)}, {coords.lng.toFixed(5)}</Text>
              ) : <Text style={styles.dim}>Tap to capture</Text>}
              <View style={{ height: 8 }} />
              <Button title={coords ? 'Refresh location' : 'Capture GPS'} variant="ghost" loading={locating} onPress={fetchLocation} />
            </Card>

            <Card style={{ marginTop: 12 }}>
              <Text style={styles.label}>🤳 Selfie (optional)</Text>
              {selfieUri ? (
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginVertical: 8 }}>
                  <Image source={{ uri: selfieUri }} style={{ width: 64, height: 64, borderRadius: radii.md, borderWidth: 2, borderColor: colors.primary }} />
                  <Text style={styles.dim}>Tap below to retake</Text>
                </View>
              ) : <Text style={styles.dim}>No selfie captured</Text>}
              <View style={{ height: 8 }} />
              <Button title={selfieUri ? 'Retake Selfie' : 'Capture Selfie'} variant="ghost" onPress={captureSelfie} />
            </Card>

            <View style={{ height: 16 }} />
            <Button
              title={today ? 'Punch Out Now' : 'Punch In Now'}
              variant={today ? 'danger' : 'primary'}
              loading={busy}
              onPress={() => action(today ? 'out' : 'in')}
            />
          </>
        ) : null}

        <View style={{ height: 12 }} />
        <Button title="Back" variant="ghost" onPress={() => navigation.goBack()} />
      </ScrollView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  title: { color: colors.text, fontSize: font.size.xxl, fontWeight: '900' },
  subtitle: { color: colors.textMuted, fontSize: font.size.sm, marginTop: 4 },
  label: { color: colors.text, fontSize: font.size.md, fontWeight: '700', marginBottom: 4 },
  value: { color: colors.primary, fontSize: font.size.sm, fontFamily: 'monospace' },
  timeLabel: { color: colors.text, fontSize: font.size.sm, marginTop: 8 },
  dim: { color: colors.textMuted, fontSize: font.size.sm }
})
