# Sistema de diseño · Tarot + Orgonitas

> Fuente de verdad visual del producto. Escrito para que lo lea una persona **y** un agente de IA: antes de crear UI, lee las secciones 0, 1 y la metadata del componente que vas a usar.
>
> Versión 0.1 · 17 de diciembre de 2026 · Estado: propuesta para validar

## 0. Reglas para agentes

1. No inventes colores, fuentes, radios ni sombras. Si no hay token, pregunta.
2. Los componentes consumen **tokens de componente** (`--button-primary-bg`), nunca los tokens core (`--color-navy`).
3. `Dexaters Sillent` **no tiene tildes, ñ ni ¿**. Nunca la uses para texto en español.
4. El dorado es decorativo. Nunca es el color de un texto menor de 24 px sobre fondo claro (contraste 2.9:1).
5. Mobile-first: se diseña en 390 px y luego se amplía. Nada depende de hover.
6. Toda animación tiene variante `prefers-reduced-motion`.
7. Una carta protagonista por pantalla y una sola acción primaria.

## 1. Concepto

**Un cielo de acuarela sobre papel blanco, dibujado con oro.**

- Sí: místico, acogedor, limpio.
- No: brujeril, noventero, oscuro.

| Capa | Qué es | Peso aproximado |
|---|---|---|
| Base | Gradientes de blanco a `#EDEDED` | 65 % |
| Materia | Manchas de acuarela con bordes irregulares, en azules y lilas | 20 % |
| Tinta | Texto y superficies fuertes en `#273758` | 10 % |
| Oro | Líneas, círculos, sol, luna y estrellas, con ruido | 5 % |

## 2. Color

### 2.1 Paleta core

| Token | Hex | Nombre | Uso | Contraste sobre blanco |
|---|---|---|---|---|
| `--color-mist-100` | `#EDEDED` | Niebla | Fondo, final de gradientes | n/a |
| `--color-mist-200` | `#DADADA` | Niebla profunda | Divisores, bordes inactivos | 1.4:1 |
| `--color-navy` | `#273758` | Noche | Texto, botón primario | **11.8:1** |
| `--color-violet-gray` | `#6C6787` | Crepúsculo | Texto secundario | **5.3:1** |
| `--color-ocean` | `#4F7D95` | Océano | Enlaces sobre blanco, acuarela media | **4.5:1** |
| `--color-sky` | `#91BBCB` | Cielo | Acuarela clara, fondos decorativos | 2.1:1 |
| `--color-lavender` | `#A3AAC6` | Lavanda | Acuarela, estados bloqueados | 2.3:1 |
| `--color-rose` | `#AF8F9E` | Rosa polvo | Acuarela cálida, acentos emocionales | 2.9:1 |

### 2.2 Oro (extensión de la paleta)

| Token | Valor | Uso |
|---|---|---|
| `--color-gold` | `#B8934A` | Líneas e iconos sobre claro |
| `--gradient-gold` | `linear-gradient(135deg, #8A6A1F 0%, #F6E08A 22%, #C9A227 45%, #FFF1B0 70%, #7A5A16 100%)` | Arte de cartas, sol, luna, marcos |
| `--gradient-card` | `linear-gradient(170deg, #6C6787 0%, #8E7793 100%)` | Cuerpo de las cartas (Amatista malva) |
| `--gradient-card-gold` | `linear-gradient(135deg, #C9A227 0%, #FFF3B8 22%, #E5C865 45%, #FFF9DA 70%, #C09A2C 100%)` | Dibujo dorado sobre el cuerpo de la carta |
| `--texture-gold-noise` | ruido fractal, `baseFrequency 0.9`, mezcla `multiply`, opacidad 25 % | Siempre encima de oro en superficies mayores de 48 px |

### 2.3 Combinaciones de texto permitidas

| Texto | Fondo | Ratio | Uso |
|---|---|---|---|
| `#273758` | `#FFFFFF` / `#EDEDED` | 11.8 / 10.1 | Todo |
| `#6C6787` | `#FFFFFF` / `#EDEDED` | 5.3 / 4.6 | Secundario |
| `#4F7D95` | `#FFFFFF` | 4.5 | Enlaces (no sobre `#EDEDED`: 3.8) |
| `#FFFFFF` | `#273758` | 11.8 | Botón primario, toasts |
| `#91BBCB`, `#A3AAC6` | `#273758` | 5.7 / 5.1 | Texto secundario sobre noche |

`#AF8F9E`, `#91BBCB`, `#A3AAC6` y `#B8934A` **no** se usan como texto sobre fondos claros.

## 3. Tipografía

| Rol | Fuente | Tamaño móvil / desktop | Estilo | Tildes y ñ |
|---|---|---|---|---|
| Display / títulos | BOOWIE | 32 / 56 px | Mayúsculas, tracking `0.04em` | Sí |
| Nombre del arcano (ES) | BOOWIE | 28 / 40 px | Mayúsculas | Sí |
| Nombre del arcano (EN) y acentos | Dexaters Sillent | 28 / 44 px | Caligráfica, máx. 4 palabras | **No** |
| Cuerpo y mensajes | Montserrat 400 | 16 / 18 px | `line-height: 1.6`, máx. 60 caracteres | Sí |
| Botones y labels | Montserrat 500 | 14 / 15 px | Tracking `0.06em` | Sí |
| Eyebrow / metadata | Montserrat 500 | 11 / 12 px | Mayúsculas, tracking `0.2em` | Sí |

Números romanos en BOOWIE. Antes de publicar, confirmar que BOOWIE y Dexaters Sillent tienen **licencia webfont**.

## 4. Espacio, forma, profundidad y movimiento

| Grupo | Tokens |
|---|---|
| Espacio | `4, 8, 12, 16, 24, 32, 48, 64, 96` px (`--space-1` … `--space-9`) |
| Radio | `--radius-card: 14px`, `--radius-panel: 20px`, `--radius-pill: 999px` |
| Borde | `1px solid var(--color-gold)` para marcos; `1px solid var(--color-mist-200)` para divisores |
| Sombra | `--shadow-soft: 0 12px 32px rgb(39 55 88 / .12)`, `--shadow-card: 0 24px 48px rgb(39 55 88 / .22)` |
| Glass | `background: rgb(255 255 255 / .72); backdrop-filter: blur(12px)` |
| Duración | `--motion-fast: 180ms`, `--motion-base: 400ms`, `--motion-flip: 800ms`, `--motion-ambient: 12s` |
| Curva | `--ease-soft: cubic-bezier(.22, 1, .36, 1)` |
| Área táctil | mínimo 44 × 44 px |

## 5. Formas e iconografía

- Vocabulario: **círculo, órbita, línea fina, línea punteada, sol, luna creciente, fases lunares, estrella de 4 puntas, rayos**.
- Trazo de 1 a 1.5 px, sin relleno o con relleno oro + ruido. Caja de 24 px para iconos de interfaz.
- Las órbitas pueden salirse del encuadre; la acuarela siempre tiene borde irregular.
- Máximo 3 elementos decorativos por pantalla, sin contar la carta.
- Fuera: ojos, calaveras, bolas de cristal, pentagramas, humo, neón.

## 6. Escenario 3D

| Elemento | Especificación |
|---|---|
| Espacio | Sala circular blanca, gradiente `#FFFFFF` → `#EDEDED`, niebla suave hacia el fondo |
| Paredes | 3 arcos dorados, sol y órbitas en línea fina, acuarela tenue detrás |
| Piso | Blanco satinado con anillos concéntricos, rayos y fases lunares en oro |
| Cartas | 7 visibles sobre un arco; la activa al centro, escala 1.0; las laterales giran y bajan a 0.75–0.85 |
| Luz | Cálida y difusa desde arriba, sombra de contacto azulada |
| Partículas | Polvo dorado lento, máx. 120 en desktop y 40 en móvil |

Tecnología: Next.js + Three.js con React Three Fiber y drei (el mismo stack de la referencia arcanatarotreading.com). Texturas en WebP o KTX2. Fallback a carrusel CSS 3D si no hay WebGL.

## 7. Tokens CSS

```css
/* tokens/core.css */
:root {
  --color-white: #FFFFFF;
  --color-mist-100: #EDEDED;
  --color-mist-200: #DADADA;
  --color-navy: #273758;
  --color-violet-gray: #6C6787;
  --color-ocean: #4F7D95;
  --color-sky: #91BBCB;
  --color-lavender: #A3AAC6;
  --color-rose: #AF8F9E;
  --color-gold: #B8934A;
  --gradient-gold: linear-gradient(135deg, #8A6A1F 0%, #F6E08A 22%, #C9A227 45%, #FFF1B0 70%, #7A5A16 100%);
  --font-display: "BOOWIE", serif;
  --font-script: "Dexaters Sillent", cursive;
  --font-body: "Montserrat", system-ui, sans-serif;
  --radius-card: 14px;
  --radius-panel: 20px;
  --radius-pill: 999px;
  --ease-soft: cubic-bezier(.22, 1, .36, 1);
  --motion-fast: 180ms;
  --motion-base: 400ms;
  --motion-flip: 800ms;
}

/* tokens/themes/soleil.css */
[data-theme="soleil"] {
  --button-primary-bg: var(--color-navy);
  --button-primary-bg-hover: #1D2A45;
  --button-primary-bg-disabled: var(--color-mist-200);
  --button-primary-fg: var(--color-white);
  --button-primary-fg-disabled: var(--color-violet-gray);
  --button-secondary-bg: rgb(255 255 255 / .72);
  --button-secondary-border: var(--color-gold);
  --button-secondary-fg: var(--color-navy);
  --icon-button-border: var(--color-gold);
  --icon-button-fg: var(--color-navy);
  --tarot-card-bg: linear-gradient(170deg, #6C6787 0%, #8E7793 100%);
  --tarot-card-border: var(--color-gold);
  --tarot-card-locked-bg: var(--color-lavender);
  --focus-selector-bg: rgb(255 255 255 / .72);
  --focus-selector-border: var(--color-gold);
  --focus-selector-fg: var(--color-navy);
  --message-panel-bg: rgb(255 255 255 / .82);
  --message-panel-fg: var(--color-navy);
  --collection-progress-track: var(--color-mist-200);
  --collection-progress-fill: var(--color-navy);
  --stone-card-bg: var(--color-white);
  --stone-card-fg: var(--color-navy);
}
```

## 8. Componentes

Tomados de la anatomía de la referencia Arcana y traducidos a este estilo.

### 8.1 Índice

| Componente | Nivel | Tipo | Keywords | Prioridad |
|---|---|---|---|---|
| `Button` | átomo | interactive | acción, cta, barajar, elegir | alta |
| `IconButton` | átomo | interactive | flecha, anterior, siguiente, cerrar | alta |
| `Eyebrow` | átomo | display | paso, categoría, sobretítulo | media |
| `TarotCard` | molécula | interactive | carta, arcano, bloqueada, voltear | alta |
| `FocusSelector` | molécula | navigation | en foco, flechas, carta activa | alta |
| `CollectionProgress` | molécula | display | 1 de 25, progreso, colección | media |
| `StoneCard` | molécula | interactive | piedra, amazonita, catálogo | media |
| `MessagePanel` | organismo | container | mensaje, significado, revelación | alta |
| `CardCarousel` | organismo | navigation | rueda, carrusel, 3d | alta |
| `Stage3D` | organismo | container | escenario, arcos, piso, webgl | media |

### 8.2 Metadata

```ts
const Button = {
  props: { label: "string", onPress: "() => void", disabled: "boolean", loading: "boolean", icon: "IconName?" },
  variants: {
    axes: { appearance: ["primary", "secondary", "ghost"], size: ["md", "lg"] },
    purpose: {
      "appearance.primary": "La única acción principal de la pantalla",
      "appearance.secondary": "Acción alternativa, ej. Barajar",
      "appearance.ghost": "Acción terciaria, ej. Volver al inicio",
      "size.md": "44 px de alto, uso general",
      "size.lg": "52 px de alto, CTA de revelación",
    },
  },
  relationships: {
    role: "button", keyboardSupport: "Enter y Space", screenReader: "Lee label; loading anuncia aria-busy",
  },
  tokens: { color: { bg: "--button-primary-bg", fg: "--button-primary-fg" } },
  antiPatterns: [
    { scenario: "Dos botones primary en la misma pantalla", reason: "Compiten con la carta y entre sí", alternative: "Uno primary y el otro secondary" },
    { scenario: "Texto dorado sobre blanco", reason: "Contraste 2.9:1", alternative: "Texto navy y borde dorado" },
  ],
};

const IconButton = {
  props: { icon: "IconName", label: "string (aria-label)", onPress: "() => void" },
  variants: { axes: { size: ["md"] }, purpose: { "size.md": "Círculo de 44 px, borde dorado de 1 px" } },
  relationships: { role: "button", keyboardSupport: "Enter y Space", screenReader: "Lee aria-label" },
  tokens: { color: { border: "--icon-button-border", fg: "--icon-button-fg" } },
  antiPatterns: [
    { scenario: "Icono sin aria-label", reason: "El lector de pantalla no puede nombrarlo", alternative: "label obligatorio" },
  ],
};

const TarotCard = {
  props: { id: "string", numero: "string", nombreEs: "string", nombreEn: "string", imagen: "url" },
  variants: {
    axes: { state: ["locked", "back", "revealed"], size: ["thumb", "stage", "hero"] },
    purpose: {
      "state.locked": "No comprada: lavanda, luna dorada, sin arte",
      "state.back": "Lista para voltear: navy con sol dorado",
      "state.revealed": "Comprada: navy con línea dorada del arcano",
      "size.thumb": "Grilla de colección",
      "size.stage": "Dentro de CardCarousel",
      "size.hero": "Pantalla de revelación",
    },
    invalidCombinations: [{ axes: { state: "locked", size: "hero" }, reason: "Una carta bloqueada nunca es la protagonista" }],
  },
  relationships: {
    commonPartners: ["CardCarousel", "MessagePanel"], triggers: ["onReveal"],
    role: "button", keyboardSupport: "Enter voltea", screenReader: "Nombre + estado; bloqueada se anuncia como tal",
  },
  tokens: { color: { bg: "--tarot-card-bg", border: "--tarot-card-border" }, motion: { flip: "--motion-flip" } },
  antiPatterns: [
    { scenario: "Cargar el SVG del arte en una carta locked", reason: "Revela lo que aún no se compró", alternative: "Pedir el asset solo en state revealed" },
    { scenario: "Voltear con hover", reason: "No existe en móvil", alternative: "Voltear con tap o Enter" },
  ],
};

const FocusSelector = {
  props: { label: "string", onPrev: "() => void", onNext: "() => void" },
  variants: { axes: { density: ["default"] }, purpose: { "density.default": "IconButton + panel glass + IconButton" } },
  relationships: {
    mustBeChildOf: ["CardCarousel"], mustBeParentOf: ["IconButton"],
    role: "group", keyboardSupport: "Flechas izquierda y derecha", screenReader: "Carta en foco en aria-live=polite",
  },
  tokens: { color: { bg: "--focus-selector-bg", border: "--focus-selector-border", fg: "--focus-selector-fg" } },
  antiPatterns: [
    { scenario: "Carrusel solo con swipe", reason: "Excluye teclado y motricidad reducida", alternative: "Mantener siempre las flechas" },
  ],
};

const CollectionProgress = {
  props: { owned: "number", total: "number" },
  variants: { axes: { layout: ["inline"] }, purpose: { "layout.inline": "Texto «Tienes 3 de 25» + barra fina" } },
  relationships: { role: "progressbar", keyboardSupport: "No interactivo", screenReader: "aria-valuenow y aria-valuemax" },
  tokens: { color: { track: "--collection-progress-track", fill: "--collection-progress-fill" } },
  antiPatterns: [
    { scenario: "Texto «Te faltan 22»", reason: "Se siente como castigo", alternative: "Contar lo que ya tiene" },
  ],
};

const StoneCard = {
  props: { nombre: "string", significado: "string", imagen: "url" },
  variants: { axes: { face: ["image", "meaning"] }, purpose: { "face.image": "Foto + nombre", "face.meaning": "Reverso con el significado" } },
  relationships: { role: "button", keyboardSupport: "Enter voltea", screenReader: "Nombre y cara visible" },
  tokens: { color: { bg: "--stone-card-bg", fg: "--stone-card-fg" } },
  antiPatterns: [
    { scenario: "Mostrar candado en una piedra", reason: "Las piedras son de acceso libre", alternative: "El bloqueo es exclusivo de TarotCard" },
  ],
};

const MessagePanel = {
  props: { numero: "string", nombreEs: "string", nombreEn: "string", mensaje: "string" },
  variants: { axes: { placement: ["sheet", "side"] }, purpose: { "placement.sheet": "Móvil, sube desde abajo", "placement.side": "Desktop, junto a la carta" } },
  relationships: {
    commonPartners: ["TarotCard", "Button", "Eyebrow"],
    role: "region", keyboardSupport: "Escape cierra en sheet", screenReader: "Encabezado = nombreEs",
  },
  tokens: { color: { bg: "--message-panel-bg", fg: "--message-panel-fg" } },
  antiPatterns: [
    { scenario: "Mensaje de más de 3 frases", reason: "El significado es un plus, la carta manda", alternative: "Mensaje breve y «Leer más»" },
  ],
};

const CardCarousel = {
  props: { cards: "TarotCard[]", activeId: "string", onChange: "(id) => void" },
  variants: { axes: { renderer: ["webgl", "css3d", "static"] }, purpose: {
    "renderer.webgl": "Dentro de Stage3D", "renderer.css3d": "Sin WebGL o equipo lento", "renderer.static": "prefers-reduced-motion",
  } },
  relationships: {
    mustBeParentOf: ["TarotCard", "FocusSelector"],
    role: "region (aria-roledescription=carousel)", keyboardSupport: "Flechas, Home, End", screenReader: "Anuncia carta n de total",
  },
  tokens: { motion: { move: "--motion-base", ease: "--ease-soft" } },
  antiPatterns: [
    { scenario: "Autoplay de la rueda", reason: "Quita a la persona el acto de elegir", alternative: "Solo se mueve con su gesto" },
  ],
};

const Stage3D = {
  props: { quality: "'high' | 'low'" },
  variants: { axes: { quality: ["high", "low"] }, purpose: { "quality.high": "Desktop: sombras y 120 partículas", "quality.low": "Móvil: sin sombras dinámicas, 40 partículas" } },
  relationships: { mustBeParentOf: ["CardCarousel"], role: "presentation", keyboardSupport: "Ninguno, lo maneja CardCarousel", screenReader: "aria-hidden en el canvas" },
  tokens: {},
  antiPatterns: [
    { scenario: "Poner texto o botones dentro del canvas", reason: "No son accesibles ni seleccionables", alternative: "UI en HTML superpuesta" },
  ],
};
```

## 9. Checklist de calidad web

Basado en [Web Interface Guidelines](https://github.com/vercel-labs/web-interface-guidelines).

- [ ] Todo gesto tiene alternativa de tap y de teclado
- [ ] `:focus-visible` con anillo `2px solid #273758`, offset 2 px
- [ ] Solo se animan `transform` y `opacity`; nunca `transition: all`
- [ ] Animaciones interrumpibles y con variante `prefers-reduced-motion`
- [ ] Sonido apagado por defecto
- [ ] Imágenes con `width`, `height` y `alt`; lazy bajo el primer pliegue
- [ ] `touch-action: manipulation` y `env(safe-area-inset-*)`
- [ ] Sin bloquear el zoom
- [ ] `<meta name="theme-color" content="#EDEDED">`
- [ ] Estados vacío, cargando y error diseñados
