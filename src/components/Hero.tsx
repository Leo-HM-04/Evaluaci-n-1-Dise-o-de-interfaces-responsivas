import React from 'react';
import { View, ViewStyle, StyleProp } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSettings } from '../contexts/SettingsContext';

// Cabecera con degradado. En alto contraste el degradado es un color sólido (theme.gradient).
export function Hero({
  children,
  style,
  rounded = true,
}: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  rounded?: boolean;
}) {
  const { theme } = useSettings();
  return (
    <LinearGradient
      colors={theme.colors.gradient}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[
        {
          padding: theme.spacing(5),
          borderRadius: rounded ? theme.radius.xl : 0,
          ...theme.shadow(2),
        },
        style,
      ]}
    >
      <View>{children}</View>
    </LinearGradient>
  );
}
