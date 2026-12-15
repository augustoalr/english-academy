# 02 — Complete Language Inventories: Grammar, Vocabulary, Communicative Functions & Pronunciation (A1–B1)

**Proyecto:** English Academy  
**Versión:** 1.0  
**Estado editorial:** `DRAFT` — Inventarios lingüísticos completos listos para revisión lingüística y académica humana.  
**Documento hermano:** [`01_MASTER_SYLLABUS.md`](./01_MASTER_SYLLABUS.md) (trazabilidad 1 a 1 mediante IDs estables).  
**Convención editorial:** Explicaciones en español neutro internacional; ejemplos y formas principales en **inglés internacional base estadounidense (`US`)**, anotando variantes británicas (`UK`) relevantes (`ADR 0001`).

---

## 1. Taxonomía de IDs Estables y Mapeo para Ingeniería

Estos cuatro inventarios alimentan directamente el etiquetado de lecciones (`grammar_tags`, `vocabulary_tags`, `skill_tags`), el motor de ejercicios y el *Smart Review* determinista definidos en `docs/spec/04`, `05` y `06`.

| Inventario | Prefijo ID | Cantidad | Uso técnico en BD / Contenido |
|---|---|---|---|
| **A. Gramática** | `GRM-{LEVEL}-{NN}` | 66 ítems (`22 A1 + 22 A2 + 22 B1`) | `grammar_tags[]` en `lessons`, `exercises`, `review_items` |
| **B. Vocabulario y léxico** | `VOC-{LEVEL}-{NN}` | 36 bloques temáticos (`12 × 3`) | `vocabulary_tags[]` y semilla base de `vocabulary_items` |
| **C. Funciones comunicativas** | `FUN-{LEVEL}-{NN}` | 36 funciones (`12 × 3`) | Vinculación de objetivos de unidad/lección con tareas `apply` |
| **D. Pronunciación e inteligibilidad** | `PRO-{LEVEL}-{NN}` | 36 focos progresivos (`12 × 3`) | Guías visuales de acento/contraste (Vertical Slice) y guiones de `media_assets` (fase audio) |

> **Regla de no mutación de IDs:** Una vez publicada una versión de lección que referencia un ID (`GRM-*`, `VOC-*`, `FUN-*`, `PRO-*`), el ID nunca se recicla para otro concepto; si un ítem se retira o divide, se crea un ID nuevo.

---

## 2. Inventario A — Gramática Progresiva (A1–B1)

### 2.1 Nivel A1 (`GRM-A1-01` a `GRM-A1-22`)

#### `GRM-A1-01` — Subject Pronouns (`pronombres_sujeto`)
- **Name:** Subject Pronouns / Pronombres personales sujeto
- **Form:** `I, you (sg/pl), he, she, it, we, they` + verbo conjugado.
- **Meaning and use:** Sustituyen al sujeto de la oración. En inglés el sujeto es **obligatorio** casi siempre (excepto imperativos), a diferencia del español, donde suele omitirse. `It` se usa para cosas, animales no personificados, clima, hora y distancia. `I` se escribe siempre en mayúscula.
- **Structures (+/-/?):** N/A como categoría léxica; anteceden al verbo en afirmativo/negativo (`She is…`, `They don't…`) y siguen al auxiliar en preguntas (`Is she…?`, `Do they…?`).
- **Examples:** `I'm Ana.` (*Soy Ana.*) · `It's a big city.` (*Es una ciudad grande.*) · `They are engineers.` (*Son ingenieros.*)
- **Common errors (L1 ES):** Omitir el sujeto (`*Is very cold today` → `It's very cold today`; `*Am from Mexico` → `I'm from Mexico`); usar `he/she` para objetos inanimados (`*The table, she is brown` → `It is brown`).
- **Prerequisites:** Ninguno.
- **First introduction:** `A1-U01`.
- **Subsequent practice & recycling:** Todas las unidades (`A1-U02`–`B1-U12`); contraste directo con pronombres objeto en `A1-U11` y `A2-U04`.
- **Level-placement rationale:** Piedra angular de la sintaxis inglesa; imprescindible desde el primer enunciado en A1.

#### `GRM-A1-02` — Verb *be* in Present Simple (`be_presente`)
- **Name:** Verb *be* (Present Simple) / Verbo *be* en presente (ser y estar)
- **Form:** `I am ('m)` · `you/we/they are ('re)` · `he/she/it is ('s)`.
- **Meaning and use:** Cubre tanto *ser* (identidad, profesión, nacionalidad, descripción) como *estar* (ubicación, estado de ánimo) y la expresión de la **edad** (`I'm 30`). Las contracciones son la norma en el habla y la escritura informal.
- **Structures (+/-/?):**
  - **(+):** `S + am/is/are + complemento` (`She's a doctor.`)
  - **(-):** `S + am not / isn't / aren't` (`They aren't from Spain.` / `They're not from Spain.`)
  - **(?):** `Am/Is/Are + S + …?` → `Yes, I am.` *(sin contracción en respuesta corta afirmativa)* / `No, I'm not.`
- **Examples:** `I'm from Colombia, and my partner is from Chile.` · `Are you a student? — Yes, I am.` · `He isn't at home right now.`
- **Common errors (L1 ES):** Usar `have` para la edad (`*I have 25 years` → `I'm 25 years old`); contraer respuestas cortas afirmativas (`*Yes, I'm` → `Yes, I am`); usar `do` con *be* (`*Do you be ready?` → `Are you ready?`).
- **Prerequisites:** `GRM-A1-01`.
- **First introduction:** `A1-U01`.
- **Subsequent practice & recycling:** `A1-U02`, `A1-U03`, `A1-U05`, `A1-U11`, `A1-U12`; base de `be + V-ing` (`A1-U11`, `A2-U04`) y pasado `was/were` (`A2-U01`).
- **Level-placement rationale:** Verbo más frecuente del inglés y necesario para presentarse, dar datos personales y describir estados en A1.

#### `GRM-A1-03` — Basic *Wh-* Questions with *be* (`preguntas_wh_be`)
- **Name:** Basic *Wh-* Questions with *be* / Preguntas abiertas básicas con *be*
- **Form:** `What / Where / Who / How / How old / When` + `am/is/are` + `S`?
- **Meaning and use:** Solicitan información específica (identidad, origen, edad, hora, fecha, ubicación) en lugar de una respuesta sí/no. Contracciones frecuentes en habla: `What's`, `Where's`, `Who's`.
- **Structures (+/-/?):** **(?):** `Wh- + is/are + S (+ preposición)?` (`Where are you from?`, `Who is that?`, `How old is your sister?`).
- **Examples:** `What's your email address?` · `Where are your keys?` · `How old is he?`
- **Common errors (L1 ES):** Invertir el orden o duplicar el sujeto (`*Where you are from?` → `Where are you from?`); colocar `from` al principio en registro cotidiano (`*From where are you?` → `Where are you from?`).
- **Prerequisites:** `GRM-A1-01`, `GRM-A1-02`.
- **First introduction:** `A1-U01` (`What, Where`); ampliado en `A1-U02` (`Who, How old`) y `A1-U05` (`When, What time`).
- **Subsequent practice & recycling:** `A1-U04`, `A1-U08`, `A1-U12`, `A2-U01`, `B1-U10` (contraste con preguntas indirectas).
- **Level-placement rationale:** Permite pasar de frases aisladas a interacción real pregunta-respuesta desde la Unidad 1.

#### `GRM-A1-04` — Indefinite Articles `a / an` (`articulos_indefinidos`)
- **Name:** Indefinite Articles `a / an` / Artículos indefinidos `a / an`
- **Form:** `a` + sonido consonántico (`a teacher, a university`); `an` + sonido vocálico (`an engineer, an hour`).
- **Meaning and use:** Preceden a sustantivos contables en singular cuando se mencionan por primera vez o designan una profesión/categoría. En inglés es **obligatorio** incluir `a/an` antes de profesiones en singular, a diferencia del español (*Soy arquitecto*).
- **Structures (+/-/?):** Aplicable en cualquier polaridad con sustantivos contables singulares (`She's an architect`, `I don't have a car`, `Is it an app?`). Nunca con plurales ni incontables.
- **Examples:** `He's an accountant.` (*Es contador.*) · `That's a useful website.` (*Ese es un sitio web útil.*)
- **Common errors (L1 ES):** Omitir `a/an` con trabajos (`*I am teacher` → `I am a teacher`); elegir `an` por letra y no por sonido (`*an university` → `a university`; `*a hour` → `an hour`).
- **Prerequisites:** `GRM-A1-02`.
- **First introduction:** `A1-U01` (con profesiones); ampliado en `A1-U06` (`a/an/the`) y `A1-U07` (contables/incontables).
- **Subsequent practice & recycling:** `A1-U03`, `A1-U06`, `A1-U07`, `A1-U09`, `A2-U04`.
- **Level-placement rationale:** Imprescindible desde las presentaciones de A1-U01 para evitar calcos del español.

#### `GRM-A1-05` — Possessive Adjectives (`adjetivos_posesivos`)
- **Name:** Possessive Adjectives / Adjetivos posesivos
- **Form:** `my, your, his, her, its, our, their` + sustantivo.
- **Meaning and use:** Indican pertenencia o relación. En inglés concuerdan con el **poseedor** (y su género en 3.ª persona singular: `his` = de él, `her` = de ella), nunca con el objeto poseído ni cambian en plural.
- **Structures (+/-/?):** Determinante antes del sustantivo en cualquier oración (`My name is…`, `Their parents aren't here`, `What's her phone number?`).
- **Examples:** `Her brother lives in Toronto.` (*Su hermano [de ella] vive en Toronto.*) · `Our classes start at six.` (*Nuestras clases empiezan a las seis.*)
- **Common errors (L1 ES):** Confundir `his` y `her` cuando el sustantivo poseído tiene género distinto en español (`*Carlos and her mother` → `Carlos and his mother`); pluralizar el posesivo (`*ours friends` → `our friends`); confundir `its` (posesivo) con `it's` (`it is`).
- **Prerequisites:** `GRM-A1-01`, `GRM-A1-02`.
- **First introduction:** `A1-U02`.
- **Subsequent practice & recycling:** `A1-U03`, `A1-U06`, `A1-U11`, `A2-U01`, `B1-U05` (`whose`).
- **Level-placement rationale:** Necesario en A1-U02 para intercambiar datos personales (`my email`, `his last name`) y describir familia en A1-U03.

#### `GRM-A1-06` — Verb *have* for Possession & Family (`have_posesion`)
- **Name:** Verb *have* (US base; UK *have got* note) / Verbo *have* para posesión y familia
- **Form:** `I/you/we/they have` · `he/she/it has`. *(Nota `UK`: `have got / has got`, neg. `haven't/hasn't got`, preg. `Have you got…?`).*
- **Meaning and use:** Expresa relaciones familiares, posesión y rasgos físicos (`She has brown eyes`). Siguiendo `ADR 0001`, el curso enseña `have/has` con auxiliar `do/does` como estándar `US` internacional, enseñando `have got` de forma receptiva y aceptándola en respuestas abiertas/variantes cuando corresponda.
- **Structures (+/-/?):**
  - **(+):** `I have two sisters.` / `He has a dog.`
  - **(-):** `I don't have a car.` / `She doesn't have any brothers.` *(bloque en U03; sistematizado en U04)*
  - **(?):** `Do you have any sisters? — Yes, I do. / No, I don't.`
- **Examples:** `I have an older sister.` · `Does your apartment have a balcony?` · *(UK equivalente: `Have you got an older sister?`)*
- **Common errors (L1 ES):** Negar `have` sin auxiliar (`*I haven't a car` en US estándar → `I don't have a car` o UK `I haven't got a car`); usar `have` para edad o sensaciones físicas con *be* (`*I have cold/hungry` → `I'm cold/hungry`).
- **Prerequisites:** `GRM-A1-01`, `GRM-A1-05`.
- **First introduction:** `A1-U03`.
- **Subsequent practice & recycling:** `A1-U04`, `A1-U06`, `A1-U07`, `A1-U11` (`be` vs `have` en descripciones), `A2-U03` (`have a headache`).
- **Level-placement rationale:** Imprescindible en A1-U03 para familia y posesión; alinear con `US` desde el inicio evita duplicar sistemas en el principiante.

#### `GRM-A1-07` — Possessive `'s` and `s'` (`posesivo_s`)
- **Name:** Possessive `'s` / Genitivo sajón (`'s` y `s'`)
- **Form:** `poseedor singular + 's + poseído` (`Ana's sister`); `plural en -s + '` (`my parents' house`); `plural irregular + 's` (`the children's room`).
- **Meaning and use:** Expresa pertenencia y parentesco para personas y animales con más naturalidad que `of` (`my friend's car`, no `*the car of my friend`).
- **Structures (+/-/?):** Sintagma nominal utilizable en cualquier oración; distinguir visual y contextualmente `'s` posesivo (`Tom's sister`) de `'s` contracción de `is` (`Tom's tall`).
- **Examples:** `This is my mom's sister.` · `My friends' apartment is downtown.`
- **Common errors (L1 ES):** Calcar el orden español con `of` (`*the house of my brother` → `my brother's house`); poner `'s` en el objeto poseído (`*brother's my`).
- **Prerequisites:** `GRM-A1-05`, `GRM-A1-06`.
- **First introduction:** `A1-U03`.
- **Subsequent practice & recycling:** `A1-U06`, `A1-U09`, `A1-U11`, `A2-U01`.
- **Level-placement rationale:** Recurso esencial de A1 para árboles familiares y relaciones cercanas.

#### `GRM-A1-08` — Basic Adjective Placement & Invariability (`adjetivos_posicion`)
- **Name:** Adjective Placement & Form / Posición e invariabilidad de adjetivos
- **Form:** `be + adj` (`The room is bright`) o `determinante + adj + sustantivo` (`a bright room`).
- **Meaning and use:** Los adjetivos en inglés van **antes** del sustantivo y son **invariables** (no tienen género ni plural `-s`). Orden básico al combinar dos adjetivos en A1: opinión/tamaño antes de color (`a small blue bag`).
- **Structures (+/-/?):** Sintagma nominal/predicativo válido en todas las polaridades (`She isn't shy`, `Do you want the red jacket?`).
- **Examples:** `They have two friendly dogs.` · `That's a very comfortable chair.`
- **Common errors (L1 ES):** Colocar el adjetivo después del sustantivo (`*a house big` → `a big house`); pluralizar adjetivos (`*cheap shoes` nunca `*cheaps shoes`; `*two talls brothers` → `two tall brothers`).
- **Prerequisites:** `GRM-A1-02`, `GRM-A1-04`.
- **First introduction:** `A1-U03`; expandido en `A1-U09` (ropa/colores) y `A1-U11` (descripciones).
- **Subsequent practice & recycling:** `A1-U06`, `A1-U09`, `A1-U11`, `A2-U07` (comparativos/superlativos).
- **Level-placement rationale:** Corrige desde el principio dos transferencias universales del español (orden y concordancia plural).

#### `GRM-A1-09` — Present Simple: Affirmative & Negative (`presente_simple_afirm_neg`)
- **Name:** Present Simple (Affirmative & Negative) / Presente simple afirmativo y negativo
- **Form:** `I/you/we/they + V` / `don't + V` · `he/she/it + V-s/-es/-ies` / `doesn't + V (forma base)`.
- **Meaning and use:** Expresa rutinas, hábitos cotidianos, hechos permanentes y horarios generales. Reglas ortográficas en 3.ª persona singular: `-es` tras `-ch/-sh/-s/-x/-o` (`watches, goes`), `-ies` tras consonante + `y` (`studies`), irregular `has`.
- **Structures (+/-/?):**
  - **(+):** `I wake up at 7:00.` / `She works from home.`
  - **(-):** `I don't drink coffee.` / `He doesn't drive to work.` *(el verbo vuelve a forma base)*
- **Examples:** `Carlos starts work at nine, but he doesn't work on Saturdays.`
- **Common errors (L1 ES):** Olvidar la `-s` en 3.ª persona (`*She live here` → `She lives here`); doble marca con `doesn't` (`*He doesn't likes` → `He doesn't like`); usar `no` sin auxiliar (`*I no work` → `I don't work`).
- **Prerequisites:** `GRM-A1-01`, `GRM-A1-06`.
- **First introduction:** `A1-U04`.
- **Subsequent practice & recycling:** `A1-U05`, `A1-U07`, `A1-U10`, `A1-U12`, `A2-U04` (contraste con continuo), `B1-U02` (cláusulas temporales).
- **Level-placement rationale:** Tiempo verbal central del nivel A1 para describir la vida diaria.

#### `GRM-A1-10` — Present Simple Questions (`presente_simple_preguntas`)
- **Name:** Present Simple Questions & Short Answers / Preguntas y respuestas cortas en presente simple
- **Form:** `(Wh-) + do/does + S + verbo en forma base…?`
- **Meaning and use:** Forma preguntas cerradas y abiertas sobre hábitos, gustos, horarios y datos cotidianos. En respuestas cortas se repite el auxiliar (`Yes, I do. / No, she doesn't.`), no el verbo principal.
- **Structures (+/-/?):**
  - **(? Sí/No):** `Do you live near here? — Yes, I do. / No, I don't.` · `Does he speak French? — Yes, he does.`
  - **(? Wh-):** `What time do you get up?` · `Where does your sister work?`
- **Examples:** `When does the pharmacy open?` · `Do they eat breakfast at home?`
- **Common errors (L1 ES):** Omitir `do/does` (`*Where you live?` → `Where do you live?`); añadir `-s` al verbo tras `does` (`*Does she works?` → `Does she work?`); mezclar `be` con `do` (`*Are you work here?` → `Do you work here?`).
- **Prerequisites:** `GRM-A1-03`, `GRM-A1-09`.
- **First introduction:** `A1-U04`.
- **Subsequent practice & recycling:** `A1-U05`, `A1-U09`, `A1-U10`, `A1-U12`, `A2-U01` (base para `Did…?`).
- **Level-placement rationale:** Habilita la interacción bidireccional en presente simple durante todo A1.

#### `GRM-A1-11` — Adverbs of Frequency & Word Order (`adverbios_frecuencia`)
- **Name:** Adverbs of Frequency / Adverbios de frecuencia y su posición
- **Form:** `always, usually, often, sometimes, rarely/hardly ever, never`. Posición: **antes** del verbo principal (`I always cook`), pero **después** del verbo *be* (`She is never late`).
- **Meaning and use:** Indican con qué regularidad sucede una rutina. En inglés no se usa doble negación con `never` (`I never eat meat`, nunca `*I don't never eat`).
- **Structures (+/-/?):** **(+)** `I usually walk to work.` · **(-)** `I don't often eat out.` · **(?)** `Do you always drink tea?` / `How often do you…?` (ampliado en `A1-U10`).
- **Examples:** `We usually have dinner at 8:00.` · `My bus is rarely on time.`
- **Common errors (L1 ES):** Colocar el adverbio entre verbo y objeto (`*I drink always coffee` → `I always drink coffee`); doble negación con `never` (`*I don't never smoke` → `I never smoke`).
- **Prerequisites:** `GRM-A1-02`, `GRM-A1-09`.
- **First introduction:** `A1-U04`.
- **Subsequent practice & recycling:** `A1-U05`, `A1-U10`, `A2-U03`, `A2-U04`, `B1-U05` (contraste `usually` vs `used to`).
- **Level-placement rationale:** Enriquece de inmediato la descripción de hábitos en A1-U04 sin añadir tiempos verbales nuevos.

#### `GRM-A1-12` — Prepositions of Time (`at / on / in`) & Telling Time (`preposiciones_tiempo`)
- **Name:** Prepositions of Time (`at, on, in`) & Clock/Date Expressions / Preposiciones de tiempo, horas y fechas
- **Form:** `at` + hora/momento exacto (`at 7:30, at noon, at night`) · `on` + día/fecha (`on Monday, on May 4th, on weekends` US / `at the weekend` UK) · `in` + partes del día/meses/estaciones/años (`in the morning, in July, in winter, in 2026`).
- **Meaning and use:** Sitúan eventos y horarios con precisión. Incluye decir la hora (`It's 4:15` / `a quarter after four` US; nota `quarter past` UK) y fechas con ordinales (`May 12th` US).
- **Structures (+/-/?):** Complemento temporal normalmente al final (o inicio) de la oración (`The office opens at nine`, `Is your appointment on Tuesday?`).
- **Examples:** `My English class is on Tuesdays and Thursdays at 6:30 p.m.` · `We usually travel in August.`
- **Common errors (L1 ES):** Usar `in` para días de la semana (`*in Monday` → `on Monday`); añadir `the` antes de días (`*the Monday` → `on Monday`); usar `in` con `night` (`*in the night` por hábito general → `at night`).
- **Prerequisites:** `GRM-A1-02`, `GRM-A1-09`.
- **First introduction:** `A1-U05`.
- **Subsequent practice & recycling:** `A1-U10`, `A2-U01`, `A2-U02`, `A2-U05`, `B1-U01`.
- **Level-placement rationale:** El contraste `at/on/in` es una fuente persistente de error para hispanohablantes y debe anclarse temprano con horarios reales.

#### `GRM-A1-13` — `There is / There are` (`there_is_are`)
- **Name:** `There is / There are` / Existencia (*hay*)
- **Form:** Singular/incontable: `There is ('s)` · Plural: `There are` (sin contracción escrita estándar en plural).
- **Meaning and use:** Equivale al verbo impersonal español *hay*, pero en inglés **sí cambia entre singular y plural**. No debe confundirse con `have` (*tener*).
- **Structures (+/-/?):**
  - **(+):** `There's a desk in the room.` / `There are two windows.`
  - **(-):** `There isn't an elevator.` / `There aren't any chairs.`
  - **(?):** `Is there a bank near here? — Yes, there is.` / `Are there any parks? — No, there aren't.`
- **Examples:** `There's a small balcony, and there are three closets.`
- **Common errors (L1 ES):** Usar `have` para existencia (`*In my city have many parks` → `There are many parks in my city`); usar `There is` con plurales (`*There is two beds` → `There are two beds`).
- **Prerequisites:** `GRM-A1-02`, `GRM-A1-04`.
- **First introduction:** `A1-U06`.
- **Subsequent practice & recycling:** `A1-U07`, `A1-U08`, `A2-U01` (`there was/were`), `A2-U06`.
- **Level-placement rationale:** Esencial para describir viviendas (`A1-U06`), alimentos (`A1-U07`) y lugares de la ciudad (`A1-U08`).

#### `GRM-A1-14` — Plural Nouns & Basic `a / an / the` Contrast (`plurales_y_articulos`)
- **Name:** Regular/Irregular Plurals & Basic Articles (`a/an/the`) / Sustantivos plurales y contraste básico de artículos
- **Form:** Plurales: `-s` (`books`), `-es` (`boxes, dishes`), `-ies` (`cities`), `-ves` (`shelves`), irregulares frecuentes (`man/men, woman/women, child/children, person/people`). Artículos: `a/an` (singular no específico) vs `the` (específico/conocido, singular o plural) vs artículo cero `Ø` (plurales/incontables en sentido general).
- **Meaning and use:** Permite hablar de cantidades y distinguir entre presentar algo nuevo (`There is a lamp`) y volver a referirse a ello (`The lamp is on the desk`).
- **Structures (+/-/?):** Regla de sintagma nominal en cualquier tipo de oración.
- **Examples:** `There is a sofa in the living room. The sofa is very comfortable.` · `People here are very friendly.`
- **Common errors (L1 ES):** Usar `the` antes de sustantivos plurales en sentido general (`*I like the dogs` → `I like dogs`); concordar `people` en singular (`*People is nice` → `People are nice`); escribir `*childrens` o `*peoples`.
- **Prerequisites:** `GRM-A1-04`, `GRM-A1-13`.
- **First introduction:** `A1-U06`.
- **Subsequent practice & recycling:** `A1-U07`, `A1-U09`, `A2-U06`, `B1-U12`.
- **Level-placement rationale:** Indispensable antes de introducir contables/incontables (`A1-U07`) y compras (`A1-U09`).

#### `GRM-A1-15` — Prepositions of Place (`preposiciones_lugar`)
- **Name:** Prepositions of Place / Preposiciones de lugar
- **Form:** `in, on, under, next to, behind, in front of, between, near, across from (US) / opposite (UK), on the corner of`.
- **Meaning and use:** Ubican objetos dentro de espacios cerrados o superficies (`in` dentro, `on` sobre) y edificios en el entorno urbano.
- **Structures (+/-/?):** `S + be + preposición + lugar` (`The pharmacy is across from the bank.`, `Are the keys under the notebook?`).
- **Examples:** `My laptop is on the desk, next to the monitor.` · `The bank is between the café and the library.`
- **Common errors (L1 ES):** Usar `in` para superficies donde en español se dice *en* (`*on the table`, no `*in the table`); escribir `*next of` en lugar de `next to`; confundir `in front of` (delante en el mismo lado) con `across from / opposite` (enfrente cruzando la calle).
- **Prerequisites:** `GRM-A1-02`, `GRM-A1-13`.
- **First introduction:** `A1-U06` (hogar); ampliado en `A1-U08` (ciudad).
- **Subsequent practice & recycling:** `A1-U08`, `A1-U12`, `A2-U02` (preposiciones de desplazamiento).
- **Level-placement rationale:** Vincula descripciones de hogar (`A1-U06`) y direcciones urbanas (`A1-U08`).

#### `GRM-A1-16` — Countable/Uncountable Nouns & `some / any` (`contables_some_any`)
- **Name:** Countable & Uncountable Nouns + `some / any` / Sustantivos contables/incontables y `some / any`
- **Form:** Contables (`an apple / two apples`); incontables siempre en singular y sin `a/an` (`water, rice, bread, coffee, milk, cheese, sugar, information`). `some` en afirmativas y ofertas/peticiones corteses; `any` en negativas y preguntas abiertas.
- **Meaning and use:** Permite hablar de cantidades indeterminadas de alimentos, bebidas y objetos cotidianos.
- **Structures (+/-/?):**
  - **(+):** `There is some milk.` / `I have some oranges.`
  - **(-):** `We don't have any bread.` / `There aren't any eggs.`
  - **(?):** `Do you have any tea?` · *(Oferta/petición)*: `Would you like some water?` / `Can I have some sugar?`
- **Examples:** `There's some rice, but there isn't any chicken.` · `Would you like some coffee?`
- **Common errors (L1 ES):** Pluralizar incontables (`*two breads` → `two slices of bread`; `*an advice` → `some advice`); usar `some` en negativas estándar (`*I don't have some milk` → `I don't have any milk`).
- **Prerequisites:** `GRM-A1-04`, `GRM-A1-13`, `GRM-A1-14`.
- **First introduction:** `A1-U07`.
- **Subsequent practice & recycling:** `A1-U09`, `A2-U06` (cuantificadores completos `much/many/a few/a little`).
- **Level-placement rationale:** El dominio de comida y menús en A1-U07 ofrece el contexto más transparente para la distinción contable/incontable.

#### `GRM-A1-17` — `would like` for Polite Requests & Offers (`would_like`)
- **Name:** `would like` for Requests & Offers / `would like` para pedir y ofrecer cortésmente
- **Form:** `S + would like ('d like) + sustantivo / to + verbo` · `Would you like + sustantivo / to + verbo?`
- **Meaning and use:** Forma educada equivalente a *me gustaría / quisiera*, mucho más cortés en tiendas y cafés que `I want`. Distinguir de `I like` (gusto general permanente).
- **Structures (+/-/?):**
  - **(+):** `I'd like a green tea, please.` / `I'd like to order now.`
  - **(-):** `I wouldn't like sugar, thanks.` *(menos frecuente en A1; se prioriza `No, thank you`)*
  - **(?):** `Would you like anything else? — Yes, please. / No, thank you.`
- **Examples:** `I'd like a cheese sandwich and a glass of water, please.` · `Would you like to sit outside?`
- **Common errors (L1 ES):** Confundir `I like` (*me gusta*) con `I'd like` (*quisiera*); omitir `to` antes de un verbo (`*I'd like order` → `I'd like to order`); sonar brusco usando `Give me…` en un café.
- **Prerequisites:** `GRM-A1-16`.
- **First introduction:** `A1-U07`.
- **Subsequent practice & recycling:** `A1-U09`, `A1-U12`, `A2-U05` (invitaciones `Would you like to…?`), `A2-U06`, `A2-U12`.
- **Level-placement rationale:** Bloque funcional de altísima utilidad en A1 para pedidos corteses sin sobrecargar con el condicional completo.

#### `GRM-A1-18` — Imperatives (`imperativos`)
- **Name:** Imperatives (Affirmative & Negative) / Imperativos para indicaciones e instrucciones
- **Form:** Afirmativo: `Verbo en forma base + …` (`Turn left.`). Negativo: `Don't + verbo en forma base` (`Don't cross here.`). Sin sujeto expreso.
- **Meaning and use:** Dar direcciones, instrucciones paso a paso, señales y consejos muy simples. Añadir `please` suaviza el tono en peticiones.
- **Structures (+/-/?):** **(+)** `Go straight for two blocks.` · **(-)** `Don't turn right.` · **(?)** N/A (para peticiones amables se usa `Can/Could you…?`).
- **Examples:** `Walk past the bank and turn left at the corner.` · `Don't forget your passport.`
- **Common errors (L1 ES):** Añadir sujeto `you` innecesariamente (`*You turn left` suena brusco/enfático); usar `No` en vez de `Don't` (`*No walk there` → `Don't walk there`).
- **Prerequisites:** `GRM-A1-09` (conocimiento de `don't`).
- **First introduction:** `A1-U08`.
- **Subsequent practice & recycling:** `A2-U03` (indicaciones de salud), `A2-U06` (recetas), `A2-U10` (carteles y normas).
- **Level-placement rationale:** Estructura sencilla y directa ideal para el contexto de direcciones en A1-U08.

#### `GRM-A1-19` — Demonstratives (`this/that/these/those`) & `How much / How many` (`demostrativos_y_cuanto`)
- **Name:** Demonstratives & Basic `How much / How many` / Demostrativos y preguntas de precio/cantidad
- **Form:** Cercano: `this` (sg), `these` (pl). Lejano: `that` (sg), `those` (pl). Precio/incontable: `How much is/are…?` / `How much + incontable?`. Cantidad contable: `How many + plural?`. Referencia: `the blue one / the black ones`.
- **Meaning and use:** Señalar artículos en una tienda, preguntar precios y cantidades básicas y evitar repetir el sustantivo con `one / ones`.
- **Structures (+/-/?):** **(+/-)** `This shirt is nice; those shoes aren't my size.` · **(?)** `How much is this sweater?` / `How much are these sneakers?` / `How many bags do you have?`
- **Examples:** `How much are those black shoes?` · `I prefer the smaller one.`
- **Common errors (L1 ES):** Concordar `this/that` con plural (`*this shoes` → `these shoes`); usar `How many` para precios (`*How many is this?` → `How much is this?`); decir `*the blue` sin `one` (`the blue one`).
- **Prerequisites:** `GRM-A1-14`, `GRM-A1-16`.
- **First introduction:** `A1-U09` (anticipo `this/that` para presentar personas en `A1-U01`/`A1-U03`).
- **Subsequent practice & recycling:** `A1-U11`, `A2-U06`, `A2-U07`, `B1-U11` (sustitución `one/ones`).
- **Level-placement rationale:** Comprar y señalar productos en A1-U09 consolida singular/plural y contable/incontable en un escenario auténtico.

#### `GRM-A1-20` — Modal `can / can't` (`modal_can`)
- **Name:** Modal `can / can't` (Requests, Permission & Ability) / Verbo modal `can / can't`
- **Form:** `S + can / can't (cannot) + verbo en forma base` (invariable en todas las personas; nunca `-s` ni `to`).
- **Meaning and use:** En `A1-U08` se introduce para peticiones y permisos cotidianos (`Can I sit here?`, `Can you help me?`). En `A1-U10` se desarrolla el paradigma completo para habilidades (`I can swim`) y posibilidad (`You can buy tickets online`).
- **Structures (+/-/?):**
  - **(+):** `She can speak three languages.`
  - **(-):** `I can't play the piano.`
  - **(?):** `Can you drive? — Yes, I can. / No, I can't.`
- **Examples:** `Can I pay by card?` · `He can cook well, but he can't bake.`
- **Common errors (L1 ES):** Añadir `to` después de `can` (`*I can to swim` → `I can swim`); añadir `-s` en 3.ª persona (`*She cans drive` → `She can drive`); usar `do` en preguntas (`*Do you can swim?` → `Can you swim?`).
- **Prerequisites:** `GRM-A1-01`, `GRM-A1-09`.
- **First introduction:** `A1-U08` (peticiones/permiso) y paradigma completo en `A1-U10` (habilidades).
- **Subsequent practice & recycling:** `A1-U12`, `A2-U04`, `A2-U10` (`can't` prohibición), `A2-U12` (`Could…?`), `B1-U03` (`be able to / could`), `B1-U09` (`can't be` deducción).
- **Level-placement rationale:** Primer verbo modal del programa; establece las reglas sintácticas universales de los modales en inglés.

#### `GRM-A1-21` — `like / love / hate` + Noun or Verb-`ing` (`verbos_gusto_ing`)
- **Name:** `like / love / enjoy / don't like / hate` + Noun / Verb-`ing` / Expresar gustos con sustantivo o gerundio
- **Form:** `S + like/love/enjoy/don't like/hate + sustantivo` o `+ verbo-ing` (reglas `-ing`: quitar `-e` muda `make→making`, doblar CVC tónica `swim→swimming`).
- **Meaning and use:** Expresa preferencias y aficiones permanentes. Nota: en inglés estadounidense `like/love/hate + to + V` también es gramaticalmente aceptable, pero en A1 se enseña sistemáticamente `+ -ing` como patrón unificado (y obligatorio tras `enjoy`) para reducir confusión con `would like to`.
- **Structures (+/-/?):** **(+)** `I love hiking.` · **(-)** `He doesn't like cooking.` · **(?)** `Do you enjoy reading?`
- **Examples:** `My sister loves listening to podcasts, but she hates running.`
- **Common errors (L1 ES):** Usar infinitivo sin `to` o calcar español con `to` tras `enjoy` (`*I enjoy to read` → `I enjoy reading`); omitir la preposición interna (`*listening music` → `listening to music`).
- **Prerequisites:** `GRM-A1-09`, `GRM-A1-10`.
- **First introduction:** `A1-U10`.
- **Subsequent practice & recycling:** `A1-U11` (ortografía `-ing` reciclada en presente continuo), `B1-U04` y `B1-U09` (patrones verbales).
- **Level-placement rationale:** Introduce la morfología `-ing` en un contexto de baja complejidad antes de pasar al presente continuo en A1-U11.

#### `GRM-A1-22` — Basic Present Continuous, Object Pronouns & Core Linkers (`presente_continuo_basico_y_objeto`)
- **Name:** Basic Present Continuous + Object Pronouns + Basic Linkers / Presente continuo básico, pronombres objeto y conectores básicos *(Refinamiento documentado en `01_MASTER_SYLLABUS.md §1.2`)*
- **Form:** Presente continuo: `S + am/is/are + V-ing`. Pronombres objeto: `me, you, him, her, it, us, them` (tras verbo o preposición). Conectores: `and` (adición), `but` (contraste), `because` (causa), `so` (resultado).
- **Meaning and use:** El presente continuo en A1 se enfoca en describir qué ropa lleva alguien (`She's wearing a blue coat`) y acciones visibles ocurriendo justo ahora (`I'm waiting outside`). Los pronombres objeto evitan repetir sustantivos (`Do you know him?`). Los cuatro conectores permiten enlazar dos cláusulas simples con coherencia.
- **Structures (+/-/?):**
  - **(+):** `He's wearing glasses and carrying a black bag.`
  - **(-):** `They aren't working right now.`
  - **(?):** `What is she wearing?` · `Are you talking to me?`
- **Examples:** `I like Daniel because he's very patient, so everyone trusts him.` · `She's sitting near the door.`
- **Common errors (L1 ES):** Omitir `be` en presente continuo (`*She wearing a hat` → `She's wearing a hat`); usar pronombres sujeto como objeto (`*Call she` → `Call her`); omitir `it` como objeto (`*I like` → `I like it`).
- **Prerequisites:** `GRM-A1-01`, `GRM-A1-02`, `GRM-A1-21` (ortografía `-ing`).
- **First introduction:** `A1-U11`; consolidado en `A1-U12`.
- **Subsequent practice & recycling:** `A2-U04` (contraste completo Present Simple vs Continuous y pronombres objeto), `A2-U05` (continuo futuro), `A2-U11` (pasado continuo).
- **Level-placement rationale:** Garantiza que el estudiante ya conoce la forma `be + V-ing` y los pronombres objeto al concluir A1, preparando sin saltos el contraste de A2-U04.

---

### 2.2 Nivel A2 (`GRM-A2-01` a `GRM-A2-22`)

#### `GRM-A2-01` — Past Simple of *be* (`was / were`) & `there was / there were` (`pasado_be`)
- **Name:** Past Simple of *be* (`was / were`) & `there was / there were` / Pasado de *be* y existencia en pasado *(Refinamiento documentado en §1.2)*
- **Form:** `I/he/she/it was` (`wasn't`) · `you/we/they were` (`weren't`). Existencia: `there was` (sg/incontable), `there were` (pl).
- **Meaning and use:** Describe estados, ubicaciones, valoraciones y existencia en momentos pasados concluidos (`The concert was amazing`, `There were a lot of people`). No utiliza auxiliar `did`.
- **Structures (+/-/?):**
  - **(+):** `Yesterday was sunny.` / `We were at home.`
  - **(-):** `He wasn't tired.` / `There weren't any seats left.`
  - **(?):** `Was the flight on time? — Yes, it was.` / `Where were you last night?`
- **Examples:** `How was your weekend? — It was really relaxing, and the weather was great.`
- **Common errors (L1 ES):** Combinar `did` con `was/were` (`*Did you were there?` → `Were you there?`; `*I didn't was ready` → `I wasn't ready`); usar `was` con `you/we/they` (`*We was late` → `We were late`).
- **Prerequisites:** `GRM-A1-02`, `GRM-A1-13`.
- **First introduction:** `A2-U01`.
- **Subsequent practice & recycling:** `A2-U02`, `A2-U11` (auxiliar del pasado continuo `was/were + V-ing`), `B1-U06`, `B1-U08` (pasiva en pasado).
- **Level-placement rationale:** Primer escalón indispensable del pasado en A2 antes de introducir el auxiliar `did`.

#### `GRM-A2-02` — Past Simple: Regular & Irregular Verbs (`pasado_simple_verbos`)
- **Name:** Past Simple: Regular (`-ed`) & Irregular Verbs / Pasado simple (regulares e irregulares)
- **Form:** Afirmativo regular: `V + -ed` (`worked, lived, studied, stopped`). Afirmativo irregular: forma de 2.ª columna (`went, had, saw, did, got, made, came, took, ate, met, bought, flew, left`). Negativo: `didn't + forma base`. Pregunta: `(Wh-) + did + S + forma base?`.
- **Meaning and use:** Expresa acciones o eventos completados en un tiempo pasado definido. La forma es idéntica para todas las personas (`I went / she went / they went`).
- **Structures (+/-/?):**
  - **(+):** `We visited a museum and ate at a local café.`
  - **(-):** `I didn't go out on Sunday.` *(verbo en forma base)*
  - **(?):** `Did you see the match? — Yes, I did.` / `What did she buy?`
- **Examples:** `Last Saturday I met my cousin for lunch, and then we walked around the park.`
- **Common errors (L1 ES):** Conjugar el verbo en pasado tras `didn't` o `Did` (`*I didn't went` → `I didn't go`; `*Did you saw?` → `Did you see?`); regularizar irregulares frecuentes (`*goed, *buyed`).
- **Prerequisites:** `GRM-A1-09`, `GRM-A1-10`, `GRM-A2-01`.
- **First introduction:** `A2-U01`; ampliación de irregulares en `A2-U02` y `A2-U11`.
- **Subsequent practice & recycling:** `A2-U02`, `A2-U08` (contraste con presente perfecto), `A2-U11`, `B1-U01`, `B1-U06`, `B1-U07` (forma del 2.º condicional).
- **Level-placement rationale:** Núcleo narrativo del nivel A2 para relatar experiencias y eventos concluidos.

#### `GRM-A2-03` — Past Time Expressions (`marcadores_tiempo_pasado`)
- **Name:** Past Time Expressions / Marcadores temporales de pasado
- **Form:** `yesterday (morning/evening)`, `last night / week / month / year / Friday`, `[cantidad] + ago` (`two days ago`), `in + año/mes` (`in 2021`), `on + fecha pasada` (`on Monday`).
- **Meaning and use:** Anclan la acción en un momento pasado ya cerrado, activando el uso del pasado simple (y bloqueando el presente perfecto). Nota clave: nunca se usa `the` ni `in/on` antes de `last` (`last week`, no `*in the last week`).
- **Structures (+/-/?):** Posición final (más natural) o inicial con coma (`Two years ago, I moved here.`).
- **Examples:** `I started this job three months ago.` · `Did you call him last night?`
- **Common errors (L1 ES):** Calcar el orden de *hace* (`*ago two days` → `two days ago`); añadir preposición/artículo a `last` (`*on the last Friday` → `last Friday`).
- **Prerequisites:** `GRM-A1-12`, `GRM-A2-02`.
- **First introduction:** `A2-U01`.
- **Subsequent practice & recycling:** `A2-U02`, `A2-U08` (contraste clave con presente perfecto), `A2-U11`, `B1-U01`, `B1-U06`.
- **Level-placement rationale:** Acompaña obligatoriamente al pasado simple para fijar el contraste temporal cerrado vs abierto hacia A2-U08 y B1-U01.

#### `GRM-A2-04` — Prepositions of Transport, Movement & Travel (`preposiciones_viaje`)
- **Name:** Prepositions of Transport & Movement / Preposiciones de transporte y desplazamiento
- **Form:** `by + medio de transporte` sin artículo (`by train, by plane, by car`), `on foot` (a pie); `get on / off` (bus, train, plane) vs `get into / out of` (car, taxi); `arrive in` (ciudad/país) vs `arrive at` (estación/aeropuerto/hotel); `go to` (nunca `to` antes de `home`).
- **Meaning and use:** Aporta precisión léxico-gramatical al narrar o planificar desplazamientos y viajes.
- **Structures (+/-/?):** Complemento preposicional en cualquier tiempo verbal.
- **Examples:** `We traveled by train and arrived at the station at noon.` · `Get off the bus at the third stop.`
- **Common errors (L1 ES):** Usar `in` para medios generales (`*travel in plane` → `by plane`); usar `arrive to` (`*arrived to Madrid` → `arrived in Madrid`); decir `*go to home` → `go home`.
- **Prerequisites:** `GRM-A1-15`, `GRM-A2-02`.
- **First introduction:** `A2-U02`.
- **Subsequent practice & recycling:** `A2-U11`, `B1-U10`.
- **Level-placement rationale:** Alta frecuencia de error por interferencia del español (*llegar a*, *ir en*) en el tema de viajes de A2-U02.

#### `GRM-A2-05` — `be going to` for Future Plans & Intentions (`going_to_futuro`)
- **Name:** `be going to` for Future Intentions & Evidence-Based Predictions / `be going to` para planes e intenciones futuras
- **Form:** `S + am/is/are + going to + verbo en forma base`.
- **Meaning and use:** Expresa planes o intenciones ya decididos antes de hablar (`I'm going to take a course next month`) y predicciones con evidencia presente visible (`Look at those clouds — it's going to rain`).
- **Structures (+/-/?):**
  - **(+):** `We're going to book the flights tonight.`
  - **(-):** `He isn't going to drive; he's going to take the train.`
  - **(?):** `Are you going to stay at a hotel? — Yes, I am.`
- **Examples:** `What are you going to do on your next vacation?`
- **Common errors (L1 ES):** Omitir `be` (`*I going to travel` → `I'm going to travel`); omitir `to` (`*She's going visit` → `She's going to visit`).
- **Prerequisites:** `GRM-A1-02`, `GRM-A1-22`.
- **First introduction:** `A2-U02` (intenciones de viaje); consolidado y contrastado en `A2-U05`.
- **Subsequent practice & recycling:** `A2-U05`, `B1-U02` (contraste de 4 futuros), `B1-U03`.
- **Level-placement rationale:** Forma futura más transparente y funcional para principiantes que entran en A2.

#### `GRM-A2-06` — Modal `should / shouldn't` (`modal_should`)
- **Name:** `should / shouldn't` for Advice & Recommendations / `should / shouldn't` para dar consejos
- **Form:** `S + should / shouldn't + verbo en forma base` (invariable, sin `to`).
- **Meaning and use:** Da consejos, sugerencias razonables o recomendaciones de bienestar/conducta con tono amable y no impositivo (a diferencia de `must`).
- **Structures (+/-/?):**
  - **(+):** `You should drink plenty of water.`
  - **(-):** `You shouldn't skip breakfast.`
  - **(?):** `Should I see a doctor? — Yes, you should.` / `What should I do?`
- **Examples:** `If you have a sore throat, you should rest your voice.`
- **Common errors (L1 ES):** Añadir `to` (`*You should to rest` → `You should rest`); conjugar con `do` (`*Do I should go?` → `Should I go?`).
- **Prerequisites:** `GRM-A1-20` (sintaxis de modales).
- **First introduction:** `A2-U03`.
- **Subsequent practice & recycling:** `A2-U10` (contraste consejo vs obligación), `B1-U03`, `B1-U05`, `B1-U09`.
- **Level-placement rationale:** Introduce el ámbito modal de recomendación en el contexto inmediato de salud y estilo de vida (A2-U03).

#### `GRM-A2-07` — `have to / don't have to` (`modal_have_to`)
- **Name:** `have to / don't have to` for External Obligation & Lack of Necessity / `have to` para obligación y falta de necesidad
- **Form:** `have to / has to + forma base`; negativo con auxiliar `don't / doesn't have to + forma base`; pregunta `Do/Does + S + have to + V?`.
- **Meaning and use:** Expresa obligación externa (normas, citas, horarios, indicaciones médicas). Su forma negativa `don't have to` significa **no es necesario / es opcional**, NUNCA prohibición.
- **Structures (+/-/?):**
  - **(+):** `I have to take this medicine twice a day.`
  - **(-):** `You don't have to pay in advance.` *(opcional)*
  - **(?):** `Does she have to work on Saturdays? — No, she doesn't.`
- **Examples:** `We have to check out before 11:00, but we don't have to leave the city early.`
- **Common errors (L1 ES):** Confundir `don't have to` con prohibición; usar `haven't to` sin auxiliar (`*I haven't to go` → `I don't have to go`); olvidar `to` (`*I have go` → `I have to go`).
- **Prerequisites:** `GRM-A1-06`, `GRM-A1-09`, `GRM-A1-10`.
- **First introduction:** `A2-U03` (uso básico); contraste completo con `must/mustn't` en `A2-U10`.
- **Subsequent practice & recycling:** `A2-U10`, `B1-U03` (pasado `had to`), `B1-U05`.
- **Level-placement rationale:** Se introduce gradualmente en A2-U03 antes del contraste completo de reglas en A2-U10.

#### `GRM-A2-08` — Present Simple vs. Present Continuous (+ Stative Verbs Intro) (`contraste_presente_simple_continuo`)
- **Name:** Present Simple vs. Present Continuous (with Stative Verbs Intro) / Contraste presente simple vs continuo y verbos de estado
- **Form:** Presente simple (`work/works`) vs Presente continuo (`am/is/are working`). Verbos de estado comunes (normalmente en simple): `know, understand, want, need, like, love, hate, prefer, believe, remember`.
- **Meaning and use:** Distingue rutinas permanentes y hechos generales (`I work in finance`) de acciones en curso ahora o proyectos temporales alrededor de hoy (`This month I'm working on a new website`).
- **Structures (+/-/?):** Contraste paralelo en afirmativo, negativo y preguntas (`What do you do?` = profesión vs `What are you doing?` = ahora mismo).
- **Examples:** `Usually she manages the main store, but this week she's training new staff.` · `I need help right now.` *(no `*I'm needing`)*.
- **Common errors (L1 ES):** Usar presente simple para acciones en curso (`*Look, it rains` → `Look, it's raining`); usar continuo con verbos de estado (`*I'm knowing him` → `I know him`; `*I'm wanting` → `I want`).
- **Prerequisites:** `GRM-A1-09`, `GRM-A1-10`, `GRM-A1-22`.
- **First introduction:** `A2-U04`.
- **Subsequent practice & recycling:** `A2-U05` (continuo futuro), `A2-U09`, `B1-U03`, `B1-U12`.
- **Level-placement rationale:** Contraste clásico de A2 que requiere haber asimilado ambas formas por separado en A1.

#### `GRM-A2-09` — Adverbs of Manner & Object Pronouns Consolidation (`adverbios_modo_y_objeto`)
- **Name:** Adverbs of Manner & Object Pronouns / Adverbios de modo y consolidación de pronombres objeto
- **Form:** Adjetivo + `-ly` (`careful→carefully, easy→easily, quick→quickly`); irregulares (`good→well, fast→fast, hard→hard, late→late`). Pronombres objeto (`me, you, him, her, it, us, them`) tras verbo o preposición (`send it to me / send me the file`).
- **Meaning and use:** Los adverbios de modo describen **cómo** se realiza una acción (modifican al verbo, normalmente tras el verbo o el objeto); los adjetivos describen sustantivos.
- **Structures (+/-/?):** `S + V (+ objeto) + adverbio de modo` (`She explains procedures clearly.`, `He doesn't drive fast.`).
- **Examples:** `My team works hard and communicates well.` · `Please send the report to us by Friday.`
- **Common errors (L1 ES):** Usar adjetivo en lugar de adverbio (`*She speaks English very good` → `very well`; `*Drive slow` → `Drive slowly` en estilo estándar); separar verbo y objeto con el adverbio (`*He speaks well English` → `He speaks English well`); confundir `hard` (*duro/mucho*) con `hardly` (*apenas*).
- **Prerequisites:** `GRM-A1-08`, `GRM-A1-22`.
- **First introduction:** `A2-U04`.
- **Subsequent practice & recycling:** `A2-U11`, `B1-U03`, `B1-U06` (adverbios narrativos).
- **Level-placement rationale:** Enriquece descripciones laborales y de desempeño en A2-U04 y consolida pronombres objeto en contextos profesionales.

#### `GRM-A2-10` — Present Continuous for Future Arrangements (`continuo_citas_futuras`)
- **Name:** Present Continuous for Fixed Future Arrangements / Presente continuo para citas y acuerdos confirmados
- **Form:** `S + am/is/are + V-ing + expresión de tiempo futuro`.
- **Meaning and use:** Habla de planes futuros concretos que ya están acordados con otra persona, reservados o anotados en agenda (`I'm meeting Dr. Lee at 3:00 tomorrow`, `We're flying to Lima on Friday`).
- **Structures (+/-/?):** **(+)** `I'm having lunch with Ana tomorrow.` · **(-)** `We aren't working this Friday.` · **(?)** `What are you doing tonight?`
- **Examples:** `Sorry, I can't join you — I'm visiting my parents this weekend.`
- **Common errors (L1 ES):** Usar presente simple para citas personales como en español (*Mañana veo a Juan* → `*Tomorrow I see Juan` → `Tomorrow I'm seeing/meeting Juan`); olvidar la referencia temporal futura generando ambigüedad con el presente.
- **Prerequisites:** `GRM-A2-05`, `GRM-A2-08`.
- **First introduction:** `A2-U05`.
- **Subsequent practice & recycling:** `B1-U02` (contraste de 4 futuros), `B1-U10`.
- **Level-placement rationale:** Fundamental en inglés natural para coordinar agendas e invitaciones en A2-U05.

#### `GRM-A2-11` — `will / won't` for Decisions, Offers, Promises & Simple Predictions (`will_basico`)
- **Name:** `will / won't` (Spontaneous Decisions, Offers, Promises & Predictions) / `will / won't` para decisiones espontáneas, ofertas y predicciones
- **Form:** `S + will ('ll) / will not (won't) + forma base` · Pregunta: `Will + S + forma base?`.
- **Meaning and use:** (1) Decisiones tomadas en el momento de hablar (`Oh, no milk left — I'll buy some`), (2) ofrecimientos y promesas (`I'll help you`, `I won't forget`), (3) predicciones basadas en opinión (`I think it will be sunny`). No es la forma por defecto para planes ya organizados.
- **Structures (+/-/?):**
  - **(+):** `I'll send you the address right now.`
  - **(-):** `Don't worry, I won't be late.`
  - **(?):** `Will it rain tomorrow? — Probably not.`
- **Examples:** `That bag looks heavy. I'll carry it for you.` · `I think the meeting will finish early.`
- **Common errors (L1 ES):** Sobregeneralizar `will` para citas ya cerradas (`*Tomorrow I will meet Ana at 5` cuando ya está agendado → `I'm meeting Ana at 5`); añadir `to` tras `will` (`*I'll to call you`).
- **Prerequisites:** `GRM-A2-05`, `GRM-A2-10`.
- **First introduction:** `A2-U05`.
- **Subsequent practice & recycling:** `B1-U02`, `B1-U07` (primer condicional).
- **Level-placement rationale:** Completa la tríada básica del futuro en A2-U05 (`going to` / continuo / `will`) con funciones claras y contrastables.

#### `GRM-A2-12` — Quantifiers (`cuantificadores_a2`)
- **Name:** Quantifiers (`much, many, a lot of, a few, a little, too much/many, enough`) / Cuantificadores
- **Form:** Contables plurales: `many, a few, too many`. Incontables: `much, a little, too much`. Ambos: `a lot of / lots of, enough`. Posición de `enough`: `enough + sustantivo` (`enough salt`) vs `adjetivo + enough` (`hot enough`).
- **Meaning and use:** Permite expresar cantidades grandes, pequeñas, excesivas (`too`) o suficientes (`enough`) con naturalidad en cocina, compras y vida diaria. En afirmativas cotidianas se prefiere `a lot of` antes que `much` solo.
- **Structures (+/-/?):** **(+)** `We need a lot of garlic and a few tomatoes.` · **(-)** `There isn't much sugar left.` / `It isn't warm enough.` · **(?)** `Do we have enough rice?`
- **Examples:** `Add a little olive oil, not too much.` · `Are there many vegetarian options on the menu?`
- **Common errors (L1 ES):** Confundir `much/many` o `a few/a little` (`*many water`, `*a few money`); poner `enough` antes del adjetivo (`*enough big` → `big enough`); usar `much` solo en afirmativo (`*I eat much fruit` → `I eat a lot of fruit`).
- **Prerequisites:** `GRM-A1-16`, `GRM-A1-19`.
- **First introduction:** `A2-U06`.
- **Subsequent practice & recycling:** `A2-U07`, `B1-U09` (escasez y problemas).
- **Level-placement rationale:** Expande directamente los contables/incontables de A1-U07 dentro del contexto culinario y de restaurantes de A2-U06.

#### `GRM-A2-13` — Sequence Connectors (`conectores_secuencia`)
- **Name:** Sequence Connectors / Conectores de secuencia
- **Form:** `First, … / Next, … / Then, … / After that, … / Finally, …` (ampliados en `A2-U11` con `Suddenly, Luckily, Unfortunately, In the end`).
- **Meaning and use:** Ordenan pasos de un procedimiento (recetas, instrucciones) o acontecimientos de una anécdota de forma clara y cohesionada.
- **Structures (+/-/?):** Adverbios/locuciones al inicio de oración (generalmente seguidos de coma, excepto `Then` cuando es muy breve).
- **Examples:** `First, chop the onions. Next, heat the oil. Finally, add salt and serve warm.`
- **Common errors (L1 ES):** Usar `After` solo como adverbio en lugar de `After that` o `Afterwards` (`*After, we went home` → `After that, we went home`); repetir `and then… and then…` sin variedad.
- **Prerequisites:** `GRM-A1-18`, `GRM-A2-02`.
- **First introduction:** `A2-U06` (recetas); ampliado en `A2-U11` (relatos).
- **Subsequent practice & recycling:** `A2-U11`, `B1-U06` (marcadores narrativos avanzados).
- **Level-placement rationale:** Paso clave para pasar de oraciones sueltas (A1) a párrafos organizados y coherentes (A2).

#### `GRM-A2-14` — Comparative Adjectives & Modifiers (`comparativos`)
- **Name:** Comparative Adjectives & Degree Modifiers / Adjetivos comparativos y modificadores
- **Form:** Cortos (1 sílaba y 2 sílabas en `-y`): `-er / -ier + than` (`cheaper, bigger, busier`). Largos (2+ sílabas): `more/less + adj + than` (`more convenient than`). Irregulares: `good→better, bad→worse, far→farther (US) / further (UK/US)`. Modificadores: `a bit / a little` (diferencia pequeña), `much / a lot` (diferencia grande).
- **Meaning and use:** Compara dos personas, lugares, productos o servicios.
- **Structures (+/-/?):** **(+)** `The train is much faster than the bus.` · **(-)** `This hotel isn't more expensive than the other one.` · **(?)** `Is life cheaper in Valencia than in Madrid?`
- **Examples:** `This laptop is a bit heavier, but its battery is much better.`
- **Common errors (L1 ES):** Doble comparativo (`*more cheaper`, `*more better`); usar `that` en vez de `than` (`*bigger that` → `bigger than`); usar `very` con comparativos (`*very cheaper` → `much cheaper`).
- **Prerequisites:** `GRM-A1-08`.
- **First introduction:** `A2-U07`.
- **Subsequent practice & recycling:** `A2-U09`, `B1-U04`, `B1-U10` (comparativos ampliados).
- **Level-placement rationale:** Recurso comunicativo esencial de A2 para evaluar opciones y expresar preferencias razonadas.

#### `GRM-A2-15` — Superlative Adjectives & `(not) as … as` (`superlativos_y_as_as`)
- **Name:** Superlative Adjectives & Equality Comparisons / Superlativos e igualdad con `(not) as … as`
- **Form:** Superlativos: `the + -est / -iest` (`the cheapest, the busiest`) o `the most/least + adj` (`the most reliable`); irregulares `the best, the worst, the farthest/furthest`. Seguido de `in + lugar/grupo` (`in the city`) o `of + conjunto`. Igualdad: `(not) as + adjetivo base + as`.
- **Meaning and use:** Destaca el extremo dentro de un grupo (`the best option`) o señala equivalencia/desigualdad sin repetir comparativos (`It's not as noisy as downtown`).
- **Structures (+/-/?):** **(+)** `This is the quietest street in the neighborhood.` · **(-)** `My new phone isn't as heavy as my old one.` · **(?)** `What's the best restaurant in town?`
- **Examples:** `Taking the metro is just as fast as driving during rush hour.`
- **Common errors (L1 ES):** Omitir `the` en superlativos (`*is best option` → `is the best option`); usar `of` en vez de `in` antes de lugares (`*the biggest city of the country` → `in the country`); usar comparativo dentro de `as…as` (`*as better as` → `as good as`).
- **Prerequisites:** `GRM-A2-14`.
- **First introduction:** `A2-U07`.
- **Subsequent practice & recycling:** `A2-U08` (`the best trip I've ever had`), `B1-U01`, `B1-U10`.
- **Level-placement rationale:** Completa el sistema de comparación de A2-U07 y habilita el cruce con el presente perfecto en A2-U08.

#### `GRM-A2-16` — Present Perfect: Form & Life Experiences (`ever / never`) (`presente_perfecto_experiencias`)
- **Name:** Present Perfect (`ever / never`) / Presente perfecto para experiencias de vida
- **Form:** `S + have ('ve) / has ('s) + past participle` (regular `-ed` o 3.ª columna irregular: `been, done, seen, eaten, driven, flown, written, met, spoken, taken`). Posición de `ever / never`: antes del participio.
- **Meaning and use:** Habla de experiencias acumuladas en algún momento de la vida hasta ahora, **sin especificar cuándo** ocurrieron. Con `never` se usa verbo afirmativo (`I've never been`, sin doble negación).
- **Structures (+/-/?):**
  - **(+):** `I've visited three continents.` / `She has never tried sushi.`
  - **(-):** `We haven't seen that movie.`
  - **(?):** `Have you ever worked remotely? — Yes, I have. / No, I haven't.`
- **Examples:** `Have you ever given a presentation in English? — Yes, I have, twice.`
- **Common errors (L1 ES):** Confundir pasado simple con participio (`*I have went` → `I have been/gone`; `*Have you ever ate?` → `Have you ever eaten?`); usar doble negación (`*I haven't never been` → `I've never been`); usar `be` en lugar de `have` (`*I am never been`).
- **Prerequisites:** `GRM-A2-02` (verbos irregulares).
- **First introduction:** `A2-U08`.
- **Subsequent practice & recycling:** `A2-U12`, `B1-U01` (contraste profundo y `for/since`), `B1-U03`, `B1-U08` (pasiva perfecta).
- **Level-placement rationale:** El uso experiencial (`ever/never`) es la puerta de entrada más intuitiva al presente perfecto en A2.

#### `GRM-A2-17` — Present Perfect with `just / already / yet` & Initial Past Contrast (`presente_perfecto_reciente`)
- **Name:** Present Perfect (`just / already / yet`) & Initial Contrast with Past Simple / Novedades recientes y primer contraste con pasado simple
- **Form:** `just / already` antes del participio (`I've just arrived`, `She's already sent it`); `yet` al final en negativas y preguntas (`Haven't you finished yet?`, `I haven't replied yet`).
- **Meaning and use:** Comunica novedades recientes o estado de tareas pendientes. Cuando se añade un dato temporal pasado cerrado (`yesterday, in 2022, when`), se cambia obligatoriamente a pasado simple (`Yes, I went last year`). **Nota `US` vs `UK`:** En inglés estadounidense coloquial es muy frecuente oír pasado simple con `just/already/yet` (`Did you eat yet?`, `I already sent it`); el curso enseña la forma con presente perfecto como estándar internacional claro y reconoce la variante `US` como aceptable en comprensión y conversación informal.
- **Structures (+/-/?):** **(+)** `I've just received your email.` · **(-)** `He hasn't called back yet.` · **(?)** `Have you booked the tickets yet?`
- **Examples:** `Have you ever been to Peru? — Yes, I went to Cusco in 2023.`
- **Common errors (L1 ES):** Usar presente perfecto con tiempo pasado cerrado (`*I have visited Rome yesterday` → `I visited Rome yesterday`); colocar `yet` en medio de la frase o en afirmativas simples (`*I have yet finished` → `I have already finished`).
- **Prerequisites:** `GRM-A2-02`, `GRM-A2-03`, `GRM-A2-16`.
- **First introduction:** `A2-U08`.
- **Subsequent practice & recycling:** `A2-U12`, `B1-U01` (expansión completa).
- **Level-placement rationale:** Da uso práctico inmediato al presente perfecto en mensajería y trabajo cotidiano y anota explícitamente la variante `US` conforme a `ADR 0001`.

#### `GRM-A2-18` — Infinitive of Purpose (`infinitivo_proposito`)
- **Name:** Infinitive of Purpose (`to + base verb`) / Infinitivo de propósito (*para + infinitivo*)
- **Form:** `cláusula principal + to + verbo en forma base` (o `in order to` en registro más formal en B1).
- **Meaning and use:** Expresa la finalidad o razón por la que alguien hace algo o para qué sirve una herramienta (`I use this app to track my budget`). Responde a `Why…?`.
- **Structures (+/-/?):** Válido en cualquier polaridad y tiempo verbal (`Click here to reset your password`, `I don't use social media to read news`).
- **Examples:** `She downloaded a dictionary app to check pronunciation.`
- **Common errors (L1 ES):** Traducir literalmente *para* como `for` antes de verbo (`*I study for get a better job` o `*for to learn` → `to get a better job` / `to learn`). *(Nota: `for + V-ing` expresa la función general de un objeto, ej. `It's a tool for editing photos`, que se diferencia explícitamente si surge.)*
- **Prerequisites:** `GRM-A1-09`, `GRM-A2-08`.
- **First introduction:** `A2-U09`.
- **Subsequent practice & recycling:** `A2-U12`, `B1-U04` (`so that` y patrones con infinitivo), `B1-U09`.
- **Level-placement rationale:** Corrige uno de los errores más frecuentes de hispanohablantes (`*for + verbo`) en el contexto natural de explicar aplicaciones y herramientas.

#### `GRM-A2-19` — Basic Defining Relative Clauses (`relativas_basicas`)
- **Name:** Basic Defining Relative Clauses (`who, which, that`) / Cláusulas relativas especificativas básicas
- **Form:** Personas: `who / that` (`a person who designs websites`). Cosas/herramientas: `which / that` (`an app that translates text`).
- **Meaning and use:** Identifica o define qué persona u objeto específico se está describiendo sin necesidad de partir la idea en dos frases cortas.
- **Structures (+/-/?):** Sintagma nominal expandido (`It's a website that helps travelers find trains.`, `Do you know anyone who repairs laptops?`).
- **Examples:** `Podcasts are a great tool which helps me practice listening on the bus.`
- **Common errors (L1 ES):** Repetir el pronombre sujeto dentro de la relativa (`*a friend who he works in IT` → `a friend who works in IT`); usar `what` en lugar de `that/which` (`*the app what I use` → `the app that I use`).
- **Prerequisites:** `GRM-A1-09`, `GRM-A2-08`.
- **First introduction:** `A2-U09`.
- **Subsequent practice & recycling:** `B1-U05` (expansión completa con `where`, `whose` y omisión del pronombre objeto).
- **Level-placement rationale:** Permite definir herramientas y palabras desconocidas en A2 — estrategia compensatoria clave del nivel.

#### `GRM-A2-20` — Modals of Obligation, Prohibition & Advice Contrast (`modales_reglas_contraste`)
- **Name:** `must / mustn't` vs `have to / don't have to` vs `should` / Contraste de obligación, prohibición y consejo
- **Form:** Obligación fuerte/norma escrita: `must + V` / `have to + V`. Prohibición: `mustn't + V` / `can't + V`. Falta de obligación (opcional): `don't/doesn't have to + V`. Consejo: `should / shouldn't + V`.
- **Meaning and use:** Clarifica la asimetría fundamental del inglés: aunque `must` y `have to` se acercan en afirmativo, sus negativos significan cosas **opuestas** (`mustn't` = prohibido vs `don't have to` = no hace falta). En `US` conversacional, `can't` o `aren't allowed to` son muy habituales para prohibición hablada, mientras `must / must not` predominan en avisos y políticas escritas.
- **Structures (+/-/?):** Contraste completo en contexto de carteles y reglamentos (`Visitors must sign in`, `You don't have to wear a tie`, `You mustn't/can't park here`).
- **Examples:** `You must wear a helmet in the warehouse, but you don't have to bring your own — we provide one.`
- **Common errors (L1 ES):** Usar `mustn't` queriendo decir *no hace falta* (`*Tomorrow is Sunday, so I mustn't wake up early` → `I don't have to wake up early`); usar `to` tras `must` (`*must to go` → `must go`).
- **Prerequisites:** `GRM-A1-20`, `GRM-A2-06`, `GRM-A2-07`.
- **First introduction:** `A2-U10`.
- **Subsequent practice & recycling:** `A2-U12`, `B1-U03` (`had to / need to`), `B1-U05`, `B1-U09` (`must` de deducción lógica vs obligación).
- **Level-placement rationale:** Sistematiza en A2-U10 la diferencia crítica entre prohibición y ausencia de obligación.

#### `GRM-A2-21` — Past Continuous & Past Simple Contrast (`pasado_continuo_contraste`)
- **Name:** Past Continuous & Past Simple vs. Past Continuous (`when / while`) / Pasado continuo y contraste con pasado simple
- **Form:** `S + was/were + V-ing` (neg. `wasn't/weren't + V-ing`; preg. `Was/Were + S + V-ing?`). Combinación: `While + pasado continuo, pasado simple` / `Pasado continuo + when + pasado simple`.
- **Meaning and use:** Describe una acción en desarrollo en un momento del pasado o el telón de fondo de una historia (`It was raining`), interrumpida por un hecho puntual en pasado simple (`when my phone rang`). Dos acciones simultáneas en progreso usan ambos en pasado continuo (`While I was cooking, he was setting the table`).
- **Structures (+/-/?):**
  - **(+):** `I was walking home when I ran into my old teacher.`
  - **(-):** `She wasn't paying attention when the train stopped.`
  - **(?):** `What were you doing when the power went out?`
- **Examples:** `While we were waiting at the gate, the airline announced a delay.`
- **Common errors (L1 ES):** Usar pasado simple para la acción de fondo interrumpida o continuo para una acción instantánea (`*While I was walking, I was falling` → `I fell`); usar continuo con verbos de estado (`*I was knowing` → `I knew`).
- **Prerequisites:** `GRM-A2-01`, `GRM-A2-02`, `GRM-A2-08`.
- **First introduction:** `A2-U11`.
- **Subsequent practice & recycling:** `A2-U12`, `B1-U06` (integración con *Past Perfect*), `B1-U10`.
- **Level-placement rationale:** Eleva la narración A2 desde una lista cronológica simple (`A2-U01`) hasta relatos con ambientación y tensión narrativa (`A2-U11`).

#### `GRM-A2-22` — Polite Requests, Offers & Functional Repair (`peticiones_corteses_a2`)
- **Name:** Polite Requests, Offers & Clarification Frames / Peticiones corteses, ofrecimientos y reparación A2
- **Form:** `Could you (+ please) + V?`, `Would you mind + V-ing?` *(bloque funcional)*, `Can/Could I + V?`, `Would you like me to + V?`, `I'm afraid + cláusula`.
- **Meaning and use:** Permite gestionar servicios, cambios de reserva y peticiones laborales con tono natural y respetuoso en lugar de imperativos directos, además de reparar fallos de comprensión sin bloquear la conversación.
- **Structures (+/-/?):** **(? peticiones)** `Could you double-check my reservation?` / `Would you mind speaking a little more slowly?` *(respuesta afirmativa de acuerdo: `Not at all / Of course not` — se explica explícitamente porque el español suele responder "Sí")*.
- **Examples:** `I'm afraid this order isn't right. Could you exchange it for me?` · `Sorry, I didn't catch the confirmation number.`
- **Common errors (L1 ES):** Responder `"Yes"` a `Would you mind helping me?` (lo cual literalmente significa *"Sí, me molesta"*); usar infinitivo tras `Would you mind` (`*Would you mind to wait?` → `Would you mind waiting?`).
- **Prerequisites:** `GRM-A1-17`, `GRM-A1-20`.
- **First introduction:** `A2-U12`.
- **Subsequent practice & recycling:** `B1-U03`, `B1-U10` (preguntas indirectas), `B1-U11`, `B1-U12` (control de registro).
- **Level-placement rationale:** Cierra A2 otorgando autonomía cortés en situaciones reales de servicio antes del salto al registro B1.

---
### 2.3 Nivel B1 (`GRM-B1-01` a `GRM-B1-22`)

#### `GRM-B1-01` — Present Perfect vs. Past Simple in Connected Discourse (`contraste_pp_pasado_b1`)
- **Name:** Present Perfect vs. Past Simple (Finished vs. Unfinished Time & Discourse Shift) / Contraste avanzado presente perfecto vs pasado simple
- **Form:** Presente perfecto (`have/has + participio`) con marcos abiertos (`so far, this week, over the last five years, in my life`) vs Pasado simple (`V-ed / 2.ª col.`) con marcos cerrados (`in 2019, last summer, when I was in college`).
- **Meaning and use:** En B1 el foco pasa de frases sueltas a **discurso conectado**: abrir un tema o logro con presente perfecto y pasar a pasado simple para dar detalles específicos (`I've lived in three countries. In 2021, I moved to Lisbon for a master's degree.`).
- **Structures (+/-/?):** Alternancia fluida entre ambos tiempos en narraciones y entrevistas (`Have you ever managed a team? — Yes, I led a five-person team in 2023.`).
- **Examples:** `I've changed careers twice so far. My biggest change happened five years ago when I left banking.`
- **Common errors (L1 ES):** Usar presente perfecto para el pasado cercano terminado (*Esta mañana he ido al banco* cuando ya es de noche → `*I've gone to the bank at 9 a.m.` → `I went to the bank at 9 a.m.`); mantener presente perfecto tras introducir una fecha concreta (`*I've moved here in 2020` → `I moved here in 2020`).
- **Prerequisites:** `GRM-A2-02`, `GRM-A2-03`, `GRM-A2-16`, `GRM-A2-17`.
- **First introduction:** `B1-U01`.
- **Subsequent practice & recycling:** `B1-U03`, `B1-U06`, `B1-U08`, `B1-U12`.
- **Level-placement rationale:** Contraste definitorio de la transición A2→B1 en relatos biográficos y entrevistas.

#### `GRM-B1-02` — Present Perfect with `for / since` & `been to` vs `gone to` (`for_since_been_gone`)
- **Name:** Present Perfect with `for / since`, `How long…?` & `been to / gone to` / Duración hasta el presente (`for/since`) y `been` vs `gone`
- **Form:** `have/has + participio` + `for` + duración (`for six years, for a long time`) / `since` + punto inicial (`since 2018, since I graduated`). Pregunta: `How long have you + participio?`. Contraste: `has been to` (visitó y regresó) vs `has gone to` (sigue allá o en camino).
- **Meaning and use:** Expresa estados o acciones que empezaron en el pasado y **siguen vigentes hoy** (`I've known Marta for ten years`).
- **Structures (+/-/?):** **(+)** `She's worked here since March.` · **(-)** `I haven't seen him for months.` · **(?)** `How long have you lived in this city?`
- **Examples:** `I've had this laptop since 2022.` · `Where's Leo? — He's gone to the pharmacy.` vs `Have you ever been to Chile?`
- **Common errors (L1 ES):** Usar presente simple con `for/since` como en español (*Vivo aquí desde 2020* → `*I live here since 2020` → `I've lived here since 2020`); confundir `for` y `since` (`*since three years` → `for three years`); decir `*I've gone to Paris twice` queriendo decir que fue y volvió (`I've been to Paris twice`).
- **Prerequisites:** `GRM-A2-16`, `GRM-B1-01`.
- **First introduction:** `B1-U01`.
- **Subsequent practice & recycling:** `B1-U03`, `B1-U05`, `B1-U10`.
- **Level-placement rationale:** Resuelve una de las transferencias L1 más persistentes del español (`*I work here since…`) al inicio de B1.

#### `GRM-B1-03` — Future Forms Full Contrast (`contraste_futuros_b1`)
- **Name:** Future Forms Contrast (`will, be going to`, Present Continuous, Present Simple) / Contraste completo de formas de futuro
- **Form:** `will` (decisión espontánea, promesa, predicción de opinión), `be going to` (intención decidida, predicción con evidencia), Present Continuous (acuerdo/cita confirmada), Present Simple (horarios oficiales fijos: vuelos, trenes, clases, eventos programados).
- **Meaning and use:** Permite elegir la forma que comunica el matiz pragmático exacto (horario inamovible vs acuerdo personal vs intención vs predicción).
- **Structures (+/-/?):** Contraste contextual en las cuatro formas (`The conference starts at 9:00`, `I'm meeting the client at 11:00`, `We're going to launch next quarter`, `That will probably increase demand`).
- **Examples:** `My train leaves at 6:40, so I'm taking a taxi at 6:00. I'll text you when I arrive.`
- **Common errors (L1 ES):** Usar `will` como único futuro para todo; confundir `going to` con presente simple en horarios fijos vs citas personales.
- **Prerequisites:** `GRM-A2-05`, `GRM-A2-10`, `GRM-A2-11`.
- **First introduction:** `B1-U02`.
- **Subsequent practice & recycling:** `B1-U03`, `B1-U07`, `B1-U12`.
- **Level-placement rationale:** Integra y matiza las tres formas introducidas en A2 añadiendo el presente simple para horarios oficiales en B1-U02.

#### `GRM-B1-04` — Future Time Clauses (`clausulas_temporales_futuras`)
- **Name:** Future Time Clauses (`when, as soon as, before, after, until`) / Cláusulas temporales con referencia futura
- **Form:** `Conector temporal (when / as soon as / before / after / until) + presente simple`, `cláusula principal con futuro / imperativo / modal`.
- **Meaning and use:** Expresa cuándo ocurrirá una acción futura en relación con otra. Aunque en español se usa subjuntivo (*cuando llegue*, *en cuanto termine*), en inglés se usa **presente simple** (nunca `will` dentro de la cláusula temporal).
- **Structures (+/-/?):** **(+)** `I'll call you as soon as I land.` · **(-)** `Don't send the file until we check the numbers.` · **(?)** `What are you going to do when you finish the course?`
- **Examples:** `Before I accept the offer, I'm going to review the contract carefully.`
- **Common errors (L1 ES):** Poner `will` después del conector temporal (`*When I will arrive, I'll text you` → `When I arrive, I'll text you`); usar `until` afirmativo con verbos puntuales de forma confusa.
- **Prerequisites:** `GRM-A1-09`, `GRM-B1-03`.
- **First introduction:** `B1-U02`.
- **Subsequent practice & recycling:** `B1-U07` (regla idéntica en primer condicional: sin `will` tras `if/unless`), `B1-U10`.
- **Level-placement rationale:** Prepara directamente la sintaxis del primer condicional (`B1-U07`) y elimina el error `*when I will…`.

#### `GRM-B1-05` — Modals of Ability, Obligation & Advice in Workplace/Formal Contexts (`modales_laborales_b1`)
- **Name:** Extended Modals (`be able to, need to, ought to, had to, could`) / Modales ampliados de capacidad, necesidad y obligación (presente y pasado)
- **Form:** Capacidad general en pasado: `could / couldn't`; capacidad en futuro o tras modales: `will be able to / might be able to`; logro puntual en pasado: `was/were able to` (o `managed to`). Obligación en pasado: `had to / didn't have to` (`must` no tiene pasado para obligación). Necesidad: `need to / don't need to`. Consejo formal: `ought to`.
- **Meaning and use:** Permite narrar requisitos de empleos anteriores (`In my last role, I had to lead weekly meetings`) y hablar de metas futuras (`Soon I'll be able to present in English`).
- **Structures (+/-/?):** **(+)** `We had to deliver the report early.` · **(-)** `We didn't have to work weekends.` · **(?)** `Will you be able to attend the interview?`
- **Examples:** `I couldn't speak much English five years ago, but now I'm able to handle client calls.`
- **Common errors (L1 ES):** Usar `*musted` para obligación pasada (`*Yesterday I musted work` → `Yesterday I had to work`); usar `*will can` (`*I will can help` → `I will be able to help`).
- **Prerequisites:** `GRM-A1-20`, `GRM-A2-06`, `GRM-A2-20`.
- **First introduction:** `B1-U03`.
- **Subsequent practice & recycling:** `B1-U05`, `B1-U09`, `B1-U12`.
- **Level-placement rationale:** Cubre las lagunas temporales de `can` y `must` necesarias para describir trayectoria laboral en B1-U03.

#### `GRM-B1-06` — Discourse Linkers for Opinions, Reason, Result & Contrast (`conectores_argumentativos`)
- **Name:** Opinion, Reason, Result & Contrast Linkers / Conectores de contraste, causa, resultado y propósito
- **Form:** Contraste + cláusula: `although / even though + S + V`; contraste + sustantivo/`-ing`: `despite / in spite of + N/V-ing`; transición entre oraciones: `However, … / On the other hand, …`. Resultado: `Therefore, … / As a result, …`. Propósito + cláusula: `so that + S + can/will/could`.
- **Meaning and use:** Construye párrafos argumentativos conectados más allá de `and/but/because`, marcando con precisión la relación lógica y la puntuación.
- **Structures (+/-/?):** Reglas sintácticas y de puntuación claras (`Although it's expensive, it saves time.` vs `Despite the cost, it saves time.` vs `It's expensive; however, it saves time.`).
- **Examples:** `Even though remote work offers flexibility, some teams miss face-to-face collaboration.` · `We recorded the session so that absent students could watch it later.`
- **Common errors (L1 ES):** Usar `despite + cláusula` (`*Despite it was raining` → `Despite the rain` / `Although it was raining`); usar `although` y `but` juntos (`*Although it's hard, but I like it` → `Although it's hard, I like it`); escribir `*despite of` (`despite` nunca lleva `of`; `in spite of` sí).
- **Prerequisites:** `GRM-A1-22`, `GRM-A2-13`.
- **First introduction:** `B1-U04`.
- **Subsequent practice & recycling:** `B1-U05`, `B1-U08`, `B1-U09`, `B1-U10`, `B1-U11`, `B1-U12`.
- **Level-placement rationale:** Columna vertebral de la coherencia discursiva B1 en expresión escrita y debate.

#### `GRM-B1-07` — Verb Patterns I: Gerund vs. `to`-Infinitive (`patrones_verbales_1`)
- **Name:** Verb Patterns I: Gerund (`-ing`) vs. `to`-Infinitive / Patrones verbales I (gerundio vs infinitivo)
- **Form:** Verbo + `-ing`: `enjoy, avoid, suggest, consider, finish, mind, keep, recommend, practice` + también verbo como sujeto (`Working from home saves time`) y tras cualquier preposición (`good at solving`, `interested in learning`). Verbo + `to`-infinitivo: `decide, plan, hope, want, need, agree, refuse, manage, afford, expect, promise` + tras adjetivos (`It's important to compare sources`).
- **Meaning and use:** Permite encadenar dos verbos con corrección gramatical en argumentos, planes y recomendaciones.
- **Structures (+/-/?):** **(+)** `I suggest starting earlier.` / `They decided to invest in training.` · **(-)** `She promised not to be late.` / `He avoids checking email at night.`
- **Examples:** `Learning a language takes patience, and it's helpful to practice every day.` · `We can't afford to waste time.`
- **Common errors (L1 ES):** Usar `to + V` tras preposición (`*interested in to apply` → `interested in applying`; `*before to leave` → `before leaving`); usar `suggest + persona + to` (`*I suggest you to go` → `I suggest going` / `I suggest that you go`); omitir `-ing` cuando el verbo es sujeto (`*Study every day is useful` → `Studying every day is useful`).
- **Prerequisites:** `GRM-A1-21`, `GRM-A2-18`.
- **First introduction:** `B1-U04`.
- **Subsequent practice & recycling:** `B1-U09` (Verb patterns II con cambio de significado), `B1-U12`.
- **Level-placement rationale:** Sistematiza patrones verbales en B1-U04 antes de abordar los verbos con cambio semántico en B1-U09.

#### `GRM-B1-08` — Defining Relative Clauses Expanded (`relativas_ampliadas_b1`)
- **Name:** Defining Relative Clauses Expanded (`who, which, that, where, whose` & pronoun omission) / Cláusulas relativas ampliadas y omisión de objeto
- **Form:** `who/that` (persona), `which/that` (cosa), `where` (lugar = `in which`), `whose` (posesión = *cuyo/a*). Omisión: cuando el relativo es **objeto** de la relativa puede omitirse (`the colleague (who/that) I met yesterday`); nunca se omite si es **sujeto** (`the colleague who lives upstairs`).
- **Meaning and use:** Aporta información esencial sin comas para definir personas, relaciones, lugares o normas comunitarias con precisión natural.
- **Structures (+/-/?):** Oración compleja con cláusula incrustada (`That's the neighborhood where I grew up.`, `I have a neighbor whose dog barks all night.`).
- **Examples:** `She's a mentor whose advice really helped me.` · `The people (that) we work with make a huge difference.`
- **Common errors (L1 ES):** Confundir `whose` (*cuyo*) con `who's` (`who is/has`); añadir pronombre objeto redundante (`*the friend who I called him` → `the friend (who) I called`); usar `where` cuando el lugar es sujeto/objeto directo (`*the city where I visited` → `the city (that) I visited`).
- **Prerequisites:** `GRM-A2-19`, `GRM-A1-05`.
- **First introduction:** `B1-U05`.
- **Subsequent practice & recycling:** `B1-U08`, `B1-U10`, `B1-U11`, `B1-U12`.
- **Level-placement rationale:** Expande las relativas básicas de A2-U09 con `where`, `whose` y la omisión natural del inglés hablado B1.

#### `GRM-B1-09` — `used to + infinitive` for Past Habits & States (`used_to`)
- **Name:** `used to + infinitive` (Past Habits & States) / `used to` para hábitos y estados del pasado *(Refinamiento documentado en §1.2)*
- **Form:** Afirmativo: `S + used to + forma base`. Negativo: `S + didn't use to + forma base` *(sin `-d` en `use`)*. Pregunta: `Did + S + use to + forma base?`.
- **Meaning and use:** Describe hábitos repetidos o estados permanentes del pasado que **ya no son ciertos hoy** (`People used to send letters`, `There used to be a bakery on this corner`). No existe forma presente `*use to` para hábitos actuales: en presente se usa `usually` + presente simple.
- **Structures (+/-/?):**
  - **(+):** `I used to live with roommates, but now I live alone.`
  - **(-):** `We didn't use to have smartphones.`
  - **(?):** `Did you use to play any sports as a kid? — Yes, I did.`
- **Examples:** `My grandparents used to know everyone on their street.`
- **Common errors (L1 ES):** Usar `*I use to` para hábitos presentes (*Suelo desayunar café* → `*I use to drink coffee` → `I usually drink coffee`); mantener `-d` tras `didn't/Did` (`*didn't used to` → `didn't use to`); confundir con `be used to + -ing` (*estar acostumbrado a*, fuera de foco principal en B1-U05 salvo nota preventiva).
- **Prerequisites:** `GRM-A1-11` (`usually`), `GRM-A2-02` (`didn't / Did`).
- **First introduction:** `B1-U05`.
- **Subsequent practice & recycling:** `B1-U06`, `B1-U10` (cambios culturales).
- **Level-placement rationale:** Estructura canónica de B1 que encaja con total naturalidad al comparar vida social y relaciones de antes y ahora.

#### `GRM-B1-10` — Narrative Tenses & Past Perfect (`tiempos_narrativos_past_perfect`)
- **Name:** Narrative Tenses Integration: Past Simple, Past Continuous & Past Perfect / Tiempos narrativos y *Past Perfect*
- **Form:** Past Perfect: `S + had ('d) / hadn't + past participle` · Pregunta: `Had + S + past participle?`. Integración: Past Continuous (escena de fondo) + Past Simple (hechos principales en secuencia) + Past Perfect (acción ocurrida **antes** del punto pasado de referencia).
- **Meaning and use:** Evita ambigüedad cronológica en relatos y explicaciones de causa pasada (`I missed the meeting because I had forgotten to set my alarm`).
- **Structures (+/-/?):**
  - **(+):** `When we arrived at the theater, the show had already started.`
  - **(-):** `She hadn't checked the weather before she left.`
  - **(?):** `Had you met him before the conference? — No, I hadn't.`
- **Examples:** `It was pouring outside, and I realized I'd left my umbrella on the bus.`
- **Common errors (L1 ES):** Usar *Past Perfect* para un pasado lejano aislado sin segundo evento de referencia; olvidar el participio (`*had went` → `had gone`); confundir `'d` (`had`) con `'d` (`would`).
- **Prerequisites:** `GRM-A2-02`, `GRM-A2-16` (participios), `GRM-A2-21` (pasado continuo).
- **First introduction:** `B1-U06`.
- **Subsequent practice & recycling:** `B1-U08` (backshift en estilo indirecto), `B1-U10` (relatos de viaje), `B1-U12`.
- **Level-placement rationale:** Completa la arquitectura narrativa del pasado en B1-U06 y sirve de prerrequisito directo para el retroceso temporal de `B1-U08`.

#### `GRM-B1-11` — Narrative Linkers & Adverbials (`conectores_narrativos_b1`)
- **Name:** Narrative Linkers & Attitude Adverbials / Conectores narrativos y adverbios de giro/actitud
- **Form:** `by the time (+ pasado simple, past perfect)`, `meanwhile`, `at first … eventually`, `as soon as`, `all of a sudden / suddenly`, `fortunately / unfortunately / unexpectedly`.
- **Meaning and use:** Da ritmo, perspectiva temporal y cohesión emocional a relatos de varios párrafos. Destaca el falso amigo crítico: `eventually` = *finalmente / al cabo de un tiempo*, NO *eventualmente/quizás*.
- **Structures (+/-/?):** Conectores de cláusula (`By the time we got there…`) y adverbios oracionales al inicio con coma (`Unexpectedly, the driver turned around.`).
- **Examples:** `At first, we couldn't find the hotel. Eventually, a local shopkeeper walked us there.`
- **Common errors (L1 ES):** Usar `eventually` con sentido de *a veces / posiblemente* (`occasionally / possibly`); confundir `meanwhile` (adverbio entre oraciones) con `while` (conjunción seguida de cláusula).
- **Prerequisites:** `GRM-A2-13`, `GRM-B1-10`.
- **First introduction:** `B1-U06`.
- **Subsequent practice & recycling:** `B1-U10`, `B1-U11`.
- **Level-placement rationale:** Eleva la narración B1-U06 a párrafos coherentes con variedad léxica y temporal.

#### `GRM-B1-12` — Zero & First Conditionals + `unless / as long as / in case` (`condicionales_0_1`)
- **Name:** Zero & First Conditionals + Conditional Connectors / Condicional cero, primer condicional y conectores condicionales
- **Form:** Condicional 0 (verdad general/regla): `If + presente simple, presente simple`. Primer condicional (posibilidad real futura): `If + presente simple, will / might / can / imperativo + forma base`. Conectores: `unless` (= *if … not*, con verbo afirmativo), `as long as` (*siempre que / con tal de que*), `in case` (*por si acaso*, precaución previa).
- **Meaning and use:** Expresa consecuencias reales, condiciones contractuales o planes de contingencia.
- **Structures (+/-/?):** **(+)** `If you save 10% every month, you'll build an emergency fund.` · **(-)** `We won't finish on time unless everyone helps.` · **(?)** `What will you do if the flight is canceled?`
- **Examples:** `You can borrow my car as long as you return it by seven.` · `Save a copy in case the power goes out.`
- **Common errors (L1 ES):** Poner `will` en la cláusula `if` (`*If it will rain` → `If it rains`); doble negación con `unless` (`*unless you don't study` → `unless you study`); confundir `in case` (precaución antes) con `if` (reacción si ocurre).
- **Prerequisites:** `GRM-B1-03`, `GRM-B1-04`.
- **First introduction:** `B1-U07`.
- **Subsequent practice & recycling:** `B1-U09`, `B1-U10`, `B1-U12`.
- **Level-placement rationale:** Se apoya directamente en `GRM-B1-04` (presente simple con valor futuro tras conector) para abordar toma de decisiones reales.

#### `GRM-B1-13` — Second Conditional (`segundo_condicional`)
- **Name:** Second Conditional (`If + past simple, would/could/might + base verb`) / Segundo condicional (hipótesis y consejos)
- **Form:** `If + pasado simple, S + would ('d) / wouldn't / could / might + forma base`. Con *be*: `were` formal/estándar en todas las personas (`If I were you, I'd…`) y `was` aceptado en conversación informal con `I/he/she/it` (excepto la fórmula fija `If I were you`).
- **Meaning and use:** Plantea situaciones imaginarias, improbables o contrarias al presente actual, y ofrece consejos empáticos (`If I were you…`). Aclara explícitamente que el pasado simple aquí expresa **distancia hipotética**, no tiempo pasado.
- **Structures (+/-/?):**
  - **(+):** `If I lived closer to the office, I would bike to work.`
  - **(-):** `If she didn't have two jobs, she'd have more free time.`
  - **(?):** `What would you do if you won a scholarship abroad?`
- **Examples:** `If we had a bigger budget, we could hire two designers.`
- **Common errors (L1 ES):** Usar `would` dentro de la cláusula `if` (`*If I would have time` → `If I had time`); usar presente simple por confusión con el primer condicional cuando la situación es claramente irreal.
- **Prerequisites:** `GRM-A2-01`, `GRM-A2-02`, `GRM-B1-12`.
- **First introduction:** `B1-U07`.
- **Subsequent practice & recycling:** `B1-U09`, `B1-U12`.
- **Level-placement rationale:** Permite pasar de decisiones reales (1.º condicional) a escenarios hipotéticos y evaluación de riesgos en B1-U07.

#### `GRM-B1-14` — Modals of Possibility & Probability (`modales_posibilidad_b1`)
- **Name:** Modals of Possibility & Probability (`might, may, could, be likely/unlikely to`) / Modales de posibilidad y probabilidad
- **Form:** `S + may / might / could + forma base` (neg.: `may not / might not` — nota: `couldn't` expresa imposibilidad, no mera duda). Adjetivos de probabilidad: `be likely / unlikely to + forma base`.
- **Meaning and use:** Permite matizar predicciones, riesgos y resultados inciertos sin sonar categórico (`The rent might go up next year`, `The proposal is likely to succeed`).
- **Structures (+/-/?):** **(+)** `This option could save us money.` · **(-)** `He might not accept the transfer.` · **(?)** `Could that cause a delay?`
- **Examples:** `It may take a few weeks to get an answer, so we should keep other options open.`
- **Common errors (L1 ES):** Usar `couldn't` para decir *puede que no* (`*It couldn't rain` → `It might not rain`); usar `maybe` como verbo modal (`*It maybe rain` → `Maybe it will rain` / `It might rain`).
- **Prerequisites:** `GRM-A1-20`, `GRM-B1-03`.
- **First introduction:** `B1-U07` (anticipo ligero en `B1-U02`).
- **Subsequent practice & recycling:** `B1-U08` (hedging en medios), `B1-U09` (deducción lógica).
- **Level-placement rationale:** Equilibra las afirmaciones absolutas y prepara tanto el *hedging* de B1-U08 como la deducción de B1-U09.

#### `GRM-B1-15` — Passive Voice Introduction (`voz_pasiva_b1`)
- **Name:** Passive Voice (Present Simple, Past Simple & Present Perfect Passive) / Voz pasiva (presente, pasado y presente perfecto)
- **Form:** `S (receptor) + am/is/are | was/were | has/have been + past participle (+ by + agente solo si aporta información nueva)`.
- **Meaning and use:** Centra la atención en el hecho, proceso o resultado cuando el autor es desconocido, obvio o secundario (noticias, procesos, anuncios oficiales, informes). En inglés la pasiva es mucho más frecuente que en español (donde suele usarse `se + verbo`: *Se hablan tres idiomas* → `Three languages are spoken`).
- **Structures (+/-/?):**
  - **(+):** `The article was updated this morning.` / `Thousands of messages are sent every second.`
  - **(-):** `The rumor hasn't been confirmed yet.`
  - **(?):** `When was the bridge built?`
- **Examples:** `The survey was conducted by an independent university.`
- **Common errors (L1 ES):** Omitir `be` (`*The report published yesterday` → `The report was published yesterday`); usar pasado simple en vez de participio (`*was wrote` → `was written`); traducir *se* reflexivo literalmente (`*It sells tickets here` → `Tickets are sold here`).
- **Prerequisites:** `GRM-A1-02`, `GRM-A2-01`, `GRM-A2-16` (participios).
- **First introduction:** `B1-U08`.
- **Subsequent practice & recycling:** `B1-U09`, `B1-U10` (`flight has been canceled`), `B1-U12`.
- **Level-placement rationale:** Imprescindible para comprender y resumir noticias, informes y avisos oficiales en B1-U08.

#### `GRM-B1-16` — Reported Speech Basics (`estilo_indirecto_b1`)
- **Name:** Reported Speech Basics (Statements & Questions) / Estilo indirecto básico (enunciados y preguntas)
- **Form:** Enunciados: `S + said (that) / told + persona (that) + cláusula con retroceso temporal` (`presente→pasado`, `pasado/presente perfecto→past perfect`, `will→would`, `can→could`) y ajuste de pronombres/tiempo (`today→that day`, `tomorrow→the next day`, `here→there`). Preguntas reportadas: `asked (+ persona) + if/whether / Wh- + orden afirmativo` (sin `do/does/did` ni signo `?`).
- **Meaning and use:** Permite transmitir lo que dijo una fuente, colega o medio sin citar palabra por palabra. Nota honesta: cuando un hecho sigue siendo vigente hoy, el retroceso temporal puede omitirse en habla natural, pero en B1 se domina el retroceso estándar tras verbo introductorio en pasado.
- **Structures (+/-/?):**
  - **Enunciado:** `"I'm busy today."` → `She said (that) she was busy that day.` / `She told me she was busy.`
  - **Pregunta Sí/No:** `"Did you verify the source?"` → `He asked if/whether I had verified the source.`
  - **Pregunta Wh-:** `"Where do they live?"` → `She asked where they lived.`
- **Examples:** `The spokesperson explained that the service would resume at noon.`
- **Common errors (L1 ES):** Poner persona directa tras `say` (`*He said me` → `He told me` / `He said to me`); invertir el orden en preguntas reportadas (`*She asked where did I live` → `She asked where I lived`); olvidar ajustar pronombres (`I → she`).
- **Prerequisites:** `GRM-B1-10` (*Past Perfect*), `GRM-B1-13` (`would`).
- **First introduction:** `B1-U08`.
- **Subsequent practice & recycling:** `B1-U10` (orden afirmativo en preguntas indirectas), `B1-U11`, `B1-U12`.
- **Level-placement rationale:** Concentrado en B1-U08 (medios y atribución de fuentes) tras haber consolidado el *Past Perfect* en B1-U06.

#### `GRM-B1-17` — Modals of Present Deduction & Suggestion Frames (`modales_deduccion_b1`)
- **Name:** Modals of Present Deduction (`must, might/may/could, can't`) & Suggestions / Modales de deducción lógica en presente y sugerencias
- **Form:** Certeza lógica positiva: `must + be / V` (`There must be a leak`). Posibilidad: `might / may / could + be / V`. Certeza lógica negativa (imposibilidad): `can't + be / V` *(NUNCA `mustn't` para deducción)*. Sugerencias: `Why don't we + V?`, `How about + V-ing?`, `One solution would be to + V`.
- **Meaning and use:** Permite formular hipótesis y descartar causas lógicamente al diagnosticar problemas cotidianos, técnicos o laborales.
- **Structures (+/-/?):** **Certeza (+):** `You've worked ten hours — you must be exhausted.` · **Posibilidad:** `The cable might be damaged.` · **Imposibilidad (-):** `That can't be the right invoice — the amount is wrong.`
- **Examples:** `The printer isn't responding. It can't be out of ink because we replaced it yesterday; it must be a Wi-Fi issue.`
- **Common errors (L1 ES):** Usar `mustn't` como opuesto lógico de `must` (`*It mustn't be broken` → `It can't be broken`); confundir `must` de deducción con `must` de obligación.
- **Prerequisites:** `GRM-A2-20`, `GRM-B1-14`.
- **First introduction:** `B1-U09`.
- **Subsequent practice & recycling:** `B1-U10`, `B1-U12`.
- **Level-placement rationale:** Amplía los modales conocidos hacia el razonamiento deductivo en el contexto práctico de resolución de problemas (B1-U09).

#### `GRM-B1-18` — Cause-and-Effect Linkers & Verb Patterns II (Meaning Change) (`causa_efecto_y_patrones_2`)
- **Name:** Cause/Effect Linkers (`due to, because of, lead to, result in`) & Verb Patterns II (`stop, remember, try` + `-ing` vs `to`) / Conectores de causa-efecto y verbos con cambio de significado
- **Form:** `because + cláusula` vs `because of / due to + sustantivo/V-ing`; `cause / lead to / result in + sustantivo`. Contraste verbal: `stop doing` (dejar un hábito/actividad) vs `stop to do` (detenerse para hacer algo); `remember doing` (recuerdo pasado) vs `remember to do` (no olvidar una tarea); `try doing` (probar como experimento/solución) vs `try to do` (esforzarse en lograr algo difícil).
- **Meaning and use:** Aporta precisión causal al analizar problemas y permite dar consejos técnicos y prácticos sin ambigüedad (`Try restarting the router` vs `Try to stay calm`).
- **Structures (+/-/?):** Contraste contextual directo en pares mínimos semánticos.
- **Examples:** `Due to a billing glitch, several payments failed.` · `I remember locking the door, so please remember to check the window too.` · `Have you tried clearing the cache?`
- **Common errors (L1 ES):** Usar `due to` o `because of` seguido de cláusula completa (`*because of it rained` → `because of the rain` / `because it rained`); confundir `stop smoking` (*dejar de fumar*) con `stop to smoke` (*parar para fumar*).
- **Prerequisites:** `GRM-B1-06`, `GRM-B1-07`.
- **First introduction:** `B1-U09`.
- **Subsequent practice & recycling:** `B1-U12`.
- **Level-placement rationale:** Profundiza dos herramientas de precisión semántica en B1-U09 sin sobrecargar B1-U04.

#### `GRM-B1-19` — Indirect / Polite Embedded Questions (`preguntas_indirectas_b1`)
- **Name:** Indirect / Polite Embedded Questions / Preguntas indirectas corteses
- **Form:** `Marco cortés (Could you tell me / Do you know / I was wondering / Would you mind telling me)` + `Wh-` o `if / whether` + **`S + V` en orden afirmativo** (sin `do/does/did` y sin invertir sujeto-auxiliar). Nota de puntuación: `I was wondering if…` lleva punto `.`, no `?`.
- **Meaning and use:** Suaviza preguntas directas ante desconocidos, personal de viajes/servicios o en correos formales; clave sociolingüística del nivel B1.
- **Structures (+/-/?):**
  - Directa: `Where is Gate 14?` → Indirecta: `Could you tell me where Gate 14 is?`
  - Directa: `Does this bus go downtown?` → Indirecta: `Do you know if this bus goes downtown?`
  - Directa: `When did the flight leave?` → Indirecta: `I'd like to know when the flight left.`
- **Examples:** `I was wondering whether a later check-out is possible.`
- **Common errors (L1 ES):** Mantener inversión o auxiliar `do/did` (`*Could you tell me where is the station?` → `…where the station is?`; `*Do you know what time does it open?` → `…what time it opens?`); olvidar `if/whether` en preguntas cerradas.
- **Prerequisites:** `GRM-A1-03`, `GRM-A1-10`, `GRM-A2-22`, `GRM-B1-16`.
- **First introduction:** `B1-U10`.
- **Subsequent practice & recycling:** `B1-U11`, `B1-U12`.
- **Level-placement rationale:** Marca clara de madurez pragmática en B1-U10 (cultura, cortesía y gestión de imprevistos en viajes).

#### `GRM-B1-20` — Expanded Comparatives & Intensifying Modifiers (`comparativos_ampliados_b1`)
- **Name:** Expanded Comparatives, Modifiers & Double Comparatives Intro / Comparativos ampliados, intensificadores y comparativo proporcional
- **Form:** Intensificadores de diferencia grande: `much, far, a lot, significantly` + comparativo. Diferencia pequeña: `a bit, slightly, a little` + comparativo. Igualdad matizada: `almost as…as`, `nowhere near as…as`. Introducción proporcional: `The + comparativo…, the + comparativo…` (`The earlier we book, the cheaper it is`).
- **Meaning and use:** Permite hacer comparaciones culturales, de costos y de servicios con precisión y sin exageraciones binarias.
- **Structures (+/-/?):** Integrable en oraciones declarativas y argumentativas (`Public transit here is far more punctual than I expected.`).
- **Examples:** `Tipping in the US is much more expected than in Japan.` · `The more you listen, the easier it becomes.`
- **Common errors (L1 ES):** Usar `very` o `too` antes de comparativos (`*very more formal` → `much/far more formal`); olvidar `the` en el comparativo proporcional (`*More you travel, more you learn` → `The more you travel, the more you learn`).
- **Prerequisites:** `GRM-A2-14`, `GRM-A2-15`.
- **First introduction:** `B1-U10`.
- **Subsequent practice & recycling:** `B1-U12`.
- **Level-placement rationale:** Recicla y eleva los comparativos de A2-U07 al nivel de matiz sociolingüístico y argumentativo de B1.

#### `GRM-B1-21` — Question Tags, Short Agreement (`So / Neither`) & Cohesion (`question_tags_y_cohesion`)
- **Name:** Question Tags, Short Agreement (`So/Neither`) & Referencing/Substitution / *Question tags*, respuestas de coincidencia y cohesión
- **Form:** *Question tags*: afirmación positiva → tag negativa (`You live here, don't you?`); afirmación negativa → tag positiva (`He hasn't called, has he?`). Excepción notable: `I'm late, aren't I?`. Coincidencia: `So + auxiliar + S` (afirmativa: `I loved it. — So did I`) / `Neither (o Nor) + auxiliar + S` (negativa: `I can't swim. — Neither can I`). Sustitución: `one/ones`, `so` (`I think so / I hope not`), `do/did` (`She works harder than I do`).
- **Meaning and use:** Mantiene el flujo conversacional natural, verifica datos con cortesía y evita repeticiones pesadas en habla y escritura conectada.
- **Structures (+/-/?):** Concordancia exacta del auxiliar (`be, do/does/did, have/has, will, can, would`).
- **Examples:** `You've received the agenda, haven't you?` · `I haven't been to Lisbon yet. — Neither have I.` · `Are we still meeting at four? — I believe so.`
- **Common errors (L1 ES):** Usar `*isn't it?` o `*no?` universalmente para toda frase (`*You speak Spanish, no?` → `You speak Spanish, don't you?`); usar `Me too` para acuerdos negativos (`*I don't like coffee. — Me too` → `Me neither / Neither do I`).
- **Prerequisites:** Dominio de todos los auxiliares A1–B1 (`GRM-A1-02` a `GRM-B1-10`).
- **First introduction:** `B1-U11`.
- **Subsequent practice & recycling:** `B1-U12`.
- **Level-placement rationale:** Requiere control consolidado de auxiliares de todo el curso, por lo que su ubicación óptima es B1-U11.

#### `GRM-B1-22` — Register Control, Cohesion & Systematic Self-Editing (`registro_y_autocorreccion_b1`)
- **Name:** Register Control (Formal vs. Informal) & B1 Self-Editing / Control de registro y autocorrección sistemática B1
- **Form:** Contraste estructural de registro: contracciones, verbos frasales y preguntas directas (informal) frente a formas completas, verbos latinos/formales, voz pasiva y preguntas indirectas (formal). Lista de control de errores transversales B1 (sujeto expreso, tiempos verbales, preposiciones, orden indirecto, concordancia).
- **Meaning and use:** Consolida la autonomía del estudiante B1 para adaptar un mensaje a su destinatario y revisar su propia escritura o intervención antes de enviarla.
- **Structures (+/-/?):** Transformaciones paralelas informal ↔ formal (`Can you send me the info?` ↔ `Could you please provide the requested information?`).
- **Examples:** `I'm writing to inquire about the schedule.` (formal) vs `Just writing to ask about the schedule.` (informal).
- **Common errors (L1 ES):** Mezclar registro muy informal en correos laborales (`*Hey, give me the refund asap` → `Dear Customer Service, I would like to request a refund…`); exceso de calcos falsos cognados por parecer "más formal" (`*actually` en lugar de `currently`, `*assist` en lugar de `attend`).
- **Prerequisites:** `GRM-B1-01` a `GRM-B1-21`.
- **First introduction:** `B1-U12`.
- **Subsequent practice & recycling:** Evaluación integradora de nivel B1 y repaso autónomo (*Smart Review*).
- **Level-placement rationale:** Cierre integrador que transforma el conocimiento gramatical acumulado en criterio comunicativo independiente.

---

## 3. Inventario B — Vocabulario y Léxico (36 Bloques Temáticos, A1–B1)

> Cada bloque incluye las palabras nucleares, frases útiles, colocaciones, expresiones funcionales, familias de palabras, notas de pronunciación, explicación/falsos amigos en español, nivel, unidad de introducción y unidades de reciclaje. El estándar es `US` internacional con etiquetas `(US) / (UK)` cuando difieren.

### 3.1 Vocabulario Nivel A1 (`VOC-A1-01` a `VOC-A1-12`)

#### `VOC-A1-01` — Greetings, Introductions, Countries & Basic Jobs (`saludos_presentaciones_trabajos`)
- **Topic:** Saludos, presentaciones, países frecuentes y ocupaciones básicas.
- **Core words:** `hello, hi, goodbye, bye, morning, afternoon, evening, night, name, country, city, student (n), teacher (n), doctor (n), engineer (n), nurse (n), designer (n), driver (n), manager (n), friend (n), colleague (n)`.
- **Useful phrases:** `My name is…`, `I'm from…`, `This is…`, `I'm a(n)…`, `from [city/country]`.
- **Collocations:** `first meeting, close friend, good morning/afternoon/evening, work as a(n)…` *(receptivo)*.
- **Functional expressions:** `Nice to meet you.`, `Nice to meet you, too.`, `How are you? — I'm fine, thanks.`, `See you later.`, `Have a nice day.`
- **Word families:** `teach (v) → teacher (n)`; `design (v/n) → designer (n)`; `drive (v) → driver (n)`; `manage (v) → manager (n)`.
- **Pronunciation considerations:** Aspiración clara de `/h/` en `hello, hi`; `evening` se pronuncia en 2 sílabas (`/ˈiːvnɪŋ/`, no 3); `engineer` lleva acento al final (`/ˌendʒɪˈnɪr/`).
- **Spanish explanation:** `Good evening` es un saludo al llegar por la tarde-noche; `Good night` es **solo despedida** antes de dormir o irse de noche (nunca saludo). `Colleague` (*colega de trabajo*) es neutro e internacional.
- **Intended level:** `A1` · **First teaching location:** `A1-U01` · **Recycling locations:** `A1-U02`, `A1-U03`, `A1-U12`, `A2-U04`.

#### `VOC-A1-02` — Personal Details, Nationalities, Languages, Numbers (0–100) & Alphabet (`datos_personales_numeros`)
- **Topic:** Datos de contacto, países/nacionalidades, idiomas, alfabeto y números 0–100.
- **Core words:** `first name, last name (US) / surname (UK), age, nationality, language, email, address, phone number, cell phone (US) / mobile phone (UK), zip code (US) / postcode (UK), zero–one hundred, Mexico/Mexican, Spain/Spanish, Brazil/Brazilian, Japan/Japanese, Canada/Canadian, France/French`.
- **Useful phrases:** `How old are you?`, `What's your email address?`, `It's [user] at [domain] dot com`, `double [letter/number]`.
- **Collocations:** `fill out a form (US) / fill in a form (UK)`, `spell your name`, `speak English/Spanish`, `contact details`, `years old`.
- **Functional expressions:** `How do you spell that?`, `Could you repeat the number?`, `Is that with an S or a Z?`
- **Word families:** `nation (n) → national (adj) → nationality (n)`; `contact (n/v)`.
- **Pronunciation considerations:** Contraste crítico `-teen` vs `-ty` (`fourTEEN` vs `FORty`); letra `Z`: `zee` (US) / `zed` (UK); `at` (`@`) y `dot` (`.`) en correos; `0` en teléfonos suele decirse `oh` (`/oʊ/`) o `zero`.
- **Spanish explanation:** En inglés las nacionalidades y los idiomas **siempre llevan mayúscula** (`Spanish, Mexican, English`). Para la edad se usa `be` (`I'm 29`), jamás `have`.
- **Intended level:** `A1` · **First teaching location:** `A1-U02` · **Recycling locations:** `A1-U05`, `A1-U09`, `A1-U12`, `A2-U02`.

#### `VOC-A1-03` — Family Members, Relationships & Basic Adjectives (`familia_y_relaciones`)
- **Topic:** Familia nuclear y extendida, pareja, amistades y adjetivos básicos.
- **Core words:** `mother/mom (US) / mum (UK), father/dad, parents, sister, brother, son, daughter, children, husband, wife, partner, grandmother, grandfather, aunt, uncle, cousin, roommate (US) / flatmate (UK), pet, married, single, young, old, tall, short, friendly, nice`.
- **Useful phrases:** `an only child`, `an older sister`, `a younger brother`, `my mom's side of the family`.
- **Collocations:** `big/small family`, `best friend`, `extended family`, `married to`, `live with`.
- **Functional expressions:** `Do you have any brothers or sisters?`, `This is my cousin, Mateo.`, `How many people are in your family?`
- **Word families:** `friend (n) → friendly (adj) → friendship (n)`; `marry (v) → married (adj)`.
- **Pronunciation considerations:** `cousin` (`/ˈkʌzən/`, sin sonido `/u/`); `aunt` (`/ænt/` o `/ɑːnt/` US); `daughter` (`/ˈdɔːtər/`, `gh` muda); `/ð/` en `mother, father, brother`.
- **Spanish explanation:** **Falso amigo clave:** `parents` significa **padres** (madre y padre), NO *parientes* (`relatives`). `Children` ya es plural irregular (nunca `*childrens`).
- **Intended level:** `A1` · **First teaching location:** `A1-U03` · **Recycling locations:** `A1-U11`, `A2-U01`, `B1-U05`.

#### `VOC-A1-04` — Daily Routines, Habits & Frequency (`rutinas_diarias`)
- **Topic:** Acciones cotidianas de casa, trabajo/estudio y frecuencia.
- **Core words:** `wake up, get up, take a shower (US) / have a shower (UK), get dressed, have breakfast/lunch/dinner, commute, start, finish, work, study, cook, clean, relax, watch, read, go to bed, sleep, weekday, weekend, always, usually, often, sometimes, rarely, never`.
- **Useful phrases:** `work from home`, `on weekdays`, `on weekends (US) / at the weekend (UK)`, `in the morning/afternoon/evening`, `at night`.
- **Collocations:** `make coffee`, `check emails`, `do housework`, `go to work`, `go home`, `take a break`, `brush your teeth`.
- **Functional expressions:** `What's your typical day like?`, `What time do you usually get up?`, `Me too.`
- **Word families:** `work (v/n) → worker (n)`; `usual (adj) → usually (adv)`; `day (n) → daily (adj/adv)`.
- **Pronunciation considerations:** `breakfast` (`/ˈbrekfəst/`, no `/breɪk/`); `often` (`/ˈɔːfən/`, `t` usualmente muda en US); `usually` (`/ˈjuːʒuəli/`).
- **Spanish explanation:** `Wake up` es abrir los ojos; `get up` es levantarse de la cama. Con `home` nunca se usa `to` (`go home`, nunca `*go to home`).
- **Intended level:** `A1` · **First teaching location:** `A1-U04` · **Recycling locations:** `A1-U05`, `A1-U10`, `A2-U03`, `A2-U04`.

#### `VOC-A1-05` — Clock Time, Days, Months, Seasons, Dates & Schedules (`horas_fechas_horarios`)
- **Topic:** Hora del reloj, calendario, ordinales (1st–31st) y horarios.
- **Core words:** `Monday–Sunday, January–December, spring, summer, fall (US) / autumn (UK), winter, first, second, third, fourth… thirty-first, o'clock, noon, midnight, quarter, half, early, late, on time, schedule (US) / timetable (UK), appointment, meeting, calendar`.
- **Useful phrases:** `a quarter after three (US) / quarter past three (UK)`, `a quarter to five`, `three thirty`, `from 9 to 5`, `every Tuesday`.
- **Collocations:** `make an appointment`, `open/close at`, `start on time`, `be late for`, `busy schedule`, `this/next week`.
- **Functional expressions:** `What time is it?`, `What's today's date?`, `When does the class start?`, `See you on Friday at 4:00.`
- **Word families:** `appoint (v) → appointment (n)`; `week (n) → weekly (adj/adv)`; `month (n) → monthly (adj/adv)`.
- **Pronunciation considerations:** `Wednesday` (`/ˈwenzdeɪ/`, `d` muda y 2 sílabas); `Tuesday` (`/ˈtuːzdeɪ/` US); `February` (`/ˈfebrueri/`); `/θ/` en ordinales (`fourth, fifth, twelfth`).
- **Spanish explanation:** En inglés los días y meses **siempre van con mayúscula**. En formato de fecha `US` va primero el mes (`03/15` = March 15th), mientras en `UK`/español suele ir primero el día — conviene escribir el mes con letras para evitar malentendidos internacionales.
- **Intended level:** `A1` · **First teaching location:** `A1-U05` · **Recycling locations:** `A1-U10`, `A2-U01`, `A2-U02`, `A2-U05`, `B1-U02`.

#### `VOC-A1-06` — Homes, Rooms, Furniture & Household Objects (`hogar_y_muebles`)
- **Topic:** Vivienda, habitaciones, muebles y objetos del hogar.
- **Core words:** `house, apartment (US) / flat (UK), building, floor, elevator (US) / lift (UK), stairs, living room, kitchen, bedroom, bathroom, hallway, balcony, yard (US) / garden (UK), bed, sofa/couch, table, chair, desk, lamp, mirror, closet (US) / wardrobe (UK), shelf (pl. shelves), fridge, stove (US) / cooker (UK), window, door, key`.
- **Useful phrases:** `on the first floor (US = planta baja; UK = primer piso)`, `in the corner`, `on the wall`, `in the center of the room`.
- **Collocations:** `rent an apartment`, `share a house`, `quiet neighborhood`, `natural light`, `plenty of space`.
- **Functional expressions:** `Where are my keys?`, `Is there a desk in the room?`, `It's right next to the window.`
- **Word families:** `live (v) → living room (n)`; `build (v) → building (n)`; `neighbor (n) → neighborhood (n)`.
- **Pronunciation considerations:** `cupboard` (`/ˈkʌbərd/`, `p` muda); `fridge` (`/frɪdʒ/`); evitar `/e/` inicial en `stairs, stove, small`.
- **Spanish explanation:** Atención a la diferencia cultural de pisos: `first floor` en `US` es la planta baja (`ground floor` en `UK`). `Desk` es escritorio de trabajo/estudio; `table` es mesa común.
- **Intended level:** `A1` · **First teaching location:** `A1-U06` · **Recycling locations:** `A1-U08`, `A2-U07`, `B1-U05`.

#### `VOC-A1-07` — Food, Drinks, Meals & Containers (`comida_bebidas_menu`)
- **Topic:** Alimentos frecuentes, bebidas, comidas del día y envases.
- **Core words:** `bread, rice, pasta, chicken, fish, beef, egg, cheese, butter, salad, tomato, potato, apple, banana, orange, soup, sandwich, cake, water, coffee, tea, juice, milk, sugar, salt, breakfast, lunch, dinner, snack, menu, check (US) / bill (UK), cup, glass, bottle, bowl, slice, piece`.
- **Useful phrases:** `for breakfast/lunch/dinner`, `for here or to go? (US) / eat in or take away? (UK)`, `still or sparkling water?`.
- **Collocations:** `a cup of coffee/tea`, `a glass of water/juice`, `a bottle of water`, `a slice of bread/pizza`, `black coffee`, `fresh fruit`.
- **Functional expressions:** `I'd like…, please.`, `Would you like anything to drink?`, `Can I have the check, please?`, `That's all, thanks.`
- **Word families:** `drink (v/n)`; `eat (v) → meal (n)`; `bake (v) → bakery (n)`.
- **Pronunciation considerations:** `vegetable` (3 sílabas `/ˈvedʒtəbəl/`, no 4); `chocolate` (2 sílabas `/ˈtʃɔːklət/`); `fruit` (`/fruːt/`, `i` muda); `juice` (`/dʒuːs/`); `salmon` (`l` muda).
- **Spanish explanation:** `Bread, rice, pasta, cheese, butter, water, coffee, milk, sugar` son **incontables** en inglés (sin plural ni `a/an`); para contarlos usamos envases o porciones (`two slices of bread`, `a cup of coffee`).
- **Intended level:** `A1` · **First teaching location:** `A1-U07` · **Recycling locations:** `A1-U09`, `A2-U03`, `A2-U06`.

#### `VOC-A1-08` — Places in Town, Local Transport & Directions (`ciudad_y_direcciones`)
- **Topic:** Lugares públicos, transporte urbano y lenguaje de orientación.
- **Core words:** `bank, pharmacy (US) / chemist (UK), supermarket, hospital, library, museum, park, café, post office, police station, subway (US) / underground/tube (UK), bus stop, train station, street, avenue, block, corner, traffic light, crosswalk (US) / zebra crossing (UK), map, left, right, straight`.
- **Useful phrases:** `for two blocks`, `at the traffic light`, `on the corner of…`, `across from (US) / opposite (UK)`, `near here`, `five minutes on foot`.
- **Collocations:** `go straight ahead`, `turn left/right`, `cross the street`, `go past the bank`, `take the subway/bus`, `get lost`.
- **Functional expressions:** `Excuse me, how do I get to…?`, `Is it far from here?`, `You can't miss it.`, `Thanks a lot for your help.`
- **Word families:** `direct (v/adj) → direction(s) (n)`; `cross (v) → crosswalk (n)`.
- **Pronunciation considerations:** `straight` (`/streɪt/`, `gh` muda); `walk` (`/wɔːk/`, `l` muda); `museum` (`/mjuˈziːəm/`); `library` (`/ˈlaɪbreri/`).
- **Spanish explanation:** **Falso amigo clave:** `library` es **biblioteca** (donde se prestan libros), NO *librería* (`bookstore` US / `bookshop` UK). `Block` en `US` es *cuadra / manzana*.
- **Intended level:** `A1` · **First teaching location:** `A1-U08` · **Recycling locations:** `A1-U12`, `A2-U02`, `A2-U07`, `B1-U10`.

#### `VOC-A1-09` — Clothes, Colors, Sizes, Prices & Shopping (`ropa_y_compras`)
- **Topic:** Prendas de vestir, colores, tallas, precios y compra en tienda.
- **Core words:** `shirt, T-shirt, pants (US) / trousers (UK), jeans, sweater (US) / jumper (UK), jacket, coat, dress, skirt, shoes, sneakers (US) / trainers (UK), boots, hat, socks, black, white, blue, red, green, yellow, gray (US) / grey (UK), brown, small, medium, large, cheap, expensive, price, cash, credit card, receipt, fitting room (US) / changing room (UK), store (US) / shop (UK)`.
- **Useful phrases:** `in medium/large`, `on sale`, `by credit card`, `in cash`, `too big / too small`, `the blue one / the black ones`.
- **Collocations:** `try on a jacket`, `pay by card`, `pay in cash`, `good price`, `keep the receipt`, `go shopping`.
- **Functional expressions:** `Can I help you?`, `I'm just looking, thanks.`, `How much is this?`, `Can I try it on?`, `I'll take it.`, `Do you have a larger size?`
- **Word families:** `shop (n/v) → shopping (n) → shopper (n)`; `pay (v) → payment (n)`; `expense (n) → expensive (adj)`.
- **Pronunciation considerations:** `receipt` (`/rɪˈsiːt/`, `p` muda); `clothes` (`/kloʊðz/` o `/kloʊz/`, 1 sílaba); `sweater` (`/ˈswetər/`); `shirt` (`/ʃ/`) vs `cheap` (`/tʃ/`).
- **Spanish explanation:** `Pants, trousers, jeans, shoes, sneakers, socks` son siempre **plurales** (`How much are these pants? — They are $40`). En `UK`, `pants` significa *ropa interior*, por lo que conviene conocer `trousers` (UK) vs `pants` (US).
- **Intended level:** `A1` · **First teaching location:** `A1-U09` · **Recycling locations:** `A1-U11`, `A2-U07`, `A2-U12`.

#### `VOC-A1-10` — Hobbies, Sports, Free-Time Activities & Ability (`tiempo_libre_y_hobbies`)
- **Topic:** Ocio, deportes, cultura cotidiana, habilidades y frecuencia.
- **Core words:** `hobby, free time, music, movie (US) / film (UK), book, podcast, sport, soccer (US) / football (UK), basketball, tennis, swimming, running, cycling, hiking, yoga, gym, guitar, piano, cooking, photography, travel, once, twice, three times`.
- **Useful phrases:** `in my free time`, `on weekends`, `once a week`, `twice a month`, `a little / very well / not at all`.
- **Collocations:** `play soccer/tennis/the guitar`, `go swimming/running/hiking/cycling`, `do yoga/exercise`, `watch movies`, `listen to music/podcasts`, `spend time with friends`.
- **Functional expressions:** `What do you do for fun?`, `I love…, but I can't stand…` *(receptivo)* / `I hate…`, `How often do you…?`, `Can you play…?`
- **Word families:** `swim (v) → swimming (n) → swimmer (n)`; `photograph (n) → photography (n)`; `music (n) → musical (adj) → musician (n)`.
- **Pronunciation considerations:** `guitar` (`/ɡɪˈtɑːr/`, acento en 2.ª sílaba); `cycling` (`/ˈsaɪklɪŋ/`); `hiking` (`/ˈhaɪkɪŋ/`, `/h/` aspirada); `can` (`/kən/`) vs `can't` (`/kænt/`).
- **Spanish explanation:** Patrón de colocaciones deportivas: `play` + deportes con pelota/equipo e instrumentos (`play tennis / play the guitar`); `go` + actividades en `-ing` (`go swimming`); `do` + disciplinas individuales sin pelota (`do yoga`).
- **Intended level:** `A1` · **First teaching location:** `A1-U10` · **Recycling locations:** `A1-U12`, `A2-U01`, `A2-U03`, `B1-U04`.

#### `VOC-A1-11` — Physical Appearance, Personality & Common Objects (`personas_y_descripciones`)
- **Topic:** Aspecto físico, carácter, ropa actual y objetos personales cotidianos.
- **Core words:** `tall, short, average height, slim, hair (short/long/curly/straight/dark/blond/gray), eyes, beard, mustache (US) / moustache (UK), glasses, friendly, kind, funny, serious, quiet, shy, patient, hardworking, smart, wear, hold, carry, backpack, bag, umbrella, wallet, notebook, headphones`.
- **Useful phrases:** `What does she look like?` (aspecto) vs `What is she like?` (carácter), `of average height`, `in her thirties` *(receptivo)*.
- **Collocations:** `short curly hair`, `wear glasses`, `have a beard`, `a sense of humor`, `kind person`, `carry a backpack`.
- **Functional expressions:** `He's the tall man wearing a blue jacket.`, `She seems really friendly.`, `Do you recognize him?`
- **Word families:** `friend (n) → friendly (adj) / unfriendly (adj)`; `patience (n) → patient (adj) / impatient (adj)`; `fun (n) → funny (adj)`.
- **Pronunciation considerations:** `beard` (`/bɪrd/`, no confundir con `bird` `/bɜːrd/`); `height` (`/haɪt/`); `straight` (`/streɪt/`); `quiet` (`/ˈkwaɪət/`, 2 sílabas) vs `quite` (`/kwaɪt/`, 1 sílaba).
- **Spanish explanation:** `Hair` es incontable en inglés (`She has long hair`, nunca `*longs hairs`). `Wear` significa *llevar puesto* (ropa, gafas, reloj), distinto de `carry` (*cargar/llevar en la mano o mochila*). **Falso amigo:** `quiet` = *tranquilo/callado*, no *quieto*.
- **Intended level:** `A1` · **First teaching location:** `A1-U11` · **Recycling locations:** `A1-U12`, `A2-U07`, `B1-U05`.

#### `VOC-A1-12` — Everyday Functional Phrases & Communication Repair (`comunicacion_diaria_a1`)
- **Topic:** Fórmulas de cortesía, reparación de fallos de comprensión y cierre transversal A1.
- **Core words:** `excuse me, sorry, please, thank you, welcome, repeat, mean, spell, slowly, louder, understand, sure, problem, moment, help, question, answer, message, note`.
- **Useful phrases:** `just a moment`, `no problem`, `of course`, `I'm not sure`, `let me check`, `one more time`.
- **Collocations:** `ask a question`, `repeat that`, `speak slowly`, `send a message`, `have a good day/weekend`.
- **Functional expressions:** `Sorry, I don't understand.`, `Could you repeat that, please?`, `Could you speak more slowly?`, `What does … mean?`, `How do you say … in English?`, `Thank you so much. — You're welcome.`
- **Word families:** `understand (v) → understanding (n)`; `help (v/n) → helpful (adj)`.
- **Pronunciation considerations:** Entonación ascendente suave en `Excuse me?` y `Sorry?` para sonar cortés; `answer` (`w` muda `/ˈænsər/`).
- **Spanish explanation:** `Excuse me` se usa para llamar la atención, pedir paso o interrumpir antes de hablar; `Sorry` se usa para disculparse o pedir que repitan algo.
- **Intended level:** `A1` · **First teaching location:** `A1-U12` · **Recycling locations:** `A2-U12`, `B1-U11`.

---

### 3.2 Vocabulario Nivel A2 (`VOC-A2-01` a `VOC-A2-12`)

#### `VOC-A2-01` — Weekend Activities, Past Events & Time Markers (`experiencias_pasadas`)
- **Topic:** Actividades de fin de semana, verbos irregulares nucleares, valoración y tiempo pasado.
- **Core words:** `weekend, trip, concert, party, wedding, exhibition, barbecue, picnic, relaxing, tiring, exciting, boring, crowded, quiet, yesterday, last, ago, go/went, have/had, see/saw, do/did, get/got, make/made, come/came, take/took, eat/ate, meet/met, buy/bought, spend/spent`.
- **Useful phrases:** `last night / last weekend`, `two days ago`, `the day before yesterday`, `pretty quiet`, `not bad at all`.
- **Collocations:** `have a great time`, `go out for dinner`, `stay home (US) / stay at home (UK)`, `meet up with friends`, `take photos`, `visit relatives`, `spend time`.
- **Functional expressions:** `How was your weekend?`, `What did you get up to?` *(receptivo)* / `What did you do?`, `Really? That sounds great!`, `What a shame!`
- **Word families:** `tire (v) → tiring (adj, causa) / tired (adj, sentimiento)`; `excite (v) → exciting / excited`; `relax (v) → relaxing / relaxed`.
- **Pronunciation considerations:** Contraste `-ed` (`/t/ /d/ /ɪd/`); `bought` (`/bɔːt/`, `gh` muda); `ate` (`/eɪt/` US); `said` (`/sed/`, no `/seɪd/`).
- **Spanish explanation:** Diferencia clave entre adjetivos `-ing` (describen la actividad: `The trip was tiring`) y `-ed` (describen cómo se siente la persona: `I was tired`).
- **Intended level:** `A2` · **First teaching location:** `A2-U01` · **Recycling locations:** `A2-U02`, `A2-U08`, `A2-U11`, `B1-U01`.

#### `VOC-A2-02` — Travel, Transport, Accommodation & Holidays (`viajes_y_vacaciones`)
- **Topic:** Planificación de viajes, transporte, reservas de hotel y turismo.
- **Core words:** `vacation (US) / holiday (UK), flight, airline, airport, gate, boarding pass, passport, luggage/baggage, suitcase, backpack, ticket, round-trip (US) / return (UK), one-way (US) / single (UK), platform, delay, hotel, hostel, reservation/booking, reception, check-in, check-out, sightseeing, souvenir, itinerary`.
- **Useful phrases:** `under the name…`, `included in the price`, `by plane/train`, `on foot`, `ahead of time`.
- **Collocations:** `book a flight/room`, `pack a bag`, `go through security`, `board a plane`, `miss a train`, `rent a car (US) / hire a car (UK)`, `go sightseeing`, `check in / check out`.
- **Functional expressions:** `I have a reservation under…`, `What time is breakfast served?`, `Which platform does the train leave from?`, `Have a safe trip!`
- **Word families:** `reserve (v) → reservation (n)`; `book (v) → booking (n)`; `depart (v) → departure (n)`; `arrive (v) → arrival (n)`.
- **Pronunciation considerations:** `luggage` y `baggage` terminan en `/ɪdʒ/`; `itinerary` (`/aɪˈtɪnəreri/` US); `island` (`s` muda `/ˈaɪlənd/`); `suitcase` (`/ˈsuːtkeɪs/`).
- **Spanish explanation:** `Luggage` y `baggage` son **incontables** (nunca `*two luggages` → `two pieces of luggage / two suitcases`). `Trip` es un viaje concreto; `travel` suele ser verbo o sustantivo incontable general (`air travel`).
- **Intended level:** `A2` · **First teaching location:** `A2-U02` · **Recycling locations:** `A2-U05`, `A2-U07`, `A2-U12`, `B1-U10`.

#### `VOC-A2-03` — Body Parts, Symptoms, Health Habits & Fitness (`salud_y_estilo_de_vida`)
- **Topic:** Cuerpo humano básico, malestares comunes, farmacia y bienestar.
- **Core words:** `head, throat, stomach, back, neck, shoulder, arm, hand, leg, knee, foot (pl. feet), headache, sore throat, cough, fever, cold, flu, stomachache, allergy, pain, tired, dizzy, medicine, tablet/pill, prescription, appointment, clinic, rest, diet, stress, exercise, stretch`.
- **Useful phrases:** `have a headache / fever / cold`, `my [body part] hurts`, `feel sick / better / worse`, `twice a day after meals`.
- **Collocations:** `catch a cold`, `take medicine`, `see a doctor`, `get enough sleep`, `stay hydrated`, `reduce stress`, `eat a balanced diet`, `work out`.
- **Functional expressions:** `What's wrong? / What's the matter?`, `I don't feel well.`, `You should get some rest.`, `Take care of yourself.`, `Get well soon!`
- **Word families:** `health (n) → healthy (adj) / unhealthy (adj)`; `pain (n) → painful (adj)`; `medicate (v) → medicine (n) → medical (adj)`.
- **Pronunciation considerations:** `ache` se pronuncia `/eɪk/` (`HEADache, STOmachache`); `cough` (`/kɔːf/`); `knee` (`k` muda `/niː/`); `throat` (`/θroʊt/`).
- **Spanish explanation:** `Cold` (resfriado común) vs `flu` (gripe). `Constipated` es **falso amigo** (*estreñido*, NO *constipado/resfriado*; para resfriado se usa `have a cold / be congested`). `Prescription` es *receta médica* (no confundir con `recipe` = receta de cocina).
- **Intended level:** `A2` · **First teaching location:** `A2-U03` · **Recycling locations:** `A2-U06`, `A2-U10`, `B1-U09`.

#### `VOC-A2-04` — Jobs, Workplaces, Duties & Skills (`trabajo_y_profesiones`)
- **Topic:** Profesiones, entornos laborales, tareas diarias, horarios y desempeño.
- **Core words:** `accountant, developer, technician, receptionist, salesperson, architect, lawyer, graphic designer, customer support, office, factory, warehouse, hospital, studio, full-time, part-time, remote, hybrid, shift, salary, colleague, coworker (US), boss, client, deadline, report, task, meeting, carefully, efficiently, well, hard`.
- **Useful phrases:** `for a living`, `work as a(n)…`, `this week / these days / right now`, `in charge of`, `under pressure`.
- **Collocations:** `attend a meeting`, `meet a deadline`, `deal with clients`, `write a report`, `manage a team`, `work shifts`, `work remotely`, `earn a salary`.
- **Functional expressions:** `What do you do for a living?`, `What are you working on these days?`, `I'm responsible for…`, `Could you send me the update?`
- **Word families:** `employ (v) → employee (n) / employer (n) / employment (n)`; `manage (v) → manager (n) → management (n)`; `skill (n) → skilled (adj)`.
- **Pronunciation considerations:** `colleague` (`/ˈkɑːliːɡ/` US); `lawyer` (`/ˈlɔɪər/`); `architect` (`ch` = `/k/` `/ˈɑːrkɪtekt/`); `client` (`/ˈklaɪənt/`).
- **Spanish explanation:** **Falso amigo:** `attend` significa **asistir a** (`attend a meeting`), mientras `assist` significa *ayudar/apoyar*. `Work` como sustantivo es incontable (`a lot of work`), mientras `job` es contable (`a good job`).
- **Intended level:** `A2` · **First teaching location:** `A2-U04` · **Recycling locations:** `A2-U05`, `A2-U10`, `B1-U03`, `B1-U09`.

#### `VOC-A2-05` — Future Plans, Events, Invitations & Weather (`planes_y_acuerdos`)
- **Topic:** Agenda, citas, invitaciones, promesas y pronóstico del clima.
- **Core words:** `plan, arrangement, event, invitation, schedule, calendar, appointment, anniversary, dinner, picnic, weather, forecast, sunny, cloudy, rainy, windy, foggy, stormy, warm, cool, humid, freezing, temperature, degrees, umbrella, free, busy, available`.
- **Useful phrases:** `this Friday evening`, `the day after tomorrow`, `in a few days`, `next weekend`, `sounds like a plan`, `it depends on the weather`.
- **Collocations:** `make plans`, `set a date`, `cancel/reschedule a meeting`, `check the forecast`, `accept/turn down an invitation`, `grab coffee/lunch`, `keep a promise`.
- **Functional expressions:** `Are you free on Saturday?`, `Would you like to join us?`, `I'd love to!`, `I'm afraid I can't — I'm already booked.`, `How about Sunday instead?`, `I'll let you know tonight.`
- **Word families:** `arrange (v) → arrangement (n)`; `invite (v) → invitation (n)`; `sun/cloud/rain/wind (n) → sunny/cloudy/rainy/windy (adj)`.
- **Pronunciation considerations:** `schedule` (`/ˈskedʒuːl/` US vs `/ˈʃedjuːl/` UK); `available` (`/əˈveɪləbəl/`); `won't` (`/woʊnt/`) vs `want` (`/wɑːnt/`).
- **Spanish explanation:** En `US`, las temperaturas suelen expresarse en Fahrenheit (`°F`), mientras en el resto del mundo en Celsius (`°C`); los materiales internacionales de la academia usan Celsius o aclaran la unidad. `Actually` no se usa aquí; para *libre* en agenda se usa `free / available`.
- **Intended level:** `A2` · **First teaching location:** `A2-U05` · **Recycling locations:** `A2-U12`, `B1-U02`, `B1-U07`.

#### `VOC-A2-06` — Ingredients, Cooking, Tastes & Restaurants (`comida_y_restaurantes`)
- **Topic:** Restaurantes, carta completa, ingredientes, sabores y preparación de recetas.
- **Core words:** `appetizer (US) / starter (UK), main course / entree (US), side dish, dessert, waiter/server, tip, vegetarian, vegan, allergy, gluten-free, dairy, garlic, onion, olive oil, pepper, herb, flour, sauce, chop, slice, peel, boil, fry, bake, roast, grill, stir, mix, add, serve, spicy, salty, sweet, sour, bitter, creamy, crispy, bland, delicious, recipe`.
- **Useful phrases:** `on the side`, `medium rare / well done`, `a pinch of salt`, `a tablespoon of…`, `for about ten minutes`.
- **Collocations:** `book a table`, `order food`, `dietary restrictions`, `follow a recipe`, `heat the oil`, `leave a tip`, `split the check (US) / bill (UK)`.
- **Functional expressions:** `A table for two, please.`, `What's the soup of the day?`, `Does this contain nuts?`, `Everything was wonderful, thank you.`
- **Word families:** `cook (v/n) → cooking (n)` *(nota: `cooker` en UK es la cocina/estufa, NO la persona)*; `spice (n) → spicy (adj)`; `salt (n) → salty (adj)`.
- **Pronunciation considerations:** `recipe` (`/ˈresəpi/`, 3 sílabas, distinta de `receipt` `/rɪˈsiːt/`); `dessert` (`/dɪˈzɜːrt/`, acento al final) vs `desert` (`/ˈdezərt/`); `onion` (`/ˈʌnjən/`).
- **Spanish explanation:** `Entree` en `US` significa **plato principal** (falso amigo frente al francés/UK *entrada*; entrada en `US` es `appetizer` y en `UK` `starter`). `Hot` en comida puede significar tanto *caliente* como *picante* (`spicy` evita ambigüedad).
- **Intended level:** `A2` · **First teaching location:** `A2-U06` · **Recycling locations:** `A2-U07`, `A2-U12`, `B1-U10`.

#### `VOC-A2-07` — Descriptive Adjectives for Cities, Products & Services (`comparaciones_adjetivos`)
- **Topic:** Adjetivos graduables y criterios para comparar lugares, productos y opciones.
- **Core words:** `modern, traditional, historic, crowded, peaceful, noisy, quiet, safe, dangerous, convenient, affordable, expensive, reliable, durable, lightweight, heavy, spacious, tiny, comfortable, practical, fast, slow, efficient, popular, quality, value, option, feature`.
- **Useful phrases:** `value for money`, `much better than`, `a bit more expensive`, `not as convenient as`, `compared to`, `the main difference`.
- **Collocations:** `public transit (US) / public transport (UK)`, `cost of living`, `good quality`, `easy to use`, `user-friendly`, `close to downtown`.
- **Functional expressions:** `Which option do you prefer?`, `It depends on your budget.`, `On the whole, Option B is a better deal.`, `It's worth the extra cost.`
- **Word families:** `rely (v) → reliable (adj) / unreliable (adj)`; `afford (v) → affordable (adj)`; `comfort (n) → comfortable (adj) / uncomfortable (adj)`.
- **Pronunciation considerations:** `comfortable` (3 sílabas `/ˈkʌmftərbəl/`, no 4); `quiet` (`/ˈkwaɪət/`); `modern` (`/ˈmɑːdərn/`); `reliable` (`/rɪˈlaɪəbəl/`).
- **Spanish explanation:** **Falso amigo:** `convenient` significa **práctico / cómodo / bien ubicado**, no solo *conveniente* en sentido moral. `Affordable` significa *asequible / al alcance del bolsillo* (más positivo que `cheap`, que a veces suena a baja calidad).
- **Intended level:** `A2` · **First teaching location:** `A2-U07` · **Recycling locations:** `A2-U09`, `B1-U04`, `B1-U07`, `B1-U10`.

#### `VOC-A2-08` — Life Experiences, Achievements & Everyday Updates (`experiencias_y_comunicacion`)
- **Topic:** Logros personales, vivencias, participios irregulares clave y mensajes de actualización.
- **Core words:** `experience, achievement, adventure, abroad, presentation, marathon, prize, skill, update, news, message, reply, attachment, invite, confirm, yet, already, just, ever, never, recently, be/been, do/done, see/seen, eat/eaten, drive/driven, fly/flown, write/written, speak/spoken, take/taken, send/sent`.
- **Useful phrases:** `so far`, `not yet`, `just arrived`, `for the first time`, `in real life`, `by email / by text`.
- **Collocations:** `travel abroad`, `give a presentation`, `win a prize`, `stay in touch`, `reply to a message`, `attach a file`, `share good news`, `make a mistake`.
- **Functional expressions:** `Have you ever…?`, `Have you heard the news?`, `I've just finished…`, `Have you had a chance to check… yet?`, `Guess what!`
- **Word families:** `achieve (v) → achievement (n)`; `communicate (v) → communication (n)`; `attach (v) → attachment (n)`.
- **Pronunciation considerations:** `read` (infinitivo `/riːd/` vs pasado/participio `/red/`); `abroad` (`/əˈbrɔːd/`); `just` débil (`/dʒəst/`); `heard` (`/hɜːrd/`, no `/hɪrd/`).
- **Spanish explanation:** `News` es **incontable singular** aunque termine en `-s` (`The news is great`, nunca `*The news are`). `Abroad` es adverbio (*en el extranjero*), nunca lleva `to` (`travel abroad`, no `*travel to abroad`).
- **Intended level:** `A2` · **First teaching location:** `A2-U08` · **Recycling locations:** `B1-U01`, `B1-U03`, `B1-U08`.

#### `VOC-A2-09` — Devices, Apps, Online Activities & Digital Media (`tecnologia_y_medios`)
- **Topic:** Dispositivos, software cotidiano, navegación en línea y medios digitales.
- **Core words:** `laptop, desktop, smartphone, tablet, charger, battery, screen, keyboard, mouse, headphones, speaker, Wi-Fi, network, app, website, link, account, username, password, file, folder, cloud, podcast, video, newsletter, download, upload, log in, sign out, install, update, delete, save, back up, search, share, stream, freeze`.
- **Useful phrases:** `out of battery`, `online / offline`, `in the cloud`, `by mistake`, `step by step`.
- **Collocations:** `connect to Wi-Fi`, `charge your phone`, `create an account`, `reset a password`, `click on a link`, `back up your files`, `scroll through social media`, `turn on / turn off`.
- **Functional expressions:** `I use it to…`, `It's an app that lets you…`, `Have you tried turning it off and on?`, `My screen froze.`
- **Word families:** `connect (v) → connection (n)`; `install (v) → installation (n)`; `secure (adj) → security (n)`; `inform (v) → information (n)`.
- **Pronunciation considerations:** `Wi-Fi` (`/ˈwaɪfaɪ/`); `keyboard` (`/ˈkiːbɔːrd/`); `download` verbo `/ˌdaʊnˈloʊd/` vs sustantivo `/ˈdaʊnloʊd/`; `delete` (`/dɪˈliːt/`).
- **Spanish explanation:** `Information` y `software` son **incontables** (nunca `*informations` ni `*a software` → `some information`, `a piece of software / an app`). `Log in` (verbo de 2 palabras) vs `login` (sustantivo).
- **Intended level:** `A2` · **First teaching location:** `A2-U09` · **Recycling locations:** `B1-U04`, `B1-U08`, `B1-U09`.

#### `VOC-A2-10` — Rules, Public Signs, Safety & Responsibilities (`normas_y_obligaciones`)
- **Topic:** Normas de convivencia, señalización pública, seguridad y responsabilidades laborales.
- **Core words:** `rule, regulation, policy, law, sign, notice, entrance, exit, emergency, safety, helmet, seat belt, ID badge, fine, fee, permission, duty, responsibility, dress code, quiet zone, allow, require, prohibit, forbid, obey, follow, wear, sign in, recycle, respect`.
- **Useful phrases:** `No smoking / No parking / No entry`, `Staff only`, `Out of order`, `Keep clear`, `at all times`, `in case of emergency`.
- **Collocations:** `follow the rules`, `break a rule`, `wear a seat belt/helmet`, `pay a fine`, `show your ID`, `ask for permission`, `keep noise down`.
- **Functional expressions:** `You're required to…`, `You don't have to…, it's optional.`, `Excuse me, am I allowed to park here?`, `Sorry, photography isn't allowed inside.`
- **Word families:** `safe (adj) → safety (n) / safely (adv)`; `permit (v) → permission (n)`; `require (v) → requirement (n)`; `responsible (adj) → responsibility (n)`.
- **Pronunciation considerations:** `sign` (`g` muda `/saɪn/`); `mustn't` (`t` muda `/ˈmʌsnt/`); `emergency` (`/ɪˈmɜːrdʒənsi/`); `prohibit` (`/prəˈhɪbɪt/`).
- **Spanish explanation:** Distinguir `fine` (*multa*) de `fee` (*tarifa/cuota*). `Notice` como sustantivo es *aviso / cartel* (no *noticia*, que es `news`).
- **Intended level:** `A2` · **First teaching location:** `A2-U10` · **Recycling locations:** `B1-U03`, `B1-U05`, `B1-U10`.

#### `VOC-A2-11` — Events, Accidents, Celebrations & Feelings (`relatos_y_eventos`)
- **Topic:** Sucesos inesperados, pequeños contratiempos, celebraciones y reacciones emocionales.
- **Core words:** `story, event, celebration, parade, accident, delay, traffic jam, power outage (US) / power cut (UK), storm, flat tire (US) / puncture (UK), slip, fall, drop, break, lose, find, rescue, surprised, shocked, nervous, worried, relieved, excited, frustrated, embarrassed, disappointed, suddenly, luckily, unfortunately, finally`.
- **Useful phrases:** `all of a sudden`, `in the middle of`, `at that exact moment`, `in the end`, `out of luck`.
- **Collocations:** `get stuck in traffic`, `get lost`, `run into an old friend`, `lose your wallet`, `feel relieved`, `turn out well`, `call for help`.
- **Functional expressions:** `Guess what happened to me!`, `While I was…, suddenly…`, `Luckily, nobody was hurt.`, `What happened next?`, `What a relief!`
- **Word families:** `luck (n) → lucky (adj) → luckily (adv) / unfortunately (adv)`; `relief (n) → relieved (adj)`; `embarrass (v) → embarrassed / embarrassing (adj)`.
- **Pronunciation considerations:** `relieved` (`/rɪˈliːvd/`); `worried` (`/ˈwɜːrid/`); `unfortunately` (`/ʌnˈfɔːrtʃənətli/`); `accident` (`/ˈæksɪdənt/`).
- **Spanish explanation:** **Falso amigo crítico:** `embarrassed` significa **avergonzado/a**, JAMÁS *embarazada* (`pregnant`). También `realize` (introducido pronto en B1) es *darse cuenta*, no *realizar*.
- **Intended level:** `A2` · **First teaching location:** `A2-U11` · **Recycling locations:** `B1-U06`, `B1-U10`.

#### `VOC-A2-12` — Everyday Services, Polite Requests & Clarification (`ingles_practico_a2`)
- **Topic:** Atención al cliente, trámites de servicio, cambios, devoluciones y cortesía práctica.
- **Core words:** `customer service, order, delivery, package (US) / parcel (UK), receipt, invoice, refund, exchange, discount, warranty, booking, confirmation number, issue, mistake, complaint, agent, representative, replace, confirm, cancel, reschedule, check, clarify, appreciate`.
- **Useful phrases:** `for your help`, `as soon as possible`, `by mistake`, `just to confirm`, `I'm afraid…`, `no rush`.
- **Collocations:** `ask for a refund`, `exchange an item`, `change a reservation`, `track a package`, `confirm the details`, `get back to someone`, `take care of a problem`.
- **Functional expressions:** `Could you help me with…`, `Would you mind checking…?`, `I'm afraid there's been a mix-up.`, `Sorry, I didn't catch that — could you say it again?`, `I really appreciate your help.`
- **Word families:** `deliver (v) → delivery (n)`; `confirm (v) → confirmation (n)`; `complain (v) → complaint (n)`; `replace (v) → replacement (n)`.
- **Pronunciation considerations:** `receipt` (`/rɪˈsiːt/`); `warranty` (`/ˈwɔːrənti/`); `representative` (`/ˌreprɪˈzentətɪv/`); `appreciate` (`/əˈpriːʃieɪt/`).
- **Spanish explanation:** `Complain` es verbo (*quejarse*) y `complaint` es sustantivo (*queja/reclamación*). En inglés comercial, empezar con `I'm afraid…` o `Excuse me…` prepara una queja sin sonar agresivo.
- **Intended level:** `A2` · **First teaching location:** `A2-U12` · **Recycling locations:** `B1-U09`, `B1-U10`, `B1-U12`.

---
### 3.3 Vocabulario Nivel B1 (`VOC-B1-01` a `VOC-B1-12`)

#### `VOC-B1-01` — Personal Milestones, Achievements & Duration (`experiencias_vida_b1`)
- **Topic:** Hitos biográficos, cambios de etapa, aprendizaje vital y expresiones de duración.
- **Core words:** `milestone, turning point, achievement, challenge, obstacle, breakthrough, background, stage, opportunity, independent, confident, graduate, relocate, switch, launch, overcome, achieve, gain, discover, regret, proud, ever since, so far, up to now, recently`.
- **Useful phrases:** `over the last few years`, `ever since I moved…`, `for as long as I can remember`, `back in [year]`, `so far this year`.
- **Collocations:** `reach a milestone`, `overcome a challenge`, `switch careers`, `set up a business`, `gain valuable experience`, `move abroad`, `take a big leap`, `learn a lesson`.
- **Functional expressions:** `How long have you lived/worked…?`, `That experience really shaped who I am.`, `Looking back, I'm glad I tried it.`, `She's gone to… / She's been to…`
- **Word families:** `achieve (v) → achievement (n) → achievable (adj)`; `challenge (n/v) → challenging (adj)`; `depend (v) → independent (adj) → independence (n)`.
- **Pronunciation considerations:** `graduate` verbo (`/ˈɡrædʒueɪt/`) vs sustantivo (`/ˈɡrædʒuət/`); `relocate` (`/ˌriːˈloʊkeɪt/`); `milestone` (`/ˈmaɪlstoʊn/`).
- **Spanish explanation:** `Experience` como experiencia laboral/acumulada es **incontable** (`I have five years of experience`), pero como vivencia concreta es **contable** (`It was an unforgettable experience`).
- **Intended level:** `B1` · **First teaching location:** `B1-U01` · **Recycling locations:** `B1-U03`, `B1-U06`, `B1-U12`.

#### `VOC-B1-02` — Goals, Predictions, Trends & Future Planning (`perspectivas_futuras_b1`)
- **Topic:** Planificación a mediano/largo plazo, tendencias sociales/tecnológicas y grados de certeza.
- **Core words:** `goal, target, objective, priority, strategy, deadline, budget, timeline, trend, shift, growth, demand, sustainability, automation, innovation, forecast, realistic, achievable, ambitious, uncertain, likely, unlikely, definitely, probably, predict, plan, expand, invest, adapt`.
- **Useful phrases:** `in the near future`, `in the long run`, `in the short term`, `step by step`, `as soon as possible`, `sooner or later`.
- **Collocations:** `set a goal`, `achieve a target`, `stick to a plan`, `make steady progress`, `predict a trend`, `meet expectations`, `adjust your timeline`.
- **Functional expressions:** `As soon as I…, I'm going to…`, `It's very likely to happen.`, `There's a good chance that…`, `I doubt it will…`, `Time will tell.`
- **Word families:** `predict (v) → prediction (n) → predictable (adj)`; `sustain (v) → sustainable (adj) → sustainability (n)`; `innovate (v) → innovation (n) → innovative (adj)`.
- **Pronunciation considerations:** `strategy` (`/ˈstrætədʒi/`); `priority` (`/praɪˈɔːrəti/`); `definitely` (`/ˈdefɪnətli/`, cuidado con ortografía *-ite-*); `unlikely` (`/ʌnˈlaɪkli/`).
- **Spanish explanation:** `Likely` es **adjetivo** (*probable*), no adverbio: se usa con *be* (`It's likely to rain`), no como sustituto de `probably`. `In the long run` equivale a *a largo plazo / a la larga*.
- **Intended level:** `B1` · **First teaching location:** `B1-U02` · **Recycling locations:** `B1-U03`, `B1-U07`, `B1-U12`.

#### `VOC-B1-03` — Career Paths, Interviews, Responsibilities & Competencies (`trabajo_y_carrera_b1`)
- **Topic:** Empleabilidad, entrevistas, currículum, competencias y entorno profesional.
- **Core words:** `career, profession, position, role, vacancy, resume (US) / CV (UK), cover letter, application, candidate, recruiter, interviewer, promotion, raise (US) / pay rise (UK), benefits, internship, freelance, strength, weakness, leadership, teamwork, negotiation, adaptability, coordinate, implement, supervise, lead, collaborate, negotiate, resign, hire`.
- **Useful phrases:** `in my previous role`, `hands-on experience`, `work-life balance`, `a steep learning curve`, `open to new challenges`.
- **Collocations:** `apply for a position`, `attend an interview`, `get promoted`, `take responsibility for`, `meet tight deadlines`, `lead a project`, `build a career`.
- **Functional expressions:** `One of my greatest strengths is…`, `In my last job, I had to…`, `I'm particularly interested in this role because…`, `Could you tell me more about the next steps?`
- **Word families:** `apply (v) → application (n) → applicant (n)`; `qualify (v) → qualification (n) → qualified (adj)`; `lead (v) → leader (n) → leadership (n)`.
- **Pronunciation considerations:** `resume` (currículum: `/ˈrezəmeɪ/` con 3 sílabas, distinto del verbo `resume` *reanudar* `/rɪˈzuːm/`); `career` (`/kəˈrɪr/`); `candidate` (`/ˈkændɪdət/`).
- **Spanish explanation:** **Falso amigo crítico:** `career` significa **trayectoria profesional / vida laboral**, NO *carrera universitaria* (`degree / university program / major` US). **Falso amigo:** `pretend` = *fingir*, NO *pretender* (`intend / aim`).
- **Intended level:** `B1` · **First teaching location:** `B1-U03` · **Recycling locations:** `B1-U04`, `B1-U09`, `B1-U12`.

#### `VOC-B1-04` — Opinions, Arguments, Evidence & Abstract Everyday Topics (`opiniones_y_argumentos_b1`)
- **Topic:** Debate cotidiano respetuoso, argumentos, evidencia y concesiones.
- **Core words:** `opinion, perspective, viewpoint, argument, reason, evidence, example, advantage, drawback, benefit, risk, issue, topic, factor, impact, compromise, productivity, privacy, affordability, convenience, support, oppose, convince, claim, assume, agree, disagree, justify, weigh`.
- **Useful phrases:** `in my view`, `from my perspective`, `on the one hand … on the other hand`, `as far as I'm concerned`, `to some extent`, `even though / despite`.
- **Collocations:** `make a valid point`, `pros and cons`, `strong evidence`, `take something into account`, `reach a compromise`, `strongly agree / completely disagree`, `have a major impact on`.
- **Functional expressions:** `I see what you mean, but…`, `That's a fair point; however…`, `I'm not completely convinced that…`, `Would you agree that…?`
- **Word families:** `argue (v) → argument (n)`; `agree (v) → agreement (n) / disagree (v) → disagreement (n)`; `effect (n) → effective (adj)`.
- **Pronunciation considerations:** `although` (`/ɔːlˈðoʊ/`); `drawback` (`/ˈdrɔːbæk/`); `evidence` (`/ˈevɪdəns/`); `compromise` (`/ˈkɑːmprəmaɪz/`).
- **Spanish explanation:** **Falso amigo doble:** `discuss` significa **conversar / debatir un tema** (sin connotación agresiva; para *pelear/discutir* se usa `argue`) y `compromise` significa **acuerdo mutuo / concesión**, NO *compromiso* (`commitment`). Además, `agree` es **verbo** (`I agree`, NUNCA `*I am agree`).
- **Intended level:** `B1` · **First teaching location:** `B1-U04` · **Recycling locations:** `B1-U05`, `B1-U07`, `B1-U08`, `B1-U11`.

#### `VOC-B1-05` — Social Relationships, Community & Changing Habits (`relaciones_y_sociedad_b1`)
- **Topic:** Convivencia, amistad adulta, comunidad, expectativas sociales y cambios generacionales.
- **Core words:** `relationship, acquaintance, neighbor, community, generation, trust, loyalty, respect, empathy, expectation, boundary, privacy, volunteer, loneliness, support, habit, norm, upbringing, get along with, catch up with, keep in touch, grow apart, rely on, look after, fall out with, forgive, respect`.
- **Useful phrases:** `close-knit community`, `sense of belonging`, `a generation gap`, `in the past / nowadays`, `healthy boundaries`.
- **Collocations:** `build trust`, `maintain a friendship`, `mutual respect`, `get along well with`, `count on someone`, `lend a hand`, `used to be`.
- **Functional expressions:** `She's the kind of friend who…`, `People used to…, whereas today…`, `It's important to respect each other's space.`, `If you ask me, open communication is key.`
- **Word families:** `relate (v) → relation (n) → relationship (n)`; `expect (v) → expectation (n)`; `society (n) → social (adj) → socialize (v)`.
- **Pronunciation considerations:** `acquaintance` (`/əˈkweɪntəns/`); `used to` (`/ˈjuːstə/`) vs `use` (`/juːz/`); `neighbor` (`/ˈneɪbər/`, `gh` muda).
- **Spanish explanation:** **Falso amigo:** `sensible` significa **sensato / prudente**, mientras *sensible* (emocional) es `sensitive`. También `sympathetic` significa **comprensivo / empático**, NO *simpático* (`friendly / nice / likable`).
- **Intended level:** `B1` · **First teaching location:** `B1-U05` · **Recycling locations:** `B1-U06`, `B1-U10`, `B1-U11`.

#### `VOC-B1-06` — Storytelling, Dramatic Reactions & Sequencing (`narracion_b1`)
- **Topic:** Vocabulario narrativo expresivo, emociones graduables vs extremas y marcadores de giro.
- **Core words:** `plot, setting, background, coincidence, misunderstanding, turning point, climax, outcome, relief, exhausted, thrilled, amazed, terrified, furious, starving, hilarious, fascinating, realize, notice, recognize, whisper, shout, rush, freeze, panic, vanish, eventually, meanwhile, immediately, unexpectedly`.
- **Useful phrases:** `by the time`, `at first … but eventually`, `out of nowhere`, `to my surprise`, `looking back`, `just in time`.
- **Collocations:** `realize too late`, `turn into a disaster`, `breathe a sigh of relief`, `keep calm`, `make matters worse`, `learn the hard way`.
- **Functional expressions:** `You won't believe what happened…`, `Had I known…,` *(receptivo)* / `I hadn't realized that…`, `No way! What did you do next?`, `It all worked out in the end.`
- **Word families:** `realize (v) → realization (n)`; `amaze (v) → amazed / amazing (adj)`; `exhaust (v) → exhausted / exhausting (adj)`.
- **Pronunciation considerations:** `exhausted` (`h` muda `/ɪɡˈzɔːstɪd/`); `eventually` (`/ɪˈventʃuəli/`); `furious` (`/ˈfjʊriəs/`); `meanwhile` (`/ˈmiːnwaɪl/`).
- **Spanish explanation:** **Dos falsos amigos críticos:** `eventually` = **finalmente / con el tiempo** (NO *eventualmente/a veces*, que es `occasionally`); `realize` = **darse cuenta** (NO *realizar/hacer*, que es `carry out / do / perform`). Con adjetivos extremos (`exhausted, thrilled, furious`) se usa `absolutely / really`, no `*very exhausted`.
- **Intended level:** `B1` · **First teaching location:** `B1-U06` · **Recycling locations:** `B1-U10`, `B1-U12`.

#### `VOC-B1-07` — Choices, Consequences, Risks & Opportunities (`decisiones_y_posibilidades_b1`)
- **Topic:** Toma de decisiones, dilemas, riesgos, planes de contingencia y prioridades.
- **Core words:** `decision, choice, option, alternative, priority, consequence, outcome, risk, reward, opportunity, dilemma, trade-off, backup plan, regret, uncertainty, commitment, hesitant, decisive, risky, worthwhile, weigh, consider, hesitate, commit, accept, turn down, postpone, guarantee, afford`.
- **Useful phrases:** `as long as`, `unless`, `in case`, `on balance`, `in the worst-case scenario`, `if I were in your shoes`.
- **Collocations:** `make a tough decision`, `weigh the pros and cons`, `take a calculated risk`, `have a backup plan`, `face the consequences`, `turn down an offer`, `change your mind`.
- **Functional expressions:** `If I were you, I'd…`, `I'm torn between A and B.`, `It's worth considering.`, `We'll go ahead as long as…`, `Just in case, let's…`
- **Word families:** `decide (v) → decision (n) → decisive (adj) / indecisive (adj)`; `hesitate (v) → hesitation (n) → hesitant (adj)`; `risk (n/v) → risky (adj)`.
- **Pronunciation considerations:** `decision` (`/dɪˈsɪʒən/`); `consequence` (`/ˈkɑːnsəkwens/`); `hesitate` (`/ˈhezɪteɪt/`); `worthwhile` (`/ˌwɜːrθˈwaɪl/`).
- **Spanish explanation:** `Opportunity` se combina con `have / take / miss an opportunity` (o `chance`). `Regret` funciona como verbo (`I regret leaving`) y sustantivo (`no regrets`).
- **Intended level:** `B1` · **First teaching location:** `B1-U07` · **Recycling locations:** `B1-U09`, `B1-U12`.

#### `VOC-B1-08` — News, Media, Claims, Sources & Attribution (`medios_e_informacion_b1`)
- **Topic:** Prensa, formatos informativos, fuentes, verificación de hechos y verbos de reporte.
- **Core words:** `headline, article, column, broadcast, coverage, journalist, editor, spokesperson, source, survey, study, statistics, data, press release, claim, fact, rumor, bias, misinformation, reliable, trustworthy, biased, misleading, objective, verify, confirm, deny, publish, broadcast, report, state, announce, mention, warn, claim`.
- **Useful phrases:** `according to…`, `based on recent data`, `it appears/seems that…`, `breaking news`, `fact-checking`, `take with a grain of salt` *(receptivo)*.
- **Collocations:** `a reliable source`, `conduct a survey`, `publish a report`, `spread misinformation`, `check the facts`, `raise concerns`, `make headlines`.
- **Functional expressions:** `According to the article, …`, `The spokesperson stated that…`, `It hasn't been confirmed yet.`, `Where did you read that?`, `The study suggests that…`
- **Word families:** `rely (v) → reliable (adj) → reliability (n)`; `inform (v) → information (n) → misinformation (n)`; `publish (v) → publication (n) → publisher (n)`.
- **Pronunciation considerations:** `journalist` (`/ˈdʒɜːrnəlɪst/`); `bias` (`/ˈbaɪəs/`); `statistics` (`/stəˈtɪstɪks/`); `survey` sustantivo (`/ˈsɜːrveɪ/`) vs verbo (`/sərˈveɪ/`).
- **Spanish explanation:** **Falso amigo:** `actually` (reciclado en `B1-U11`) = *en realidad*, NO *actualmente* (`currently`); `data` suele tratarse como incontable singular en medios generales (`The data shows…`). Diferencia `say` (sin objeto personal directo) vs `tell + persona`.
- **Intended level:** `B1` · **First teaching location:** `B1-U08` · **Recycling locations:** `B1-U09`, `B1-U11`, `B1-U12`.

#### `VOC-B1-09` — Everyday Problems, Diagnostics & Solutions (`problemas_y_soluciones_b1`)
- **Topic:** Diagnóstico de averías/incidencias, problemas cotidianos/ambientales y diseño de soluciones.
- **Core words:** `problem, issue, fault, defect, glitch, outage, leak, shortage, delay, congestion, pollution, waste, maintenance, root cause, symptom, solution, workaround, measure, repair, replacement, practical, effective, temporary, permanent, fix, resolve, troubleshoot, prevent, reduce, replace, upgrade, break down, run out of, figure out`.
- **Useful phrases:** `due to / because of`, `as a result`, `in the meantime`, `out of order`, `up and running`, `in the long term`.
- **Collocations:** `identify the root cause`, `come up with a solution`, `solve/resolve an issue`, `prevent future errors`, `run out of time/battery`, `break down`, `cut down on waste`.
- **Functional expressions:** `It must be… / It can't be…`, `Have you tried + -ing?`, `One practical approach would be to…`, `Let's rule out… first.`, `That should solve the issue.`
- **Word families:** `solve (v) → solution (n)`; `prevent (v) → prevention (n) → preventive (adj)`; `maintain (v) → maintenance (n)`; `short (adj) → shortage (n)`.
- **Pronunciation considerations:** `maintenance` (`/ˈmeɪntənəns/`, no `/meɪnˈteɪn/`); `glitch` (`/ɡlɪtʃ/`); `shortage` (`/ˈʃɔːrtɪdʒ/`); `troubleshoot` (`/ˈtrʌbəlʃuːt/`).
- **Spanish explanation:** `Problem` y `issue` se superponen, pero en contextos profesionales `issue` suena más constructivo y menos alarmante (`We're looking into a billing issue`). `Depend on` siempre lleva `on`, nunca `*depend of`.
- **Intended level:** `B1` · **First teaching location:** `B1-U09` · **Recycling locations:** `B1-U10`, `B1-U12`.

#### `VOC-B1-10` — Culture, Customs, Etiquette & Travel Disruptions (`cultura_y_viajes_b1`)
- **Topic:** Costumbres culturales, cortesía internacional y gestión de incidencias de viaje.
- **Core words:** `culture, custom, tradition, etiquette, norm, stereotype, punctuality, tipping, hospitality, host, guest, personal space, gesture, body language, cancellation, overbooking, missed connection, delayed, lost luggage, claim, compensation, voucher, upgrade, insurance, refund, polite, rude, direct, indirect, adapt, offend, apologize, reimburse`.
- **Useful phrases:** `it's considered polite/rude to…`, `be entitled to`, `out of our control`, `at no extra charge`, `make alternative arrangements`.
- **Collocations:** `file a claim`, `request compensation`, `cultural norm`, `adapt to local customs`, `make small talk`, `respect local etiquette`, `missed connection`.
- **Functional expressions:** `Could you tell me whether…?`, `I was wondering if…`, `I understand this is busy, but…`, `Would it be possible to…?`, `Thank you for handling this so quickly.`
- **Word families:** `culture (n) → cultural (adj) → intercultural (adj)`; `polite (adj) → politely (adv) → impolite (adj)`; `compensate (v) → compensation (n)`.
- **Pronunciation considerations:** `etiquette` (`/ˈetɪkət/`); `gesture` (`/ˈdʒestʃər/`); `reimburse` (`/ˌriːɪmˈbɜːrs/`); `voucher` (`/ˈvaʊtʃər/`).
- **Spanish explanation:** **Falso amigo:** `custom` (singular = *costumbre*) vs `customs` (plural = *aduana* en el aeropuerto: `go through customs`). `Polite` es *educado/cortés* (`educated` significa *con formación académica*, NO *bien educado/cortés* — falso amigo frecuente).
- **Intended level:** `B1` · **First teaching location:** `B1-U10` · **Recycling locations:** `B1-U11`, `B1-U12`.

#### `VOC-B1-11` — Conversation Management, Clarification & Discourse Markers (`habilidades_comunicacion_b1`)
- **Topic:** Gestión de turnos, escucha activa, reformulación, énfasis y conectores orales.
- **Core words:** `clarify, rephrase, summarize, emphasize, confirm, interrupt, elaborate, assume, misunderstand, agree, transition, point, detail, summary, actually, anyway, basically, obviously, honestly, meanwhile, indeed, therefore, furthermore, regarding`.
- **Useful phrases:** `what I mean is…`, `in other words`, `by the way`, `as a matter of fact`, `to be honest`, `to sum up`, `in a nutshell`, `first of all`, `for instance`.
- **Collocations:** `get your point across`, `be on the same page`, `bring up a topic`, `go back to a point`, `keep in mind`, `make sense`, `clear up a misunderstanding`.
- **Functional expressions:** `Sorry to jump in, may I add something?`, `Let me make sure I'm following you…`, `Are we saying that…?`, `You're based in…, aren't you?`, `So do I! / Neither have I!`, `Let me think about that for a second.`
- **Word families:** `clarify (v) → clarification (n)`; `emphasize (v) → emphasis (n)`; `summarize (v) → summary (n)`; `understand (v) → misunderstanding (n)`.
- **Pronunciation considerations:** `actually` (`/ˈæktʃuəli/`); `emphasize` (`/ˈemfəsaɪz/`) vs `emphasis` (`/ˈemfəsɪs/`); `interrupt` (`/ˌɪntəˈrʌpt/`).
- **Spanish explanation:** **Falso amigo top 1 en hispanohablantes:** `actually` significa **en realidad / de hecho** (se usa para matizar o corregir suavemente), JAMÁS *actualmente* (`currently / at the moment`). `Anyway` sirve para retomar el tema principal tras una digresión.
- **Intended level:** `B1` · **First teaching location:** `B1-U11` · **Recycling locations:** `B1-U12`.

#### `VOC-B1-12` — Formal vs. Informal Register & Autonomous Self-Editing (`ingles_independiente_b1`)
- **Topic:** Control de registro sociolingüístico (pares formal/informal) y vocabulario de autocorrección.
- **Core words:** `register, tone, audience, formal, informal, neutral, inquire (ask), assist (help), verify (check), resolve (fix), apologize (say sorry), receive (get), inform (tell), purchase (buy), depart (leave), require (need), request (ask for), provide (give), feedback, draft, proofread, revise, accuracy, fluency`.
- **Useful phrases:** `I am writing to inquire about…` vs `Just wanted to ask about…`, `with regard to` vs `about`, `at your earliest convenience` vs `when you can`, `I look forward to hearing from you` vs `Talk soon`.
- **Collocations:** `adapt your tone`, `proofread a draft`, `double-check accuracy`, `formal correspondence`, `professional tone`, `independent learner`.
- **Functional expressions:** `Dear [Name] / Kind regards` vs `Hi [Name] / Best`, `Please do not hesitate to contact me…`, `Thank you in advance for your assistance.`, `Let me double-check that.`
- **Word families:** `formal (adj) → formality (n) / informal (adj)`; `accurate (adj) → accuracy (n)`; `fluent (adj) → fluency (n)`; `correspond (v) → correspondence (n)`.
- **Pronunciation considerations:** `inquire` (`/ɪnˈkwaɪər/`); `correspondence` (`/ˌkɔːrəˈspɑːndəns/`); `accuracy` (`/ˈækjərəsi/`); `convenience` (`/kənˈviːniəns/`).
- **Spanish explanation:** Cierra el programa entrenando la conciencia de registro: ser formal en inglés no es traducir palabras largas del español sin verificar, sino elegir fórmulas claras y adecuadas al destinatario (evitando falsos cognados y exceso de rigidez).
- **Intended level:** `B1` · **First teaching location:** `B1-U12` · **Recycling locations:** Evaluación de nivel B1 y repaso continuo.

---

### 3.4 Tablas Transversales de Referencia Editorial (US/UK y Falsos Amigos ES–EN)

#### A. Variantes léxicas `US` (base editorial) vs `UK` (anotadas)

| Base `US` (por defecto) | Variante `UK` (anotada) | Significado ES | Unidad |
|---|---|---|---|
| `last name` | `surname` | apellido | `A1-U02` |
| `cell phone` | `mobile phone` | teléfono móvil / celular | `A1-U02` |
| `zip code` | `postcode` | código postal | `A1-U02` |
| `roommate` | `flatmate` | compañero de piso/cuarto | `A1-U03` |
| `take a shower` / `on weekends` | `have a shower` / `at the weekend` | ducharse / los fines de semana | `A1-U04` |
| `fall` / `schedule` / `quarter after` | `autumn` / `timetable` / `quarter past` | otoño / horario / y cuarto | `A1-U05` |
| `apartment` / `elevator` / `closet` / `first floor` | `flat` / `lift` / `wardrobe` / `ground floor` | apartamento / ascensor / armario / planta baja | `A1-U06` |
| `check` / `to go` | `bill` / `take away` | cuenta (restaurante) / para llevar | `A1-U07` |
| `pharmacy` / `subway` / `across from` | `chemist` / `underground` / `opposite` | farmacia / metro / enfrente de | `A1-U08` |
| `pants` / `sweater` / `sneakers` / `fitting room` | `trousers` / `jumper` / `trainers` / `changing room` | pantalones / suéter / zapatillas / probador | `A1-U09` |
| `soccer` / `movie` | `football` / `film` | fútbol / película | `A1-U10` |
| `vacation` / `round-trip` / `one-way` / `rent a car` | `holiday` / `return` / `single` / `hire a car` | vacaciones / ida y vuelta / solo ida / alquilar coche | `A2-U02` |
| `appetizer` / `entree (plato principal)` | `starter` / `main course` | entrada / plato principal | `A2-U06` |
| `power outage` / `flat tire` | `power cut` / `puncture` | apagón / pinchazo | `A2-U11` |
| `package` | `parcel` | paquete (envío) | `A2-U12` |
| `resume` / `raise` | `CV` / `pay rise` | currículum / aumento salarial | `B1-U03` |

#### B. Falsos amigos de alto impacto (Español → Inglés)

| Palabra EN | Significado REAL en español | Error típico por español | Palabra EN correcta para el sentido español | Unidad |
|---|---|---|---|---|
| `parents` | padres (madre y padre) | parientes | `relatives` | `A1-U03` |
| `library` | biblioteca | librería | `bookstore (US) / bookshop (UK)` | `A1-U08` |
| `constipated` | estreñido | constipado / resfriado | `have a cold / congested` | `A2-U03` |
| `assist` | ayudar / apoyar | asistir a un evento | `attend` | `A2-U04` |
| `notice (n)` | aviso / cartel | noticia | `news` (incontable) | `A2-U10` |
| `embarrassed` | avergonzado/a | embarazada | `pregnant` | `A2-U11` |
| `career` | trayectoria profesional | carrera universitaria | `degree / major (US)` | `B1-U03` |
| `pretend` | fingir | pretender / intentar | `intend / aim / try` | `B1-U03` |
| `discuss` | conversar / debatir | discutir peleando | `argue` | `B1-U04` |
| `compromise` | acuerdo con concesiones | compromiso | `commitment` | `B1-U04` |
| `sensible` | sensato / prudente | sensible (emocional) | `sensitive` | `B1-U05` |
| `sympathetic` | empático / comprensivo | simpático | `friendly / nice` | `B1-U05` |
| `eventually` | finalmente / al final | eventualmente / a veces | `occasionally / possibly` | `B1-U06` |
| `realize` | darse cuenta | realizar / llevar a cabo | `do / carry out / perform` | `B1-U06` |
| `educated` | con formación académica | educado / cortés | `polite` | `B1-U10` |
| `actually` | en realidad / de hecho | actualmente | `currently / at the moment` | `B1-U11` |

---

## 4. Inventario C — Funciones Comunicativas (A1–B1)

Este inventario mapea **qué puede hacer el estudiante en comunicación real**, conectando cada función con sus exponentes lingüísticos, recursos gramaticales/léxicos y su progresión en espiral entre niveles.

### 4.1 Mapa completo de funciones por nivel (`FUN-A1-01` a `FUN-B1-12`)

#### Nivel A1 (`FUN-A1-01` a `FUN-A1-12`)

| ID | Función comunicativa (EN / ES) | Exponentes nucleares (`US` base) | Gramática / Vocab. | Unidad intro / Reciclaje |
|---|---|---|---|---|
| `FUN-A1-01` | Greeting, saying goodbye & introducing oneself/others / Saludar, despedirse y presentarse | `Hi, I'm…`, `Good morning.`, `This is…`, `Nice to meet you.`, `See you later.` | `GRM-A1-01, 02, 04` · `VOC-A1-01` | `A1-U01` / `A1-U02, U12` |
| `FUN-A1-02` | Asking for & giving personal details and spelling / Intercambiar datos personales y deletrear | `What's your email?`, `How old are you?`, `How do you spell your last name?` | `GRM-A1-02, 03, 05` · `VOC-A1-02` | `A1-U02` / `A1-U12, A2-U02` |
| `FUN-A1-03` | Identifying family & expressing relationships / Presentar familia y pertenencia | `I have two sisters.`, `This is Ana's brother.`, `She's married.` | `GRM-A1-06, 07, 08` · `VOC-A1-03` | `A1-U03` / `A1-U11, B1-U05` |
| `FUN-A1-04` | Describing routines & asking about habits / Describir rutinas y frecuencia | `I usually wake up at 7.`, `What time do you start work?`, `She never drinks coffee.` | `GRM-A1-09, 10, 11` · `VOC-A1-04` | `A1-U04` / `A1-U05, U10, A2-U04` |
| `FUN-A1-05` | Telling time, giving dates & checking schedules / Decir horas, fechas y consultar horarios | `It's 3:15.`, `The class is on Monday at 6:00.`, `When does it open?` | `GRM-A1-12` · `VOC-A1-05` | `A1-U05` / `A2-U02, U05` |
| `FUN-A1-06` | Describing homes & locating objects / Describir espacios y ubicar objetos | `There's a desk next to the window.`, `Are there two bedrooms?`, `The keys are on the table.` | `GRM-A1-13, 14, 15` · `VOC-A1-06` | `A1-U06` / `A1-U08, A2-U07` |
| `FUN-A1-07` | Expressing food needs, ordering & offering politely / Pedir comida y ofrecer cortésmente | `I'd like a coffee, please.`, `Would you like some water?`, `We don't have any milk.` | `GRM-A1-16, 17` · `VOC-A1-07` | `A1-U07` / `A1-U12, A2-U06` |
| `FUN-A1-08` | Asking for & giving simple directions and requests / Pedir/dar direcciones y peticiones básicas | `Excuse me, how do I get to…?`, `Go straight and turn left.`, `Can I sit here?` | `GRM-A1-15, 18, 20` · `VOC-A1-08` | `A1-U08` / `A1-U12, A2-U02` |
| `FUN-A1-09` | Asking prices, identifying items & buying / Preguntar precios, señalar artículos y comprar | `How much are these shoes?`, `Do you have this in medium?`, `Can I pay by card?` | `GRM-A1-19` · `VOC-A1-09` | `A1-U09` / `A1-U12, A2-U07` |
| `FUN-A1-10` | Talking about abilities, hobbies & preferences / Hablar de habilidades, ocio y gustos | `I can cook, but I can't swim.`, `I love hiking.`, `How often do you exercise?` | `GRM-A1-20, 21` · `VOC-A1-10` | `A1-U10` / `A2-U03, B1-U04` |
| `FUN-A1-11` | Describing people, clothing & current actions / Describir personas, ropa y acciones actuales | `He's tall and has glasses.`, `She's wearing a blue coat.`, `Do you know him?` | `GRM-A1-22` · `VOC-A1-11` | `A1-U11` / `A1-U12, A2-U04` |
| `FUN-A1-12` | Repairing communication breakdowns simply / Pedir repetición/aclaración básica | `Sorry, I don't understand.`, `Could you repeat that?`, `What does … mean?` | Consolidación `A1-01..22` · `VOC-A1-12` | `A1-U12` / `A2-U12, B1-U11` |

#### Nivel A2 (`FUN-A2-01` a `FUN-A2-12`)

| ID | Función comunicativa (EN / ES) | Exponentes nucleares (`US` base) | Gramática / Vocab. | Unidad intro / Reciclaje |
|---|---|---|---|---|
| `FUN-A2-01` | Narrating completed past events & following up / Narrar hechos pasados y preguntar detalles | `Last weekend I went to…`, `It was great!`, `Who did you go with?` | `GRM-A2-01, 02, 03` · `VOC-A2-01` | `A2-U01` / `A2-U02, U08, U11` |
| `FUN-A2-02` | Planning trips & managing travel check-in / Planificar viajes y gestionar reservas | `I have a reservation under…`, `We're going to visit…`, `How long does the train take?` | `GRM-A2-04, 05` · `VOC-A2-02` | `A2-U02` / `A2-U05, B1-U10` |
| `FUN-A2-03` | Describing symptoms & giving simple advice / Describir malestares y aconsejar | `I have a sore throat.`, `You should rest and drink water.`, `I have to take this twice a day.` | `GRM-A2-06, 07` · `VOC-A2-03` | `A2-U03` / `A2-U10, B1-U09` |
| `FUN-A2-04` | Describing jobs, duties & current projects / Describir trabajo habitual vs proyectos actuales | `Normally I…, but this week I'm…`, `She works carefully.`, `Send it to us.` | `GRM-A2-08, 09` · `VOC-A2-04` | `A2-U04` / `B1-U03` |
| `FUN-A2-05` | Making plans, inviting & negotiating schedules / Invitar, aceptar/rechazar y acordar citas | `Are you free Friday?`, `I'm meeting Sara at 4.`, `I'd love to / How about Sunday?`, `I'll bring…` | `GRM-A2-05, 10, 11` · `VOC-A2-05` | `A2-U05` / `B1-U02` |
| `FUN-A2-06` | Ordering detailed meals & explaining recipes / Pedir con restricciones y dar pasos | `Does this have dairy?`, `Add a little oil.`, `First…, Then…, Finally…` | `GRM-A2-12, 13` · `VOC-A2-06` | `A2-U06` / `A2-U11, U12` |
| `FUN-A2-07` | Comparing options & justifying choices / Comparar productos/lugares y elegir | `Option A is much cheaper than B.`, `It's not as spacious as…`, `It's the best value.` | `GRM-A2-14, 15` · `VOC-A2-07` | `A2-U07` / `B1-U04, U10` |
| `FUN-A2-08` | Sharing life experiences & recent updates / Compartir experiencias y novedades recientes | `Have you ever tried…?`, `I've just sent the file.`, `Have you finished yet?` | `GRM-A2-16, 17` · `VOC-A2-08` | `A2-U08` / `B1-U01, U03` |
| `FUN-A2-09` | Explaining tool purpose & defining items / Explicar utilidad de apps y definir conceptos | `I use it to take notes.`, `It's an app that translates menus.`, `My phone froze.` | `GRM-A2-18, 19` · `VOC-A2-09` | `A2-U09` / `B1-U05, U09` |
| `FUN-A2-10` | Explaining rules, obligations & exemptions / Explicar normas, prohibiciones y opcionales | `You must sign in.`, `You mustn't block the exit.`, `You don't have to print it.` | `GRM-A2-20` · `VOC-A2-10` | `A2-U10` / `B1-U03, U05` |
| `FUN-A2-11` | Telling anecdotes with background & sequence / Relatar anécdotas con escena de fondo | `While I was waiting, suddenly…`, `Luckily, nobody was hurt.`, `In the end…` | `GRM-A2-21, 13` · `VOC-A2-11` | `A2-U11` / `B1-U06, U10` |
| `FUN-A2-12` | Making polite service requests & clarifying / Gestionar servicios con cortesía y confirmar | `Could you check my booking?`, `Would you mind waiting?`, `Just to confirm, do you mean…?` | `GRM-A2-22` · `VOC-A2-12` | `A2-U12` / `B1-U10, U11` |

#### Nivel B1 (`FUN-B1-01` a `FUN-B1-12`)

| ID | Función comunicativa (EN / ES) | Exponentes nucleares (`US` base) | Gramática / Vocab. | Unidad intro / Reciclaje |
|---|---|---|---|---|
| `FUN-B1-01` | Connecting past milestones to present duration / Conectar logros pasados con el presente | `I've worked here since 2020.`, `I moved in 2019.`, `She's been to / gone to…` | `GRM-B1-01, 02` · `VOC-B1-01` | `B1-U01` / `B1-U03, U12` |
| `FUN-B1-02` | Explaining goals, predictions & conditional timelines / Presentar metas y secuencias futuras | `As soon as I finish, I'm going to…`, `The train leaves at 7.`, `It's likely to grow.` | `GRM-B1-03, 04` · `VOC-B1-02` | `B1-U02` / `B1-U03, U07` |
| `FUN-B1-03` | Presenting career experience & interviewing formally / Entrevistas y perfil profesional | `In my last role, I had to…`, `I'll be able to…`, `One of my main strengths is…` | `GRM-B1-05` · `VOC-B1-03` | `B1-U03` / `B1-U12` |
| `FUN-B1-04` | Expressing, supporting & politely challenging opinions / Argumentar y discrepar cortésmente | `In my view…`, `Although…, however…`, `I see your point, but…`, `I suggest starting…` | `GRM-B1-06, 07` · `VOC-B1-04` | `B1-U04` / `B1-U05, U08, U11` |
| `FUN-B1-05` | Defining concepts & comparing past/present norms / Definir relaciones y contrastar hábitos | `That's the place where…`, `A mentor whose advice…`, `People used to…` | `GRM-B1-08, 09` · `VOC-B1-05` | `B1-U05` / `B1-U10` |
| `FUN-B1-06` | Structuring multi-stage narratives with flashback / Narrar relatos con antecedente y giro | `By the time we arrived, it had closed.`, `Meanwhile…`, `Eventually…` | `GRM-B1-10, 11` · `VOC-B1-06` | `B1-U06` / `B1-U10, U12` |
| `FUN-B1-07` | Weighing choices, hypotheticals & consequences / Deliberar escenarios reales e hipotéticos | `Unless we leave now…`, `If I were you, I'd…`, `It might be risky, so…` | `GRM-B1-12, 13, 14` · `VOC-B1-07` | `B1-U07` / `B1-U09, U12` |
| `FUN-B1-08` | Summarizing reports, reporting speech & hedging / Resumir noticias y atribuir fuentes | `The report was published…`, `She told me that…`, `According to the study…` | `GRM-B1-15, 16` · `VOC-B1-08` | `B1-U08` / `B1-U11, U12` |
| `FUN-B1-09` | Diagnosing problems, deducing & proposing solutions / Deducir causas y proponer soluciones | `It can't be the battery; it must be…`, `Due to…`, `Try restarting…` | `GRM-B1-17, 18` · `VOC-B1-09` | `B1-U09` / `B1-U10, U12` |
| `FUN-B1-10` | Handling travel disruptions politely & discussing culture / Incidencias de viaje y etiqueta | `Could you tell me if my flight…?`, `I was wondering whether…`, `Far more common than…` | `GRM-B1-19, 20` · `VOC-B1-10` | `B1-U10` / `B1-U11, U12` |
| `FUN-B1-11` | Sustaining conversation, clarifying & emphasizing / Turnos, reformulación y confirmación | `You live here, don't you?`, `So did I!`, `In other words…`, `Sorry to jump in…` | `GRM-B1-21` · `VOC-B1-11` | `B1-U11` / `B1-U12` |
| `FUN-B1-12` | Adapting formal/informal register & self-editing / Adaptar registro y revisar con autonomía | `I am writing to inquire…` vs `Just wanted to ask…`, control de precisión y tono | `GRM-B1-22` · `VOC-B1-12` | `B1-U12` / Eval. B1 |

### 4.2 Espiral funcional (cómo evoluciona una misma necesidad real de A1 a B1)

| Necesidad comunicativa | A1 | A2 | B1 |
|---|---|---|---|
| **Pedir algo / gestionar servicios** | `I'd like a coffee, please.` / `Can I pay by card?` | `Could you check my booking?` / `Would you mind waiting?` | `I was wondering whether a quieter room is available.` |
| **Hablar del pasado** | *(Solo fechas/horarios presentes)* | `I went to Rome last summer.` / `While I was walking, it rained.` | `By the time we arrived, the museum had closed.` / `I've lived here since 2020.` |
| **Expresar preferencias y opiniones** | `I like cooking, but I hate running.` | `Option A is much cheaper than Option B.` | `Although remote work saves time, however, some teams feel isolated.` |
| **Resolver malentendidos** | `Sorry, could you repeat that slowly?` | `Just to confirm, do you mean Tuesday at 4?` | `Let me make sure we're on the same page — in other words…` |
| **Hablar de planes y futuro** | `The class starts on Monday at 6.` | `I'm meeting Ana tonight.` / `We're going to travel.` | `As soon as I finish the project, I'll decide whether to relocate.` |

---

## 5. Inventario D — Progresión de Pronunciación e Inteligibilidad (A1–B1)

> **Principio rector:** El objetivo es la **inteligibilidad internacional clara**, NO imitar un acento nativo único.  
> **Transparencia tecnológica (MVP):** El producto **no incluye reconocimiento de voz (ASR) ni puntuación automática de pronunciación**. En el *Vertical Slice* de texto, cada foco se enseña con notación visual de acento (`MAYÚSCULAS` en sílaba tónica), símbolos IPA esenciales explicados en español sencillo y advertencias de transferencia desde el español; al activarse la fase de audio, cada `PRO-*` guiará pares mínimos de escucha, escucha-y-repite y autoevaluación guiada con modelo de voz `US` claro y coherente.

### 5.1 Pronunciación Nivel A1 (`PRO-A1-01` a `PRO-A1-12`)

| ID | Foco de inteligibilidad | Transferencia L1 (español) a prevenir | Rasgos y ejemplos clave | Modo MVP (texto → audio) | Unidad / Reciclaje |
|---|---|---|---|---|---|
| `PRO-A1-01` | Contracciones con *be* y sonido `/h/` | Omitir `/h/` (*ello*) o hacerla muy fuerte como `j` española; separar siempre `I am` sonando robótico | `I'm` (`/aɪm/`), `you're`, `he's`, `it's`; `/h/` suave como un suspiro en `hello, hi, he` | Guía de sílabas + contraste visual → audio listen & repeat | `A1-U01` / `A1-U02, U12` |
| `PRO-A1-02` | Alfabeto conflictivo y acento `-teen / -ty` | Confundir `A` (`/eɪ/`), `E` (`/iː/`), `I` (`/aɪ/`), `G/J`, `B/V`; acentuar igual `13` y `30` | `thirTEEN` vs `THIRty`, `fifTEEN` vs `FIFty`; `Z` (`zee` US / `zed` UK) | Tabla fonética simple + ejercicio de texto/deletreo → dictado audio | `A1-U02` / `A1-U09, U12` |
| `PRO-A1-03` | Terminaciones `'s` / plural `-s` y `/ð/` | Pronunciar toda `-s` igual o agregar vocal extra innecesaria; confundir `/ð/` con `/d/` dura | `/s/` (*Pat's*), `/z/` (*Ana's*), `/ɪz/` (*Alex's*); `/ð/` suave en `this, that, mother, brother` | Clasificación visual por sonido final → pares en audio | `A1-U03` / `A1-U04, U06` |
| `PRO-A1-04` | 3.ª persona `-s/-es` y ritmo de `do you` | Omitir la `-s` final al hablar; leer `do you` en dos golpes rígidos | `works` (`/s/`), `lives` (`/z/`), `watches` (`/ɪz/`); `Do you…` fluido (`/dəjə/`) | Regla de 3 grupos + lectura en voz alta guiada → audio | `A1-U04` / `A1-U05, U10` |
| `PRO-A1-05` | Ordinales `/θ/` y acento en días/meses | Pronunciar `Wednesday` en 3 sílabas literales; decir `/t/` o `/s/` en `third/fourth` | `WEDnesday` (`/ˈwenzdeɪ/`), `FEBruary`; `/θ/` en `third, fourth, fifth, twelfth` | Marcado de letras mudas y acento → escucha de horarios | `A1-U05` / `A2-U01, U05` |
| `PRO-A1-06` | `there's / there are`, `s+C` inicial y `/ɪ/ vs /iː/` | Insertar `/e/` antes de `s`+consonante (*estairs, esmall*); confundir `live` y `leave` | `stairs, stove, small` (sin `/e/`); `live` (`/lɪv/` corta) vs `leave` (`/liːv/` larga); `there's` | Alertas de contraste + lectura guiada → pares mínimos audio | `A1-U06` / `A1-U09, U11` |
| `PRO-A1-07` | Entonación en ofertas/pedidos y letras mudas | Sonar abrupto al pedir; leer vocales mudas de la ortografía | `Would you like coffee? [↗]`, `a cup of (/əv/) tea`, `VEG-table`, `CHOC-late`, `salmon` | Flechas de entonación + sílabas subrayadas → diálogo audio | `A1-U07` / `A1-U09, A2-U06` |
| `PRO-A1-08` | Acento en imperativos y preguntas de dirección | Entonación plana sin destacar palabra clave de giro; acentuar `can` en petición | `TURN LEFT at the bank`, `Where IS the subway? [↘]`, `Can you (/kən/) help me? [↗]` | Marcado de palabras acentuadas → escucha con mapa | `A1-U08` / `A1-U12, A2-U02` |
| `PRO-A1-09` | `this / these` y contraste `/ʃ/ vs /tʃ/` | Pronunciar `this` y `these` idénticos; mezclar `sh` y `ch` (`shirt/cheap`) | `this` (`/ðɪs/`) vs `these` (`/ðiːz/`); `shirt, shoes` (`/ʃ/`) vs `cheap, check` (`/tʃ/`) | Pares mínimos textuales con guía → discriminación auditiva | `A1-U09` / `A1-U11` |
| `PRO-A1-10` | `can` (débil) vs `can't` (fuerte) y `-ing` | Imposibilidad de distinguir si dijo *puede* o *no puede*; pronunciar `/g/` final en `-ing` | `I can (/kən/) SWIM` vs `I CAN'T (/kænt/ US; /kɑːnt/ UK) swim`; `cooking` (`/ŋ/`) | Regla de acento/vocal (clave para inteligibilidad) → audio | `A1-U10` / `A2-U10` |
| `PRO-A1-11` | Acento en adjetivos y contraste `/b/ vs /v/` | Pronunciar `v` exactamente igual que `b` en inglés (`very/berry`, `vest/best`) | `FRIENDly, PA-tient, HARD-WORKing`; contacto labio-diente suave en `/v/` (`very, active`) | Instrucción articulatoria simple + lista → pares audio | `A1-U11` / `A2-U07` |
| `PRO-A1-12` | Entonación amable de reparación y repaso A1 | Entonación descendente seca en `Sorry?` que suena impaciente | `Excuse me? [↗]`, `Sorry, could you repeat that? [↗]` + revisión de `PRO-A1-01..11` | Guiones con flechas entonativas → microdiálogos audio | `A1-U12` / `A2-U12` |

### 5.2 Pronunciación Nivel A2 (`PRO-A2-01` a `PRO-A2-12`)

| ID | Foco de inteligibilidad | Transferencia L1 (español) a prevenir | Rasgos y ejemplos clave | Modo MVP (texto → audio) | Unidad / Reciclaje |
|---|---|---|---|---|---|
| `PRO-A2-01` | Terminación `-ed` (`/t/ /d/ /ɪd/`) y `was/were` | Pronunciar `-ed` siempre como una sílaba extra (*work-ed, play-ed*) | `/t/` (`worked, watched`), `/d/` (`played, lived`), `/ɪd/` solo tras `t/d` (`visited, needed`); `was` débil `/wəz/` | Regla de 3 columnas + clasificación → escucha y repetición | `A2-U01` / `A2-U02, U11` |
| `PRO-A2-02` | Enlace consonante-vocal y compuestos de viaje | Cortar entre palabras haciendo pausas artificiales; acentuar mal compuestos | `check_in`, `get_off`, `pick_up`; acento en 1.er elemento: `AIRport, PASSport, SUITcase` | Símbolo `_` de enlace + acento visual → anuncios audio | `A2-U02` / `A2-U06, B1-U10` |
| `PRO-A2-03` | `l` muda en `should`, `have to` y léxico médico | Pronunciar la `l` de `should` o `ch` de `ache` como `/tʃ/` | `should` (`/ʃʊd/`), `have to` (`/ˈhæftə/`), `HEADache` (`/ˈhedeɪk/`), `STOmachache` | Guía de letras mudas y acento → diálogo farmacia audio | `A2-U03` / `A2-U10` |
| `PRO-A2-04` | Ritmo de palabras clave vs funcionales y sufijos `-er/-or` | Dar el mismo peso silábico a todas las palabras (ritmo silábico del español vs acentual del inglés) | `I USually WORK from HOME, but toDAY I'm AT the OFFice`; schwa `/ə/` en `MANager, DOCtor` | Frases con palabras tónicas en negrita → audio | `A2-U04` / `B1-U03` |
| `PRO-A2-05` | `going to` (receptivo `gonna`), `'ll` y `want` vs `won't` | Confundir `I want` (*quiero*) con `I won't` (*no lo haré*) | `want` (`/wɑːnt/`) vs `won't` (`/woʊnt/`); `I'll` (`/aɪl/`); reconocimiento de `gonna` en habla informal | Pares mínimos + nota de registro oral → audio | `A2-U05` / `B1-U02` |
| `PRO-A2-06` | Enlaces en cuantificadores y entonación de listas | Entonación plana al enumerar ingredientes o pedidos | `a lot_of`, `a few_eggs`, `First, chop the onions [↗], garlic [↗], and tomatoes [↘].` | Marcado de enlace y flechas de lista → receta audio | `A2-U06` / `A2-U11` |
| `PRO-A2-07` | Formas débiles `-er / than / as` y acento contrastivo | Acentuar `than` o `as` en lugar del adjetivo o modificador | `CHEAPer than (/ðən/)`, `as (/əz/) FAST as`, `It's MUCH cheaper`, `NOT as noisy` | Marcado de schwa `/ə/` y énfasis → diálogo comparativo | `A2-U07` / `B1-U10` |
| `PRO-A2-08` | `have / has` débiles y contraídos vs fuertes | No percibir `'ve / 's` al escuchar; acentuar `have` en pregunta neutra | `I've (/aɪv/) been`, `Have you (/həvjə/) ever…?` vs respuesta fuerte `Yes, I HAVE.` | Contraste forma débil/fuerte en texto → audio | `A2-U08` / `B1-U01` |
| `PRO-A2-09` | `to` débil (`/tə/`) y acento en compuestos/siglas tech | Pronunciar `to` siempre como `/tuː/` largo; acentuar mal `download/website` | `to check (/tə tʃek/)`, `WEBsite, LAPtop, PASSword, WI-Fi`, `DOWNload (n)` vs `downLOAD (v)` | Notación tónica + ejemplos → reseña audio | `A2-U09` / `B1-U09` |
| `PRO-A2-10` | `t` muda en `mustn't` y énfasis obligación/exención | Pronunciar la primera `t` de `mustn't`; no destacar `DON'T` en `don't have to` | `mustn't` (`/ˈmʌsnt/`), `You DON'T have to pay` vs `You MUSTN'T enter` | Contraste de énfasis semántico → inducción audio | `A2-U10` / `B1-U03` |
| `PRO-A2-11` | Pausas y entonación de suspenso narrativo | Leer relatos sin pausas entre la escena de fondo y el evento principal | `While I was WAIting [↗], // SUDdenly the lights went OUT [↘].` | Barras de pausa `//` y flechas → anécdota audio | `A2-U11` / `B1-U06` |
| `PRO-A2-12` | Rango entonativo cortés en servicios y repaso A2 | Tono plano que puede percibirse como molesto o exigente en inglés | `Excuse me, could you possibly check this? [↗]`, `I really appreciate it.` | Frases con curvas entonativas → diálogos de servicio | `A2-U12` / `B1-U10` |

### 5.3 Pronunciación Nivel B1 (`PRO-B1-01` a `PRO-B1-12`)

| ID | Foco de inteligibilidad | Transferencia L1 (español) a prevenir | Rasgos y ejemplos clave | Modo MVP (texto → audio) | Unidad / Reciclaje |
|---|---|---|---|---|---|
| `PRO-B1-01` | `for` débil (`/fər/`) y ritmo `Present Perfect` vs `Past Simple` | Pronunciar `for` siempre acentuado `/fɔːr/`; perder fluidez en `I've lived here for…` | `I've LIVED here for (/fər/) FIVE years` vs `I MOVED here in 2021` | Grupos rítmicos marcados → entrevista audio | `B1-U01` / `B1-U03` |
| `PRO-B1-02` | Entonación en cláusulas compuestas futuras | Cerrar con tono descendente antes de la cláusula principal cortando la idea | `As soon as I get HOME [↗], I'll CALL you [↘].` / `Before we deCIDE [↗], let's CHECK [↘].` | Flechas de continuidad y cierre → audio | `B1-U02` / `B1-U07` |
| `PRO-B1-03` | Desplazamiento acentual en familias léxicas | Mantener el acento de la palabra base española en derivados largos | `REsponsible → responsiBIlity`, `eCOnomy → ecoNOmic`, `COMmunicate → communiCAtion` | Patrones de sufijos `-ity / -ic / -tion` → entrevista audio | `B1-U03` / `B1-U12` |
| `PRO-B1-04` | Acento contrastivo y tono *fall-rise* en desacuerdo cortés | Sonar confrontativo al discrepar en lugar de matizar con acento y entonación | `I DO see your point [↘↗], HOWever…`, `That's TRUE [↘↗], but…` | Guía pragmática + marcadores de énfasis → debate audio | `B1-U04` / `B1-U11` |
| `PRO-B1-05` | `used to` (`/ˈjuːstə/`) vs `use` (`/juːz/`) y fraseo relativo | Pronunciar `used to` como dos palabras separadas con `/d/` o `/z/`; pausar en relativa especificativa | `I used to (/ˈjuːstə/) live there`, `The person who helped me lives nearby` (sin pausa tras *person*) | Regla de enlace + lectura fluida → diálogo audio | `B1-U05` / `B1-U06` |
| `PRO-B1-06` | Contracción `'d` (`had` vs `would`) y chunking narrativo | No detectar `'d` en audición rápida; narrar sin variaciones de ritmo | `She'd already LEFT` (`had` + participio) vs `She'd LEAVE early` (`would` + base); pausas dramáticas | Contraste contextual + guion pausado → relato audio | `B1-U06` / `B1-U07` |
| `PRO-B1-07` | Contracciones en condicionales y ritmo de 2 cláusulas | Separar `I would` sistemáticamente restando naturalidad; no marcar condición | `If I WERE you [↗], I'd TAKE it [↘].`, `I wouldn't (/ˈwʊdənt/) do that.` | Guiones con pausas y contracciones → caso audio | `B1-U07` / `B1-U09` |
| `PRO-B1-08` | Auxiliares débiles en pasiva y tono neutro informativo | Acentuar `was / were / been` en lugar del participio portador de sentido | `was PUBlished`, `are SHARED`, `has been (`/həzbɪn/`) conFIRMED` | Negritas en participio nuclear → boletín de noticias audio | `B1-U08` / `B1-U12` |
| `PRO-B1-09` | Acento modal para grado de certeza en deducción | Tono neutro que oculta si el hablante está seguro (`MUST`) o dudando (`might`) | `It MUST be the cable` (alta certeza) vs `It might be the Wi-Fi` (hipótesis) vs `It CAN'T be empty` | Escala visual de énfasis modal → diagnóstico audio | `B1-U09` / `B1-U12` |
| `PRO-B1-10` | Entonación suavizada en preguntas indirectas y quejas | Formular una pregunta indirecta con entonación seca de queja directa | `Excuse me, I was wondering if my room is ready [↗/suave].`, `I understand you're busy, but…` | Curvas de cortesía + contraste directo/indirecto → audio | `B1-U10` / `B1-U11` |
| `PRO-B1-11` | Entonación significativa en *question tags* | Usar siempre tono ascendente o siempre descendente sin notar el cambio de sentido | `You're based in Lima, aren't you? [↘]` (confirmación) vs `You haven't seen my bag, have you? [↗]` (duda real) | Pares de intención con flechas `↗/↘` → reunión audio | `B1-U11` / `B1-U12` |
| `PRO-B1-12` | Habla conectada receptiva (elisión/asimilación) y repaso B1 | Bloquearse al escuchar habla natural que omite `/t, d/` finales o une palabras | Reconocimiento receptivo de `next_week` (`/neks wiːk/`), `did_you` (`/ˈdɪdʒə/`), `want_to` + revisión integral B1 | Transcripción comparada (forma escrita vs habla fluida) → audio | `B1-U12` / Eval. B1 |

---

## 6. Matriz de Trazabilidad y Control de Calidad (Bloque 1)

| Verificación realizada | Resultado | Notas |
|---|---|---|
| Cobertura de las 36 unidades (`A1-U01`–`B1-U12`) | **Completa (36/36)** | Todos los 20 campos solicitados en `ACADEMIC_MASTER_PROMPT.md` presentes en `01_MASTER_SYLLABUS.md`. |
| Cobertura de los 4 inventarios lingüísticos | **Completa (66 GRM + 36 VOC + 36 FUN + 36 PRO)** | Todos los campos obligatorios incluidos en `02_GRAMMAR_VOCAB_INVENTORY.md`. |
| Correspondencia de IDs entre `01_MASTER_SYLLABUS.md` y `02_GRAMMAR_VOCAB_INVENTORY.md` | **Verificada 1:1** | Ningún ID huérfano; cada unidad enlaza a sus IDs exactos. |
| Alineación con `ADR 0001` (base `US`, notas `UK`, adultos `+18`, audio diferido en Vertical Slice) | **Verificada** | Variantes `UK` etiquetadas; contextos adultos internacionales; sin reclamos de ASR/IA ni certificación CEFR oficial. |
| Estado de validación humana externa | **`PENDIENTE`** | Este material es `DRAFT` generado en Bloque 1 y requiere revisión lingüística y académica humana antes de publicarse como currículo aprobado. |
