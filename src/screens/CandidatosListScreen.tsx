import React, { useCallback, useMemo, useState } from 'react';
import { Alert, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';

import { Screen } from '../components/Screen';
import { AppText, Avatar, Badge, Card, EmptyState, Fab, IconButton, TextField } from '../components/ui';
import { useToast } from '../components/Toast';
import { useSettings } from '../contexts/SettingsContext';
import { useResponsive } from '../hooks/useResponsive';
import { candidatosRepo } from '../data/db';
import { Candidato } from '../data/types';
import { candidatoEstadoMeta } from '../data/meta';
import { CandidatosStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<CandidatosStackParamList, 'CandidatosList'>;

export default function CandidatosListScreen({ navigation }: Props) {
  const { theme, t } = useSettings();
  const { columns } = useResponsive();
  const toast = useToast();
  const [items, setItems] = useState<Candidato[]>([]);
  const [query, setQuery] = useState('');

  const load = useCallback(async () => {
    setItems(await candidatosRepo.all());
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter((c) =>
      `${c.nombre} ${c.apellido} ${c.correo} ${c.habilidades} ${c.ubicacion}`.toLowerCase().includes(q)
    );
  }, [items, query]);

  function confirmDelete(c: Candidato) {
    Alert.alert(t('confirmDelete'), t('confirmDeleteMsg'), [
      { text: t('cancel'), style: 'cancel' },
      {
        text: t('delete'),
        style: 'destructive',
        onPress: async () => {
          await candidatosRepo.remove(c.id);
          await load();
          toast(t('deleted'), 'success');
        },
      },
    ]);
  }

  return (
    <>
      <Screen title={t('candidates')} subtitle={t('candidatesSubtitle')} onRefresh={load}>
        <TextField label={t('search')} icon="search-outline" value={query} onChangeText={setQuery} placeholder={t('search')} autoCapitalize="none" />

        {filtered.length === 0 ? (
          query ? (
            <EmptyState icon="search-outline" title={t('noResults')} />
          ) : (
            <EmptyState icon="people-outline" title={t('emptyList')} hint={t('emptyListHint')} />
          )
        ) : (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing(3) }}>
            {filtered.map((c) => {
              const meta = candidatoEstadoMeta(c.estado);
              return (
                <View key={c.id} style={{ width: columns === 1 ? '100%' : `${100 / columns - 1}%`, flexGrow: 1, flexBasis: 280 }}>
                  <Card style={{ gap: theme.spacing(3) }} accentColor={meta.color}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing(3) }}>
                      <Avatar name={`${c.nombre} ${c.apellido}`} color={theme.colors.info} />
                      <View style={{ flex: 1 }}>
                        <AppText variant="body" weight="700" numberOfLines={1}>
                          {c.nombre} {c.apellido}
                        </AppText>
                        <AppText variant="caption" color={theme.colors.textMuted} numberOfLines={1}>
                          {c.correo || '—'}
                        </AppText>
                      </View>
                      <Badge text={t(meta.key)} color={meta.color} />
                    </View>

                    {!!c.habilidades && (
                      <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 6 }}>
                        <Ionicons name="ribbon-outline" size={15} color={theme.colors.textMuted} style={{ marginTop: 2 }} />
                        <AppText variant="caption" color={theme.colors.textMuted} numberOfLines={2} style={{ flex: 1 }}>
                          {c.habilidades}
                        </AppText>
                      </View>
                    )}

                    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderTopWidth: 1, borderTopColor: theme.colors.border, paddingTop: theme.spacing(2) }}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                        <Ionicons name="location-outline" size={14} color={theme.colors.textMuted} />
                        <AppText variant="caption" color={theme.colors.textMuted}>
                          {c.ubicacion || '—'}
                        </AppText>
                      </View>
                      <View style={{ flexDirection: 'row', gap: 4 }}>
                        <IconButton icon="create-outline" soft label={`${t('edit')} ${c.nombre}`} onPress={() => navigation.navigate('CandidatoForm', { id: c.id })} color={theme.colors.primary} />
                        <IconButton icon="trash-outline" soft danger label={`${t('delete')} ${c.nombre}`} onPress={() => confirmDelete(c)} />
                      </View>
                    </View>
                  </Card>
                </View>
              );
            })}
          </View>
        )}
      </Screen>

      <Fab label={t('new')} icon="person-add" onPress={() => navigation.navigate('CandidatoForm', {})} />
    </>
  );
}
