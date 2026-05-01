import React from 'react'
import { TouchableOpacity, Text, ActivityIndicator, ViewStyle, StyleSheet, View } from 'react-native'
import { colors, radii, font, spacing } from '@/theme'

interface Props {
  title: string
  onPress: () => void
  loading?: boolean
  variant?: 'primary' | 'ghost' | 'danger'
  disabled?: boolean
  style?: ViewStyle
  icon?: React.ReactNode
}

export const Button: React.FC<Props> = ({ title, onPress, loading, variant = 'primary', disabled, style, icon }) => {
  const isPrimary = variant === 'primary'
  const isDanger = variant === 'danger'
  const bg = isPrimary ? colors.primary : isDanger ? colors.danger : 'rgba(255,255,255,0.06)'
  const fg = isPrimary || isDanger ? '#0a0a0a' : colors.text
  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={onPress}
      disabled={disabled || loading}
      style={[styles.btn, { backgroundColor: bg, opacity: (disabled || loading) ? 0.6 : 1, borderWidth: variant === 'ghost' ? 1 : 0, borderColor: colors.border }, style]}
    >
      {loading ? <ActivityIndicator color={fg} /> : (
        <View style={styles.row}>
          {icon}
          <Text style={[styles.text, { color: fg, marginLeft: icon ? 8 : 0 }]}>{title}</Text>
        </View>
      )}
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  btn: { paddingVertical: 14, paddingHorizontal: 20, borderRadius: radii.md, alignItems: 'center', justifyContent: 'center' },
  text: { fontSize: font.size.md, fontWeight: '700' },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }
})
