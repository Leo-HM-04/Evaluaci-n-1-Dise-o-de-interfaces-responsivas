import React, { useState } from 'react';
import { View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';

import { Screen } from '../components/Screen';
import { Hero } from '../components/Hero';
import { AppText, Button, Card, IconButton, TextField } from '../components/ui';
import { useAuth } from '../contexts/AuthContext';
import { useSettings } from '../contexts/SettingsContext';
import { useResponsive } from '../hooks/useResponsive';
import { AuthStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<AuthStackParamList, 'Login'>;

export default function LoginScreen({ navigation }: Props) {
  const { theme, t } = useSettings();
  const { isWide } = useResponsive();
  const { login, quickLogin } = useAuth();

  const [correo, setCorreo] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function onSubmit() {
    setError('');
    if (!correo.trim() || !password) {
      setError(t('fieldRequired'));
      return;
    }
    setLoading(true);
    try {
      await login(correo, password);
    } catch (e: any) {
      setError(t(e.message) || t('invalidCredentials'));
    } finally {
      setLoading(false);
    }
  }

  async function onQuick(role: 'admin' | 'reclutador') {
    setLoading(true);
    try {
      await quickLogin(role);
    } finally {
      setLoading(false);
    }
  }

  const brand = (
    <Hero style={isWide ? { flex: 1, justifyContent: 'center', minHeight: 460 } : undefined}>
      <View
        style={{
          width: 64,
          height: 64,
          borderRadius: 18,
          backgroundColor: theme.alpha('#FFFFFF', 0.18),
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: theme.spacing(3),
        }}
      >
        <Ionicons name="briefcase" size={34} color="#FFFFFF" />
      </View>
      <AppText variant="display" color="#FFFFFF">
        {t('appName')}
      </AppText>
      <AppText variant="body" color={theme.alpha('#FFFFFF', 0.9)} style={{ marginTop: 4 }}>
        {t('appTagline')}
      </AppText>

      {isWide ? (
        <View style={{ marginTop: theme.spacing(6), gap: theme.spacing(3) }}>
          {[
            { icon: 'briefcase-outline', text: t('vacanciesSubtitle') },
            { icon: 'people-outline', text: t('candidatesSubtitle') },
            { icon: 'accessibility-outline', text: t('accessibilitySubtitle') },
          ].map((f) => (
            <View key={f.text} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <Ionicons name={f.icon as any} size={20} color="#FFFFFF" />
              <AppText variant="body" color={theme.alpha('#FFFFFF', 0.92)} style={{ flex: 1 }}>
                {f.text}
              </AppText>
            </View>
          ))}
        </View>
      ) : null}
    </Hero>
  );

  const formCard = (
    <Card elevation={2} style={isWide ? { flex: 1 } : undefined}>
      <AppText variant="subtitle">{t('signIn')}</AppText>
      <AppText variant="caption" color={theme.colors.textMuted} style={{ marginBottom: theme.spacing(4) }}>
        {t('signInSubtitle')}
      </AppText>

      {error ? (
        <View
          accessibilityLiveRegion="polite"
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 8,
            backgroundColor: theme.alpha(theme.colors.danger, 0.12),
            borderColor: theme.colors.danger,
            borderWidth: 1,
            borderRadius: theme.radius.sm,
            padding: theme.spacing(3),
            marginBottom: theme.spacing(3),
          }}
        >
          <Ionicons name="alert-circle" size={18} color={theme.colors.danger} />
          <AppText variant="label" color={theme.colors.danger} style={{ flex: 1 }}>
            {error}
          </AppText>
        </View>
      ) : null}

      <TextField
        label={t('email')}
        icon="mail-outline"
        value={correo}
        onChangeText={setCorreo}
        placeholder={t('emailPlaceholder')}
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
        required
      />

      <TextField
        label={t('password')}
        icon="lock-closed-outline"
        value={password}
        onChangeText={setPassword}
        placeholder="••••••••"
        secureTextEntry={!showPass}
        autoCapitalize="none"
        required
        rightSlot={
          <IconButton
            icon={showPass ? 'eye-off-outline' : 'eye-outline'}
            label={showPass ? t('hidePassword') : t('showPassword')}
            onPress={() => setShowPass((s) => !s)}
            color={theme.colors.textMuted}
          />
        }
      />

      <Button title={t('signIn')} icon="log-in-outline" size="lg" onPress={onSubmit} loading={loading} />

      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginVertical: theme.spacing(4) }}>
        <View style={{ flex: 1, height: 1, backgroundColor: theme.colors.border }} />
        <AppText variant="caption" color={theme.colors.textMuted}>
          {t('quickAccess')}
        </AppText>
        <View style={{ flex: 1, height: 1, backgroundColor: theme.colors.border }} />
      </View>

      <View style={{ gap: theme.spacing(2) }}>
        <Button title={t('accessAsAdmin')} icon="shield-checkmark-outline" variant="secondary" onPress={() => onQuick('admin')} />
        <Button title={t('accessAsRecruiter')} icon="person-outline" variant="secondary" onPress={() => onQuick('reclutador')} />
      </View>

      <View style={{ flexDirection: 'row', justifyContent: 'center', marginTop: theme.spacing(5) }}>
        <AppText variant="body" color={theme.colors.textMuted}>
          {t('noAccount')}{' '}
        </AppText>
        <AppText
          variant="body"
          weight="700"
          color={theme.colors.primary}
          accessibilityRole="link"
          onPress={() => navigation.navigate('Register')}
        >
          {t('registerHere')}
        </AppText>
      </View>
    </Card>
  );

  return (
    <Screen>
      {isWide ? (
        <View style={{ flexDirection: 'row', gap: theme.spacing(5), alignItems: 'stretch' }}>
          <View style={{ flex: 1 }}>{brand}</View>
          <View style={{ flex: 1, justifyContent: 'center' }}>{formCard}</View>
        </View>
      ) : (
        <View style={{ gap: theme.spacing(5) }}>
          {brand}
          {formCard}
        </View>
      )}
    </Screen>
  );
}
