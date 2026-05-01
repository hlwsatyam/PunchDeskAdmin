import React, { useEffect, useRef } from 'react'
import { NavigationContainer, DarkTheme, NavigationContainerRef } from '@react-navigation/native'
import { createNativeStackNavigator } from '@react-navigation/native-stack'
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs'
import { View, ActivityIndicator, Text, StyleSheet } from 'react-native'
import { BlurView } from 'expo-blur'
import { useAuth } from '@/contexts/AuthContext'
import { LoginScreen } from '@/screens/LoginScreen'
import { EmployeeHomeScreen } from '@/screens/EmployeeHomeScreen'
import { PunchScreen } from '@/screens/PunchScreen'
import { VisitScreen } from '@/screens/VisitScreen'
import { LeaveScreen } from '@/screens/LeaveScreen'
import { ManagerHomeScreen } from '@/screens/ManagerHomeScreen'
import { AdminHomeScreen } from '@/screens/AdminHomeScreen'
import { SuperAdminHomeScreen } from '@/screens/SuperAdminHomeScreen'
import { LiveMapScreen } from '@/screens/LiveMapScreen'
import { ProfileScreen } from '@/screens/ProfileScreen'
import { addNotificationResponseListener } from '@/services/notifications'
import { colors, font } from '@/theme'

const Stack = createNativeStackNavigator()
const Tab = createBottomTabNavigator()

const theme = {
  ...DarkTheme,
  colors: { ...DarkTheme.colors, background: colors.bg, card: '#0a0a0a', primary: colors.primary, text: colors.text, border: colors.border, notification: colors.primary }
}

const TabIcon: React.FC<{ emoji: string; label: string; focused: boolean }> = ({ emoji, label, focused }) => (
  <View style={styles.tabItem}>
    <Text style={[styles.tabEmoji, focused && styles.tabEmojiFocused]}>{emoji}</Text>
    <Text style={[styles.tabLabel, focused && styles.tabLabelFocused]}>{label}</Text>
  </View>
)

const tabBarStyle = {
  position: 'absolute' as const,
  borderTopWidth: 1,
  borderTopColor: 'rgba(255,214,0,0.2)',
  backgroundColor: 'rgba(10,10,10,0.95)',
  height: 70,
  paddingBottom: 10,
  paddingTop: 8,
  elevation: 0,
}

const screenOpts: any = { headerShown: false, tabBarShowLabel: false, tabBarStyle }

// Employee tabs: Home (with stack: Home, Punch, Visit, Leave) | Map (own) | Profile
const EmployeeStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }}>
    <Stack.Screen name="EmployeeHome" component={EmployeeHomeScreen} />
    <Stack.Screen name="Punch" component={PunchScreen} />
    <Stack.Screen name="Visit" component={VisitScreen} />
    <Stack.Screen name="Leave" component={LeaveScreen} />
  </Stack.Navigator>
)

const EmployeeTabs = () => (
  <Tab.Navigator screenOptions={screenOpts}>
    <Tab.Screen name="Home" component={EmployeeStack} options={{ tabBarIcon: ({ focused }) => <TabIcon emoji="🏠" label="Home" focused={focused} /> }} />
    <Tab.Screen name="Profile" component={ProfileScreen} options={{ tabBarIcon: ({ focused }) => <TabIcon emoji="👤" label="Profile" focused={focused} /> }} />
  </Tab.Navigator>
)

const ManagerTabs = () => (
  <Tab.Navigator screenOptions={screenOpts}>
    <Tab.Screen name="Dashboard" component={ManagerHomeScreen} options={{ tabBarIcon: ({ focused }) => <TabIcon emoji="📊" label="Dashboard" focused={focused} /> }} />
    <Tab.Screen name="LiveMap" component={LiveMapScreen} options={{ tabBarIcon: ({ focused }) => <TabIcon emoji="🗺️" label="Live Map" focused={focused} /> }} />
    <Tab.Screen name="Profile" component={ProfileScreen} options={{ tabBarIcon: ({ focused }) => <TabIcon emoji="👤" label="Profile" focused={focused} /> }} />
  </Tab.Navigator>
)

const AdminTabs = () => (
  <Tab.Navigator screenOptions={screenOpts}>
    <Tab.Screen name="Dashboard" component={AdminHomeScreen} options={{ tabBarIcon: ({ focused }) => <TabIcon emoji="📊" label="Dashboard" focused={focused} /> }} />
    <Tab.Screen name="LiveMap" component={LiveMapScreen} options={{ tabBarIcon: ({ focused }) => <TabIcon emoji="🗺️" label="Live Map" focused={focused} /> }} />
    <Tab.Screen name="Profile" component={ProfileScreen} options={{ tabBarIcon: ({ focused }) => <TabIcon emoji="👤" label="Profile" focused={focused} /> }} />
  </Tab.Navigator>
)

const SuperAdminTabs = () => (
  <Tab.Navigator screenOptions={screenOpts}>
    <Tab.Screen name="Dashboard" component={SuperAdminHomeScreen} options={{ tabBarIcon: ({ focused }) => <TabIcon emoji="👑" label="Platform" focused={focused} /> }} />
    <Tab.Screen name="Profile" component={ProfileScreen} options={{ tabBarIcon: ({ focused }) => <TabIcon emoji="👤" label="Profile" focused={focused} /> }} />
  </Tab.Navigator>
)

export const AppNavigator: React.FC = () => {
  const { loading, user } = useAuth()
  const navRef = useRef<NavigationContainerRef<any>>(null)

  // Handle notification taps
  useEffect(() => {
    const sub = addNotificationResponseListener((response) => {
      const data = response.notification.request.content.data as any
      console.log('Notification tapped:', data)
      // Could navigate to specific screen based on data.type
    })
    return () => sub.remove()
  }, [])

  if (loading) return <View style={{ flex: 1, backgroundColor: colors.bg, alignItems: 'center', justifyContent: 'center' }}><ActivityIndicator color={colors.primary} size="large" /></View>

  return (
    <NavigationContainer ref={navRef} theme={theme}>
      <Stack.Navigator screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }}>
        {!user ? (
          <Stack.Screen name="Login" component={LoginScreen} />
        ) : user.role === 'employee' ? (
          <Stack.Screen name="EmployeeTabs" component={EmployeeTabs} />
        ) : user.role === 'manager' ? (
          <Stack.Screen name="ManagerTabs" component={ManagerTabs} />
        ) : user.role === 'admin' ? (
          <Stack.Screen name="AdminTabs" component={AdminTabs} />
        ) : (
          <Stack.Screen name="SuperAdminTabs" component={SuperAdminTabs} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  )
}

const styles = StyleSheet.create({
  tabItem: { alignItems: 'center', justifyContent: 'center', minWidth: 60 },
  tabEmoji: { fontSize: 22, opacity: 0.5 },
  tabEmojiFocused: { opacity: 1, transform: [{ scale: 1.1 }] },
  tabLabel: { color: colors.textMuted, fontSize: 10, fontWeight: '600', marginTop: 2 },
  tabLabelFocused: { color: colors.primary, fontWeight: '900' },
})
