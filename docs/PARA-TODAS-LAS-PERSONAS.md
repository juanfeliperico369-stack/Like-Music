# Para todas las personas

Este documento es igual en Like Music y en Like Book. Dice qué tiene cada app, qué reglas sigue el código y cómo probarlo con una persona.

## Qué hay

| Si la persona… | Like Music | Like Book |
|---|---|---|
| Ve poco | Letra hasta el doble, contraste total, botones grandes | Letra hasta 48, contraste total, botones grandes, «En grande» |
| Usa lector de pantalla | Dice cada canción que empieza | De corrido y sin adornos; dice cada capítulo y cada frase |
| No distingue colores | La pestaña lleva una barra y lo escogido, una marca | Igual, y cada color de subrayado tiene su propia raya |
| Oye poco o no oye | La música vibra, «Ver y sentir» la cuenta con palabras, letra a tiempo; la alarma puede vibrar | Todo se lee; nada depende del sonido |
| Usa una sola mano | Lo de arriba baja; los mandos pasan al lado del pulgar | Los botones bajan; el lado del pulgar pasa la hoja y su esquina de arriba la devuelve |
| No puede tocar la pantalla | «Háblale» y los atajos del teclado | «Que pase sola», narrador y teclado |
| Tiene pulso inquieto | «Toques firmes»: el toque repetido no cuenta y los avisos esperan más | Igual |
| Se enreda con las letras | Letra sencilla y más espacio | Además, renglón guía y narrador que marca la palabra |
| Se marea o le molesta la luz | Sin movimiento y sin golpes de luz | Sin movimiento |
| Se pierde entre botones | Modo fácil | Modo fácil |

Todo se prende con un toque: en Like Music, **Tú → Ajustes → Accesibilidad → A tu manera**; en Like Book, **Tú → Ajustes → Para leer a tu manera**. En Android, si ya hay un lector de pantalla prendido, las apps lo notan y se acomodan o lo ofrecen. No se guarda ni se envía ningún diagnóstico: solo los ajustes, en el aparato.

## Reglas para el código

1. Un estado nunca se dice solo con color: lleva forma, marca, borde o palabra.
2. Todo control tiene nombre, y ese nombre empieza por lo que se lee en él. Quien maneja el celular con la voz dice lo que ve.
3. Lo que se hace deslizando también se hace con un botón.
4. Un aviso para lector de pantalla se escribe en `#anuncio`, que siempre está en la página.
5. Cada pantalla tiene un solo título principal, y los títulos no se saltan niveles.
6. Con letra al 200 % en 320 px nada se sale ni se corta sin remedio.
7. Con «Sin movimiento» nada se anima solo. Las luces intermitentes vienen apagadas y avisan antes.
8. Un ajuste nuevo de accesibilidad entra en «Como venía».

## Cómo probarlo con una persona

Se le pide la tarea, no el botón. Se anota si la logró sola, con ayuda o no la logró. Son 15 minutos.

1. **TalkBack prendido y pantalla apagada.** Like Music: poner una canción, pasar a la siguiente y saber cómo se llama. Like Book: abrir un libro, oír el primer párrafo, ir al capítulo dos y volver.
2. **Una sola mano, de pie.** Buscar una canción y ponerla. Leer cinco hojas y devolver una.
3. **Celular en silencio.** Saber qué suena y por dónde va la letra. Despertarse solo con la vibración.
4. **Pantalla en grises** (Android: Opciones para desarrolladores → Simular espacio de color). Decir en qué pestaña está y de qué color subrayó.
5. **Letra del celular al máximo.** Recorrer las cinco pestañas sin que falte un botón.

## Lo que todavía no se ha probado

- TalkBack, un interruptor físico y la vibración en un celular de verdad.
- Ninguna persona con discapacidad ha revisado las apps. Hasta entonces no se dice que «cumplen» una norma: se dice que se revisaron con una herramienta automática, que encuentra solo una parte de los problemas.
- En Like Music, las barras por hora de «Tus números» son angostas para el dedo; el dato también está escrito.
