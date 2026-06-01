import React, { useState } from 'react';
import { View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';

import { Screen } from '../components/Screen';
import { AppText, Button, Card, SegmentedControl, TextField } from '../components/ui';
import { useToast } from '../components/Toast';
import { useAuth } from '../contexts/AuthContext';
import { useSettings } from '../contexts/SettingsContext';
import { useResponsive } from '../hooks/useResponsive';
import { AuthStackParamList } from '../navigation/types';
import { Role } from '../data/types';

type Props = NativeStackScreenProps<AuthStackParamList, 'Register'>;

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function RegisterScreen({ navigation }: Props) {
  const { theme, t } = useSettings();
  const { isWide } = useResponsive();
  const { register } = useAuth();
  const toast = useToast();

  const [form, setForm] = useState({
    nombre: '',
    apellido: '',
    correo: '',
    telefono: '',
    password: '',
    confirm: '',
  });
  const [rol, setRol] = useState<Role>('reclutador');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  const set = (k: keyof typeof form) => (v: string) => setForm((f) => ({ ...f, [k]: v }));

  function validate(): boolean {
    const e: Record<string, string> = {};
    if (!form.nombre.trim()) e.nombre = t('fieldRequired');
    if (!form.apellido.trim()) e.apellido = t('fieldRequired');
    if (!form.correo.trim()) e.correo = t('fieldRequired');
    else if (!emailRegex.test(form.correo.trim())) e.correo = t('invalidEmail');
    if (!form.password) e.password = t('fieldRequired');
    else if (form.password.length < 6) e.password = t('minPassword');
    if (form.confirm !== form.password) e.confirm = t('passwordsDoNotMatch');
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function onSubmit() {
    if (!validate()) return;
    setLoading(true);
    try {
      await register({
        nombre: form.nombre.trim(),
        apellido: form.apellido.trim(),
        correo: form.correo.trim(),
        telefono: form.telefono.trim(),
        password: form.password,
        rol,
      });
      toast(t('accountCreated'), 'success');
      navigation.navigate('Login');
    } catch (err: any) {
      setErrors({ correo: t(err.message) });
    } finally {
      setLoading(false);
    }
  }

  // Pareja de campos: en fila (pantalla ancha) o apilados (móvil).
  const Pair = ({ children }: { children: React.ReactNode }) => (
    <View style={{ flexDirection: isWide ? 'row' : 'column', gap: isWide ? theme.spacing(3) : 0 }}>
      {React.Children.map(children, (c) => (
        <View style={{ flex: 1 }}>{c}</View>
      ))}
    </View>
  );

  return (
    <Screen title={t('registerTitle')} subtitle={t('registerSubtitle')} onBack={() => navigation.goBack()}>
      <Card elevation={2}>
        <Pair>
          <TextField label={t('name')} icon="person-outline" value={form.nombre} onChangeText={set('nombre')} error={errors.nombre} required />
          <TextField label={t('lastName')} icon="person-outline" value={form.apellido} onChangeText={set('apellido')} error={errors.apellido} required />
        </Pair>

        <Pair>
          <TextField
            label={t('email')}
            icon="mail-outline"
            value={form.correo}
            onChangeText={set('correo')}
            error={errors.correo}
            keyboardType="email-address"
            autoCapitalize="none"
            placeholder={t('emailPlaceholder')}
            required
          />
          <TextField label={t('phone')} icon="call-outline" value={form.telefono} onChangeText={set('telefono')} keyboardType="phone-pad" />
        </Pair>

        <AppText variant="label" weight="600" style={{ marginBottom: 8 }}>
          {t('role')}
        </AppText>
        <View style={{ marginBottom: theme.spacing(4) }}>
          <SegmentedControl<Role>
            label={t('role')}
            value={rol}
            onChange={setRol}
            options={[
              { value: 'reclutador', label: t('roleRecruiter'), icon: 'person' },
              { value: 'admin', label: t('roleAdmin'), icon: 'shield-checkmark' },
            ]}
          />
        </View>

        <Pair>
          <TextField label={t('password')} icon="lock-closed-outline" value={form.password} onChangeText={set('password')} error={errors.password} secureTextEntry autoCapitalize="none" required />
          <TextField label={t('confirmPassword')} icon="lock-closed-outline" value={form.confirm} onChangeText={set('confirm')} error={errors.confirm} secureTextEntry autoCapitalize="none" required />
        </Pair>

        <Button title={t('register')} icon="person-add-outline" size="lg" onPress={onSubmit} loading={loading} />
      </Card>

      <View style={{ flexDirection: 'row', justifyContent: 'center', marginTop: theme.spacing(5) }}>
        <AppText variant="body" color={theme.colors.textMuted}>
          {t('alreadyHaveAccount')}{' '}
        </AppText>
        <AppText
          variant="body"
          weight="700"
          color={theme.colors.primary}
          accessibilityRole="link"
          onPress={() => navigation.navigate('Login')}
        >
          {t('loginHere')}
        </AppText>
      </View>
    </Screen>
  );
}
