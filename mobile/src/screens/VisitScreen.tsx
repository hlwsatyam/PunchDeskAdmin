import React, { useState } from 'react'
import { View, Text, ScrollView, StyleSheet, Image } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import * as Location from 'expo-location'
import * as ImagePicker from 'expo-image-picker'
import Toast from 'react-native-toast-message'
import { Button } from '@/components/Button'
import { Card } from '@/components/Card'
import { Input } from '@/components/Input'
import { api } from '@/api/client'
import { colors, font, radii, spacing } from '@/theme'

export const VisitScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const [form, setForm] = useState({ clientName: '', agenda: '', notes: '', followUp: '' })
  const [photoUri, setPhotoUri] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const pick = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync()
    if (status !== 'granted') { Toast.show({ type: 'error', text1: 'Camera permission denied' }); return }
    const r = await ImagePicker.launchCameraAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images, quality: 0.6 })
    if (!r.canceled && r.assets[0]) setPhotoUri(r.assets[0].uri)
  }

  const submit = async () => {
    if (!form.clientName.trim()) { Toast.show({ type: 'error', text1: 'Client name required' }); return }
    setBusy(true)
    try {
      let imageUrl: string | null = null
      if (photoUri) { const up = await api.upload(photoUri); imageUrl = up.url }
      const { status } = await Location.requestForegroundPermissionsAsync()
      let location: any = null
      if (status === 'granted') {
        try { const loc = await Location.getCurrentPositionAsync({}); location = { lat: loc.coords.latitude, lng: loc.coords.longitude } } catch {}
      }
      await api.submitVisit({ ...form, imageUrl, location })
      Toast.show({ type: 'success', text1: 'Visit submitted!' })
      navigation.goBack()
    } catch (e: any) { Toast.show({ type: 'error', text1: 'Failed', text2: e.message }) }
    setBusy(false)
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScrollView contentContainerStyle={{ padding: spacing.lg }} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>Submit Visit Log</Text>
        <Text style={styles.subtitle}>Log client visit with notes, photo & GPS</Text>

        <Card style={{ marginTop: 16 }}>
          <Input label="Client name" value={form.clientName} onChangeText={t => setForm({ ...form, clientName: t })} placeholder="e.g. Acme Corp" />
          <Input label="Agenda" value={form.agenda} onChangeText={t => setForm({ ...form, agenda: t })} placeholder="Demo + Pricing" />
          <Input label="Notes" value={form.notes} onChangeText={t => setForm({ ...form, notes: t })} placeholder="Discussion summary" multiline numberOfLines={4} style={{ minHeight: 90, textAlignVertical: 'top' }} />
          <Input label="Follow-up" value={form.followUp} onChangeText={t => setForm({ ...form, followUp: t })} placeholder="Schedule call next week" />
        </Card>

        <Card style={{ marginTop: 12 }}>
          <Text style={styles.label}>📷 Visit photo</Text>
          {photoUri ? (
            <Image source={{ uri: photoUri }} style={{ width: '100%', height: 200, borderRadius: radii.md, marginVertical: 10, borderWidth: 1, borderColor: colors.border }} />
          ) : <Text style={styles.dim}>No photo attached</Text>}
          <Button title={photoUri ? 'Retake Photo' : 'Capture Photo'} variant="ghost" onPress={pick} />
        </Card>

        <View style={{ height: 16 }} />
        <Button title="Submit Visit" loading={busy} onPress={submit} />
        <View style={{ height: 8 }} />
        <Button title="Cancel" variant="ghost" onPress={() => navigation.goBack()} />
      </ScrollView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  title: { color: colors.text, fontSize: font.size.xxl, fontWeight: '900' },
  subtitle: { color: colors.textMuted, fontSize: font.size.sm, marginTop: 4 },
  label: { color: colors.text, fontSize: font.size.md, fontWeight: '700', marginBottom: 4 },
  dim: { color: colors.textMuted, fontSize: font.size.sm, marginVertical: 8 }
})
