import { useWindowDimensions } from 'react-native';

// Hook central de DISEÑO RESPONSIVO.
// Detecta tamaño de dispositivo y orientación para adaptar la interfaz.
export function useResponsive() {
  const { width, height } = useWindowDimensions();
  const shortest = Math.min(width, height);

  const isTablet = shortest >= 600;
  const isLandscape = width > height;

  // Pantalla ancha: permite layouts de dos columnas (p. ej. login partido).
  const isWide = width >= 820;

  // Ancho máximo del contenido: en tablet/horizontal centramos para no estirar líneas.
  const contentMaxWidth = isWide ? 980 : isTablet ? 760 : 560;

  // Columnas para las listas tipo tarjeta.
  let columns = 1;
  if (width >= 1100) columns = 3;
  else if (width >= 680) columns = 2;

  // Columnas para tarjetas de estadísticas del dashboard.
  const statColumns = width >= 680 ? 4 : 2;

  return { width, height, isTablet, isLandscape, isWide, contentMaxWidth, columns, statColumns };
}
