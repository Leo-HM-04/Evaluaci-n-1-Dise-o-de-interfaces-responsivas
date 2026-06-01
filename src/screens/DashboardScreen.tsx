import React, { useCallback, useState } from 'react';
import { View, Pressable } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';

import { Screen } from '../components/Screen';
import { Hero } from '../components/Hero';
import { AppText, Badge, Button, Card } from '../components/ui';
import { useSettings } from '../contexts/SettingsContext';
import { useAuth } from '../contexts/AuthContext';
import { useResponsive } from '../hooks/useResponsive';
import { candidatosRepo, vacantesRepo } from '../data/db';
import { Candidato, Vacante } from '../data/types';
import { candidatoEstadoMeta, vacanteEstadoMeta } from '../data/meta';
import { TabsParamList } from '../navigation/types';

type Props = BottomTabScreenProps<TabsParamList, 'HomeTab'>;

export default function DashboardScreen({ navigation }: Props) {
  const { theme, t } = useSettings();
  const { user } = useAuth();
  const { statColumns } = useResponsive();

  const [candidatos, setCandidatos] = useState<Candidato[]>([]);
  const [vacantes, setVacantes] = useState<Vacante[]>([]);

  const load = useCallback(async () => {
    const [c, v] = await Promise.all([candidatosRepo.all(), vacantesRepo.all()]);
    setCandidatos(c);
    setVacantes(v);
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  const stats = [
    { label: t('openVacancies'), value: vacantes.filter((v) => v.estado === 'abierta').length, icon: 'briefcase' as const, color: theme.colors.primary },
    { label: t('totalCandidates'), value: candidatos.length, icon: 'people' as const, color: theme.colors.info },
    { label: t('inInterview'), value: candidatos.filter((c) => c.estado === 'entrevista').length, icon: 'chatbubbles' as const, color: theme.colors.accent },
    { label: t('hired'), value: candidatos.filter((c) => c.estado === 'aceptado').length, icon: 'checkmark-circle' as const, color: theme.colors.success },
  ];

  const hero = (
    <Hero>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <View style={{ flex: 1 }}>
          <AppText variant="body" color={theme.alpha('#FFFFFF', 0.85)}>
            {t('welcome')},
          </AppText>
          <AppText variant="display" color="#FFFFFF" numberOfLines={1}>
            {user?.nombre} 👋
          </AppText>
          <AppText variant="caption" color={theme.alpha('#FFFFFF', 0.85)} style={{ marginTop: 4 }}>
            {t('dashboardSubtitle')}
          </AppText>
        </View>
        <View
          style={{
            paddingHorizontal: 12,
            paddingVertical: 6,
            borderRadius: theme.radius.pill,
            backgroundColor: theme.alpha('#FFFFFF', 0.2),
          }}
        >
          <AppText variant="caption" weight="700" color="#FFFFFF">
            {user?.rol === 'admin' ? t('roleAdmin') : t('roleRecruiter')}
          </AppText>
        </View>
      </View>
    </Hero>
  );

  return (
    <Screen hero={hero} onRefresh={load}>
      {/* Tarjetas de estadísticas: cuadrícula responsiva */}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing(3), marginBottom: theme.spacing(5) }}>
        {stats.map((s) => (
          <View key={s.label} style={{ width: `${100 / statColumns}%`, flexGrow: 1, flexBasis: 150 }}>
            <Card style={{ gap: 8 }} accentColor={s.color}>
              <View
                style={{
                  width: 42,
                  height: 42,
                  borderRadius: theme.radius.md,
                  backgroundColor: theme.alpha(s.color, theme.dark ? 0.22 : 0.14),
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Ionicons name={s.icon} size={24} color={s.color} />
              </View>
              <AppText variant="display" weight="800" accessibilityLabel={`${s.value} ${s.label}`}>
                {s.value}
              </AppText>
              <AppText variant="caption" color={theme.colors.textMuted}>
                {s.label}
              </AppText>
            </Card>
          </View>
        ))}
      </View>

      {/* Acciones rápidas */}
      <AppText variant="subtitle" style={{ marginBottom: theme.spacing(3) }}>
        {t('quickActions')}
      </AppText>
      <View style={{ flexDirection: 'row', gap: theme.spacing(3), marginBottom: theme.spacing(5) }}>
        <View style={{ flex: 1 }}>
          <Button title={t('addVacancy')} icon="add-circle-outline" onPress={() => navigation.navigate('VacantesTab', { screen: 'VacanteForm', params: {} })} />
        </View>
        <View style={{ flex: 1 }}>
          <Button title={t('addCandidate')} icon="person-add-outline" variant="secondary" onPress={() => navigation.navigate('CandidatosTab', { screen: 'CandidatoForm', params: {} })} />
        </View>
      </View>

      {/* Vacantes recientes */}
      <SectionHeader title={t('recentVacancies')} actionLabel={t('viewAll')} onAction={() => navigation.navigate('VacantesTab', { screen: 'VacantesList' })} />
      <View style={{ gap: theme.spacing(2), marginBottom: theme.spacing(5) }}>
        {vacantes.slice(0, 3).map((v) => {
          const meta = vacanteEstadoMeta(v.estado);
          return (
            <Card
              key={v.id}
              onPress={() => navigation.navigate('VacantesTab', { screen: 'VacanteForm', params: { id: v.id } })}
              accessibilityLabel={v.titulo}
              accessibilityHint={t('edit')}
              style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing(3) }}
            >
              <View style={{ width: 40, height: 40, borderRadius: theme.radius.md, backgroundColor: theme.colors.primarySoft, alignItems: 'center', justifyContent: 'center' }}>
                <Ionicons name="briefcase-outline" size={22} color={theme.colors.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <AppText variant="body" weight="700" numberOfLines={1}>
                  {v.titulo}
                </AppText>
                <AppText variant="caption" color={theme.colors.textMuted} numberOfLines={1}>
                  {v.ubicacion}
                </AppText>
              </View>
              <Badge text={t(meta.key)} color={meta.color} />
            </Card>
          );
        })}
      </View>

      {/* Candidatos recientes */}
      <SectionHeader title={t('recentCandidates')} actionLabel={t('viewAll')} onAction={() => navigation.navigate('CandidatosTab', { screen: 'CandidatosList' })} />
      <View style={{ gap: theme.spacing(2) }}>
        {candidatos.slice(0, 3).map((c) => {
          const meta = candidatoEstadoMeta(c.estado);
          return (
            <Card
              key={c.id}
              onPress={() => navigation.navigate('CandidatosTab', { screen: 'CandidatoForm', params: { id: c.id } })}
              accessibilityLabel={`${c.nombre} ${c.apellido}`}
              accessibilityHint={t('edit')}
              style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing(3) }}
            >
              <View style={{ width: 40, height: 40, borderRadius: theme.radius.md, backgroundColor: theme.alpha(theme.colors.info, 0.14), alignItems: 'center', justifyContent: 'center' }}>
                <Ionicons name="person-outline" size={22} color={theme.colors.info} />
              </View>
              <View style={{ flex: 1 }}>
                <AppText variant="body" weight="700" numberOfLines={1}>
                  {c.nombre} {c.apellido}
                </AppText>
                <AppText variant="caption" color={theme.colors.textMuted} numberOfLines={1}>
                  {c.habilidades || c.correo}
                </AppText>
              </View>
              <Badge text={t(meta.key)} color={meta.color} />
            </Card>
          );
        })}
      </View>
    </Screen>
  );
}

function SectionHeader({ title, actionLabel, onAction }: { title: string; actionLabel: string; onAction: () => void }) {
  const { theme } = useSettings();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: theme.spacing(3) }}>
      <AppText variant="subtitle">{title}</AppText>
      <Pressable onPress={onAction} accessibilityRole="button" accessibilityLabel={actionLabel} hitSlop={8} style={{ flexDirection: 'row', alignItems: 'center', gap: 2 }}>
        <AppText variant="label" weight="700" color={theme.colors.primary}>
          {actionLabel}
        </AppText>
        <Ionicons name="chevron-forward" size={16} color={theme.colors.primary} />
      </Pressable>
    </View>
  );
}
