# Las voces propias · cómo se hacen
El autor pidió (27-dic-2026) voces más originales, fieles y reales: un hombre de voz gruesa y tranquila, que genere respeto, y una mujer cálida y serena, que genere admiración. Dos por app. La copia de este documento está en `Libros`.

| Voz | App | Para qué |
|---|---|---|
| **Roble** | Like Music | Presenta la música. Gruesa y tranquila: dice poco, y lo que dice pesa |
| **Media Luz** | Like Music | La noche. Cercana y sin afán |
| **Faro** | Like Book | Narra. Grave, clara y pareja: que se pueda oír una hora |
| **Marea** | Like Book | Narra. Serena, con más aire entre frases |
| **A tu medida** | las dos | La arma la persona con cuatro perillas |

## Cómo se crea una voz virtual
**Lo que casi todos saben:** se graban horas de alguien leyendo y un programa aprende a imitarlo.

**Lo poco conocido:**
1. La máquina no lee letras: lee **sonidos** (fonemas). «Queso» entra como `k e s o`. Casi todo lo que suena mal es un fonema mal puesto, no una mala voz.
2. En los modelos con varias personas, cada voz es una **lista de números** (la nuestra, de 512). Entre dos voces hay infinitas que nadie ha tenido: mezclando se crea una persona que no existe.
3. Lo que da respeto o calma no es solo el tono. Pesan más la **velocidad**, el **silencio** entre frases y qué tan parejo se habla.

## Lo que se escogió
| Camino | Por qué sí o por qué no |
|---|---|
| Clonar a un locutor | ❌ La voz es de esa persona |
| Un servicio por internet | ❌ Cuesta, exige conexión y recibe lo que la persona lee u oye |
| La voz del celular | Se queda de respaldo. Cambia en cada aparato |
| **Un modelo abierto dentro del equipo** | ✅ Gratis, sin internet y privado |

**La base:** el modelo Piper (VITS) en español, entrenado con el Sharvard Corpus (Universidad de Edimburgo, CC BY 3.0) a partir de una base hecha con Hi-Fi TTS (CC BY 4.0). Corre con ONNX Runtime (MIT). Los créditos salen en la app.

**Lo que se le hizo:**
- se cambió la entrada para poder **mezclar** las dos voces del corpus en cualquier proporción, incluso más allá de cada una;
- los pesos se pasaron a enteros de 8 bits: 17 MB, más 2,8 del motor;
- `fonemas.js` lee el español de Colombia: números, siglas, horas y nombres de canciones en inglés;
- `garganta.js` le pone cuerpo al sonido: grave, cercanía, aire y pausas.

## Agregar una voz
Una línea en `RECETAS` (`garganta.js`):

| Letra | Qué mueve |
|---|---|
| `m` | la mezcla: 0 es una de las voces, 1 la otra; se puede pasar un poco |
| `g` | el tamaño de la garganta: menos de 1, más grave |
| `r` | la velocidad: más de 1, más despacio |
| `n`, `w` | cuánto varían el tono y el ritmo |
| `b`, `p`, `t` | graves, presencia y calidez |
| `s` | los silencios |

Los archivos de `voces/` van partidos y con número en el nombre. Si cambian, se sube el número: así nadie se queda con mitad vieja y mitad nueva.

## Comprobado y por comprobar
- ✅ Un programa que transcribe voz entendió casi todo lo dicho: entre 0 y 18 % de errores según la frase.
- ✅ En un computador tarda cerca de un tercio de lo que dura el audio.
- ⏳ Que le gusten a una persona: nadie las ha juzgado con el oído todavía.
- ⏳ La rapidez en un celular. Si no alcanza en seis segundos, habla la voz del sistema.
- ⏳ Más colecciones (acento colombiano, voces de otras edades): fase 5. Solo con grabaciones de licencia abierta y consentidas.
