# Letras de Like Music
Cada estética tiene su letra de títulos. Todas son libres (SIL Open Font License 1.1) y todas se dibujaron en América Latina. Los originales y sus licencias están en `tools/letras/`.

| En la app | Original | Quién | Dónde se usa |
|---|---|---|---|
| LM Tijera | Londrina Solid Black | Marcelo Magalhães, Brasil | Títulos de Viñeta |
| LM Prensa | Erica One | LatinoType, Chile | Títulos de Cartel |
| LM Tubo | Unica One | Eduardo Tunni, Argentina | Títulos de Neón |
| LM Plomo | Almendra Bold | Ana Sanfelippo, Argentina | Títulos de Vitral |
| LM Rosario | Rosario | Héctor Gatti, Omnibus-Type, Argentina | Texto de Viñeta y Vitral |
| LM Chivo | Chivo | Héctor Gatti, Omnibus-Type, Argentina | Texto de Neón y Cartel |
| LM Cabina | Saira Stencil One | Omnibus-Type, Argentina | Títulos de Cosmos |
| LM Onda | Sansita Swashed | Omnibus-Type, Argentina | Títulos de Onda |
| LM Gala | Elsie Black | Alejandro Inler, Argentina | Títulos de Gala |
| (solo contornos) | Chango | Fontstage, Argentina | Cifras y letras grandes de Cartel |

**Lo conocido:** una letra cambia el carácter de una pantalla. **Lo poco conocido:** Londrina salió de la escritura popular de las calles de São Paulo.

- Van recortadas a los signos que usa la app y con otro nombre, porque varias licencias reservan el nombre original para la versión sin cambios.
- Se arman con `python3 tools/letras.py` (pide `fonttools` y `brotli`). Escribe `web/letras.css` y `web/js/trazos.js`; ninguno se edita a mano.
- La letra viaja dentro del HTML: no se pide nada a internet.
