# Publicar

## La web
1. En GitHub: Settings → Pages → Source: **GitHub Actions** (una sola vez).
2. Al unir a `main`, `.github/workflows/publicar.yml` prueba, construye y publica.

## La APK
En una terminal con el SDK de Android 35 y Java 17 o más:
```bash
npm run construir
cd android && LM_LLAVE=/ruta/like-music.p12 LM_CLAVE='…' gradle assembleRelease
```
Queda en `android/app/build/outputs/apk/release/`.

**La llave.** El autor tiene `like-music.p12` y su clave. Si se pierde, las APK nuevas no se podrán instalar encima y habrá que desinstalar, con lo que se borran las escuchas del celular (salvo una copia guardada).

**Para que GitHub la arme sola:** Settings → Secrets and variables → Actions:
- `LM_LLAVE_B64`: el resultado de `base64 -w0 like-music.p12`;
- `LM_CLAVE`: la clave.

Sin esos secretos el flujo no publica ninguna APK. Para una versión nueva se sube `version` en `package.json`; de ahí salen el nombre y el número de Android.
