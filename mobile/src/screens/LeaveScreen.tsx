import React, { useState } from 'react'
import { View, Text, ScrollView, StyleSheet } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import Toast from 'react-native-toast-message'
import { Button } from '@/components/Button'
import { Card } from '@/components/Card'
import { Input } from '@/components/Input'
import { api } from '@/api/client'
import { colors, font, spacing } from '@/theme'

export const LeaveScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [reason, setReason] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async () => {
    if (!from || !to || !reason) { Toast.show({ type: 'error', text1: 'All fields required' }); return }
    setBusy(true)
    try {
      await api.applyLeave(from, to, reason)
      Toast.show({ type: 'success', text1: 'Leave request submitted' })
      navigation.goBack()
    } catch (e: any) { Toast.show({ type: 'error', text1: 'Failed', text2: e.message }) }
    setBusy(false)
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScrollView contentContainerStyle={{ padding: spacing.lg }} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>Apply Leave</Text>
        <Text style={styles.subtitle}>Request time off</Text>
        <Card style={{ marginTop: 16 }}>
          <Input label="From (YYYY-MM-DD)" value={from} onChangeText={setFrom} placeholder="2025-07-10" />
          <Input label="To (YYYY-MM-DD)" value={to} onChangeText={setTo} placeholder="2025-07-12" />
          <Input label="Reason" value={reason} onChangeText={setReason} placeholder="Family function" multiline numberOfLines={3} style={{ minHeight: 70, textAlignVertical: 'top' }} />
        </Card>
        <View style={{ height: 16 }} />
        <Button title="Submit Request" loading={busy} onPress={submit} />
        <View style={{ height: 8 }} />
        <Button title="Cancel" variant="ghost" onPress={() => navigation.goBack()} />
      </ScrollView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  title: { color: colors.text, fontSize: font.size.xxl, fontWeight: '900' },
  subtitle: { color: colors.textMuted, fontSize: font.size.sm, marginTop: 4 }
})
