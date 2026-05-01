import React, { useState } from 'react'
import { View, Text, ScrollView, StyleSheet, KeyboardAvoidingView, Platform, TouchableOpacity, Image } from 'react-native'
import { StatusBar } from 'expo-status-bar'
import { SafeAreaView } from 'react-native-safe-area-context'
import Toast from 'react-native-toast-message'
import { useAuth } from '@/contexts/AuthContext'
import { Button } from '@/components/Button'
import { Card } from '@/components/Card'
import { Input } from '@/components/Input'
import { colors, font, radii, spacing } from '@/theme'

const quickLogins = [
  { role: 'SuperAdmin', email: 'superadmin@punchdesk.tech' },
  { role: 'Admin', email: 'admin@demo.com' },
  { role: 'Manager', email: 'sales.manager@demo.com' },
  { role: 'Employee', email: 'rahul@demo.com' },
]

export const LoginScreen: React.FC = () => {
  const { signIn } = useAuth()
  const [email, setEmail] = useState('rahul@demo.com')
  const [password, setPassword] = useState('Admin@123')
  const [loading, setLoading] = useState(false)

  const onSignIn = async () => {
    setLoading(true)
    try {
      await signIn(email.trim(), password)
      Toast.show({ type: 'success', text1: 'Welcome to PunchDesk' })
    } catch (e: any) {
      Toast.show({ type: 'error', text1: 'Login failed', text2: e.message })
    }
    setLoading(false)
  }

  return (
    <SafeAreaView style={styles.root}>
      <StatusBar style="light" />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={{ padding: spacing.xl }} keyboardShouldPersistTaps="handled">
          <View style={styles.header}>
            <View style={styles.logo}><Text style={styles.logoIcon}>⚡</Text></View>
            <Text style={styles.brand}>PunchDesk</Text>
            <Text style={styles.tag}>Field Team SaaS · v1.0</Text>
          </View>

          <Card>
            <Text style={styles.eyebrow}>SIGN IN</Text>
            <Text style={styles.title}>Access your workspace</Text>
            <View style={{ height: 16 }} />
            <Input label="Email" autoCapitalize="none" keyboardType="email-address" value={email} onChangeText={setEmail} placeholder="you@company.com" />
            <Input label="Password" secureTextEntry value={password} onChangeText={setPassword} placeholder="••••••••" />
            <Button title="Sign In" onPress={onSignIn} loading={loading} />
          </Card>

          <Text style={styles.divider}>QUICK DEMO LOGIN</Text>
          <View style={{ gap: 8 }}>
            {quickLogins.map(q => (
              <TouchableOpacity key={q.email} onPress={() => { setEmail(q.email); setPassword('Admin@123') }} style={styles.quick}>
                <Text style={styles.quickRole}>{q.role}</Text>
                <Text style={styles.quickEmail}>{q.email}</Text>
              </TouchableOpacity>
            ))}
          </View>
          <Text style={styles.note}>Password for all demo accounts: <Text style={{ color: colors.primary, fontWeight: '700' }}>Admin@123</Text></Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  header: { alignItems: 'center', paddingVertical: 24 },
  logo: { width: 64, height: 64, borderRadius: radii.lg, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  logoIcon: { fontSize: 32 },
  brand: { color: colors.text, fontSize: font.size.xxl, fontWeight: '900', letterSpacing: -0.5 },
  tag: { color: colors.textMuted, fontSize: font.size.xs, marginTop: 4 },
  eyebrow: { color: colors.primary, fontSize: font.size.xs, fontWeight: '700', letterSpacing: 1.2 },
  title: { color: colors.text, fontSize: font.size.xl, fontWeight: '700', marginTop: 4 },
  divider: { color: colors.textDim, fontSize: font.size.xs, fontWeight: '700', letterSpacing: 1, marginTop: 24, marginBottom: 12, textAlign: 'center' },
  quick: { padding: 12, backgroundColor: colors.card, borderRadius: radii.md, borderWidth: 1, borderColor: colors.border },
  quickRole: { color: colors.text, fontSize: font.size.sm, fontWeight: '700' },
  quickEmail: { color: colors.textMuted, fontSize: font.size.xs, marginTop: 2 },
  note: { color: colors.textDim, fontSize: font.size.xs, textAlign: 'center', marginTop: 16 }
})
