import React from 'react';
import { View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';

import { Screen } from '../components/Screen';
import { AppText, Card, SegmentedControl, SwitchRow } from '../components/ui';
import { FontScaleKey, useSettings } from '../contexts/SettingsContext';
import { Lang } from '../i18n/translations';
import { PerfilStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<PerfilStackParamList, 'Settings'>;

export default function SettingsScreen({ navigation }: Props) {
  const {
    theme,
    t,
    darkMode,
    followSystemTheme,
    highContrast,
    fontScaleKey,
    lang,
    setDarkMode,
    setHighContrast,
    setFontScaleKey,
    setLang,
  } = useSettings();

  // Si seguimos el tema del sistema, el switch refleja el estado efectivo actual.
  const darkValue = followSystemTheme ? theme.dark : darkMode;

  return (
    <Screen
      title={t('accessibility')}
      subtitle={t('accessibilitySubtitle')}
      onBack={() => navigation.goBack()}
    >
      {/* Apariencia */}
      <AppText variant="subtitle" style={{ marginBottom: theme.spacing(2) }}>
        {t('appearance')}
      </AppText>
      <Card style={{ marginBottom: theme.spacing(4) }}>
        <SwitchRow
          icon="moon-outline"
          title={t('darkMode')}
          hint={t('darkModeHint')}
          value={darkValue}
          onValueChange={setDarkMode}
        />
        <View style={{ height: 1, backgroundColor: theme.colors.border }} />
        <SwitchRow
          icon="contrast-outline"
          title={t('highContrast')}
          hint={t('highContrastHint')}
          value={highContrast}
          onValueChange={setHighContrast}
        />
      </Card>

      {/* Tamaño de texto */}
      <AppText variant="subtitle" style={{ marginBottom: theme.spacing(2) }}>
        {t('textSize')}
      </AppText>
      <Card style={{ marginBottom: theme.spacing(4), gap: theme.spacing(3) }}>
        <AppText variant="caption" color={theme.colors.textMuted}>
          {t('textSizeHint')}
        </AppText>
        <SegmentedControl<FontScaleKey>
          label={t('textSize')}
          value={fontScaleKey}
          onChange={setFontScaleKey}
          options={[
            { value: 'small', label: t('small') },
            { value: 'normal', label: t('normal') },
            { value: 'large', label: t('large') },
            { value: 'xlarge', label: t('extraLarge') },
          ]}
        />
      </Card>

      {/* Idioma */}
      <AppText variant="subtitle" style={{ marginBottom: theme.spacing(2) }}>
        {t('language')}
      </AppText>
      <Card style={{ marginBottom: theme.spacing(4), gap: theme.spacing(3) }}>
        <AppText variant="caption" color={theme.colors.textMuted}>
          {t('languageHint')}
        </AppText>
        <SegmentedControl<Lang>
          label={t('language')}
          value={lang}
          onChange={setLang}
          options={[
            { value: 'es', label: t('spanish') },
            { value: 'en', label: t('english') },
          ]}
        />
      </Card>

      {/* Vista previa en vivo */}
      <AppText variant="subtitle" style={{ marginBottom: theme.spacing(2) }}>
        {t('preview')}
      </AppText>
      <Card style={{ gap: theme.spacing(2), alignItems: 'flex-start' }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing(2) }}>
          <Ionicons name="sparkles" size={22} color={theme.colors.primary} />
          <AppText variant="title">{t('appName')}</AppText>
        </View>
        <AppText variant="body">{t('previewText')}</AppText>
        <AppText variant="caption" color={theme.colors.textMuted}>
          {t('appTagline')}
        </AppText>
      </Card>
    </Screen>
  );
}
