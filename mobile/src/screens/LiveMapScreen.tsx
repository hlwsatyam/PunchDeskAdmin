import React, { useEffect, useState, useRef, useCallback } from 'react'
import { View, Text, StyleSheet, ActivityIndicator, ScrollView, TouchableOpacity, Image } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import MapView, { Marker, Callout, PROVIDER_GOOGLE } from 'react-native-maps'
import { LinearGradient } from 'expo-linear-gradient'
import { api } from '@/api/client'
import { useAuth } from '@/contexts/AuthContext'
import { Card } from '@/components/Card'
import { Chip } from '@/components/Chip'
import { colors, font, radii, spacing } from '@/theme'

const darkMapStyle: any = [
  { elementType: 'geometry', stylers: [{ color: '#0d0d0d' }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: '#0a0a0a' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#999' }] },
  { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#1a1a1a' }] },
  { featureType: 'road', elementType: 'labels.text.fill', stylers: [{ color: '#888' }] },
  { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#000' }] },
  { featureType: 'poi', elementType: 'labels', stylers: [{ visibility: 'off' }] },
  { featureType: 'transit', stylers: [{ visibility: 'off' }] },
  { featureType: 'administrative', elementType: 'geometry', stylers: [{ color: '#222' }] },
]

export const LiveMapScreen: React.FC = () => {
  const { user } = useAuth()
  const [pings, setPings] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState<any | null>(null)
  const mapRef = useRef<MapView>(null)

  const load = useCallback(async () => {
    try {
      const r = user?.role === 'manager' ? await api.mgrLivemap() : await api.adminLivemap()
      setPings(r.pings || [])
    } catch (e) { console.log('livemap error:', e) }
    setLoading(false)
  }, [user?.role])

  useEffect(() => {
    load()
    const id = setInterval(load, 15000)
    return () => clearInterval(id)
  }, [load])

  useEffect(() => {
    if (pings.length && mapRef.current) {
      const coords = pings.map(p => ({ latitude: p.lat, longitude: p.lng }))
      mapRef.current.fitToCoordinates(coords, { edgePadding: { top: 80, bottom: 80, left: 60, right: 60 }, animated: true })
    }
  }, [pings.length])

  const initialRegion = pings[0] ? { latitude: pings[0].lat, longitude: pings[0].lng, latitudeDelta: 0.18, longitudeDelta: 0.18 } : { latitude: 12.9716, longitude: 77.5946, latitudeDelta: 0.4, longitudeDelta: 0.4 }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={['top']}>
      <View style={styles.headerWrap}>
        <LinearGradient colors={[colors.primary + 'CC', colors.primaryDark + '99']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.header}>
          <View>
            <Text style={styles.headerEyebrow}>LIVE TRACKING</Text>
            <Text style={styles.headerTitle}>{pings.length} Employees Active</Text>
          </View>
          <View style={styles.liveDot}><View style={styles.dot} /><Text style={styles.liveText}>LIVE</Text></View>
        </LinearGradient>
      </View>

      <View style={{ flex: 1 }}>
        <MapView
          ref={mapRef}
          provider={PROVIDER_GOOGLE}
          style={{ flex: 1 }}
          initialRegion={initialRegion}
          customMapStyle={darkMapStyle}
          showsUserLocation
          showsMyLocationButton={false}
          toolbarEnabled={false}
        >
          {pings.map(p => (
            <Marker
              key={p.id}
              coordinate={{ latitude: p.lat, longitude: p.lng }}
              onPress={() => setSelected(p)}
              tracksViewChanges={false}
            >
              <View style={styles.markerOuter}>
                <View style={styles.markerInner}>
                  <Text style={styles.markerText}>{p.userName?.charAt(0) || '?'}</Text>
                </View>
              </View>
              <Callout tooltip>
                <View style={styles.callout}>
                  <Text style={styles.calloutName}>{p.userName}</Text>
                  <Text style={styles.calloutTeam}>{p.teamName || 'No team'}</Text>
                  <Text style={styles.calloutMeta}>🔋 {p.battery ?? '—'}% · {Math.max(0, Math.round((Date.now() - new Date(p.createdAt).getTime()) / 60000))}m ago</Text>
                </View>
              </Callout>
            </Marker>
          ))}
        </MapView>
        {loading && <View style={styles.loadingOverlay}><ActivityIndicator color={colors.primary} size="large" /></View>}
      </View>

      <View style={styles.bottomSheet}>
        <Text style={styles.sheetTitle}>Active Now ({pings.length})</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: spacing.md, gap: 8 }}>
          {pings.map(p => (
            <TouchableOpacity
              key={p.id}
              onPress={() => { setSelected(p); mapRef.current?.animateToRegion({ latitude: p.lat, longitude: p.lng, latitudeDelta: 0.02, longitudeDelta: 0.02 }, 600) }}
              style={[styles.empCard, selected?.id === p.id && styles.empCardActive]}
            >
              <View style={styles.avatar}><Text style={styles.avatarText}>{p.userName?.charAt(0) || '?'}</Text></View>
              <Text style={styles.empName} numberOfLines={1}>{p.userName}</Text>
              <Text style={styles.empMeta}>🔋 {p.battery ?? '—'}%</Text>
            </TouchableOpacity>
          ))}
          {!pings.length && !loading && <Text style={styles.emptyText}>No employees active right now</Text>}
        </ScrollView>
      </View>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  headerWrap: { padding: spacing.md, paddingBottom: 0 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 18, paddingVertical: 14, borderRadius: radii.lg },
  headerEyebrow: { color: '#0a0a0a', fontSize: 10, fontWeight: '900', letterSpacing: 1.5, opacity: 0.7 },
  headerTitle: { color: '#0a0a0a', fontSize: font.size.lg, fontWeight: '900', marginTop: 2 },
  liveDot: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.25)', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999, gap: 6 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#0a0a0a' },
  liveText: { color: '#0a0a0a', fontSize: 11, fontWeight: '900', letterSpacing: 1 },
  markerOuter: { width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(255,214,0,0.25)', alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: 'rgba(255,214,0,0.6)' },
  markerInner: { width: 32, height: 32, borderRadius: 16, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: '#000' },
  markerText: { color: '#000', fontWeight: '900', fontSize: 14 },
  callout: { backgroundColor: '#fff', padding: 10, borderRadius: 10, minWidth: 160 },
  calloutName: { color: '#000', fontWeight: '900', fontSize: 14 },
  calloutTeam: { color: '#444', fontSize: 12 },
  calloutMeta: { color: '#666', fontSize: 11, marginTop: 4 },
  loadingOverlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(0,0,0,0.4)' },
  bottomSheet: { paddingVertical: 12, backgroundColor: 'rgba(0,0,0,0.85)', borderTopWidth: 1, borderTopColor: colors.border },
  sheetTitle: { color: colors.textMuted, fontSize: 11, fontWeight: '700', letterSpacing: 1, paddingHorizontal: spacing.md, marginBottom: 8 },
  empCard: { width: 110, padding: 10, backgroundColor: colors.card, borderRadius: radii.md, borderWidth: 1, borderColor: colors.border, alignItems: 'center' },
  empCardActive: { borderColor: colors.primary, backgroundColor: 'rgba(255,214,0,0.08)' },
  avatar: { width: 36, height: 36, borderRadius: 18, backgroundColor: 'rgba(255,214,0,0.2)', borderWidth: 1, borderColor: colors.borderYellow, alignItems: 'center', justifyContent: 'center', marginBottom: 6 },
  avatarText: { color: colors.primary, fontWeight: '900', fontSize: 14 },
  empName: { color: colors.text, fontSize: font.size.xs, fontWeight: '700' },
  empMeta: { color: colors.textMuted, fontSize: 10, marginTop: 2 },
  emptyText: { color: colors.textDim, fontSize: font.size.sm, paddingHorizontal: spacing.lg, paddingVertical: 16 },
})
