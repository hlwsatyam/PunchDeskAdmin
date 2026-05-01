import React from 'react'
import { View, Text, TextInput, StyleSheet, TextInputProps } from 'react-native'
import { colors, radii, font, spacing } from '@/theme'

export const Input: React.FC<TextInputProps & { label?: string }> = ({ label, style, ...rest }) => (
  <View style={{ marginBottom: spacing.md }}>
    {label ? <Text style={styles.label}>{label}</Text> : null}
    <TextInput
      {...rest}
      placeholderTextColor="#666"
      style={[styles.input, style]}
    />
  </View>
)

const styles = StyleSheet.create({
  label: { color: colors.textMuted, fontSize: font.size.sm, marginBottom: 6, fontWeight: '500' },
  input: { backgroundColor: 'rgba(255,255,255,0.05)', borderWidth: 1, borderColor: colors.border, color: colors.text, paddingHorizontal: 14, paddingVertical: 12, borderRadius: radii.md, fontSize: font.size.md }
})
