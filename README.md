# Kafka Gym

App móvil personal en español para Android e iOS. El perfil, el catálogo, las rutinas y las sesiones se guardan en SQLite en el dispositivo. Las compilaciones con el código incluido funcionan sin conexión.

El catálogo incluye 100 ejercicios iniciales en 12 grupos. Cada ejercicio de una rutina admite entre 1 y 100 series planificadas.

**Desinstalar Kafka Gym o borrar sus datos puede eliminar el perfil, las rutinas y todo el historial local.**

## Ejecutar en desarrollo

Usa Node.js 22 (desde 22.13), 24 (desde 24.3) o 26 en adelante. Después instala las dependencias.

```sh
npm ci
```

- **Android.** Instala Android Studio, JDK 17 y el SDK de Android con la plataforma 37. Inicia un emulador o conecta un teléfono con depuración USB. Ejecuta `npm run android`.
- **iOS.** En macOS, instala Xcode 26.4 o superior, un simulador y CocoaPods. Abre el simulador y ejecuta `npm run ios`. Para un iPhone físico, usa `npm run ios -- --device` y configura la firma de desarrollo en Xcode si te lo solicita.

Si usas Android Studio en macOS y tienes varios JDK, selecciona Java 17 antes de compilar:

```sh
export JAVA_HOME=$(/usr/libexec/java_home -v 17)
export ANDROID_HOME="$HOME/Library/Android/sdk"
export PATH="$ANDROID_HOME/platform-tools:$PATH"
```

Los scripts `npm run android` y `npm run ios` generan los proyectos nativos y usan Metro durante el desarrollo. El proyecto usa Expo SDK 58.

## Compilar para probar sin conexión

```sh
npm run android -- --variant release --no-bundler
npm run ios -- --configuration Release --no-bundler
```

Cada compilación incluye el código y el catálogo. Una vez instalada, puede iniciarse con Metro apagado y el dispositivo sin conexión.

## Verificación

```sh
npm run typecheck
npm test
npx expo export --platform android --platform ios
```

Las pruebas automatizadas abren una base SQLite en disco, guardan datos y vuelven a abrir el archivo para verificar la sesión activa y el historial. Para repetir el flujo en la app:

1. En **Perfil**, guarda 72,5 kg y 178 cm. Ambos campos admiten quedar vacíos.
2. En **Mi rutina**, pulsa **Agregar rutina semanal** y nombra el plan. En el editor, selecciona **Lunes** y agrega press de banca y press militar desde el catálogo. Selecciona **Miércoles** y agrega sentadilla. Ajusta series y repeticiones y guarda. También puedes crear planes con nombres distintos para cada día.
3. En **Rutinas**, selecciona el lunes y pulsa **Entrenar** en el plan que quieras usar. Toca un ejercicio en la cuadrícula y escribe las repeticiones y una carga de 42,5 kg. En otras series, prueba **Sin carga externa** y 0 kg. Deja una serie pendiente.
4. Cierra por completo la app. Ábrela, pulsa **Retomar entrenamiento**, comprueba los valores y finaliza. En **Rutinas**, selecciona la fecha real de la sesión y abre su detalle para consultar los valores de cada serie. **Historial** reúne las sesiones de todas las fechas.
5. Repite con una rutina **Sin asignar días**. Después cambia el nombre de la rutina, reordena o quita ejercicios y cambia las metas. Desde **Mi rutina**, abre el catálogo de ejercicios y renombra uno de ellos. Verifica que la sesión guardada conserva los nombres, el orden y las metas anteriores. Una sesión nueva debe usar los datos actualizados.
