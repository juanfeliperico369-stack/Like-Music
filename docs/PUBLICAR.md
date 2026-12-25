# Publicar

## La web
1. En GitHub: Settings → Pages → Source: **GitHub Actions** (una sola vez).
2. Al unir a `main`, `.github/workflows/publicar.yml` prueba, construye y publica.

## La APK
En una terminal con el SDK de Android 36 y Java 17 o más:
```bash
npm run construir
cd android && LM_LLAVE=/ruta/like-music.p12 LM_CLAVE='…' gradle assembleRelease
```
Queda en `android/app/build/outputs/apk/release/`.

**APK de prueba (sin llave).** `gradle assembleDebug` arma «Like Music prueba», que se instala al lado de la oficial con sus propios datos. Si otra máquina arma la siguiente, hay que desinstalar la de prueba primero: guarda antes una copia desde Puentes.

**La llave.** El autor tiene `like-music.p12` y su clave. Si se pierde, las APK nuevas no se podrán instalar encima y habrá que desinstalar, con lo que se borran las escuchas del celular (salvo una copia guardada).

**Para que GitHub la arme sola:** Settings → Secrets and variables → Actions:
- `LM_LLAVE_B64`: el resultado de `base64 -w0 like-music.p12`;
- `LM_CLAVE`: la clave.

Sin esos secretos el flujo no publica ninguna APK. Para una versión nueva se sube `version` en `package.json`; de ahí salen el nombre y el número de Android.

## Privacidad (Google Play la pide)
`npm run construir` deja la página en `dist/privacidad.html`; con Pages activo queda en `…/Like-Music/privacidad.html`, y ese es el enlace que va en Play Console. El texto se cambia en `web/js/privacidad.js`. Falta que el autor escoja un correo público de contacto.

## La base de canciones se renueva sola
Con el PR en `main` y Pages activo, cada lunes el flujo corre `tools/base.mjs` y publica `base.json` con la web. Las apps ya instaladas la bajan una vez por semana. No hace commits. Si Wikidata no contesta, sale la que está en el repositorio. GitHub apaga los flujos programados cuando un repositorio público pasa 60 días sin cambios: se vuelven a encender en Actions.
