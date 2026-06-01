import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  RefreshControl,
  ScrollView,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSettings } from '../contexts/SettingsContext';
import { useResponsive } from '../hooks/useResponsive';
import { AppText, IconButton } from './ui';

interface ScreenProps {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
  right?: React.ReactNode;
  onBack?: () => void;
  scroll?: boolean;
  hero?: React.ReactNode; // cabecera a todo el ancho (p. ej. degradado)
  onRefresh?: () => void | Promise<void>; // habilita "deslizar para refrescar"
}

// Contenedor base de cada pantalla.
// Aplica área segura, encabezado accesible y centra el contenido en tablets (responsivo).
export function Screen({
  children,
  title,
  subtitle,
  right,
  onBack,
  scroll = true,
  hero,
  onRefresh,
}: ScreenProps) {
  const { theme } = useSettings();
  const { contentMaxWidth, isTablet } = useResponsive();
  const [refreshing, setRefreshing] = useState(false);
  const pad = theme.spacing(isTablet ? 6 : 4);

  async function handleRefresh() {
    if (!onRefresh) return;
    setRefreshing(true);
    try {
      await onRefresh();
    } finally {
      setRefreshing(false);
    }
  }

  const header = title ? (
    <View
      accessibilityRole="header"
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: theme.spacing(1),
        marginBottom: theme.spacing(4),
      }}
    >
      {onBack && <IconButton icon="arrow-back" label="Volver" onPress={onBack} />}
      <View style={{ flex: 1 }}>
        <AppText variant="title" accessibilityRole="header">
          {title}
        </AppText>
        {subtitle ? (
          <AppText variant="body" color={theme.colors.textMuted}>
            {subtitle}
          </AppText>
        ) : null}
      </View>
      {right}
    </View>
  ) : null;

  const inner = (
    <View
      style={{
        width: '100%',
        maxWidth: contentMaxWidth,
        alignSelf: 'center',
        flex: scroll ? undefined : 1,
      }}
    >
      {hero ? <View style={{ marginBottom: theme.spacing(4) }}>{hero}</View> : null}
      {header}
      {children}
    </View>
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.colors.bg }} edges={['top', 'left', 'right']}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        {scroll ? (
          <ScrollView
            contentContainerStyle={{ padding: pad, paddingBottom: theme.spacing(24) }}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            refreshControl={
              onRefresh ? (
                <RefreshControl
                  refreshing={refreshing}
                  onRefresh={handleRefresh}
                  tintColor={theme.colors.primary}
                  colors={[theme.colors.primary]}
                />
              ) : undefined
            }
          >
            {inner}
          </ScrollView>
        ) : (
          <View style={{ flex: 1, padding: pad }}>{inner}</View>
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
