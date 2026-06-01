# NextHire — App móvil de Reclutamiento (React Native + Expo)

Prototipo de interfaz móvil **responsiva, usable y accesible** para un sistema de
reclutamiento. Hecho con **React Native (Expo + TypeScript)**. La app es **autónoma**:
guarda los datos en el propio dispositivo (AsyncStorage), por lo que el **APK funciona
sin servidor** en cualquier teléfono o tablet.

> El backend en Django de los compañeros se conserva en la carpeta superior del repositorio
> (`app/`, `config/`, `manage.py`) como referencia/documentación del modelo de datos. La app
> móvil replica ese modelo (Usuario, Candidato, Vacante) de forma local.

---

## 1. Cómo ejecutar en desarrollo

Requisitos: Node 18+ y la app **Expo Go** en tu celular (Play Store).

```bash
cd nexthire-mobile
npm install
npx expo start
```

Escanea el QR con **Expo Go** (Android) o con la cámara (iOS). También puedes pulsar `a`
en la terminal para abrir un emulador Android si lo tienes instalado.

### Credenciales de demostración

| Rol           | Correo                     | Contraseña |
|---------------|----------------------------|------------|
| Administrador | `admin@nexthire.com`       | `123456`   |
| Reclutador    | `reclutador@nexthire.com`  | `123456`   |

También puedes usar los botones de **Acceso rápido** en el login, o **registrar** una cuenta nueva.

---

## 2. Cómo generar el APK (para entregar al profesor)

Usamos **EAS Build** (servicio de Expo en la nube), así no necesitas instalar Android Studio.

```bash
# 1. Instala la CLI (una sola vez)
npm install -g eas-cli

# 2. Inicia sesión con tu cuenta de Expo (gratis: https://expo.dev/signup)
eas login

# 3. Genera el APK (perfil "preview" -> archivo .apk)
eas build --platform android --profile preview
```

Al terminar, EAS te da un **enlace para descargar el `.apk`**. Ese archivo es el que se
instala en cualquier Android y el que entregas. El perfil `preview` ya está configurado en
[eas.json](eas.json) para producir `.apk` (no `.aab`).

> Alternativa local (requiere Android Studio + JDK): `npx expo run:android --variant release`.

---

## 3. Cómo cumple los requisitos del examen

### Diseño responsivo
- Hook central [`useResponsive`](src/hooks/useResponsive.ts): detecta tamaño y **orientación**.
- En **tablets/horizontal** el contenido se centra con ancho máximo y las listas pasan a
  **2–3 columnas**; en smartphone son 1 columna. Las tarjetas de estadísticas se reacomodan.
- **Login/Registro adaptativos**: en pantalla ancha (tablet/horizontal) se parten en **dos
  columnas** (panel de marca + formulario); en móvil se apilan. Los campos del registro pasan
  de 1 a 2 columnas según el ancho.
- `app.json` usa `"orientation": "default"` para soportar **vertical y horizontal**.
- Padding y tipografía se ajustan al tamaño; todo usa Flexbox + `useWindowDimensions`, sin
  tamaños fijos en píxeles.

### Usabilidad y experiencia de usuario (UX/UI)
- Navegación por **pestañas inferiores** (Inicio, Vacantes, Candidatos, Perfil): siempre visible e intuitiva.
- **Sistema de diseño coherente**: cabeceras con degradado, tarjetas con elevación, jerarquía
  tipográfica clara, color de acento y franjas de color por estado.
- **Microinteracciones**: realimentación de pulsado (escala), estados de foco en los campos,
  indicadores de carga.
- **Feedback no intrusivo (toasts)** al guardar/eliminar, **deslizar para refrescar** en las
  listas, búsqueda instantánea y **estados vacíos** con guía.
- Botón flotante **(+)** para crear y confirmación antes de borrar.
- Objetivos táctiles cómodos (mín. 44–56px).

### Accesibilidad (se incluyen **6** aspectos, el examen pide 3)
1. **Colores adecuados** — temas claro/oscuro y **modo de alto contraste** dedicado ([theme.ts](src/theme/theme.ts)).
2. **Compatibilidad con lectores de pantalla** — `accessibilityRole`, `accessibilityState`,
   `accessibilityLiveRegion` en botones, switches, encabezados y errores.
3. **Texto escalable** — control de tamaño de fuente (Pequeño/Normal/Grande/Muy grande) que
   afecta a toda la app, con **vista previa en vivo**.
4. **Íconos comprensibles** — íconos de Ionicons siempre acompañados de texto/etiqueta.
5. **Etiquetas descriptivas** — `accessibilityLabel`/`accessibilityHint` en todos los controles,
   incluidos los de solo ícono (editar/eliminar/mostrar contraseña).
6. **Idioma seleccionable** (Español/Inglés) para mayor comprensión.

### Apartados solicitados
1. **Login multi-acceso** — correo+contraseña, accesos rápidos por rol y enlace a registro ([LoginScreen](src/screens/LoginScreen.tsx)).
2. **Registro de usuarios** — formulario validado con selección de rol ([RegisterScreen](src/screens/RegisterScreen.tsx)).
3. **Pantalla principal** — métricas, accesos rápidos y listas recientes ([DashboardScreen](src/screens/DashboardScreen.tsx)).
4. **Registros (CRUDs)** — Candidatos y Vacantes con Crear/Leer/Actualizar/Eliminar y búsqueda
   ([Candidatos](src/screens/CandidatosListScreen.tsx) · [Vacantes](src/screens/VacantesListScreen.tsx)).
5. **Perfil + configuración de accesibilidad** — datos del usuario activo y panel de ajustes
   ([Profile](src/screens/ProfileScreen.tsx) · [Settings](src/screens/SettingsScreen.tsx)).

---

## 4. Estructura del proyecto

```
nexthire-mobile/
├─ App.tsx                 # Providers + barra de estado
├─ app.json / eas.json     # Config Expo y perfiles de build (APK)
└─ src/
   ├─ theme/theme.ts       # Colores, modo oscuro y alto contraste
   ├─ i18n/translations.ts # Textos ES/EN
   ├─ contexts/            # SettingsContext (accesibilidad) y AuthContext
   ├─ data/                # "BD" local (AsyncStorage), tipos y seed
   ├─ hooks/useResponsive  # Lógica responsiva
   ├─ components/          # UI accesible reutilizable (Button, TextField, etc.)
   ├─ navigation/          # Stacks de auth + tabs de la app
   └─ screens/             # Pantallas (login, registro, dashboard, CRUDs, perfil, ajustes)
```
