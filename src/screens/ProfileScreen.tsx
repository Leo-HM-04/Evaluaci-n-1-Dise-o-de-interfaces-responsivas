import React from 'react';
import { Alert, Pressable, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';

import { Screen } from '../components/Screen';
import { Hero } from '../components/Hero';
import { AppText, Avatar, Button, Card } from '../components/ui';
import { useSettings } from '../contexts/SettingsContext';
import { useAuth } from '../contexts/AuthContext';
import { PerfilStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<PerfilStackParamList, 'Profile'>;

export default function ProfileScreen({ navigation }: Props) {
  const { theme, t } = useSettings();
  const { user, logout } = useAuth();

  function onLogout() {
    Alert.alert(t('appName'), t('logoutConfirm'), [
      { text: t('cancel'), style: 'cancel' },
      { text: t('logout'), style: 'destructive', onPress: () => logout() },
    ]);
  }

  const hero = (
    <Hero style={{ alignItems: 'center', paddingVertical: theme.spacing(7) }}>
      <View style={{ borderWidth: 3, borderColor: theme.alpha('#FFFFFF', 0.4), borderRadius: 52, padding: 4 }}>
        <Avatar name={`${user?.nombre ?? ''} ${user?.apellido ?? ''}`} size={84} color={theme.alpha('#FFFFFF', 0.22)} />
      </View>
      <AppText variant="title" color="#FFFFFF" center style={{ marginTop: theme.spacing(3) }}>
        {user?.nombre} {user?.apellido}
      </AppText>
      <AppText variant="body" color={theme.alpha('#FFFFFF', 0.9)} center>
        {user?.correo}
      </AppText>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: 6,
          marginTop: theme.spacing(3),
          paddingHorizontal: 14,
          paddingVertical: 6,
          borderRadius: theme.radius.pill,
          backgroundColor: theme.alpha('#FFFFFF', 0.2),
        }}
      >
        <Ionicons name={user?.rol === 'admin' ? 'shield-checkmark' : 'person'} size={15} color="#FFFFFF" />
        <AppText variant="caption" weight="700" color="#FFFFFF">
          {user?.rol === 'admin' ? t('roleAdmin') : t('roleRecruiter')}
        </AppText>
      </View>
    </Hero>
  );

  return (
    <Screen title={t('myProfile')} hero={hero}>
      {/* Datos */}
      <Card style={{ marginBottom: theme.spacing(4) }}>
        <InfoRow icon="call-outline" label={t('phone')} value={user?.telefono || '—'} />
        <View style={{ height: 1, backgroundColor: theme.colors.border, marginVertical: theme.spacing(2) }} />
        <InfoRow icon="mail-outline" label={t('email')} value={user?.correo || '—'} />
      </Card>

      {/* Accesos */}
      <View style={{ gap: theme.spacing(3) }}>
        <MenuItem icon="create-outline" title={t('editProfile')} onPress={() => navigation.navigate('EditProfile')} />
        <MenuItem
          icon="accessibility-outline"
          title={t('accessibility')}
          subtitle={t('accessibilitySubtitle')}
          onPress={() => navigation.navigate('Settings')}
        />
      </View>

      <View style={{ marginTop: theme.spacing(6) }}>
        <Button title={t('logout')} icon="log-out-outline" variant="danger" onPress={onLogout} />
      </View>
    </Screen>
  );
}

function InfoRow({ icon, label, value }: { icon: any; label: string; value: string }) {
  const { theme } = useSettings();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing(3) }}>
      <View style={{ width: 40, height: 40, borderRadius: theme.radius.md, backgroundColor: theme.colors.primarySoft, alignItems: 'center', justifyContent: 'center' }}>
        <Ionicons name={icon} size={20} color={theme.colors.primary} />
      </View>
      <View style={{ flex: 1 }}>
        <AppText variant="caption" color={theme.colors.textMuted}>
          {label}
        </AppText>
        <AppText variant="body" weight="600">
          {value}
        </AppText>
      </View>
    </View>
  );
}

function MenuItem({ icon, title, subtitle, onPress }: { icon: any; title: string; subtitle?: string; onPress: () => void }) {
  const { theme } = useSettings();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityHint={subtitle}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        gap: theme.spacing(3),
        padding: theme.spacing(4),
        borderRadius: theme.radius.lg,
        borderWidth: 1,
        borderColor: theme.colors.border,
        backgroundColor: pressed ? theme.colors.surfaceAlt : theme.colors.surface,
        ...theme.shadow(1),
      })}
    >
      <View style={{ width: 40, height: 40, borderRadius: theme.radius.md, backgroundColor: theme.colors.primarySoft, alignItems: 'center', justifyContent: 'center' }}>
        <Ionicons name={icon} size={22} color={theme.colors.primary} />
      </View>
      <View style={{ flex: 1 }}>
        <AppText variant="body" weight="600">
          {title}
        </AppText>
        {subtitle ? (
          <AppText variant="caption" color={theme.colors.textMuted}>
            {subtitle}
          </AppText>
        ) : null}
      </View>
      <Ionicons name="chevron-forward" size={20} color={theme.colors.textMuted} />
    </Pressable>
  );
}
