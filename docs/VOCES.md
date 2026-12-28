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

## Cómo lo hicieron los demás
Investigado el 27-dic-2026, porque el autor pidió aprender de ChatGPT, de Claude y de otros.

| Quién | Cómo | Qué tomamos |
|---|---|---|
| **ChatGPT** | [OpenAI cuenta](https://openai.com/index/how-the-voices-for-chatgpt-were-chosen/) que hizo un casting de cinco meses: más de 400 actores, 14 finalistas, 5 voces. Buscaban una voz «sin época» y que diera confianza | El criterio: escoger por confianza y calidez, no por efecto |
| **Claude** | Según [Simon Willison](https://simonwillison.net/2025/May/31/using-voice-mode-on-claude-mobile-apps) y [The Decoder](https://the-decoder.com/anthropics-claude-uses-elevenlabs-technology-for-speech-features-rather-than-an-in-house-model/), usa la tecnología de ElevenLabs, un servicio por internet | Voces fijas y propias, para no imitar a nadie |
| **Abiertos** | Se midieron aquí Supertonic 3 (398 MB), Kitten TTS 2 Mini (83 MB) y Nano en español (17 MB) | El Nano: pesa como el anterior y se queda en el equipo |

ChatGPT y Claude generan la voz en servidores grandes. Aquí cabe en 19 MB, sin internet: no va a sonar idéntica, pero ya no se parece a la de antes.

## Lo que se escogió
| Camino | Por qué sí o por qué no |
|---|---|
| Clonar a un locutor | ❌ La voz es de esa persona |
| Un servicio por internet | ❌ Cuesta, exige conexión y recibe lo que la persona lee u oye |
| La voz del celular | Se queda de respaldo. Cambia en cada aparato |
| **Un modelo abierto dentro del equipo** | ✅ Gratis, sin internet y privado |

**La base (desde la 3.9.0):** Kitten TTS 2 Nano en español, de KittenML (Apache 2.0), con ONNX Runtime (MIT). La anterior era Piper con el Sharvard Corpus.

**Lo que se le hizo:**
- **timbre y melodía por separado:** el modelo trae cuatro identidades y cada una son 256 números; los primeros 128 son el timbre y los otros la manera de entonar. Cada voz nuestra toma el timbre de unas y la melodía de otras: por eso no es de nadie;
- **frases que se hablan juntas:** las cortas ya no se generan una por una, que era lo que hacía sonar a lista;
- **siente la canción** (`animada`): encendida, más viva; triste, más despacio;
- **la palabra exacta:** el modelo dice cuánto dura cada sonido, y así se marca la palabra que va;
- `fonemas.js` lee el español de Colombia; `garganta.js` pone cuerpo, nivel parejo y pausas que no son todas iguales. Antes la pule: quita el retumbe, contiene las eses (solo mientras duran) y acerca las palabras flojas.

**Medido con las mismas cinco frases** (UTMOS, un programa que imita la nota de naturalidad que pondría una persona, de 1 a 5; las de antes, con una frase):

| Voz | Antes | Ahora | Melodía antes → ahora (semitonos) |
|---|---|---|---|
| Roble | 2,7 | 3,8 | 2,6 → 3,2 |
| Media Luz | 3,6 | 4,1 | 2,4 → 4,2 |
| Faro | 2,7 | 3,8 | 2,0 → 3,4 |
| Marea | 3,5 | 4,1 | 2,6 → 3,3 |

La nota no reemplaza al oído: el autor prefería a Roble, que era de los peores según el programa.

## Agregar una voz
Una línea en `RECETAS` (`garganta.js`):

| Letra | Qué mueve |
|---|---|
| `ti` | de quién es el timbre: cuánto de cada identidad (clara, viva, honda, firme); suma 1 |
| `me` | de quién es la melodía, igual; suma 1. «Viva» es la que más sube y baja |
| `g` | el tamaño de la garganta: menos de 1, más grave |
| `r` | el paso: menos de 1, más despacio |
| `b`, `p`, `t` | graves, presencia y aire |
| `s` | los silencios |

Los archivos de `voces/` van partidos y con número en el nombre. Si cambian, se sube el número: así nadie se queda con mitad vieja y mitad nueva.

`voces-1.bin` se queda publicado mientras haya gente con Like Music 3.8 o Like Book 1.6: lo bajan de ahí. Después se borra.

## Comprobado y por comprobar
- ✅ Un programa que transcribe voz entendió todas las palabras de las cinco voces en las cinco frases.
- ✅ En un computador tarda la mitad de lo que dura el audio, con un solo hilo. La anterior tardaba un tercio.
- ⏳ Que le gusten al autor.
- ⏳ La rapidez en un celular. Si no alcanza, habla la voz del sistema.
- ✅ Inglés, portugués, francés, italiano y alemán (fase 25, abajo). ⏳ Neerlandés, catalán e indonesio: el modelo abierto no existe en esas lenguas; habla la voz del sistema.

## Otros idiomas (28-dic-2026, Like Music 3.24.0 y Like Book 1.27.0)
**Lo que casi todos saben:** para que una voz hable otro idioma se cambia el modelo.
**Lo poco conocido:** el modelo es la mitad. La otra es saber cómo suena cada palabra escrita: «people», «beaucoup» y «Haustür» no se leen como se escriben. Y ese lector también se puede hacer liviano.

| Pieza | Qué es |
|---|---|
| Voz | Kitten TTS 2 Nano de cada idioma ([KittenML](https://huggingface.co/KittenML/kitten-tts-2-nano), Apache 2.0). Se baja a cuatro bits y el equipo lo arma a ocho: unos 9 MB por idioma, más 3 del motor, que es el mismo para todos |
| Lector de letras | Red propia y pequeña (menos de 1 MB) entrenada con las pronunciaciones del Wikcionario (CC BY-SA 4.0, por [kaikki.org](https://kaikki.org)). En inglés, también con [Misaki](https://github.com/hexgrad/misaki) (Apache 2.0) y el diccionario CMU |
| Excepciones | Las palabras frecuentes que la red lee mal van en una lista: de 580 en portugués a 6.400 en inglés |
| `lecturas.js` | Números, años, siglos, plata, siglas, contracciones y enlaces («les‿amis»). Las tablas de cada idioma viajan dentro de su archivo de voz |

| Idioma | Naturalidad (1 a 5) | Palabras que un transcriptor confundió |
|---|---|---|
| Inglés | 4,4 a 4,5 | 3,9 %, todas un número que escribió en cifras |
| Italiano | 3,8 a 4,2 | 1,1 % |
| Portugués | 3,4 a 4,3 | 3,1 %, también por un número en cifras |
| Francés | 3,1 a 3,5 | 1,9 % |
| Alemán | 3,6 a 4,3 | 2,1 % |

- Son diez frases por idioma y las mide un programa. ⏳ Falta que las oiga gente que hable cada lengua.
- Tardan un 40 % de lo que dura el audio en un computador, con un hilo. La primera frase sale a los 4 o 5 segundos.
- Cómo se arman los archivos: `tools/voces/` tiene las tablas (`tablas.py` escribe `tablas.json`).
- Agregar un idioma: su archivo en `voces/`, una línea en `IDIOMAS_G` (`garganta.js`) y sus tablas. Todo lo demás sale solo.
