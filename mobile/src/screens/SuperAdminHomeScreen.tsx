import React, { useEffect, useState, useCallback } from 'react'
import { View, Text, ScrollView, StyleSheet, RefreshControl, TouchableOpacity } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Card } from '@/components/Card'
import { Chip } from '@/components/Chip'
import { useAuth } from '@/contexts/AuthContext'
import { api } from '@/api/client'
import { colors, font, radii, spacing } from '@/theme'

export const SuperAdminHomeScreen: React.FC = () => {
  const { user, signOut } = useAuth()
  const [stats, setStats] = useState<any>(null)
  const [companies, setCompanies] = useState<any[]>([])
  const [refreshing, setRefreshing] = useState(false)

  const load = useCallback(async () => {
    try {
      const [s, c] = await Promise.all([api.saStats(), api.saCompanies()])
      setStats(s); setCompanies(c.companies || [])
    } catch {}
  }, [])
  useEffect(() => { load() }, [load])
  const onRefresh = async () => { setRefreshing(true); await load(); setRefreshing(false) }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScrollView contentContainerStyle={{ padding: spacing.lg }} refreshControl={<RefreshControl tintColor={colors.primary} refreshing={refreshing} onRefresh={onRefresh} />}>
        <View style={styles.header}>
          <View>
            <Text style={styles.eyebrow}>SUPERADMIN</Text>
            <Text style={styles.title}>Platform Overview</Text>
          </View>
          <TouchableOpacity onPress={signOut} style={styles.logout}><Text style={{ color: colors.text }}>Logout</Text></TouchableOpacity>
        </View>

        {stats && (
          <View style={styles.statsRow}>
            <Stat label="Companies" value={stats.totalCompanies} />
            <Stat label="Users" value={stats.totalUsers} />
            <Stat label="Active" value={stats.activeUsers} />
            <Stat label="Revenue" value={`₹${stats.revenue}`} />
          </View>
        )}

        <Card style={{ marginTop: 12 }}>
          <Text style={styles.sectionTitle}>Companies ({companies.length})</Text>
          {companies.map(c => (
            <View key={c.id} style={styles.row}>
              <View style={{ flex: 1 }}>
                <Text style={styles.rowText}>{c.name}</Text>
                <Text style={styles.rowMuted}>{c.userCount} users · {c.planName} · ₹{c.revenue}/mo</Text>
              </View>
              <Chip label={c.active ? 'active' : 'suspended'} variant={c.active ? 'green' : 'red'} />
            </View>
          ))}
        </Card>
      </ScrollView>
    </SafeAreaView>
  )
}

const Stat: React.FC<{ label: string; value: any }> = ({ label, value }) => (
  <Card style={{ flex: 1, minWidth: '47%' }}>
    <Text style={styles.statLabel}>{label}</Text>
    <Text style={styles.statValue}>{value}</Text>
  </Card>
)

const styles = StyleSheet.create({
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  eyebrow: { color: colors.primary, fontSize: 10, fontWeight: '700', letterSpacing: 1.2 },
  title: { color: colors.text, fontSize: font.size.xl, fontWeight: '900' },
  logout: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: radii.md, borderWidth: 1, borderColor: colors.border },
  statsRow: { flexDirection: 'row', gap: 8, flexWrap: 'wrap', marginBottom: 8 },
  statLabel: { color: colors.textMuted, fontSize: 10, fontWeight: '700', letterSpacing: 1 },
  statValue: { color: colors.text, fontSize: font.size.xl, fontWeight: '900', marginTop: 4 },
  sectionTitle: { color: colors.text, fontSize: font.size.md, fontWeight: '700', marginBottom: 8 },
  row: { paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.05)', flexDirection: 'row', alignItems: 'center', gap: 8 },
  rowText: { color: colors.text, fontSize: font.size.sm, fontWeight: '700' },
  rowMuted: { color: colors.textMuted, fontSize: font.size.xs, marginTop: 2 }
})
