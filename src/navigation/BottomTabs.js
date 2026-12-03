import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Platform } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import HomeScreen from '../screens/HomeScreen';
import AdScreen from '../screens/AdScreen';
import AccountScreen from '../screens/AccountScreen';
import { useTheme } from '../context/AppContext';
import { radius } from '../constants/theme';

const Tab = createBottomTabNavigator();

const ICONS = {
  Home: 'home',
  Ads: 'play-circle',
  Account: 'person-circle',
};

function GlossyTabBar({ state, descriptors, navigation }) {
  const insets = useSafeAreaInsets();
  const { isDark, colors } = useTheme();
  const bottomOffset = Math.max(12, insets.bottom - (Platform.OS === 'ios' ? 10 : 0));

  return (
    <View style={[styles.dockShadow, { bottom: bottomOffset }]} pointerEvents="box-none">
      <View
        style={[
          styles.dock,
          {
            borderColor: isDark ? 'rgba(255,255,255,0.20)' : 'rgba(15,23,42,0.12)',
          },
        ]}
      >
        <BlurView
          intensity={isDark ? 60 : 75}
          tint={isDark ? 'dark' : 'light'}
          style={StyleSheet.absoluteFillObject}
        />

        <View
          style={[
            styles.glassBase,
            {
              backgroundColor: isDark
                ? 'rgba(12, 22, 42, 0.68)'
                : 'rgba(255, 255, 255, 0.78)',
            },
          ]}
          pointerEvents="none"
        />

        <LinearGradient
          colors={
            isDark
              ? ['rgba(255,255,255,0.24)', 'rgba(255,255,255,0.05)', 'rgba(255,255,255,0)']
              : ['rgba(255,255,255,0.9)', 'rgba(255,255,255,0.3)', 'rgba(255,255,255,0)']
          }
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
          style={styles.glossSheen}
          pointerEvents="none"
        />

        <View style={styles.row}>
          {state.routes.map((route, index) => {
            const { options } = descriptors[route.key];
            const label = options.tabBarLabel ?? options.title ?? route.name;
            const isFocused = state.index === index;

            const onPress = () => {
              const event = navigation.emit({
                type: 'tabPress',
                target: route.key,
                canPreventDefault: true,
              });
              if (!isFocused && !event.defaultPrevented) {
                navigation.navigate(route.name, route.params);
              }
            };

            const onLongPress = () => {
              navigation.emit({
                type: 'tabLongPress',
                target: route.key,
              });
            };

            const iconName = `${ICONS[route.name]}${isFocused ? '' : '-outline'}`;
            const inactiveColor = isDark ? '#94A3B8' : '#64748B';

            return (
              <TouchableOpacity
                key={route.key}
                accessibilityRole="button"
                accessibilityState={isFocused ? { selected: true } : {}}
                activeOpacity={0.8}
                onPress={onPress}
                onLongPress={onLongPress}
                style={styles.tabBtn}
              >
                {isFocused ? (
                  <LinearGradient
                    colors={
                      isDark
                        ? ['rgba(41,151,255,0.32)', 'rgba(41,151,255,0.10)']
                        : ['rgba(26,86,219,0.16)', 'rgba(26,86,219,0.06)']
                    }
                    start={{ x: 0.5, y: 0 }}
                    end={{ x: 0.5, y: 1 }}
                    style={[
                      styles.activeCapsule,
                      { borderColor: colors.primary + '55' },
                    ]}
                  >
                    <Ionicons name={iconName} size={22} color={colors.primary} />
                    <Text style={[styles.activeLabel, { color: colors.primary }]}>
                      {label}
                    </Text>
                  </LinearGradient>
                ) : (
                  <View style={styles.inactiveWrap}>
                    <Ionicons name={iconName} size={22} color={inactiveColor} />
                    <Text style={[styles.inactiveLabel, { color: inactiveColor }]}>
                      {label}
                    </Text>
                  </View>
                )}
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
    </View>
  );
}

export default function BottomTabs() {
  return (
    <Tab.Navigator
      tabBar={(props) => <GlossyTabBar {...props} />}
      screenOptions={{ headerShown: false }}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Ads" component={AdScreen} />
      <Tab.Screen name="Account" component={AccountScreen} />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  dockShadow: {
    position: 'absolute',
    left: 16,
    right: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.25,
    shadowRadius: 18,
    elevation: 18,
  },
  dock: {
    borderRadius: 30,
    overflow: 'hidden',
    borderWidth: 1,
  },
  glassBase: {
    ...StyleSheet.absoluteFillObject,
  },
  glossSheen: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '58%',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 6,
    paddingVertical: 6,
  },
  tabBtn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activeCapsule: {
    width: '94%',
    paddingVertical: 7,
    borderRadius: radius.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  inactiveWrap: {
    paddingVertical: 7,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activeLabel: {
    fontSize: 10.5,
    fontWeight: '800',
    marginTop: 2,
    letterSpacing: 0.2,
  },
  inactiveLabel: {
    fontSize: 10.5,
    fontWeight: '600',
    marginTop: 2,
  },
});
