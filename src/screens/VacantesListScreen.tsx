import React, { useCallback, useMemo, useState } from 'react';
import { Alert, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';

import { Screen } from '../components/Screen';
import { AppText, Badge, Card, EmptyState, Fab, IconButton, TextField } from '../components/ui';
import { useToast } from '../components/Toast';
import { useSettings } from '../contexts/SettingsContext';
import { useResponsive } from '../hooks/useResponsive';
import { vacantesRepo } from '../data/db';
import { Vacante } from '../data/types';
import { tipoEmpleoMeta, vacanteEstadoMeta } from '../data/meta';
import { VacantesStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<VacantesStackParamList, 'VacantesList'>;

export default function VacantesListScreen({ navigation }: Props) {
  const { theme, t } = useSettings();
  const { columns } = useResponsive();
  const toast = useToast();
  const [items, setItems] = useState<Vacante[]>([]);
  const [query, setQuery] = useState('');

  const load = useCallback(async () => {
    setItems(await vacantesRepo.all());
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter((v) => `${v.titulo} ${v.descripcion} ${v.ubicacion}`.toLowerCase().includes(q));
  }, [items, query]);

  function confirmDelete(v: Vacante) {
    Alert.alert(t('confirmDelete'), t('confirmDeleteMsg'), [
      { text: t('cancel'), style: 'cancel' },
      {
        text: t('delete'),
        style: 'destructive',
        onPress: async () => {
          await vacantesRepo.remove(v.id);
          await load();
          toast(t('deleted'), 'success');
        },
      },
    ]);
  }

  function salary(v: Vacante) {
    if (!v.salario_min && !v.salario_max) return null;
    const fmt = (n: string) => (n ? `$${Number(n).toLocaleString()}` : '—');
    return `${fmt(v.salario_min)} - ${fmt(v.salario_max)}`;
  }

  return (
    <>
      <Screen title={t('vacancies')} subtitle={t('vacanciesSubtitle')} onRefresh={load}>
        <TextField label={t('search')} icon="search-outline" value={query} onChangeText={setQuery} placeholder={t('search')} autoCapitalize="none" />

        {filtered.length === 0 ? (
          query ? (
            <EmptyState icon="search-outline" title={t('noResults')} />
          ) : (
            <EmptyState icon="briefcase-outline" title={t('emptyList')} hint={t('emptyListHint')} />
          )
        ) : (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing(3) }}>
            {filtered.map((v) => {
              const meta = vacanteEstadoMeta(v.estado);
              const tipo = tipoEmpleoMeta(v.tipo_empleo);
              const sal = salary(v);
              return (
                <View key={v.id} style={{ width: columns === 1 ? '100%' : `${100 / columns - 1}%`, flexGrow: 1, flexBasis: 280 }}>
                  <Card style={{ gap: theme.spacing(3) }} accentColor={meta.color}>
                    <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: theme.spacing(3) }}>
                      <View style={{ width: 44, height: 44, borderRadius: theme.radius.md, backgroundColor: theme.colors.primarySoft, alignItems: 'center', justifyContent: 'center' }}>
                        <Ionicons name="briefcase" size={22} color={theme.colors.primary} />
                      </View>
                      <View style={{ flex: 1 }}>
                        <AppText variant="body" weight="700" numberOfLines={2}>
                          {v.titulo}
                        </AppText>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 }}>
                          <Ionicons name="location-outline" size={14} color={theme.colors.textMuted} />
                          <AppText variant="caption" color={theme.colors.textMuted}>
                            {v.ubicacion || '—'}
                          </AppText>
                        </View>
                      </View>
                      <Badge text={t(meta.key)} color={meta.color} />
                    </View>

                    {!!v.descripcion && (
                      <AppText variant="caption" color={theme.colors.textMuted} numberOfLines={2}>
                        {v.descripcion}
                      </AppText>
                    )}

                    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderTopWidth: 1, borderTopColor: theme.colors.border, paddingTop: theme.spacing(2) }}>
                      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                          <Ionicons name="time-outline" size={14} color={theme.colors.textMuted} />
                          <AppText variant="caption" color={theme.colors.textMuted}>
                            {t(tipo.key)}
                          </AppText>
                        </View>
                        {sal && (
                          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                            <Ionicons name="cash-outline" size={14} color={theme.colors.textMuted} />
                            <AppText variant="caption" color={theme.colors.textMuted}>
                              {sal}
                            </AppText>
                          </View>
                        )}
                      </View>
                      <View style={{ flexDirection: 'row', gap: 4 }}>
                        <IconButton icon="create-outline" soft label={`${t('edit')} ${v.titulo}`} onPress={() => navigation.navigate('VacanteForm', { id: v.id })} color={theme.colors.primary} />
                        <IconButton icon="trash-outline" soft danger label={`${t('delete')} ${v.titulo}`} onPress={() => confirmDelete(v)} />
                      </View>
                    </View>
                  </Card>
                </View>
              );
            })}
          </View>
        )}
      </Screen>

      <Fab label={t('new')} icon="add" onPress={() => navigation.navigate('VacanteForm', {})} />
    </>
  );
}
