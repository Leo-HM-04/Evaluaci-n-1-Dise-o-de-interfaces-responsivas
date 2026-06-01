import React, { useState } from 'react';
import { View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';

import { Screen } from '../components/Screen';
import { Button, Card, TextField } from '../components/ui';
import { useToast } from '../components/Toast';
import { useSettings } from '../contexts/SettingsContext';
import { useAuth } from '../contexts/AuthContext';
import { PerfilStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<PerfilStackParamList, 'EditProfile'>;

export default function EditProfileScreen({ navigation }: Props) {
  const { theme, t } = useSettings();
  const { user, updateProfile } = useAuth();
  const toast = useToast();

  const [form, setForm] = useState({
    nombre: user?.nombre ?? '',
    apellido: user?.apellido ?? '',
    correo: user?.correo ?? '',
    telefono: user?.telefono ?? '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  const set = (k: keyof typeof form) => (v: string) => setForm((f) => ({ ...f, [k]: v }));

  async function onSave() {
    const e: Record<string, string> = {};
    if (!form.nombre.trim()) e.nombre = t('fieldRequired');
    if (!form.apellido.trim()) e.apellido = t('fieldRequired');
    setErrors(e);
    if (Object.keys(e).length) return;

    setSaving(true);
    await updateProfile({
      nombre: form.nombre.trim(),
      apellido: form.apellido.trim(),
      telefono: form.telefono.trim(),
    });
    setSaving(false);
    toast(t('saved'), 'success');
    navigation.goBack();
  }

  return (
    <Screen title={t('editProfile')} onBack={() => navigation.goBack()}>
      <Card>
        <TextField label={t('name')} icon="person-outline" value={form.nombre} onChangeText={set('nombre')} error={errors.nombre} required />
        <TextField label={t('lastName')} icon="person-outline" value={form.apellido} onChangeText={set('apellido')} error={errors.apellido} required />
        <TextField label={t('email')} icon="mail-outline" value={form.correo} editable={false} hint={t('email')} />
        <TextField label={t('phone')} icon="call-outline" value={form.telefono} onChangeText={set('telefono')} keyboardType="phone-pad" />

        <View style={{ flexDirection: 'row', gap: theme.spacing(3), marginTop: theme.spacing(2) }}>
          <View style={{ flex: 1 }}>
            <Button title={t('cancel')} variant="ghost" icon="close" onPress={() => navigation.goBack()} />
          </View>
          <View style={{ flex: 1 }}>
            <Button title={t('save')} icon="save" onPress={onSave} loading={saving} />
          </View>
        </View>
      </Card>
    </Screen>
  );
}
