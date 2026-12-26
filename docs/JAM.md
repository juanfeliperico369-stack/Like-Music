# El Jam (3.0.0)
Oír juntos: cada quien pide, vota y reacciona desde su celular.

| Archivo | Qué hace |
|---|---|
| `jam.js` | Las reglas, puras: gente, cola por turnos o por votos, «¿Quién la puso?», reacciones |
| `canal.js` | Los caminos: wifi (el celular de quien invita atiende) o internet |
| `juntos.js` | La pantalla |

**Dos caminos**
- **Mismo wifi:** se escanea un código. Los invitados no instalan nada. Nada sale a internet.
- **De lejos:** código de diez letras. Los mensajes van cifrados con una clave que sale del código y pasan por dos buzones públicos (EMQX y HiveMQ). Ven la dirección de internet, no el contenido.

**Qué no viaja nunca por internet:** la música. De lejos, cada quien pone la suya.

**Límites**
- La app de quien invita debe estar abierta o sonando.
- Los buzones son gratuitos y de otros: pueden fallar. Con mucha gente conviene un servidor propio.
- ⏳ Falta probarlo entre celulares reales.
