# Publicar

## La web
1. Ya está activa: https://juanfeliperico369-stack.github.io/Like-Music/ (Settings → Pages → Source: **GitHub Actions**).
2. Al unir a `main`, `.github/workflows/publicar.yml` prueba, construye y publica.

## La extensión del navegador
`npm run construir` la deja en `dist/extension.zip`; se baja desde la web, en `#/navegador`. Hoy se instala a mano, con «Modo de desarrollador». Para que se instale con un clic hay que subir ese ZIP a la Chrome Web Store (cuenta del autor, 5 dólares una vez) y a Edge Add-ons (gratis). Al cambiar algo en `extension/`, sube `version` en su `manifest.json`.

## La APK
En una terminal con el SDK de Android 36 y Java 17 o más:
```bash
npm run construir
cd android && LM_LLAVE=/ruta/like-music.p12 LM_CLAVE='…' gradle assembleRelease
```
Queda en `android/app/build/outputs/apk/release/`.

**AAB para Google Play.** Igual, con `gradle bundleRelease`; queda en `android/app/build/outputs/bundle/release/`. Lleva los tres idiomas juntos (`bundle.language` en `build.gradle`): si no, Play deja solo el del celular. Los pasos de la tienda: `docs/LANZAMIENTO-Y-COMUNIDAD.md`.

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

## Encender la entrada con Google (una sola vez, gratis)
Hace falta que la web esté publicada en Pages, porque Google pide las direcciones de la página y de la privacidad.
1. En https://console.cloud.google.com crea un proyecto llamado «Like Music».
2. En «API y servicios», Biblioteca, busca **Google Drive API** y habilítala.
3. En «Google Auth Platform» llena la marca: nombre, correo de ayuda, página `https://juanfeliperico369-stack.github.io/Like-Music/` y privacidad `https://juanfeliperico369-stack.github.io/Like-Music/privacidad.html`. Público: **Externo**.
4. En «Acceso a los datos» agrega solo `https://www.googleapis.com/auth/drive.appdata`. Google lo clasifica como no sensible: no pide la revisión larga.
5. En «Clientes» crea dos, en el mismo proyecto para que compartan la carpeta:
   - **Aplicación web.** Origen: `https://juanfeliperico369-stack.github.io`. Redirección: `https://juanfeliperico369-stack.github.io/Like-Music/`, con la barra final.
   - **Android.** Paquete: `com.likemusic.app`. Huella SHA-1: `6E:44:D6:9A:1B:DD:EE:84:73:49:E3:82:FC:AC:1E:51:83:E4:56:9A`. Al publicar en Google Play, crea otro con la huella que muestra Play en «Integridad de la app».
6. En «Público» toca **Publicar la app**. En modo de prueba Google corta el permiso cada siete días.
7. Copia el identificador del cliente **web** (termina en `.apps.googleusercontent.com`) y ponlo en `CLIENTE_WEB`, en `web/js/cuenta.js`. Es público, no es una llave. El «secreto» que muestra Google no se usa: no lo copies a ninguna parte.
