import React, { useEffect, useState, useCallback } from 'react'
import { View, Text, ScrollView, StyleSheet, RefreshControl, TouchableOpacity } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Card } from '@/components/Card'
import { useAuth } from '@/contexts/AuthContext'
import { api } from '@/api/client'
import { colors, font, radii, spacing } from '@/theme'

export const AdminHomeScreen: React.FC = () => {
  const { user, company, signOut } = useAuth()
  const [data, setData] = useState<any>(null)
  const [pings, setPings] = useState<any[]>([])
  const [refreshing, setRefreshing] = useState(false)

  const load = useCallback(async () => {
    try {
      const [a, b] = await Promise.all([api.adminOverview(), api.adminLivemap()])
      setData(a); setPings(b.pings || [])
    } catch {}
  }, [])
  useEffect(() => { load() }, [load])
  const onRefresh = async () => { setRefreshing(true); await load(); setRefreshing(false) }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScrollView contentContainerStyle={{ padding: spacing.lg }} refreshControl={<RefreshControl tintColor={colors.primary} refreshing={refreshing} onRefresh={onRefresh} />}>
        <View style={styles.header}>
          <View style={{ flex: 1 }}>
            <Text style={styles.eyebrow}>ADMIN</Text>
            <Text style={styles.title} numberOfLines={1}>{company?.name || 'Workspace'}</Text>
            <Text style={styles.muted}>Plan: {company?.planName}</Text>
          </View>
          <TouchableOpacity onPress={signOut} style={styles.logout}><Text style={{ color: colors.text }}>Logout</Text></TouchableOpacity>
        </View>

        {data && (
          <View style={styles.statsRow}>
            <Stat label="Teams" value={data.stats.teams} />
            <Stat label="Users" value={data.stats.users} />
            <Stat label="Today" value={data.stats.todayAtt} />
            <Stat label="Visits" value={data.stats.totalVisits} />
          </View>
        )}

        <Card style={{ marginTop: 12 }}>
          <Text style={styles.sectionTitle}>📡 Live Map ({pings.length} active)</Text>
          {pings.slice(0, 8).map(p => (
            <View key={p.id} style={styles.row}>
              <View>
                <Text style={styles.rowText}>{p.userName}</Text>
                <Text style={styles.rowMuted}>{p.teamName} · 🔋 {p.battery ?? '—'}% · {p.lat.toFixed(3)}, {p.lng.toFixed(3)}</Text>
              </View>
              <Text style={styles.rowMuted}>{Math.round((Date.now() - new Date(p.createdAt).getTime()) / 60000)}m</Text>
            </View>
          ))}
          {!pings.length && <Text style={styles.empty}>No active locations</Text>}
        </Card>

        <Card style={{ marginTop: 12 }}>
          <Text style={styles.sectionTitle}>Recent Visits</Text>
          {(data?.recentVisits || []).map((v: any) => (
            <View key={v.id} style={[styles.row, { flexDirection: 'column', alignItems: 'flex-start' }]}>
              <Text style={styles.rowText}>📍 {v.clientName}</Text>
              <Text style={styles.rowMuted}>{v.agenda} · {new Date(v.createdAt).toLocaleDateString()}</Text>
            </View>
          ))}
        </Card>
      </ScrollView>
    </SafeAreaView>
  )
}

const Stat: React.FC<{ label: string; value: number }> = ({ label, value }) => (
  <Card style={{ flex: 1, minWidth: '47%' }}>
    <Text style={styles.statLabel}>{label}</Text>
    <Text style={styles.statValue}>{value}</Text>
  </Card>
)

const styles = StyleSheet.create({
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  eyebrow: { color: colors.primary, fontSize: 10, fontWeight: '700', letterSpacing: 1.2 },
  title: { color: colors.text, fontSize: font.size.lg, fontWeight: '900' },
  muted: { color: colors.textMuted, fontSize: font.size.xs, marginTop: 2 },
  logout: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: radii.md, borderWidth: 1, borderColor: colors.border, marginLeft: 8 },
  statsRow: { flexDirection: 'row', gap: 8, flexWrap: 'wrap', marginBottom: 8 },
  statLabel: { color: colors.textMuted, fontSize: 10, fontWeight: '700', letterSpacing: 1 },
  statValue: { color: colors.text, fontSize: font.size.xxl, fontWeight: '900', marginTop: 4 },
  sectionTitle: { color: colors.text, fontSize: font.size.md, fontWeight: '700', marginBottom: 8 },
  row: { paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.05)', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  rowText: { color: colors.text, fontSize: font.size.sm, fontWeight: '600' },
  rowMuted: { color: colors.textMuted, fontSize: font.size.xs },
  empty: { color: colors.textDim, fontSize: font.size.sm, paddingVertical: 12, textAlign: 'center' }
})
