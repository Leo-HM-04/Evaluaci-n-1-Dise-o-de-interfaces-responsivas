import React, { useEffect, useState } from 'react';
import { View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';

import { Screen } from '../components/Screen';
import { AppText, Button, Card, SegmentedControl, TextField } from '../components/ui';
import { useToast } from '../components/Toast';
import { useSettings } from '../contexts/SettingsContext';
import { vacantesRepo } from '../data/db';
import { TipoEmpleo, Vacante, VacanteEstado } from '../data/types';
import { tiposEmpleo, vacanteEstados } from '../data/meta';
import { VacantesStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<VacantesStackParamList, 'VacanteForm'>;

const empty = {
  titulo: '',
  descripcion: '',
  ubicacion: '',
  salario_min: '',
  salario_max: '',
};

export default function VacanteFormScreen({ navigation, route }: Props) {
  const { theme, t } = useSettings();
  const toast = useToast();
  const id = route.params?.id;
  const isEdit = typeof id === 'number';

  const [form, setForm] = useState(empty);
  const [tipo, setTipo] = useState<TipoEmpleo>('tiempo_completo');
  const [estado, setEstado] = useState<VacanteEstado>('abierta');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isEdit) return;
    (async () => {
      const all = await vacantesRepo.all();
      const found = all.find((v) => v.id === id);
      if (found) {
        setForm({
          titulo: found.titulo,
          descripcion: found.descripcion,
          ubicacion: found.ubicacion,
          salario_min: found.salario_min,
          salario_max: found.salario_max,
        });
        setTipo(found.tipo_empleo);
        setEstado(found.estado);
      }
    })();
  }, [id, isEdit]);

  const set = (k: keyof typeof form) => (v: string) => setForm((f) => ({ ...f, [k]: v }));

  async function onSave() {
    const e: Record<string, string> = {};
    if (!form.titulo.trim()) e.titulo = t('fieldRequired');
    if (!form.descripcion.trim()) e.descripcion = t('fieldRequired');
    setErrors(e);
    if (Object.keys(e).length) return;

    setSaving(true);
    const payload: Omit<Vacante, 'id'> = {
      ...form,
      titulo: form.titulo.trim(),
      descripcion: form.descripcion.trim(),
      tipo_empleo: tipo,
      estado,
      fecha_publicacion: new Date().toISOString(),
    };
    if (isEdit) await vacantesRepo.update(id!, payload);
    else await vacantesRepo.create(payload);
    setSaving(false);
    toast(t('saved'), 'success');
    navigation.goBack();
  }

  return (
    <Screen title={isEdit ? t('editVacancy') : t('newVacancy')} onBack={() => navigation.goBack()}>
      <Card>
        <TextField label={t('title')} value={form.titulo} onChangeText={set('titulo')} error={errors.titulo} required />
        <TextField
          label={t('description')}
          value={form.descripcion}
          onChangeText={set('descripcion')}
          error={errors.descripcion}
          required
          multiline
          numberOfLines={4}
          style={{ minHeight: 110, textAlignVertical: 'top' }}
        />
        <TextField label={t('location')} value={form.ubicacion} onChangeText={set('ubicacion')} />

        <View style={{ flexDirection: 'row', gap: theme.spacing(3) }}>
          <View style={{ flex: 1 }}>
            <TextField label={t('salaryMin')} value={form.salario_min} onChangeText={set('salario_min')} keyboardType="numeric" />
          </View>
          <View style={{ flex: 1 }}>
            <TextField label={t('salaryMax')} value={form.salario_max} onChangeText={set('salario_max')} keyboardType="numeric" />
          </View>
        </View>

        <AppText variant="label" weight="600" style={{ marginBottom: 8 }}>
          {t('employmentType')}
        </AppText>
        <View style={{ marginBottom: theme.spacing(4) }}>
          <SegmentedControl<TipoEmpleo>
            label={t('employmentType')}
            value={tipo}
            onChange={setTipo}
            options={tiposEmpleo.map((s) => ({ value: s.value, label: t(s.key) }))}
          />
        </View>

        <AppText variant="label" weight="600" style={{ marginBottom: 8 }}>
          {t('status')}
        </AppText>
        <View style={{ marginBottom: theme.spacing(5) }}>
          <SegmentedControl<VacanteEstado>
            label={t('status')}
            value={estado}
            onChange={setEstado}
            options={vacanteEstados.map((s) => ({ value: s.value, label: t(s.key) }))}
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
