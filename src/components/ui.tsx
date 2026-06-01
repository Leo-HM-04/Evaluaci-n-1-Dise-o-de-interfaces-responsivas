import React, { useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleProp,
  Switch,
  Text,
  TextInput,
  TextInputProps,
  TextProps,
  TextStyle,
  View,
  ViewStyle,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSettings } from '../contexts/SettingsContext';

type IconName = keyof typeof Ionicons.glyphMap;

// ---------------- Texto accesible (texto escalable + colores del tema) ----------------

type Variant = 'display' | 'title' | 'subtitle' | 'body' | 'label' | 'caption';
const SIZES: Record<Variant, number> = {
  display: 32,
  title: 25,
  subtitle: 18,
  body: 16,
  label: 14,
  caption: 12,
};

interface AppTextProps extends TextProps {
  variant?: Variant;
  color?: string;
  weight?: TextStyle['fontWeight'];
  center?: boolean;
}

export function AppText({
  variant = 'body',
  color,
  weight,
  center,
  style,
  ...rest
}: AppTextProps) {
  const { theme, fontScale } = useSettings();
  const isHeading = variant === 'display' || variant === 'title' || variant === 'subtitle';
  const computed: TextStyle = {
    fontSize: SIZES[variant] * fontScale,
    lineHeight: SIZES[variant] * fontScale * (isHeading ? 1.25 : 1.45),
    color: color ?? theme.colors.text,
    fontWeight: weight ?? (variant === 'display' ? '800' : isHeading ? '700' : '400'),
    letterSpacing: variant === 'display' ? -0.5 : 0,
    textAlign: center ? 'center' : undefined,
  };
  return <Text style={[computed, style]} {...rest} />;
}

// ---------------- Card (con elevación; opcionalmente presionable) ----------------

interface CardProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  onPress?: () => void;
  accessibilityLabel?: string;
  accessibilityHint?: string;
  elevation?: 1 | 2 | 3;
  accentColor?: string; // franja lateral de color (jerarquía visual)
}

export function Card({
  children,
  style,
  onPress,
  accessibilityLabel,
  accessibilityHint,
  elevation = 1,
  accentColor,
}: CardProps) {
  const { theme } = useSettings();
  const base: ViewStyle = {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.lg,
    borderWidth: theme.highContrast ? 1.5 : 1,
    borderColor: theme.colors.border,
    borderLeftWidth: accentColor ? 5 : theme.highContrast ? 1.5 : 1,
    borderLeftColor: accentColor ?? theme.colors.border,
    padding: theme.spacing(4),
    ...theme.shadow(elevation),
  };

  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        accessibilityHint={accessibilityHint}
        style={({ pressed }) => [
          base,
          pressed && { transform: [{ scale: 0.985 }], backgroundColor: theme.colors.surfaceAlt },
          style,
        ]}
      >
        {children}
      </Pressable>
    );
  }
  return <View style={[base, style]}>{children}</View>;
}

// ---------------- Botón accesible ----------------

type BtnVariant = 'primary' | 'secondary' | 'danger' | 'ghost';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: BtnVariant;
  icon?: IconName;
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  size?: 'md' | 'lg';
  accessibilityLabel?: string;
  accessibilityHint?: string;
  style?: StyleProp<ViewStyle>;
}

export function Button({
  title,
  onPress,
  variant = 'primary',
  icon,
  loading,
  disabled,
  fullWidth = true,
  size = 'md',
  accessibilityLabel,
  accessibilityHint,
  style,
}: ButtonProps) {
  const { theme, fontScale } = useSettings();
  const isDisabled = disabled || loading;
  const solid = variant === 'primary' || variant === 'danger';

  const bg =
    variant === 'primary'
      ? theme.colors.primary
      : variant === 'danger'
      ? theme.colors.danger
      : variant === 'secondary'
      ? theme.colors.primarySoft
      : 'transparent';
  const fg =
    variant === 'primary' || variant === 'danger'
      ? theme.colors.primaryText
      : variant === 'secondary'
      ? theme.colors.primary
      : theme.colors.text;
  const borderColor = variant === 'ghost' ? theme.colors.border : bg;

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? title}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: !!isDisabled, busy: !!loading }}
      style={({ pressed }) => [
        {
          minHeight: size === 'lg' ? 56 : 50,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 8,
          paddingHorizontal: theme.spacing(5),
          borderRadius: theme.radius.md,
          backgroundColor: bg,
          borderWidth: variant === 'ghost' ? 1.5 : 0,
          borderColor,
          opacity: isDisabled ? 0.5 : 1,
          alignSelf: fullWidth ? 'stretch' : 'flex-start',
          transform: [{ scale: pressed && !isDisabled ? 0.97 : 1 }],
          ...(solid && !isDisabled ? theme.shadow(2) : {}),
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={fg} />
      ) : (
        <>
          {icon && <Ionicons name={icon} size={(size === 'lg' ? 22 : 20) * fontScale} color={fg} />}
          <Text style={{ color: fg, fontWeight: '700', fontSize: (size === 'lg' ? 17 : 16) * fontScale }}>
            {title}
          </Text>
        </>
      )}
    </Pressable>
  );
}

// ---------------- Botón de ícono ----------------

export function IconButton({
  icon,
  onPress,
  label,
  color,
  size = 22,
  danger,
  soft,
}: {
  icon: IconName;
  onPress: () => void;
  label: string; // etiqueta descriptiva para lectores de pantalla
  color?: string;
  size?: number;
  danger?: boolean;
  soft?: boolean; // fondo tenue circular
}) {
  const { theme, fontScale } = useSettings();
  const tint = color ?? (danger ? theme.colors.danger : theme.colors.text);
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={10}
      style={({ pressed }) => ({
        width: 44,
        height: 44,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: theme.radius.pill,
        backgroundColor: soft
          ? theme.alpha(danger ? theme.colors.danger : theme.colors.primary, pressed ? 0.28 : 0.12)
          : pressed
          ? theme.colors.surfaceAlt
          : 'transparent',
        transform: [{ scale: pressed ? 0.92 : 1 }],
      })}
    >
      <Ionicons name={icon} size={size * fontScale} color={tint} />
    </Pressable>
  );
}

// ---------------- Avatar (iniciales) ----------------

export function Avatar({ name, size = 44, color }: { name: string; size?: number; color?: string }) {
  const { theme, fontScale } = useSettings();
  const initials = name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join('');
  return (
    <View
      accessibilityLabel={name}
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: color ?? theme.colors.primary,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Text style={{ color: theme.colors.primaryText, fontWeight: '800', fontSize: size * 0.4 * fontScale }}>
        {initials}
      </Text>
    </View>
  );
}

// ---------------- Campo de texto con etiqueta, foco e ícono ----------------

interface TextFieldProps extends TextInputProps {
  label: string;
  error?: string;
  required?: boolean;
  hint?: string;
  icon?: IconName;
  rightSlot?: React.ReactNode;
}

export function TextField({
  label,
  error,
  required,
  hint,
  icon,
  rightSlot,
  style,
  onFocus,
  onBlur,
  ...rest
}: TextFieldProps) {
  const { theme, fontScale } = useSettings();
  const [focused, setFocused] = useState(false);
  const borderColor = error ? theme.colors.danger : focused ? theme.colors.primary : theme.colors.border;

  return (
    <View style={{ marginBottom: theme.spacing(4) }}>
      <AppText variant="label" weight="600" style={{ marginBottom: 6 }}>
        {label}
        {required ? <AppText variant="label" color={theme.colors.danger}> *</AppText> : null}
      </AppText>
      <View style={{ justifyContent: 'center' }}>
        {icon ? (
          <View style={{ position: 'absolute', left: 14, zIndex: 1 }}>
            <Ionicons name={icon} size={20 * fontScale} color={focused ? theme.colors.primary : theme.colors.textMuted} />
          </View>
        ) : null}
        <TextInput
          placeholderTextColor={theme.colors.textMuted}
          accessibilityLabel={label}
          accessibilityHint={hint}
          onFocus={(e) => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            onBlur?.(e);
          }}
          style={[
            {
              backgroundColor: theme.colors.surface,
              color: theme.colors.text,
              borderWidth: focused ? 2 : 1.5,
              borderColor,
              borderRadius: theme.radius.md,
              paddingHorizontal: theme.spacing(3.5),
              paddingLeft: icon ? 44 : theme.spacing(3.5),
              paddingRight: rightSlot ? 50 : theme.spacing(3.5),
              paddingVertical: theme.spacing(3.5),
              fontSize: 16 * fontScale,
              minHeight: 52,
            },
            style,
          ]}
          {...rest}
        />
        {rightSlot ? <View style={{ position: 'absolute', right: 4 }}>{rightSlot}</View> : null}
      </View>
      {error ? (
        <View
          accessibilityLiveRegion="polite"
          style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 5 }}
        >
          <Ionicons name="alert-circle" size={14 * fontScale} color={theme.colors.danger} />
          <AppText variant="caption" color={theme.colors.danger}>
            {error}
          </AppText>
        </View>
      ) : null}
    </View>
  );
}

// ---------------- Badge / estado ----------------

export function Badge({ text, color, icon }: { text: string; color: string; icon?: IconName }) {
  const { theme, fontScale } = useSettings();
  return (
    <View
      style={{
        alignSelf: 'flex-start',
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        backgroundColor: theme.alpha(color, theme.dark ? 0.22 : 0.14),
        borderColor: theme.alpha(color, 0.5),
        borderWidth: 1,
        borderRadius: theme.radius.pill,
        paddingHorizontal: 10,
        paddingVertical: 4,
      }}
    >
      {icon ? <Ionicons name={icon} size={12 * fontScale} color={color} /> : null}
      <Text style={{ color, fontSize: 12 * fontScale, fontWeight: '700' }}>{text}</Text>
    </View>
  );
}

// ---------------- Control segmentado (opciones) ----------------

export interface SegOption<T extends string> {
  value: T;
  label: string;
  icon?: IconName;
}

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  label,
}: {
  options: SegOption<T>[];
  value: T;
  onChange: (v: T) => void;
  label?: string;
}) {
  const { theme, fontScale } = useSettings();
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={label} style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <Pressable
            key={opt.value}
            onPress={() => onChange(opt.value)}
            accessibilityRole="radio"
            accessibilityState={{ selected: active }}
            accessibilityLabel={opt.label}
            style={({ pressed }) => ({
              flexDirection: 'row',
              alignItems: 'center',
              gap: 6,
              paddingHorizontal: theme.spacing(3.5),
              paddingVertical: theme.spacing(2.5),
              borderRadius: theme.radius.pill,
              borderWidth: 1.5,
              minHeight: 44,
              borderColor: active ? theme.colors.primary : theme.colors.border,
              backgroundColor: active ? theme.colors.primary : theme.colors.surface,
              transform: [{ scale: pressed ? 0.96 : 1 }],
            })}
          >
            {opt.icon && (
              <Ionicons name={opt.icon} size={16 * fontScale} color={active ? theme.colors.primaryText : theme.colors.text} />
            )}
            <Text style={{ color: active ? theme.colors.primaryText : theme.colors.text, fontWeight: '600', fontSize: 14 * fontScale }}>
              {opt.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

// ---------------- Fila con switch (ajustes) ----------------

export function SwitchRow({
  icon,
  title,
  hint,
  value,
  onValueChange,
}: {
  icon: IconName;
  title: string;
  hint?: string;
  value: boolean;
  onValueChange: (v: boolean) => void;
}) {
  const { theme, fontScale } = useSettings();
  return (
    <Pressable
      onPress={() => onValueChange(!value)}
      accessibilityRole="switch"
      accessibilityLabel={title}
      accessibilityHint={hint}
      accessibilityState={{ checked: value }}
      style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing(3), paddingVertical: theme.spacing(3) }}
    >
      <View
        style={{
          width: 40,
          height: 40,
          borderRadius: theme.radius.md,
          backgroundColor: theme.colors.primarySoft,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Ionicons name={icon} size={20 * fontScale} color={theme.colors.primary} />
      </View>
      <View style={{ flex: 1 }}>
        <AppText variant="body" weight="600">
          {title}
        </AppText>
        {hint ? (
          <AppText variant="caption" color={theme.colors.textMuted}>
            {hint}
          </AppText>
        ) : null}
      </View>
      <Switch
        value={value}
        onValueChange={onValueChange}
        trackColor={{ true: theme.colors.primary, false: theme.colors.border }}
        thumbColor="#FFFFFF"
      />
    </Pressable>
  );
}

// ---------------- Botón flotante (FAB) ----------------

export function Fab({ onPress, label, icon = 'add' }: { onPress: () => void; label: string; icon?: IconName }) {
  const { theme } = useSettings();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => ({
        position: 'absolute',
        right: 20,
        bottom: 24,
        height: 58,
        borderRadius: 29,
        paddingHorizontal: 20,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        justifyContent: 'center',
        backgroundColor: theme.colors.primary,
        transform: [{ scale: pressed ? 0.95 : 1 }],
        ...theme.shadow(3),
      })}
    >
      <Ionicons name={icon} size={26} color={theme.colors.primaryText} />
      <Text style={{ color: theme.colors.primaryText, fontWeight: '800', fontSize: 15 }}>{label}</Text>
    </Pressable>
  );
}

// ---------------- Estado vacío ----------------

export function EmptyState({ icon, title, hint }: { icon: IconName; title: string; hint?: string }) {
  const { theme } = useSettings();
  return (
    <View style={{ alignItems: 'center', paddingVertical: theme.spacing(12), gap: 10 }}>
      <View
        style={{
          width: 96,
          height: 96,
          borderRadius: 48,
          backgroundColor: theme.colors.primarySoft,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Ionicons name={icon} size={48} color={theme.colors.primary} />
      </View>
      <AppText variant="subtitle" center>
        {title}
      </AppText>
      {hint ? (
        <AppText variant="body" color={theme.colors.textMuted} center>
          {hint}
        </AppText>
      ) : null}
    </View>
  );
}
