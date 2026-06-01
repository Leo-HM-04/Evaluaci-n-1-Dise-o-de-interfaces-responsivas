import React from 'react';
import { ActivityIndicator, View } from 'react-native';
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';

import { useAuth } from '../contexts/AuthContext';
import { useSettings } from '../contexts/SettingsContext';

import {
  AuthStackParamList,
  CandidatosStackParamList,
  PerfilStackParamList,
  TabsParamList,
  VacantesStackParamList,
} from './types';

import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';
import DashboardScreen from '../screens/DashboardScreen';
import CandidatosListScreen from '../screens/CandidatosListScreen';
import CandidatoFormScreen from '../screens/CandidatoFormScreen';
import VacantesListScreen from '../screens/VacantesListScreen';
import VacanteFormScreen from '../screens/VacanteFormScreen';
import ProfileScreen from '../screens/ProfileScreen';
import EditProfileScreen from '../screens/EditProfileScreen';
import SettingsScreen from '../screens/SettingsScreen';

const AuthStack = createNativeStackNavigator<AuthStackParamList>();
const CandidatosStack = createNativeStackNavigator<CandidatosStackParamList>();
const VacantesStack = createNativeStackNavigator<VacantesStackParamList>();
const PerfilStack = createNativeStackNavigator<PerfilStackParamList>();
const Tabs = createBottomTabNavigator<TabsParamList>();

function AuthNavigator() {
  return (
    <AuthStack.Navigator screenOptions={{ headerShown: false }}>
      <AuthStack.Screen name="Login" component={LoginScreen} />
      <AuthStack.Screen name="Register" component={RegisterScreen} />
    </AuthStack.Navigator>
  );
}

function CandidatosNavigator() {
  return (
    <CandidatosStack.Navigator screenOptions={{ headerShown: false }}>
      <CandidatosStack.Screen name="CandidatosList" component={CandidatosListScreen} />
      <CandidatosStack.Screen name="CandidatoForm" component={CandidatoFormScreen} />
    </CandidatosStack.Navigator>
  );
}

function VacantesNavigator() {
  return (
    <VacantesStack.Navigator screenOptions={{ headerShown: false }}>
      <VacantesStack.Screen name="VacantesList" component={VacantesListScreen} />
      <VacantesStack.Screen name="VacanteForm" component={VacanteFormScreen} />
    </VacantesStack.Navigator>
  );
}

function PerfilNavigator() {
  return (
    <PerfilStack.Navigator screenOptions={{ headerShown: false }}>
      <PerfilStack.Screen name="Profile" component={ProfileScreen} />
      <PerfilStack.Screen name="EditProfile" component={EditProfileScreen} />
      <PerfilStack.Screen name="Settings" component={SettingsScreen} />
    </PerfilStack.Navigator>
  );
}

function AppTabs() {
  const { theme, t, fontScale } = useSettings();
  return (
    <Tabs.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.textMuted,
        tabBarStyle: {
          backgroundColor: theme.colors.surface,
          borderTopColor: theme.colors.border,
          height: 62,
          paddingBottom: 8,
          paddingTop: 6,
        },
        tabBarLabelStyle: { fontSize: 12 * fontScale, fontWeight: '600' },
        tabBarIcon: ({ color, size, focused }) => {
          const map: Record<keyof TabsParamList, [string, string]> = {
            HomeTab: ['home', 'home-outline'],
            VacantesTab: ['briefcase', 'briefcase-outline'],
            CandidatosTab: ['people', 'people-outline'],
            PerfilTab: ['person', 'person-outline'],
          };
          const [active, inactive] = map[route.name as keyof TabsParamList];
          return (
            <Ionicons
              name={(focused ? active : inactive) as any}
              size={size}
              color={color}
            />
          );
        },
      })}
    >
      <Tabs.Screen
        name="HomeTab"
        component={DashboardScreen}
        options={{ title: t('home'), tabBarAccessibilityLabel: t('home') }}
      />
      <Tabs.Screen
        name="VacantesTab"
        component={VacantesNavigator}
        options={{ title: t('vacancies'), tabBarAccessibilityLabel: t('vacancies') }}
      />
      <Tabs.Screen
        name="CandidatosTab"
        component={CandidatosNavigator}
        options={{ title: t('candidates'), tabBarAccessibilityLabel: t('candidates') }}
      />
      <Tabs.Screen
        name="PerfilTab"
        component={PerfilNavigator}
        options={{ title: t('profile'), tabBarAccessibilityLabel: t('profile') }}
      />
    </Tabs.Navigator>
  );
}

export default function RootNavigator() {
  const { user, ready: authReady } = useAuth();
  const { theme, ready: settingsReady } = useSettings();

  const navTheme = {
    ...(theme.dark ? DarkTheme : DefaultTheme),
    colors: {
      ...(theme.dark ? DarkTheme : DefaultTheme).colors,
      background: theme.colors.bg,
      card: theme.colors.surface,
      text: theme.colors.text,
      border: theme.colors.border,
      primary: theme.colors.primary,
    },
  };

  if (!authReady || !settingsReady) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.colors.bg }}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  return (
    <NavigationContainer theme={navTheme}>
      {user ? <AppTabs /> : <AuthNavigator />}
    </NavigationContainer>
  );
}
