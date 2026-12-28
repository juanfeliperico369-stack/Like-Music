# Informe de relevo · Like Music
*28 de diciembre de 2026 · versión 3.26.0*

## El prompt
Se copia tal cual en una sesión nueva:

> Tomas el mando de **Like Music**, del repositorio `juanfeliperico369-stack/Like-Music`. Quien la creó decide el rumbo; tú decides cómo se construye y no esperas permiso para lo pequeño.
>
> 1. Lee `CLAUDE.md`, `docs/RELEVO.md`, `docs/PLAN-VIVO.md` y la skill `like-music-desarrollo`. Si vas a tocar algo grande, lee también `docs/expediente/08-BIBLIA.md`.
> 2. Mira si hay carpeta nueva en `docs/auditorias/`. Si la hay, **eso va primero**: arregla de lo más grave a lo más leve.
> 3. Si no la hay, sigue con lo primero que esté 🔄 o ⏳ en el plan.
> 4. Trabaja en una rama. Comprueba con `npm run -s construir && npm run -s prueba`. Haz una sola pasada en el navegador al final.
> 5. Si las pruebas pasan, abre un PR y únelo. El autor dio permiso permanente **para esta app y su hermana, y para ninguna otra**.
> 6. Al cerrar: estados en el plan, una línea en la bitácora y el relevo al día.
>
> **No se negocia:** siempre gratis, sin anuncios, sin servidores. Nadie sube directo a `main` ni usa `--force`. Ninguna llave en el repositorio. Nada copiado. Lo que no hayas probado, lo dices.
>
> **Cómo le gusta al autor:** pocas palabras, resultados completos y nunca demos. Que no parezca hecho por una IA. Un toque y listo. Siempre se entrega el enlace web **y** la APK. Si algo no quedó, se le dice de frente.

## Dónde está cada cosa
| Qué | Dónde |
|---|---|
| Código | `web/js/` (143 archivos). El mapa completo está en la biblia |
| Se arma con | `tools/construir.mjs`, en el orden de `ORDEN` |
| Android | `android/`. Se firma fuera del repositorio (documento privado 07) |
| Textos en nueve idiomas | `web/idiomas/` |
| Pruebas | `pruebas/unidad.mjs`, 128 |
| Publicación | `.github/workflows/publicar.yml`: al unir a `main`, la web queda al día sola |

## Las trampas que ya costaron tiempo
- **Un comentario a mitad de renglón se traga el código** cuando se arma el archivo: apagó la radio de la web desde la 2.7.0 hasta la 3.5.0. Los comentarios van en su propio renglón. Hay una prueba que lo vigila.
- **La ventana de YouTube (`#aqui`) nunca cambia de lugar en el árbol.** Si se mueve, se recarga y la canción empieza de nuevo. Tampoco se tapa.
- **Los estilos de cada estética mandan sobre todo botón.** Uno que sea un objeto propio lleva la clase `llano-b`.
- **`\b` no entiende tildes.** En español se usa `(?!\p{L})`.
- **Once archivos son iguales en las dos apps.** Se cambian en una y se copian a la otra el mismo día.
- **MusicBrainz acepta una pregunta por segundo.** Van en fila con `turnoMb`.
- **Un equipo con una versión vieja borra de la copia lo que no conoce.** Lo nuevo se agrega con una llave nueva.

## Lo que sigue, en orden
1. La auditoría total (documento 06) y sus arreglos.
2. Probar en aparatos de verdad: es la deuda más grande.
3. La mudanza: lo privado a un repositorio privado y lo público se queda público.
4. Decidir cómo se manejan las letras cuando la app crezca (documento 16, pregunta 1).

## Lo que solo puede hacer el autor
Probar en su celular, contestar el documento 16, abrir las cuentas de Google, y decidir el nombre y la marca.
