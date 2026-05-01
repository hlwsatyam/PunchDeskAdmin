import React from 'react'
import { View, ViewStyle, StyleSheet } from 'react-native'
import { colors, radii, spacing } from '@/theme'

export const Card: React.FC<{ children: React.ReactNode; style?: ViewStyle; yellow?: boolean }> = ({ children, style, yellow }) => (
  <View style={[styles.card, yellow ? styles.yellow : null, style]}>{children}</View>
)

const styles = StyleSheet.create({
  card: { backgroundColor: colors.card, borderRadius: radii.lg, padding: spacing.lg, borderWidth: 1, borderColor: colors.cardBorder },
  yellow: { backgroundColor: colors.glassYellow, borderColor: colors.borderYellow }
})
