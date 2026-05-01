import React, { useEffect, useState, useCallback } from 'react'
import { View, Text, ScrollView, StyleSheet, RefreshControl, TouchableOpacity } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Card } from '@/components/Card'
import { Chip } from '@/components/Chip'
import { useAuth } from '@/contexts/AuthContext'
import { api } from '@/api/client'
import { colors, font, radii, spacing } from '@/theme'

export const ManagerHomeScreen: React.FC = () => {
  const { user, signOut } = useAuth()
  const [ov, setOv] = useState<any>(null)
  const [pings, setPings] = useState<any[]>([])
  const [refreshing, setRefreshing] = useState(false)

  const load = useCallback(async () => {
    try {
      const [a, b] = await Promise.all([api.mgrOverview(), api.mgrLivemap()])
      setOv(a); setPings(b.pings || [])
    } catch {}
  }, [])
  useEffect(() => { load() }, [load])
  const onRefresh = async () => { setRefreshing(true); await load(); setRefreshing(false) }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScrollView contentContainerStyle={{ padding: spacing.lg }} refreshControl={<RefreshControl tintColor={colors.primary} refreshing={refreshing} onRefresh={onRefresh} />}>
        <View style={styles.header}>
          <View>
            <Text style={styles.eyebrow}>MANAGER</Text>
            <Text style={styles.title}>{user?.name}</Text>
          </View>
          <TouchableOpacity onPress={signOut} style={styles.logout}><Text style={{ color: colors.text }}>Logout</Text></TouchableOpacity>
        </View>

        {ov && (
          <View style={styles.statsRow}>
            <Stat label="Employees" value={ov.stats.empCount} />
            <Stat label="Today" value={ov.stats.todayAtt} />
            <Stat label="Visits" value={ov.stats.visits} />
          </View>
        )}

        <Card style={{ marginTop: 12 }}>
          <Text style={styles.sectionTitle}>📡 Live Locations ({pings.length})</Text>
          {pings.map(p => (
            <View key={p.id} style={styles.row}>
              <View>
                <Text style={styles.rowText}>{p.userName}</Text>
                <Text style={styles.rowMuted}>{p.teamName} · 🔋 {p.battery ?? '—'}%</Text>
              </View>
              <Text style={styles.rowMuted}>{Math.round((Date.now() - new Date(p.createdAt).getTime()) / 60000)}m ago</Text>
            </View>
          ))}
          {!pings.length && <Text style={styles.empty}>No active locations</Text>}
        </Card>

        {ov?.teams?.map((t: any) => (
          <Card key={t.id} style={{ marginTop: 12 }}>
            <Text style={styles.sectionTitle}>{t.name}</Text>
            <Text style={styles.rowMuted}>{t.employeeIds?.length || 0} employees</Text>
            <View style={{ flexDirection: 'row', gap: 6, marginTop: 8, flexWrap: 'wrap' }}>
              {t.settings?.gpsRequired && <Chip label="GPS" variant="yellow" />}
              {t.settings?.liveTracking && <Chip label="LIVE" variant="green" />}
              {t.settings?.selfieCheckIn && <Chip label="SELFIE" variant="yellow" />}
              {t.settings?.visitLogRequired && <Chip label="VISITS" variant="yellow" />}
            </View>
          </Card>
        ))}
      </ScrollView>
    </SafeAreaView>
  )
}

const Stat: React.FC<{ label: string; value: number }> = ({ label, value }) => (
  <Card style={{ flex: 1 }}>
    <Text style={styles.statLabel}>{label}</Text>
    <Text style={styles.statValue}>{value}</Text>
  </Card>
)

const styles = StyleSheet.create({
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  eyebrow: { color: colors.primary, fontSize: 10, fontWeight: '700', letterSpacing: 1.2 },
  title: { color: colors.text, fontSize: font.size.xl, fontWeight: '900' },
  logout: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: radii.md, borderWidth: 1, borderColor: colors.border },
  statsRow: { flexDirection: 'row', gap: 8, marginBottom: 8 },
  statLabel: { color: colors.textMuted, fontSize: 10, fontWeight: '700', letterSpacing: 1 },
  statValue: { color: colors.text, fontSize: font.size.xxl, fontWeight: '900', marginTop: 4 },
  sectionTitle: { color: colors.text, fontSize: font.size.md, fontWeight: '700', marginBottom: 8 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.05)' },
  rowText: { color: colors.text, fontSize: font.size.sm, fontWeight: '600' },
  rowMuted: { color: colors.textMuted, fontSize: font.size.xs },
  empty: { color: colors.textDim, fontSize: font.size.sm, paddingVertical: 12, textAlign: 'center' }
})
