'use client'

import { useEffect, useRef } from 'react'
import { MapContainer, TileLayer, Marker, Popup, CircleMarker, useMap } from 'react-leaflet'
import L from 'leaflet'

// Fix default marker icons on Next.js
if (typeof window !== 'undefined') {
  // eslint-disable-next-line
  delete L.Icon.Default.prototype._getIconUrl
  L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
    iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
    shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  })
}

const yellowIcon = typeof window !== 'undefined' ? L.divIcon({
  className: 'pd-marker',
  html: `<div style="width:28px;height:28px;border-radius:50%;background:#FFD600;border:3px solid #000;box-shadow:0 0 0 3px rgba(255,214,0,0.35), 0 4px 12px rgba(0,0,0,0.5);display:flex;align-items:center;justify-content:center;color:#000;font-weight:900;font-size:12px;">📍</div>`,
  iconSize: [28, 28],
  iconAnchor: [14, 14],
}) : null

const AutoFit = ({ points }) => {
  const map = useMap()
  useEffect(() => {
    if (!points.length) return
    if (points.length === 1) { map.setView([points[0].lat, points[0].lng], 13); return }
    const bounds = L.latLngBounds(points.map(p => [p.lat, p.lng]))
    map.fitBounds(bounds, { padding: [40, 40], maxZoom: 14 })
  }, [points, map])
  return null
}

const LiveMap = ({ pings = [] }) => {
  const ref = useRef(null)
  const center = pings.length ? [pings[0].lat, pings[0].lng] : [12.9716, 77.5946]
  const minutesAgo = (t) => Math.max(0, Math.round((Date.now() - new Date(t).getTime()) / 60000))
  return (
    <div className="glass overflow-hidden" style={{ height: 520 }}>
      <MapContainer ref={ref} center={center} zoom={12} style={{ height: '100%', width: '100%', background: '#0a0a0a' }} scrollWheelZoom>
        <TileLayer
          attribution='&copy; OpenStreetMap contributors'
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}@2x.png"
        />
        <AutoFit points={pings} />
        {pings.map(p => (
          <div key={p.id}>
            <CircleMarker center={[p.lat, p.lng]} radius={18} pathOptions={{ color: '#FFD600', fillColor: '#FFD600', fillOpacity: 0.15, weight: 2 }} />
            <Marker position={[p.lat, p.lng]} icon={yellowIcon}>
              <Popup>
                <div style={{ color: '#111', minWidth: 180 }}>
                  <div style={{ fontWeight: 800, fontSize: 14 }}>{p.userName}</div>
                  <div style={{ fontSize: 12, opacity: .8 }}>{p.teamName || 'No team'}</div>
                  <div style={{ marginTop: 6, fontSize: 12 }}>🔋 Battery: {p.battery ?? '—'}%</div>
                  <div style={{ fontSize: 12 }}>🕒 {minutesAgo(p.createdAt)} min ago</div>
                  <div style={{ fontSize: 11, opacity: .6, marginTop: 4 }}>{p.lat.toFixed(5)}, {p.lng.toFixed(5)}</div>
                </div>
              </Popup>
            </Marker>
          </div>
        ))}
      </MapContainer>
    </div>
  )
}

export default LiveMap
