import React, { useEffect, useState, useCallback } from 'react'
import { View, Text, ScrollView, StyleSheet, RefreshControl, TouchableOpacity } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Card } from '@/components/Card'
import { Chip } from '@/components/Chip'
import { Button } from '@/components/Button'
import { useAuth } from '@/contexts/AuthContext'
import { api } from '@/api/client'
import { colors, font, radii, spacing } from '@/theme'

interface Props { navigation: any }

export const EmployeeHomeScreen: React.FC<Props> = ({ navigation }) => {
  const { user, signOut } = useAuth()
  const [data, setData] = useState<any>(null)
  const [refreshing, setRefreshing] = useState(false)

  const load = useCallback(async () => {
    try { setData(await api.empOverview()) } catch {}
  }, [])

  useEffect(() => { load() }, [load])

  const onRefresh = async () => { setRefreshing(true); await load(); setRefreshing(false) }

  const today = data?.todayAtt
  const status = !today ? 'Not Punched' : today.checkOut ? 'Completed' : 'Punched In'
  const statusColor = !today ? colors.textMuted : today.checkOut ? colors.success : colors.primary

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingBottom: 40 }} refreshControl={<RefreshControl tintColor={colors.primary} refreshing={refreshing} onRefresh={onRefresh} />}>
        <View style={styles.header}>
          <View>
            <Text style={styles.hello}>Hello,</Text>
            <Text style={styles.name}>{user?.name}</Text>
          </View>
          <TouchableOpacity onPress={signOut} style={styles.logout}><Text style={{ color: colors.text }}>Logout</Text></TouchableOpacity>
        </View>

        <Card yellow={!!today && !today.checkOut} style={{ marginBottom: 12 }}>
          <Text style={styles.eyebrow}>TODAY'S STATUS</Text>
          <Text style={[styles.bigStat, { color: statusColor }]}>{status}</Text>
          {today?.checkIn ? <Text style={styles.subText}>Punched in at {new Date(today.checkIn.time).toLocaleTimeString()}</Text> : null}
          {today?.checkOut ? <Text style={styles.subText}>Punched out at {new Date(today.checkOut.time).toLocaleTimeString()}</Text> : null}
          <View style={{ height: 12 }} />
          <Button title={today?.checkOut ? 'View Today' : today ? 'Punch Out' : 'Punch In Now'} onPress={() => navigation.navigate('Punch')} />
        </Card>

        <View style={styles.actions}>
          <ActionTile title="Submit Visit" emoji="📍" onPress={() => navigation.navigate('Visit')} />
          <ActionTile title="Apply Leave" emoji="🏖️" onPress={() => navigation.navigate('Leave')} />
        </View>

        <Card style={{ marginTop: 12 }}>
          <Text style={styles.sectionTitle}>Recent Attendance</Text>
          {(data?.myAttendance || []).slice(0, 5).map((a: any) => (
            <View key={a.id} style={styles.row}>
              <Text style={styles.rowText}>{a.date}</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <Text style={styles.rowMuted}>{a.workHours?.toFixed?.(1) || a.workHours}h</Text>
                <Chip label={a.status} variant={a.status === 'present' ? 'green' : a.status === 'half-day' ? 'yellow' : 'red'} />
              </View>
            </View>
          ))}
          {(!data?.myAttendance || data.myAttendance.length === 0) && <Text style={styles.empty}>No records yet</Text>}
        </Card>

        <Card style={{ marginTop: 12 }}>
          <Text style={styles.sectionTitle}>My Visits ({data?.myVisits?.length || 0})</Text>
          {(data?.myVisits || []).slice(0, 5).map((v: any) => (
            <View key={v.id} style={[styles.row, { flexDirection: 'column', alignItems: 'flex-start' }]}>
              <Text style={[styles.rowText, { fontWeight: '700' }]}>📍 {v.clientName}</Text>
              <Text style={styles.rowMuted}>{v.agenda} · {new Date(v.createdAt).toLocaleDateString()}</Text>
            </View>
          ))}
          {(!data?.myVisits || data.myVisits.length === 0) && <Text style={styles.empty}>No visits logged yet</Text>}
        </Card>
      </ScrollView>
    </SafeAreaView>
  )
}

const ActionTile: React.FC<{ title: string; emoji: string; onPress: () => void }> = ({ title, emoji, onPress }) => (
  <TouchableOpacity onPress={onPress} style={styles.tile} activeOpacity={0.85}>
    <Text style={{ fontSize: 30 }}>{emoji}</Text>
    <Text style={styles.tileText}>{title}</Text>
  </TouchableOpacity>
)

const styles = StyleSheet.create({
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  hello: { color: colors.textMuted, fontSize: font.size.sm },
  name: { color: colors.text, fontSize: font.size.xl, fontWeight: '900' },
  logout: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: radii.md, borderWidth: 1, borderColor: colors.border },
  eyebrow: { color: colors.textMuted, fontSize: 10, letterSpacing: 1.2, fontWeight: '700' },
  bigStat: { fontSize: 28, fontWeight: '900', marginTop: 6 },
  subText: { color: colors.textMuted, fontSize: font.size.sm, marginTop: 4 },
  actions: { flexDirection: 'row', gap: 12 },
  tile: { flex: 1, padding: 18, backgroundColor: colors.card, borderRadius: radii.lg, borderWidth: 1, borderColor: colors.border, alignItems: 'center' },
  tileText: { color: colors.text, fontWeight: '700', marginTop: 8 },
  sectionTitle: { color: colors.text, fontSize: font.size.md, fontWeight: '700', marginBottom: 8 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.05)' },
  rowText: { color: colors.text, fontSize: font.size.sm },
  rowMuted: { color: colors.textMuted, fontSize: font.size.xs },
  empty: { color: colors.textDim, fontSize: font.size.sm, paddingVertical: 12, textAlign: 'center' }
})
