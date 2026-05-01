import React, { useEffect, useState } from 'react'
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import * as Notifications from 'expo-notifications'
import { useAuth } from '@/contexts/AuthContext'
import { Card } from '@/components/Card'
import { Button } from '@/components/Button'
import { Chip } from '@/components/Chip'
import { isTracking, stopLocationTracking } from '@/services/locationTracking'
import { colors, font, radii, spacing } from '@/theme'

export const ProfileScreen: React.FC = () => {
  const { user, company, signOut } = useAuth()
  const [tracking, setTracking] = useState(false)
  const [pushPerm, setPushPerm] = useState<string>('unknown')

  const refresh = async () => {
    setTracking(await isTracking())
    const { status } = await Notifications.getPermissionsAsync()
    setPushPerm(status)
  }

  useEffect(() => {
    refresh()
    const i = setInterval(refresh, 5000)
    return () => clearInterval(i)
  }, [])

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScrollView contentContainerStyle={{ padding: spacing.lg }}>
        <Text style={styles.title}>Profile</Text>

        <Card yellow style={{ marginTop: 16, alignItems: 'center', paddingVertical: 28 }}>
          <View style={styles.bigAvatar}><Text style={styles.bigAvatarText}>{user?.name?.charAt(0) || '?'}</Text></View>
          <Text style={styles.name}>{user?.name}</Text>
          <Text style={styles.email}>{user?.email}</Text>
          <View style={{ marginTop: 8 }}><Chip label={user?.role || ''} variant="yellow" /></View>
          {company ? <Text style={styles.company}>🏢 {company.name} · {company.planName}</Text> : null}
        </Card>

        <Card style={{ marginTop: 12 }}>
          <Text style={styles.sectionTitle}>Status</Text>
          <Row label="📡 Location Tracking" value={tracking ? 'Active' : 'Inactive'} status={tracking ? 'green' : 'gray'} />
          <Row label="🔔 Push Notifications" value={pushPerm === 'granted' ? 'Enabled' : pushPerm === 'denied' ? 'Denied' : 'Not set'} status={pushPerm === 'granted' ? 'green' : 'red'} />
          {tracking && <Button title="Stop Tracking Manually" variant="ghost" style={{ marginTop: 12 }} onPress={async () => { await stopLocationTracking(); refresh() }} />}
        </Card>

        <Card style={{ marginTop: 12 }}>
          <Text style={styles.sectionTitle}>About</Text>
          <Row label="App Version" value="1.0.0" />
          <Row label="User ID" value={user?.id?.slice(0, 8) || '—'} />
        </Card>

        <View style={{ height: 16 }} />
        <Button title="Sign Out" variant="danger" onPress={signOut} />
      </ScrollView>
    </SafeAreaView>
  )
}

const Row: React.FC<{ label: string; value: string; status?: 'green' | 'red' | 'gray' }> = ({ label, value, status }) => (
  <View style={styles.row}>
    <Text style={styles.rowLabel}>{label}</Text>
    {status ? <Chip label={value} variant={status} /> : <Text style={styles.rowValue}>{value}</Text>}
  </View>
)

const styles = StyleSheet.create({
  title: { color: colors.text, fontSize: font.size.xxl, fontWeight: '900' },
  bigAvatar: { width: 80, height: 80, borderRadius: 40, backgroundColor: 'rgba(0,0,0,0.4)', borderWidth: 3, borderColor: '#0a0a0a', alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  bigAvatarText: { color: colors.primary, fontSize: 36, fontWeight: '900' },
  name: { color: '#0a0a0a', fontSize: font.size.lg, fontWeight: '900' },
  email: { color: 'rgba(0,0,0,0.6)', fontSize: font.size.sm, marginTop: 2 },
  company: { color: 'rgba(0,0,0,0.7)', fontSize: font.size.xs, marginTop: 12, fontWeight: '600' },
  sectionTitle: { color: colors.text, fontSize: font.size.md, fontWeight: '700', marginBottom: 8 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.05)' },
  rowLabel: { color: colors.textMuted, fontSize: font.size.sm },
  rowValue: { color: colors.text, fontSize: font.size.sm, fontWeight: '600' },
})
