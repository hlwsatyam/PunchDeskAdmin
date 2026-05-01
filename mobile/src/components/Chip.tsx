import React from 'react'
import { View, Text, StyleSheet } from 'react-native'
import { colors, font } from '@/theme'

export const Chip: React.FC<{ label: string; variant?: 'yellow' | 'green' | 'red' | 'gray' }> = ({ label, variant = 'gray' }) => {
  const c = {
    yellow: { bg: 'rgba(255,214,0,0.15)', fg: colors.primary, br: 'rgba(255,214,0,0.3)' },
    green: { bg: 'rgba(34,197,94,0.15)', fg: colors.success, br: 'rgba(34,197,94,0.3)' },
    red: { bg: 'rgba(239,68,68,0.15)', fg: colors.danger, br: 'rgba(239,68,68,0.3)' },
    gray: { bg: 'rgba(255,255,255,0.06)', fg: '#bbb', br: 'rgba(255,255,255,0.15)' },
  }[variant]
  return (
    <View style={[styles.chip, { backgroundColor: c.bg, borderColor: c.br }]}>
      <Text style={[styles.text, { color: c.fg }]}>{label.toUpperCase()}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  chip: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, borderWidth: 1, alignSelf: 'flex-start' },
  text: { fontSize: 10, fontWeight: '700', letterSpacing: 0.5 }
})
