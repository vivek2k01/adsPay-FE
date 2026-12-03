import React, { useMemo } from 'react';
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import BottomTabs from './src/navigation/BottomTabs';
import WalletScreen from './src/screens/WalletScreen';
import PerformanceScreen from './src/screens/PerformanceScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import SupportScreen from './src/screens/SupportScreen';
import EditProfileScreen from './src/screens/EditProfileScreen';
import VouchersScreen from './src/screens/VouchersScreen';
import SavedVouchersScreen from './src/screens/SavedVouchersScreen';
import AuthScreen from './src/screens/AuthScreen';
import { AppProvider, useApp, useTheme } from './src/context/AppContext';

const Stack = createNativeStackNavigator();

function RootNavigator() {
  const { isAuthenticated } = useApp();
  const { isDark, colors } = useTheme();

  const navTheme = useMemo(() => {
    const base = isDark ? DarkTheme : DefaultTheme;
    return {
      ...base,
      colors: {
        ...base.colors,
        background: colors.bg,
        card: colors.bgElevated,
        border: colors.border,
        text: colors.textPrimary,
        primary: colors.teal,
      },
    };
  }, [isDark, colors]);

  return (
    <>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <NavigationContainer theme={navTheme}>
        <Stack.Navigator
          screenOptions={{
            headerStyle: { backgroundColor: colors.bgElevated },
            headerTintColor: colors.textPrimary,
            headerTitleStyle: { fontWeight: '700', fontSize: 17 },
            headerShadowVisible: false,
            headerBackTitleVisible: false,
            contentStyle: { backgroundColor: colors.bg },
          }}
        >
          {isAuthenticated ? (
            <>
              <Stack.Screen
                name="MainTabs"
                component={BottomTabs}
                options={{ headerShown: false }}
              />
              <Stack.Screen
                name="Wallet"
                component={WalletScreen}
                options={{ title: 'Wallet & Withdrawals' }}
              />
              <Stack.Screen
                name="Performance"
                component={PerformanceScreen}
                options={{ title: 'Performance Analytics' }}
              />
              <Stack.Screen
                name="Settings"
                component={SettingsScreen}
                options={{ title: 'Settings' }}
              />
              <Stack.Screen
                name="Support"
                component={SupportScreen}
                options={{ title: 'Support & Help' }}
              />
              <Stack.Screen
                name="EditProfile"
                component={EditProfileScreen}
                options={{ title: 'Edit Profile' }}
              />
              <Stack.Screen
                name="Vouchers"
                component={VouchersScreen}
                options={{ title: 'Gift Vouchers' }}
              />
              <Stack.Screen
                name="SavedVouchers"
                component={SavedVouchersScreen}
                options={{ title: 'Saved Vouchers' }}
              />
            </>
          ) : (
            <Stack.Screen
              name="Auth"
              component={AuthScreen}
              options={{ headerShown: false }}
            />
          )}
        </Stack.Navigator>
      </NavigationContainer>
    </>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <AppProvider>
        <RootNavigator />
      </AppProvider>
    </SafeAreaProvider>
  );
}
