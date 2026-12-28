// La capa que la máquina no trae: los dichos, la jerga de cada lugar, la ortografía antigua y las palabras que engañan. Va antes del traductor y le explica a la persona qué pasó. Es igual en Like Music y en Like Book.
/** Verbos ingleses que no van con la regla: base, él, pasado, participio y gerundio. */
const IRREG = 'let lets let let letting|bite bites bit bitten biting|die dies died died dying|go goes went gone going|do does did done doing|cost costs cost cost costing|hit hits hit hit hitting|beat beats beat beaten beating|burn burns burnt burnt burning|cut cuts cut cut cutting|take takes took taken taking|leave leaves left left leaving|have has had had having|pay pays paid paid paying|put puts put put putting|make makes made made making|show shows showed shown showing|cry cries cried cried crying|eat eats ate eaten eating|keep keeps kept kept keeping|wet wets wet wet wetting|spill spills spilt spilt spilling|smell smells smelt smelt smelling|throw throws threw thrown throwing|be is was been being|send sends sent sent sending|speak speaks spoke spoken speaking|lead leads led led leading|sell sells sold sold selling'.split('|').map((x) => x.split(' '));
const formasEn = (v) => IRREG.find((x) => x[0] === v) || (/e$/.test(v) ? [v, `${v}s`, `${v}d`, `${v}d`, `${v.slice(0, -1)}ing`] : /(s|sh|ch|x)$/.test(v) ? [v, `${v}es`, `${v}ed`, `${v}ed`, `${v}ing`] : [v, `${v}s`, `${v}ed`, `${v}ed`, `${v}ing`]);
const A_QUIEN = { my: 'me', your: 'you', his: 'him', her: 'her', our: 'us', their: 'them' };
// Cada renglón: lo que dice = lo mismo en llano, en su lengua | qué quiere decir | al pie de la letra | dónde.
// {verbo} acepta sus formas; ~ es una terminación que se conserva; <de> es my, your, his…; con ? al comienzo solo se explica, porque también puede ir en serio.
const DICHOS_T = {
  en: `{kick} the bucket = {die} | Morirse. «Estirar la pata» | patear el balde
raining cats and dogs = raining very hard | Llover a cántaros | llover gatos y perros
{let} the cat out of the bag = {reveal} the secret | Contar un secreto sin querer | sacar al gato de la bolsa
{spill} the beans = {reveal} the secret | Soltar el secreto | regar los fríjoles
{spill} the tea = {share} the gossip | Contar el chisme | derramar el té | En internet y entre jóvenes
(is|was|am|are|were|be|'m|'re|'s) over the moon = ~ extremely happy | Estar dichoso | estar sobre la luna | Reino Unido
{pull} <de> leg = {fool} <de> | Tomarle el pelo a alguien | jalarle la pierna
{bark} up the wrong tree = {look} in the wrong place | Buscar donde no es | ladrarle al árbol equivocado
that ship has sailed = it is too late for that | Ya pasó la oportunidad | ese barco ya zarpó
break a leg(?=!) = good luck | Suerte, sobre todo antes de salir a escena | pártete una pierna
it (is|was|will be) a piece of cake = it ~ very easy | Pan comido | es un pedazo de torta
it's a piece of cake = it's very easy | Pan comido | es un pedazo de torta
once in a blue moon = very rarely | Muy de vez en cuando | una vez cada luna azul
{bite} the bullet = {face} it bravely | Aguantar y hacer lo que toca | morder la bala
{cost} an arm and a leg = {cost} a fortune | Costar un ojo de la cara | costar un brazo y una pierna
under the weather = slightly ill | Con el cuerpo cortado, medio enfermo | debajo del clima
{hit} the (?:sack|hay) = {go} to bed | Irse a dormir | pegarle al costal
{beat} (?:about|around) the bush = {avoid} the subject | Andarse por las ramas | golpear alrededor del arbusto
{burn} the midnight oil = {work} late into the night | Trasnochar trabajando | quemar el aceite de medianoche
{turn} a blind eye = {pretend} not to see | Hacer la vista gorda | voltear un ojo ciego
the ball is in <de> court = now <de> must decide | Le toca decidir a la otra persona | la pelota está en tu cancha
red herrings? = false clue | Una pista falsa que distrae | arenque rojo
?white elephant = | Algo caro que solo estorba | elefante blanco
wild[- ]goose chase = useless search | Una búsqueda sin sentido | cacería de gansos salvajes
{smell} a rat = {suspect} a trick | Sospechar que hay trampa | oler una rata
{take} French leave = {leave} without permission | Irse sin despedirse ni pedir permiso | tomar la licencia francesa
by hook or by crook = by any means | Por las buenas o por las malas | con gancho o con cayado
(?:as )?mad as a hatter = completely mad | Loco de remate | loco como un sombrerero
(?:as )?mad as a March hare = completely mad | Loco de remate | loco como una liebre en marzo
like a Cheshire cat = very broadly | Sonreír de oreja a oreja | como un gato de Cheshire
(?:as )?dead as a door-?nail = completely dead | Muerto sin ninguna duda | muerto como un clavo de puerta
in a nutshell = in a few words | En pocas palabras | en una cáscara de nuez
other fish to fry = other things to do | Tener cosas más importantes | otros peces que freír
{pay} through the nose = {pay} far too much | Pagar carísimo | pagar por la nariz
at sixes and sevens = in confusion | Patas arriba | en seises y sietes
not (my|your|his|her|our|their) cup of tea = not to ~ taste | No es lo suyo | no es mi taza de té | Reino Unido
Bob's your uncle = and that is all | Y listo | Bob es tu tío | Reino Unido
{put} <de> foot in it = {make} a mistake | Meter la pata | meter el pie en eso
the white feather = cowardice | Cobardía. En la guerra se entregaba una pluma blanca a quien no iba | la pluma blanca | Reino Unido
shiver my timbers = good heavens | ¡Que me parta un rayo! Lo popularizó «La isla del tesoro» | que se astillen mis maderos
Davy Jones(?:'s?)?(?: locker)? = the bottom of the sea | El fondo del mar, donde van los ahogados | el baúl de Davy Jones | Marineros
three sheets (?:in|to) the wind = very drunk | Muy borracho. «Sheets» son los cabos de la vela, no sábanas | tres cabos al viento | Marineros
{turn} over a new leaf = {start} a better life | Empezar de nuevo, portarse mejor | pasar a una hoja nueva
{take} the (?:cake|biscuit) = {surprise} everyone | Ser el colmo | llevarse la torta
{cry} over spil(?:t|led) milk = {regret} what cannot be changed | Llorar sobre la leche derramada | llorar por leche derramada
{make} no bones about = {speak} frankly about | Decirlo sin rodeos | no hacerle huesos
a bee in (?:my|your|his|her|their) bonnet = an obsession | Tener una idea fija | una abeja en el gorro
(?:as )?cool as a cucumber = perfectly calm | Tranquilísimo | fresco como un pepino
{eat} humble pie = {apologize} humbly | Tragarse el orgullo | comer pastel humilde
a stiff upper lip = calm and courage | No mostrar lo que se siente | el labio de arriba tieso | Reino Unido
jack of all trades = person of many skills | Alguien que hace de todo | Jack de todos los oficios
kith and kin = friends and family | Amigos y parientes. «Kith» ya casi solo vive en este dicho | conocidos y parientes
wet (?:my|your|his|her|their) whistle = have a drink | Tomarse un trago | mojar el silbato
{throw} shade = {insult} subtly | Criticar con indirectas | tirar sombra | Nació en la cultura de baile negra y latina de Nueva York
no cap(?=[.,!?]|$) = seriously | En serio, sin mentir | sin gorra | Entre jóvenes, desde el inglés afroamericano
{sell} like hot ?cakes = {sell} very quickly | Venderse como pan caliente | venderse como pasteles calientes
{lead} (him|her|them|me|us|you) up the garden path = {deceive} ~ | Engañar a alguien | llevarlo por el sendero del jardín
a storm in a teacup = a fuss about nothing | Un escándalo por nada | una tormenta en una taza | Reino Unido
guv'?nor = boss | Jefe | gobernador | Londres
bairns? = child | Niño | | Escocia y el norte de Inglaterra
bonn(?:y|ie) = pretty | Bonito, bonita | | Escocia
{chew} the fat = {chat} | Conversar largo | masticar la grasa
{jump} the gun = {act} too soon | Adelantarse | saltarse el disparo de salida
{call} it a day = {stop} working | Dejarlo por hoy | llamarlo un día
(?:the )?elephant in the room = problem nobody mentions | El problema que todos ven y nadie nombra | el elefante en el cuarto`,
  fr: `pleu(t|vait|voir|vra) des cordes = pleu~ très fort | Llover a cántaros | llueven cuerdas
pos~ un lapin à = manqu~ le rendez-vous avec | Dejar plantado a alguien | ponerle un conejo
(ai|as|a|avons|avez|ont|avait|avais|avoir|eu|j'ai) le cafard = ~ beaucoup de tristesse | Estar triste. Lo hizo famoso Baudelaire | tener la cucaracha
tomb~ dans les pommes = tomb~ sans connaissance | Desmayarse | caer en las manzanas
les carottes sont cuites = tout est perdu | Ya no hay nada que hacer | las zanahorias están cocidas
(?:occupe-toi|occupez-vous|mêle-toi|mêlez-vous) de (?:tes|vos) oignons = cela ne vous regarde pas | No te metas en lo ajeno | ocúpate de tus cebollas
la fin des haricots = la fin de tout | El acabose | el fin de los fríjoles
fai(t|s|re|sait|sant) la grasse matinée = dor~ | Dormir hasta tarde | hacer la mañana gorda
coût~ les yeux de la tête = coût~ une fortune | Costar un ojo de la cara | costar los ojos de la cabeza
quand les poules auront des dents = jamais | Nunca | cuando las gallinas tengan dientes
(?:entre chien et loup) = au crépuscule | Al anochecer, cuando no se distingue un perro de un lobo | entre perro y lobo
(?:l'esprit de l'escalier|l'esprit d'escalier) = la réponse trouvée trop tard | La buena respuesta que se te ocurre cuando ya te fuiste. Viene de Diderot | el ingenio de la escalera
à la bonne heure = très bien | ¡Muy bien!, ¡así se habla! | a la buena hora
sacrebleu = mon Dieu | ¡Santo cielo! Ya casi nadie lo dice; vive en los libros | azul sagrado, para no decir «Dios»
parbleu = bien sûr | ¡Por supuesto! Otra manera de no jurar por Dios | por azul
morbleu = mon Dieu | ¡Rayos! | muerte de azul
avaler des couleuvres = supporter des affronts | Tragar sapos | tragar culebras
bouch(e|es) bée = très étonné | Boquiabierto | boca abierta
cherch~ midi à quatorze heures = compliqu~ les choses | Buscarle tres pies al gato | buscar el mediodía a las dos de la tarde
donn~ sa langue au chat = renonc~ à deviner | Rendirse en una adivinanza | darle la lengua al gato
mettre les pieds dans le plat = parler sans tact | Meter la pata al hablar | meter los pies en el plato
coup de foudre = amour soudain | Amor a primera vista | golpe de rayo
filer à l'anglaise = partir sans dire adieu | Irse sin despedirse. En inglés se lo achacan a los franceses | irse a la inglesa
bouquins? = livre | Libro, en confianza | | Francia
(?:un|le|ce) mec = un homme | Tipo, hombre | | Francia
meufs? = femme | Mujer. Es «femme» al revés: el verlan, la jerga que voltea las sílabas | | Francia
ouf(?= de) = fou | Loco. Es «fou» al revés, en verlan | | Francia
il y a belle lurette = il y a longtemps | Hace muchísimo | hace bella «lurette»`,
  pt: `pag(ar|a|ou|ava|aram|ei) o pato = sofr~ as consequências por outro | Pagar los platos rotos | pagar el pato
(?:com a |uma )?pulga atrás da orelha = desconfiado | Tener una sospecha | la pulga detrás de la oreja
vai pentear macacos = deixe-me em paz | Déjame en paz | vete a peinar monos
quebr~ o galho = resolv~ o problema | Sacar de un apuro | quebrar la rama | Brasil
enfi~ o pé na jaca = exager~ | Pasarse de la raya | meter el pie en la jaca | Brasil
cho(ver|ve|via|veu) canivetes = cho~ muito forte | Llover a cántaros | llover navajas
engol~ sapos? = suport~ humilhações | Aguantar callado | tragar sapos
cara de pau = descarado | Sinvergüenza | cara de palo
a vaca foi para o brejo = tudo deu errado | Todo se dañó | la vaca se fue al pantano | Brasil
(?<=f[aei]z\\w* )uma vaquinha = uma coleta de dinheiro entre amigos | Hacer una vaca, juntar plata entre todos | hacer una vaquita | Brasil
chut~ o balde = desist~ de tudo | Mandar todo a volar. No es como en inglés, que es morirse | patear el balde | Brasil
jeitinho = solução improvisada | La manera de resolver con maña lo que no tiene arreglo | manerita | Brasil
muvuca = multidão barulhenta | Gentío, bulla | | Brasil
galera = pessoal | La gente, los amigos | galera | Brasil
moleques? = menino | Muchacho. Viene del kimbundu «muleke», niño | | Brasil
caçulas? = filho mais novo | El hijo menor. Viene del kimbundu | | Brasil
cafuné = carinho no cabelo | Acariciar el pelo de alguien con los dedos | | Brasil
bué = muito | Muy, mucho. Viene del kimbundu | | Portugal y Angola
fixe = legal | Genial | | Portugal
(?:o |um )?gajo = o homem | Tipo, hombre | | Portugal
?rapariga = | Muchacha en Portugal; en muchas partes de Brasil es un insulto | | Portugal y Brasil
ficar a ver navios = ficar sem nada | Quedarse esperando | quedarse mirando barcos
tir~ o cavalo da chuva = desist~ | Olvídalo, no va a pasar | sacar el caballo de la lluvia
lágrimas de crocodilo = choro falso | Lágrimas de cocodrilo | lágrimas de cocodrilo
à beça = muito | Muchísimo | | Brasil`,
  it: `in bocca al lupo = buona fortuna | Suerte. Se responde «crepi», que muera el lobo | en la boca del lobo
(?:mi|ti|gli|le|ci) (?:ha|hai|hanno) dato buca = non è venuto all'appuntamento | Dejar plantado | me dio hueco
non ved(o|e|evo|eva) l'ora di = desidero molto | Morirse de ganas | no veo la hora
costa un occhio della testa = costa moltissimo | Costar un ojo de la cara | cuesta un ojo de la cabeza
acqua in bocca = non dire niente a nessuno | Ni una palabra | agua en la boca
piov(e|eva|ere) a catinelle = piov~ fortissimo | Llover a cántaros | llover a palanganas
prend(ere|e|eva|ono) in giro = imbrogli~ | Burlarse | llevar en vuelta
(?:essere |è |era )?al verde = senza soldi | Sin un peso | en el verde
non ci piove = è sicuro | Eso es seguro | ahí no llueve
hai voluto la bicicletta = lo hai scelto tu | Tú te lo buscaste | quisiste la bicicleta: ahora pedalea
in quattro e quattr'otto = in un momento | En un dos por tres | en cuatro y cuatro ocho
tir~ il bidone = manc~ all'appuntamento | Dejar plantado | tirar la caneca
gatta ci cova = c'è un inganno | Aquí hay gato encerrado | ahí empolla una gata
rompere il ghiaccio = cominciare a parlare | Romper el hielo | romper el hielo
magari(?=[!.]) = come vorrei | ¡Ojalá! Es griego: «makários», dichoso | ojalá
bischer(?:o|i) = sciocco | Tonto | | Toscana
guaglion(?:e|i) = ragazzo | Muchacho | | Nápoles
picciott(?:o|i) = ragazzo | Muchacho. También el rango más bajo de la mafia | | Sicilia
mannaggia = accidenti | ¡Maldición!, suave | | Sur de Italia
avere le mani in pasta = essere molto coinvolto | Estar metido en el asunto | tener las manos en la masa
fare la scarpetta = pulire il piatto con il pane | Pasarle pan al plato hasta dejarlo limpio | hacer el zapatico
cav~sela = riusc~ | Salir del paso | sacársela`,
  de: `verstehe? nur Bahnhof = verstehe überhaupt nichts | No entender ni jota | solo entiendo «estación»
da steppt der Bär = dort ist viel los | Ahí hay ambiente | ahí baila tap el oso
Tomaten auf den Augen = keinen Blick für das Offensichtliche | No ver lo que tienes delante | tomates en los ojos
nicht (?:mein|dein|sein|ihr) Bier = nicht meine Sache | No es asunto mío | no es mi cerveza
d(?:ie|en) Kater nach = die Übelkeit nach | La resaca | el gato macho
?alles in Butter = | Todo en orden | todo en mantequilla
um den heißen Brei herum = nicht offen | Andarse por las ramas | alrededor de la papilla caliente
(?:ich |mir )?ist (?:das )?Wurst = ist egal | Me da igual | me es salchicha
Schwein gehabt = Glück gehabt | Tener suerte | haber tenido cerdo
ins Gras gebissen = den Tod gefunden | Morirse | morder el pasto
ins Gras beißen = sterben | Morirse | morder el pasto
(?:die )?Katze im Sack = etwas ungesehen | Comprar sin ver. En inglés el gato se sale de esa misma bolsa | el gato en el costal
wo der Hund begraben liegt = wo das Problem liegt | Ahí está el detalle | donde está enterrado el perro
auf dem Holzweg = im Irrtum | Estar equivocado | en el camino de la madera
da liegt der Hase im Pfeffer = das ist das Problem | Ahí está el problema | ahí está la liebre en la pimienta
unter vier Augen = allein zu zweit | A solas, entre dos | bajo cuatro ojos
aus dem Stegreif = ohne Vorbereitung | Improvisado. Es el estribo: sin bajarse del caballo | desde el estribo
Feierabend = Arbeitsschluss | La hora de salir del trabajo y lo que uno hace con ella | tarde de fiesta
Eselsbrücken? = Merkhilfe | Un truco para acordarse | puente de burros
Ohrw(?:urm|ürmer) = Lied im Kopf | La canción que no se te sale de la cabeza | gusano de oreja
Kummerspeck = Gewicht aus Traurigkeit | Los kilos que deja comer por tristeza | tocino de pena
servus = hallo | Hola y adiós. Es latín: «a su servicio» | siervo | Baviera y Austria
moin = guten Tag | Hola, a cualquier hora | | Norte de Alemania
Pfiffikus = schlauer Mensch | Alguien vivo, astuto | silbadorcito`,
  ca: `bufar i fer ampolles = molt fàcil | Pan comido | soplar y hacer botellas
fer(?:-ne)? cinc cèntims = explicar-ho breument | Contarlo por encima | hacer cinco céntimos
tocat del bolet = boig | Estar loco | tocado del hongo
(?:s'ha acabat|s'acabà) el bròquil = s'ha acabat | Se acabó y punto | se acabó el brócoli
ploure a bots i barrals = ploure molt fort | Llover a cántaros | llover a botas y barriles
qui dia passa any empeny = anem fent | Ir tirando, día por día | quien pasa el día empuja el año
seny = sentit comú | Sensatez, juicio. Se dice que hace pareja con la «rauxa», el arrebato
rauxa = rampell | Arrebato, impulso. Hace pareja con el «seny»
somiatruites = somiador | Quien vive soñando | sueñatortillas
enxaneta = nen que corona el castell | Quien sube hasta la punta de un castillo humano
noi = nen | Muchacho`,
  nl: `komt de aap uit de mouw = wordt de waarheid duidelijk | Ahora se descubre la verdad | sale el mono de la manga
het regent pijpenstelen = het regent heel hard | Llover a cántaros | llueven cañas de pipa
helaas,? pindakaas = jammer | Lástima, ni modo. Rima en neerlandés | lástima, mantequilla de maní
gezellig(?:e)? = warm en prettig | Acogedor y en buena compañía. Los neerlandeses dicen que no tiene traducción
de kat uit de boom kijken = eerst afwachten | Esperar a ver qué pasa | mirar al gato hasta que baje del árbol
met de deur in huis vallen = direct ter zake komen | Ir al grano | caer en la casa con la puerta
als een kip zonder kop = zonder na te denken | A lo loco | como gallina sin cabeza
nu breekt mijn klomp = dat verbaast mij zeer | ¡No lo puedo creer! | ahora se rompe mi zueco
uitwaaien = een wandeling maken in de wind | Salir a que el viento te despeje
borrel(?:s|tje)? = drankje | Un trago con amigos, al final de la tarde
lekkere? = heerlijk | Rico; sirve para la comida, el clima y el sueño`,
  es: `parcer(?:o|a)|parce = amigo | Amigo, compañero | | Colombia
qué chimba = qué maravilla | ¡Qué bueno! Es informal, y en otros países suena vulgar | | Colombia
bacan(?:o|a) = genial | Muy bueno, agradable | | Colombia y el Caribe
(dar|da|dio|des|den|dando|dé|dar|daba) papaya = ~ motivos | Dar la oportunidad para que abusen de uno | regalar la fruta | Colombia
enguayabad(o|a) = con resaca | Con la resaca encima | | Colombia
?guayabo = | Resaca en Colombia; un árbol en casi todas partes | | Colombia
camell(ar|a|an|ando|é|ó|aba) = trabaj~ | Trabajar duro | cargar como camello | Colombia
?(?:b|v)erraco = | Valiente, capaz; o bravo, según el tono | cerdo padre | Colombia
mam(ar|a|an|ando|ó|aba) gallo = brome~ | Tomar el pelo, bromear | | Colombia y Venezuela
qué pena con usted = perdone usted | Una disculpa cortés, no una tristeza | | Colombia
sumercé = usted | Usted, con cariño. Viene de «su merced» | | Boyacá y Cundinamarca, Colombia
?sapo = | Soplón, el que cuenta lo que no debe | | Colombia, Venezuela, Ecuador y otros
?tinto = | Café negro en Colombia; vino rojo en casi todo lo demás | |
no (?:manches|mames) = no puede ser | ¡No me digas! El segundo es vulgar | | México
g[üu]ey|wey = amigo | Amigo, tipo | buey | México
chid(?:o|a) = genial | Muy bueno | | México
?qué padre = | ¡Qué bueno! | | México
cuates? = amigo | Amigo. Viene del náhuatl «cóatl», mellizo | | México y Guatemala
chamba = trabajo | Trabajo | | México, Perú, Ecuador y Centroamérica
chav(o|a|os|as) = muchach~ | Muchacho, muchacha | | México
apapach(ar|a|an|ando|ó|o) = abraz~ | Abrazar con cariño, consentir. Viene del náhuatl | | México
?ahorita = | Ya mismo, en un rato o quién sabe: depende del país y del tono | | América
?fresa = | Además de la fruta, alguien creído | | México
che, boludo = oye, amigo | Entre amigos no ofende; a un desconocido, sí | | Argentina y Uruguay
che(?=,) = oye | Para llamar la atención | | Argentina, Uruguay y Paraguay
labur(ar|a|an|ando|o|é|ó|aba) = trabaj~ | Trabajar. Viene del italiano «lavorare» | | Argentina y Uruguay
quilombo = desorden | Desorden, lío. Viene del kimbundu | | Argentina, Uruguay y otros
guita = dinero | Dinero | | Argentina, Uruguay y otros
pibe = chico | Muchacho | | Argentina y Uruguay
piba = chica | Muchacha | | Argentina y Uruguay
bondi = autobús | Autobús | | Argentina y Uruguay
cachai = entiendes | ¿Entiendes? | | Chile
fome = aburrido | Aburrido, sin gracia | | Chile
al tiro(?! d) = de inmediato | Enseguida | | Chile
polol(o|a) = novi~ | Novio, novia. Viene del mapuche, un insecto que ronda la luz | | Chile
?guagua = | Autobús en Cuba, Puerto Rico, República Dominicana y Canarias; bebé en Chile, Bolivia, Perú y Ecuador | |
(mi|el|ese|tu) pana = ~ amigo | Amigo | | Venezuela, Ecuador, Puerto Rico y otros
?arrech(?:o|a) = | Bravo en Venezuela; en Colombia y Perú, excitado: cuidado | |
(esa|esta|una|la|qué) vaina = ~ cosa | Cosa, asunto, fastidio: casi cualquier cosa | | Colombia, Venezuela, Panamá y República Dominicana
mijo(?=[,.!?]) = hijo mío | Con cariño, aunque no sea tu hijo | | América
mija(?=[,.!?]) = hija mía | Con cariño, aunque no sea tu hija | | América
chéveres? = genial | Muy bueno | | El Caribe, Colombia, Venezuela, Ecuador y Perú
tuanis = genial | Muy bueno | | Costa Rica y Centroamérica
pura vida = todo muy bien | Hola, adiós, gracias y todo bien | | Costa Rica
asere = amigo | Amigo | | Cuba
?coger = | Agarrar o tomar en España, Colombia y Cuba; en México, Argentina y otros países es vulgar | |
curr(o|ar|a|as|an|ando|é|aba) = trabaj~ | Trabajar | | España
(me|te|le|nos|les) mola = ~ gusta | Gustar mucho. Viene del caló | | España
guay = genial | Muy bueno | | España
(me|te|le|nos|les|os) tom(ar|a|an|ando|ó|aban|aba|aron) el pelo = ~ engañ~ | Burlarse de alguien | | En todas partes
met(er|e|en|ió|í|iste|iendo|ido|ía|ieron) la pata = comet~ un error | Equivocarse | | En todas partes
se armó la gorda = hubo un gran escándalo | Hubo un lío enorme. «La Gorda» fue la revolución que se esperaba en 1868 | | España
tir(ar|a|an|ando|ó|aron) la casa por la ventana = gast~ sin medida | Gastar sin medida en una fiesta | | En todas partes
a otro perro con ese hueso = no te creo | No te creo | | En todas partes
en menos que canta un gallo = enseguida | Muy rápido | | En todas partes
llov(er|ió|ía) a cántaros = llov~ muchísimo | Llover muy fuerte | | En todas partes
llueve a cántaros = llueve muchísimo | Llover muy fuerte | | En todas partes
qued(ar|a|an|ó|aron|é) de piedra = qued~ atónito | Quedar sin palabras | | En todas partes
sin pelos en la lengua = con toda franqueza | Decir lo que se piensa | | En todas partes
no tiene pelos en la lengua = habla con toda franqueza | Decir lo que se piensa | | En todas partes
por si las moscas = por precaución | Por si acaso | | En todas partes
habl(ar|a|an|ando|ó|aba) por los codos = habl~ muchísimo | Hablar demasiado | | En todas partes
(cuesta|costó|cuestan|costaba|costar) un ojo de la cara = ~ una fortuna | Ser carísimo | | En todas partes
busc(ar|a|an|ando|ó|aba) tres pies al gato = complic~ las cosas | Buscar problemas donde no hay. Ya está en el Quijote | | En todas partes
de pe a pa = por completo | De principio a fin | | En todas partes
en un santiamén = en un instante | Rapidísimo. Es el final de una oración en latín: «Spiritus Sancti, Amen» | | En todas partes
hizo la vista gorda = fingió no ver | Dejar pasar algo a propósito | | En todas partes
hacer la vista gorda = fingir no ver | Dejar pasar algo a propósito | | En todas partes
dormir la mona = dormir la borrachera | Dormir hasta que pase la borrachera | | En todas partes`,
};
const armarDicho = (l, r) => {
  let [pat, resto = ''] = r.split(/ = ?/); const [llano, que, letra, donde] = resto.split('|').map((x) => x.trim()); const solo = pat.startsWith('?'); pat = pat.replace(/^\?/, ''); const papel = [];
  const src = pat.replace(/\{(\w+)\}|<de>|~|\((?!\?)/g, (m, v) => { if (v) { papel.push(['v', formasEn(v)]); return `(${[...new Set(formasEn(v).concat(v === 'burn' ? ['burned'] : v === 'spill' ? ['spilled'] : v === 'smell' ? ['smelled'] : []))].join('|')})`; } if (m === '<de>') { papel.push(['de']); return `(${Object.keys(A_QUIEN).join('|')})`; } papel.push(['t']); return m === '~' ? '(\\p{L}*)' : '('; });
  const arma = (antes, _, ...g) => { let va = llano; const usa = (k) => { const i = papel.findIndex((p, j) => p[0] === k && !p.ya && g[j] !== undefined); if (i < 0) return -1; papel[i].ya = 1; return i; }; va = va.replace(/\{(\w+)\}|<de>|~/g, (m, v) => { const i = usa(v ? 'v' : m === '<de>' ? 'de' : 't'); if (v) { let f = i < 0 ? 0 : papel[i][1].indexOf(String(g[i]).toLowerCase()); if (!f && i >= 0 && papel[i][1][2] === papel[i][1][0] && /\p{L}\s+$/u.test(antes) && !/(?:\b(?:to|will|would|can|could|shall|should|may|might|must|do|does|did|i|you|we|they|and|or|not|never|always|let|please)|['’](?:ll|d|t))\s+$/i.test(antes)) f = 2; return formasEn(v)[f < 0 ? 2 : f]; } if (i < 0) return ''; return m === '<de>' ? A_QUIEN[g[i].toLowerCase()] : g[i]; }); papel.forEach((p) => { p.ya = 0; }); return va; };
  return { re: new RegExp(`(?<![\\p{L}'’-])(?:${src.replaceAll("'", "['’]").replaceAll(' ', '\\s+')})(?![\\p{L}-])`, 'iu'), llano: solo || !llano ? null : arma, que: que || '', letra: letra || '', donde: donde || '', forma: pat };
};
const armados = {}; const dichosDe = (l) => (armados[l] ||= (DICHOS_T[l] || '').split('\n').filter(Boolean).map((r) => armarDicho(l, r)));
export const HAY_DICHOS = Object.keys(DICHOS_T);
/** Los dichos y la jerga de un texto: { x, que, letra, donde } y el texto en llano, que la máquina sí entiende. Pura. */
export function enLlano(l, x) {
  const v = []; let t = x; for (const d of dichosDe(l)) { const m = t.match(d.re); if (!m) continue; const y = d.llano ? d.llano(t.slice(0, m.index), ...m) : ''; v.push({ x: m[0], que: d.que, letra: d.letra, donde: d.donde, ll: y }); if (y) { t = t.slice(0, m.index) + (/^\p{Lu}/u.test(m[0]) && /(?:^|[.!?¿¡:«»“”"—-])\s*$/.test(t.slice(0, m.index)) && !/^\p{Lu}/u.test(y) ? y[0].toUpperCase() + y.slice(1) : y) + t.slice(m.index + m[0].length); } }
  return { t, v };
}

// ---- La ortografía de antes ----
const conCaja = (de, a) => (de[0] !== de[0].toLowerCase() ? a[0].toUpperCase() + a.slice(1) : a); const cambiaP = (x, m) => x.replace(/[\p{L}]+(?:['’][\p{L}]+)*['’]?/gu, (w) => { const y = m[w.toLowerCase().replaceAll('’', "'")]; return y ? conCaja(w, y) : w; });
const VIEJAS = {
  en: { thou: 'you', thee: 'you', thy: 'your', thine: 'yours', ye: 'you', hath: 'has', doth: 'does', hast: 'have', dost: 'do', art: 'are', wilt: 'will', shalt: 'shall', wert: 'were', wast: 'were', didst: 'did', hadst: 'had', canst: 'can', couldst: 'could', wouldst: 'would', shouldst: 'should', mayst: 'may', "'tis": 'it is', "'twas": 'it was', "'twere": 'it were', "'twill": 'it will', "o'er": 'over', "ne'er": 'never', "e'er": 'ever', "e'en": 'even', whence: 'from where', wherefore: 'why', methinks: 'I think', quoth: 'said', nay: 'no', aye: 'yes', prithee: 'please', betwixt: 'between', saith: 'says', forsooth: 'indeed', anon: 'soon', yonder: 'over there', bade: 'told' },
  pt: { elle: 'ele', ella: 'ela', elles: 'eles', ellas: 'elas', ha: 'há', á: 'à', ás: 'às', he: 'é', hum: 'um', huma: 'uma', pae: 'pai', paes: 'pais', mãi: 'mãe', ahi: 'aí', hontem: 'ontem', ceo: 'céu', deos: 'deus', cousa: 'coisa', cousas: 'coisas', dous: 'dois', mui: 'muito', poude: 'pôde', egreja: 'igreja', edade: 'idade', eguaes: 'iguais', egual: 'igual', quasi: 'quase', hombro: 'ombro' },
  it: { "'l": 'il', "i'": 'io', core: 'cuore', cor: 'cuore', veggio: 'vedo', veggo: 'vedo', elli: 'egli', ei: 'egli', sanza: 'senza', etade: 'età', cittade: 'città', virtute: 'virtù', pietade: 'pietà', "ond'io": 'per cui io', avea: 'aveva', avean: 'avevano', vedea: 'vedeva', facea: 'faceva', dicea: 'diceva', dovea: 'doveva', potea: 'poteva', fia: 'sarà', fora: 'sarebbe', mirai: 'guardai', loco: 'luogo', foco: 'fuoco', novo: 'nuovo', omo: 'uomo', alma: 'anima', speme: 'speranza', augelli: 'uccelli', giugne: 'giunge', convien: 'conviene' },
  de: { seyn: 'sein', bey: 'bei', dabey: 'dabei', sey: 'sei', giebt: 'gibt', gieb: 'gib', gieng: 'ging', fieng: 'fing', hieng: 'hing', itzt: 'jetzt', jetzo: 'jetzt', kömmt: 'kommt', funfzig: 'fünfzig', todt: 'tot', todten: 'toten', nemlich: 'nämlich', wol: 'wohl', gescheidt: 'gescheit', eilf: 'elf' },
  nl: { zoo: 'zo', eene: 'een', geene: 'geen', mensch: 'mens', menschen: 'mensen', wenschen: 'wensen', visch: 'vis', mijne: 'mijn', zijne: 'zijn', hare: 'haar', uwe: 'uw', den: 'de', dien: 'die', oogenblik: 'ogenblik', gelooven: 'geloven' },
};
/** Lo que se escribía de otra manera, como se escribe hoy, solo para que la máquina entienda. La hoja no cambia. Pura. */
export function deHoyT(l, x) {
  let t = VIEJAS[l] ? cambiaP(l === 'en' ? x.replace(/(?<!\p{L})['’](tis|twas|twere|twill)(?!\p{L})/giu, (m, w) => (/^[tT]/.test(w) && w[0] === 'T' ? `It ${{ tis: 'is', twas: 'was', twere: 'were', twill: 'will' }[w.toLowerCase()]}` : `it ${{ tis: 'is', twas: 'was', twere: 'were', twill: 'will' }[w]}`)) : l === 'it' ? x.replace(/(?<!\p{L})[’']l(?!\p{L})/gu, 'il').replace(/\b(ne|de|a|da|su|co) (la|le|lo|li|gli)\b/g, (m, a, b) => a + (/^g?li$/.test(b) ? 'gli' : `l${b}`)) : x, VIEJAS[l]) : x;
  if (l === 'en') t = t.replace(/(?<!\p{L})([a-z]{3,}?)eth(?!\p{L})/gu, (w, r) => (/^(te|be?ne|twenti|thirti|fifti)$/.test(r) || w === 'teeth' ? w : r + (/([vczsg]|om|[^e]ak|ov)$/.test(r) ? 'es' : 's')));
  if (l === 'pt') { t = t.replace(/(?<!\p{L})([dn])['’](?=um|ell|est|ess|iss|ist|aqu|ahi|onde|outr)/giu, '$1'); t = t.replace(/[\p{L}]+/gu, (w, i) => { if (i && /^\p{Lu}/u.test(w)) return w; const y = w.replace(/ph/g, 'f').replace(/th/g, 't').replace(/([^aeiou]|^)rh/g, '$1r').replace(/chr/g, 'cr').replace(/(bb|cc|dd|ff|gg|ll|mm|nn|pp|tt)/g, (z) => z[0]).replace(/^sc(?=[ei])/, 'c').replace(/ah(?=[ií])/g, 'a').replace(/aes$/, 'ais').replace(/(?<=\p{L})y(?=\p{L})/gu, 'i'); return y; }); }
  if (l === 'de') t = t.replace(/[\p{L}]*th[\p{L}]*/giu, (w) => (/^(ge|ver|be|ab|an|auf|aus|un|miss|mit|zu)?(thu|that|thät|gethan|thür|theil|thier|thal|thau|thrän|thurm|thürm)|(werth|muth|roth|noth|rath|blüth|fluth|gluth|heirath|mieth|wirth|athem)/i.test(w) ? w.replace(/th/g, 't').replace(/Th/g, 'T') : w));
  if (l === 'nl' && /(?<!\p{L})(zoo|eene|geene|mensch|menschen|zooals|den)(?!\p{L})/iu.test(x)) t = t.replace(/(?<=\p{L})sch(?!\p{L})/gu, 's').replace(/([aeo])\1(?=[bdfghklmnprstvwz](?:en|e)(?!\p{L}))/gu, (m, v, i, todo) => (/twee$/i.test(todo.slice(0, i + 2)) ? m : v));
  return t;
}

// ---- Palabras que engañan y palabras que no caben en una sola ----
const FALSOS_T = {
  en: 'actually en realidad, no actualmente|eventually al final, no eventualmente|embarrassed avergonzado, no embarazada|library biblioteca, no librería|constipated estreñido, no constipado|sensible sensato, no sensible|carpet tapete, no carpeta|exit salida, no éxito|assist ayudar, no asistir|attend asistir, no atender|pretend fingir, no pretender|realize darse cuenta, no realizar|fabric tela, no fábrica|lecture conferencia, no lectura|parents padres, no parientes|sympathetic comprensivo, no simpático|bizarre extraño, no valiente|disgust asco, no disgusto|gracious amable, no gracioso|idiom dicho, no idioma|large grande, no largo|molest abusar, no molestar|rope cuerda, no ropa|soap jabón, no sopa|success éxito, no suceso|vicious cruel, no vicioso|casualty víctima, no casualidad|advertisement anuncio, no advertencia|discuss conversar, no discutir|argument discusión, no solo argumento|deception engaño, no decepción|conductor director de orquesta, no conductor|grocery mercado, no grosería|ultimately al final, no últimamente|villain malvado; antes, campesino|quiet callado, no quieto|once una vez, no once',
  fr: 'entendre oír, no entender|salir ensuciar, no salir|nombre número, no nombre|sale sucio, no sale|constiper estreñir, no constipar|gâteau torta, no gato|attendre esperar, no atender|demander pedir o preguntar, no demandar|discuter conversar, no discutir|quitter dejar, no quitar|sol suelo, no sol|cadre marco, no cuadro|cigare puro, no cigarro|corsage blusa, no corsé|équipage tripulación, no equipaje|gourmand goloso, no gourmet|jupe falda, no chupa|enfermer encerrar, no enfermar|subir sufrir, no subir|car porque, no carro|débile tonto, no débil|figure cara, no figura|large ancho, no largo|marcher caminar, no marchar|mari marido, no Mari|ombre sombra, no hombre|pourtant sin embargo, no por tanto|procurer conseguir, no procurar|tabac tabaco; también, la tienda|timbre estampilla, no timbre|contester discutir algo, no contestar',
  pt: 'esquisito raro, no exquisito|polvo pulpo, no polvo|apelido apodo, y apellido en Portugal|oficina taller, no oficina|largo ancho, no largo|cena escena, no cena|borracha caucho, no ebria|vaso florero, no vaso|copo vaso, no copo|escritório oficina, no escritorio|escova cepillo, no escoba|vassoura escoba, no basura|rato ratón, no rato|sobremesa postre, no sobremesa|prejuízo pérdida, no prejuicio|puxar jalar, no empujar|pronto listo, no pronto|saco bolsa, no saco|sobrenome apellido, no sobrenombre|talher cubierto, no taller|embaraçada avergonzada, no embarazada|espantoso asombroso, a veces no horrible|esticar estirar, no estacar|acordar despertar, no acordar|brincar jugar, no brincar|todavia sin embargo, no todavía|logo pronto, no luego|ligar llamar por teléfono, no amarrar|latido ladrido, no latido|firma empresa, no firma|osso hueso, no oso|aula clase, no salón|rua calle, no rúa|ainda todavía|ótimo muy bueno, no el mejor',
  it: 'burro mantequilla, no burro|salire subir, no salir|guardare mirar, no guardar|largo ancho, no largo|caldo caliente, no caldo|topo ratón, no topo|gamba pierna, no gamba|camino chimenea, no camino|pronto listo, y «aló» al teléfono|asino burro, no asesino|bagno baño|cantina sótano, no cantina|carta papel, no carta|contestare discutir, no contestar|equipaggio tripulación, no equipaje|fermare detener, no firmar|gara competencia, no garra|imbarazzata avergonzada, no embarazada|nudo desnudo, no nudo|officina taller, no oficina|primo primero, no primo|prossimo siguiente, no próximo solamente|seta seda, no hongo|sentire oír y sentir|sembrare parecer, no sembrar|stanco cansado, no estanco|subire sufrir, no subir|tappeto tapete|tornare volver, no tornar|vaso florero, no vaso|vestito vestido, y también traje de hombre|autista conductor, no autista|cuore corazón|ostinato terco|squisito delicioso, no raro',
  de: 'Gift veneno, no regalo|bald pronto, no calvo|Rat consejo, no rata|Rente pensión, no renta|Gymnasium colegio, no gimnasio|Kind niño; en inglés es «amable»|Tag día, no etiqueta|also entonces, no también|brav obediente, no bravo|Kater gato macho y resaca|Chef jefe, no cocinero|Dom catedral, no domo|Fabrik fábrica, no tela|Handy celular|Rock falda, no roca|Tasse taza|bekommen recibir; en inglés «become» es volverse|wer quién; en inglés «where» es dónde|spenden donar, no gastar|sensibel sensible, no sensato|Konkurrenz competencia, no concurrencia|Infusion suero, no té|Mappe carpeta, no mapa|Novelle novela corta, no novela|Roman novela, no romano|Regal estante, no regalo|Balance equilibrio|Kompass brújula, no compás|Messe misa y feria|Präservativ condón, no conservante',
  ca: 'llarg largo|cama pierna, no cama|got vaso, no godo|plegar terminar de trabajar, y doblar|sortir salir, no surtir|oncle tío|cosí primo, no cosí|dona mujer, no dona|gos perro, no gozo|ganes ganas|mai nunca, no mayo|mes más, no mes|nen niño|poc poco|quadre cuadro|rentar lavar, no rentar|seure sentarse, no seguro|tancar cerrar, no tanque|trucar llamar por teléfono, no trucar|vaixell barco, no vajilla',
  nl: 'lijst lista y marco|slim listo, no delgado|brave obediente, no valiente|kamer cuarto, no cámara|map carpeta, no mapa|raar extraño|roman novela, no romano|mist niebla|eventueel si acaso, no al final|actueel actual, no real|monster muestra, y también monstruo|enkel tobillo, solo y sencillo|dier animal; en inglés «deer» es venado|mooi bonito|pet gorra, no mascota|varen navegar, no varar',
};
const falsos = {}; const falsosDe = (l) => (falsos[l] ||= new Map((FALSOS_T[l] || '').split('|').filter(Boolean).map((x) => { const i = x.indexOf(' '); return [x.slice(0, i).toLowerCase(), x.slice(i + 1)]; })));
/** Si la palabra engaña a quien habla español, qué quiere decir de verdad. Pura. */
export const enganosa = (l, w) => { const m = falsosDe(l).get(w.toLowerCase()); return m && / no |«/.test(m) ? m : ''; };
/** Palabras que otra lengua tiene y la nuestra dice con una frase: [palabra, lengua, qué quiere decir]. */
export const SIN_PAREJA = [
  ['saudade', 'pt', 'Extrañar algo con gusto y con dolor a la vez, aunque nunca vuelva o nunca haya sido.'], ['desenrascanço', 'pt', 'Salir de un problema con lo que haya a la mano y sin haberlo planeado.'], ['cafuné', 'pt', 'Pasarle los dedos por el pelo a alguien, con cariño.'], ['madrugada', 'pt', 'Existe en español y en portugués; el inglés tiene que decir «las horas pequeñas».'],
  ['dépaysement', 'fr', 'Lo raro que se siente todo cuando uno no está en su país.'], ['flâner', 'fr', 'Caminar la ciudad sin rumbo, por el gusto de mirarla.'], ['retrouvailles', 'fr', 'La alegría de volverse a encontrar después de mucho tiempo.'],
  ['Schadenfreude', 'de', 'Alegrarse de que a otro le vaya mal.'], ['Fernweh', 'de', 'Lo contrario de extrañar la casa: las ganas de estar lejos.'], ['Waldeinsamkeit', 'de', 'La sensación de estar a solas en un bosque.'], ['Torschlusspanik', 'de', 'El miedo a que se acabe el tiempo para hacer algo. Al pie de la letra: pánico a que cierren la puerta.'], ['Weltschmerz', 'de', 'El dolor de ver que el mundo no es como debería.'],
  ['abbiocco', 'it', 'El sueño que da después de almorzar bien.'], ['meriggiare', 'it', 'Descansar a la sombra en las horas de más calor.'], ['gattara', 'it', 'La señora que cuida y alimenta a los gatos de la calle.'], ['serendipity', 'en', 'Encontrar algo bueno mientras se busca otra cosa. La inventó Horace Walpole en 1754.'], ['cringe', 'en', 'La vergüenza que da ver a otro hacer algo penoso. En España: vergüenza ajena.'],
  ['gezelligheid', 'nl', 'Lo acogedor de un rato con otros: el sitio, la gente y la luz.'], ['uitwaaien', 'nl', 'Salir a caminar con viento para despejar la cabeza.'], ['enxaneta', 'ca', 'La niña o el niño que corona un castillo de gente.'], ['sobremesa', 'es', 'Quedarse conversando después de comer. En casi ninguna otra lengua cabe en una palabra.'], ['estrenar', 'es', 'Usar algo por primera vez. El inglés no tiene un verbo para eso.'], ['querencia', 'es', 'El lugar al que uno vuelve porque ahí se siente seguro.'], ['friolento', 'es', 'Quien siente frío más que los demás.'],
];
/** La misma cosa en cada tierra: [qué es, { cómo se dice: dónde }]. */
export const VARIAS = [
  ['El bus de la ciudad', { bus: 'Colombia, Panamá y Perú', camión: 'México', colectivo: 'Argentina', guagua: 'Cuba, Puerto Rico, República Dominicana y Canarias', micro: 'Chile', camioneta: 'Guatemala', buseta: 'Colombia', bondi: 'Argentina y Uruguay' }],
  ['El tubito para tomar gaseosa', { pitillo: 'Colombia y Venezuela', popote: 'México', pajita: 'España y Argentina', sorbete: 'Ecuador y Perú', cañita: 'Perú', bombilla: 'Chile', calimete: 'República Dominicana', carrizo: 'Panamá', absorbente: 'Cuba', sorbeto: 'Puerto Rico' }],
  ['El maíz que revienta', { crispetas: 'Colombia', palomitas: 'México y España', pochoclo: 'Argentina', cotufas: 'Venezuela y Canarias', canguil: 'Ecuador', cabritas: 'Chile', pop: 'Uruguay', pipoca: 'Bolivia', pororó: 'Paraguay', canchita: 'Perú', millo: 'Panamá' }],
  ['La resaca', { guayabo: 'Colombia', cruda: 'México', ratón: 'Venezuela', goma: 'Centroamérica', caña: 'Chile', chuchaqui: 'Ecuador', resaca: 'España, Argentina y Perú' }],
  ['Echar dedo en la carretera', { 'echar dedo': 'Colombia', 'pedir aventón': 'México', 'hacer dedo': 'Argentina, Chile, Uruguay y España', 'pedir cola': 'Venezuela', 'pedir botella': 'Cuba', 'pedir pon': 'Puerto Rico', 'pedir jalón': 'Guatemala y Honduras' }],
  ['El amigo', { parce: 'Colombia', cuate: 'México', pana: 'Venezuela y Ecuador', causa: 'Perú', mae: 'Costa Rica', asere: 'Cuba', che: 'Argentina', tío: 'España', weón: 'Chile' }],
  ['El trabajo', { camello: 'Colombia y Ecuador', chamba: 'México y Perú', laburo: 'Argentina y Uruguay', curro: 'España', pega: 'Chile', brete: 'Costa Rica', pincha: 'Cuba' }],
  ['El dinero', { plata: 'Casi toda Suramérica', lana: 'México', guita: 'Argentina', pasta: 'España', real: 'Venezuela', harina: 'Costa Rica', chavos: 'Puerto Rico', cuartos: 'República Dominicana' }],
  ['Muy bueno', { bacano: 'Colombia', chido: 'México', guay: 'España', copado: 'Argentina', bacán: 'Chile y Perú', chévere: 'Venezuela, Colombia y el Caribe', tuanis: 'Costa Rica', macanudo: 'Argentina y Uruguay' }],
  ['La cometa', { cometa: 'Colombia, Perú y España', papalote: 'México y Cuba', barrilete: 'Argentina y Guatemala', volantín: 'Chile', chiringa: 'Puerto Rico', papagayo: 'Venezuela', chichigua: 'República Dominicana', piscucha: 'El Salvador', pandorga: 'Paraguay' }],
  ['La alberca', { piscina: 'Colombia y España', alberca: 'México', pileta: 'Argentina' }],
  ['El esfero', { esfero: 'Bogotá y Ecuador', lapicero: 'Antioquia y Perú', birome: 'Argentina', pluma: 'México y Cuba', boli: 'España', lápiz_pasta: 'Chile' }],
  ['La camiseta', { camiseta: 'Colombia y España', playera: 'México y Guatemala', remera: 'Argentina', polera: 'Chile y Bolivia', franela: 'Venezuela', polo: 'Perú', pulóver: 'Cuba' }],
  ['El fríjol', { fríjol: 'Colombia', frijol: 'México y Centroamérica', poroto: 'Argentina, Chile y Uruguay', caraota: 'Venezuela', habichuela: 'Puerto Rico y República Dominicana', judía: 'España', alubia: 'Norte de España' }],
  ['El maní', { maní: 'Casi toda América', cacahuate: 'México', cacahuete: 'España' }],
  ['El aguacate', { aguacate: 'Colombia, México y España', palta: 'Perú, Chile y Argentina' }],
  ['La fresa', { fresa: 'Colombia, México y España', frutilla: 'Chile, Argentina y Ecuador' }],
  ['La batata', { batata: 'Colombia y Argentina', camote: 'México, Perú y Chile', boniato: 'Cuba, Uruguay y España' }],
  ['El niño', { pelao: 'Costa colombiana y Panamá', chino: 'Bogotá', chamaco: 'México y Cuba', pibe: 'Argentina', chamo: 'Venezuela', cabro: 'Chile', güila: 'Costa Rica', cipote: 'Honduras y El Salvador', patojo: 'Guatemala', chaval: 'España', botija: 'Uruguay', guambra: 'Ecuador' }],
  ['El bebé', { bebé: 'En todas partes', guagua: 'Chile, Perú, Bolivia y Ecuador' }],
  ['La cerveza', { pola: 'Colombia', chela: 'México, Perú y Chile', birra: 'Argentina y Costa Rica', fría: 'Venezuela y República Dominicana', caña: 'España, la de barril' }],
  ['El carro', { carro: 'Colombia, Venezuela y Centroamérica', coche: 'España y México', auto: 'Argentina, Chile y Perú', máquina: 'Cuba' }],
  ['Parquear', { parquear: 'Colombia, Cuba y Centroamérica', estacionar: 'México, Argentina y Chile', aparcar: 'España', cuadrar: 'Perú' }],
  ['El celular', { celular: 'América', móvil: 'España' }],
  ['La chaqueta', { chaqueta: 'Colombia', campera: 'Argentina y Uruguay', chamarra: 'México', casaca: 'Perú', cazadora: 'España', chompa: 'Ecuador', chumpa: 'Guatemala' }],
  ['La torta de cumpleaños', { torta: 'Colombia, Argentina y Perú', pastel: 'México', tarta: 'España', bizcocho: 'Puerto Rico y República Dominicana', cake: 'Cuba', queque: 'Costa Rica' }],
  ['Tener pereza', { pereza: 'Colombia y España', flojera: 'México, Chile y Perú', fiaca: 'Argentina' }],
  ['La llanta pinchada', { pinchada: 'Colombia, Argentina y España', ponchada: 'México y Cuba', espichada: 'Venezuela' }],
  ['La tienda de la esquina', { tienda: 'Colombia', abarrotes: 'México', almacén: 'Argentina', bodega: 'Perú, Cuba y Venezuela', colmado: 'República Dominicana', pulpería: 'Costa Rica y Honduras', ultramarinos: 'España' }],
].map(([q, o]) => [q, Object.fromEntries(Object.entries(o).map(([k, v]) => [k.replaceAll('_', ' '), v]))]);
/** ¿Cómo se dice esto en otras tierras? Devuelve el renglón de VARIAS donde está la palabra. Pura. */
export const enOtrasTierras = (w) => { const q = w.toLowerCase(); return VARIAS.find(([, o]) => Object.keys(o).some((k) => k === q || `${k}s` === q)) || null; };

// ---- ¿Se puede confiar? ----
/** Señales de que una traducción salió mal: '' si no hay ninguna. Pura. */
export function dudosaT(a, b) {
  const n = (s) => (s.match(/\d+/g) || []).map(Number).sort((x, y) => x - y).join(); if (!b.trim()) return 'vacía'; if (a.length > 40 && (b.length / a.length < 0.42 || b.length / a.length > 2.3)) return 'largo'; if (n(a) !== n(b) && /\d/.test(a)) return 'cifras';
  const p = b.toLowerCase().match(/[\p{L}]+/gu) || []; const v = new Map(); for (let i = 0; i + 2 < p.length; i++) { const k = p.slice(i, i + 3).join(' '); v.set(k, (v.get(k) || 0) + 1); } const orig = a.toLowerCase().match(/[\p{L}]+/gu) || []; if ([...v].some(([k, c]) => c > 2 && c > orig.join(' ').split(k.split(' ')[0]).length)) return 'repite';
  const s = new Set(a.match(/(?<!\p{L})\p{Ll}{6,}(?!\p{L})/gu) || []); const q = b.match(/(?<!\p{L})\p{Ll}{6,}(?!\p{L})/gu) || []; return q.length > 3 && q.filter((w) => s.has(w) && !/(al|or|ar|ble|ista|ico|ica)$/.test(w)).length / q.length > 0.4 ? 'sin traducir' : '';
}
