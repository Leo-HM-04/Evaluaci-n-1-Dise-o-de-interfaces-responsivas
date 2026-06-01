import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { Animated, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useSettings } from '../contexts/SettingsContext';

type ToastType = 'success' | 'error' | 'info';
interface ToastData {
  message: string;
  type: ToastType;
}

const ToastContext = createContext<(message: string, type?: ToastType) => void>(() => {});

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const { theme, fontScale } = useSettings();
  const [toast, setToast] = useState<ToastData | null>(null);
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(20)).current;
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const show = useCallback(
    (message: string, type: ToastType = 'success') => {
      if (hideTimer.current) clearTimeout(hideTimer.current);
      setToast({ message, type });
      Animated.parallel([
        Animated.timing(opacity, { toValue: 1, duration: 200, useNativeDriver: true }),
        Animated.spring(translateY, { toValue: 0, useNativeDriver: true }),
      ]).start();
      hideTimer.current = setTimeout(() => {
        Animated.parallel([
          Animated.timing(opacity, { toValue: 0, duration: 200, useNativeDriver: true }),
          Animated.timing(translateY, { toValue: 20, duration: 200, useNativeDriver: true }),
        ]).start(() => setToast(null));
      }, 2600);
    },
    [opacity, translateY]
  );

  useEffect(() => () => {
    if (hideTimer.current) clearTimeout(hideTimer.current);
  }, []);

  const color =
    toast?.type === 'error'
      ? theme.colors.danger
      : toast?.type === 'info'
      ? theme.colors.info
      : theme.colors.success;
  const iconName =
    toast?.type === 'error' ? 'alert-circle' : toast?.type === 'info' ? 'information-circle' : 'checkmark-circle';

  return (
    <ToastContext.Provider value={show}>
      {children}
      {toast ? (
        <SafeAreaView
          pointerEvents="none"
          style={{ position: 'absolute', left: 0, right: 0, bottom: 0 }}
          edges={['bottom']}
        >
          <Animated.View
            accessibilityLiveRegion="polite"
            accessible
            accessibilityLabel={toast.message}
            style={{
              opacity,
              transform: [{ translateY }],
              marginHorizontal: 16,
              marginBottom: 78,
              flexDirection: 'row',
              alignItems: 'center',
              gap: 10,
              backgroundColor: theme.colors.surface,
              borderRadius: theme.radius.md,
              borderWidth: 1,
              borderLeftWidth: 5,
              borderColor: theme.colors.border,
              borderLeftColor: color,
              paddingVertical: 14,
              paddingHorizontal: 16,
              ...theme.shadow(3),
            }}
          >
            <Ionicons name={iconName as any} size={22 * fontScale} color={color} />
            <Text style={{ flex: 1, color: theme.colors.text, fontWeight: '600', fontSize: 14 * fontScale }}>
              {toast.message}
            </Text>
          </Animated.View>
        </SafeAreaView>
      ) : null}
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}
