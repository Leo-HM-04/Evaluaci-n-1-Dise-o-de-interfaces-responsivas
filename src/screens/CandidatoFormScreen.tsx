import React, { useEffect, useState } from 'react';
import { View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';

import { Screen } from '../components/Screen';
import { AppText, Button, Card, SegmentedControl, TextField } from '../components/ui';
import { useToast } from '../components/Toast';
import { useSettings } from '../contexts/SettingsContext';
import { candidatosRepo } from '../data/db';
import { Candidato, CandidatoEstado } from '../data/types';
import { candidatoEstados } from '../data/meta';
import { CandidatosStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<CandidatosStackParamList, 'CandidatoForm'>;

const empty = {
  nombre: '',
  apellido: '',
  correo: '',
  telefono: '',
  ubicacion: '',
  experiencia: '',
  habilidades: '',
};

export default function CandidatoFormScreen({ navigation, route }: Props) {
  const { theme, t } = useSettings();
  const toast = useToast();
  const id = route.params?.id;
  const isEdit = typeof id === 'number';

  const [form, setForm] = useState(empty);
  const [estado, setEstado] = useState<CandidatoEstado>('postulado');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isEdit) return;
    (async () => {
      const all = await candidatosRepo.all();
      const found = all.find((c) => c.id === id);
      if (found) {
        setForm({
          nombre: found.nombre,
          apellido: found.apellido,
          correo: found.correo,
          telefono: found.telefono,
          ubicacion: found.ubicacion,
          experiencia: found.experiencia,
          habilidades: found.habilidades,
        });
        setEstado(found.estado);
      }
    })();
  }, [id, isEdit]);

  const set = (k: keyof typeof form) => (v: string) => setForm((f) => ({ ...f, [k]: v }));

  async function onSave() {
    const e: Record<string, string> = {};
    if (!form.nombre.trim()) e.nombre = t('fieldRequired');
    if (!form.apellido.trim()) e.apellido = t('fieldRequired');
    setErrors(e);
    if (Object.keys(e).length) return;

    setSaving(true);
    const payload: Omit<Candidato, 'id'> = {
      ...form,
      nombre: form.nombre.trim(),
      apellido: form.apellido.trim(),
      estado,
      fecha_registro: new Date().toISOString(),
    };
    if (isEdit) await candidatosRepo.update(id!, payload);
    else await candidatosRepo.create(payload);
    setSaving(false);
    toast(t('saved'), 'success');
    navigation.goBack();
  }

  return (
    <Screen
      title={isEdit ? t('editCandidate') : t('newCandidate')}
      onBack={() => navigation.goBack()}
    >
      <Card>
        <TextField label={t('name')} value={form.nombre} onChangeText={set('nombre')} error={errors.nombre} required />
        <TextField label={t('lastName')} value={form.apellido} onChangeText={set('apellido')} error={errors.apellido} required />
        <TextField label={t('email')} value={form.correo} onChangeText={set('correo')} keyboardType="email-address" autoCapitalize="none" />
        <TextField label={t('phone')} value={form.telefono} onChangeText={set('telefono')} keyboardType="phone-pad" />
        <TextField label={t('location')} value={form.ubicacion} onChangeText={set('ubicacion')} />
        <TextField
          label={t('experience')}
          value={form.experiencia}
          onChangeText={set('experiencia')}
          multiline
          numberOfLines={3}
          style={{ minHeight: 90, textAlignVertical: 'top' }}
        />
        <TextField
          label={t('skills')}
          value={form.habilidades}
          onChangeText={set('habilidades')}
          multiline
          numberOfLines={3}
          style={{ minHeight: 90, textAlignVertical: 'top' }}
        />

        <AppText variant="label" weight="600" style={{ marginBottom: 8 }}>
          {t('status')}
        </AppText>
        <View style={{ marginBottom: theme.spacing(5) }}>
          <SegmentedControl<CandidatoEstado>
            label={t('status')}
            value={estado}
            onChange={setEstado}
            options={candidatoEstados.map((s) => ({ value: s.value, label: t(s.key) }))}
          />
        </View>

        <View style={{ flexDirection: 'row', gap: theme.spacing(3) }}>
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
