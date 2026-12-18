// Datos del tarot: 22 Arcanos Mayores + 56 Arcanos Menores (78 cartas).
// Los significados son breves y editables; amplíalos a tu gusto.

const MAYORES = [
  ["El Loco", "nuevos comienzos, espontaneidad, fe en el camino", "imprudencia, riesgo innecesario, miedo a empezar"],
  ["El Mago", "voluntad, habilidad, manifestación", "manipulación, talento desaprovechado"],
  ["La Sacerdotisa", "intuición, misterio, sabiduría interior", "secretos, desconexión de la intuición"],
  ["La Emperatriz", "abundancia, creatividad, cuidado", "dependencia, bloqueo creativo"],
  ["El Emperador", "estructura, autoridad, estabilidad", "rigidez, control excesivo"],
  ["El Hierofante", "tradición, enseñanza, valores compartidos", "dogmatismo, rebeldía, romper normas"],
  ["Los Enamorados", "amor, elecciones, armonía de valores", "desequilibrio, decisiones difíciles, desalineación"],
  ["El Carro", "determinación, victoria, avance", "falta de rumbo, agresividad, bloqueo"],
  ["La Fuerza", "coraje, paciencia, compasión", "inseguridad, duda de uno mismo"],
  ["El Ermitaño", "introspección, guía interior, soledad buscada", "aislamiento, rechazo a pedir ayuda"],
  ["La Rueda de la Fortuna", "ciclos, destino, cambio de suerte", "resistencia al cambio, mala racha"],
  ["La Justicia", "equidad, verdad, causa y efecto", "injusticia, deshonestidad, falta de responsabilidad"],
  ["El Colgado", "pausa, nueva perspectiva, entrega", "estancamiento, sacrificio inútil"],
  ["La Muerte", "final, transformación, renacer", "resistencia a soltar, estancamiento"],
  ["La Templanza", "equilibrio, moderación, paciencia", "exceso, desequilibrio, prisa"],
  ["El Diablo", "ataduras, tentación, sombra", "liberación, recuperar el poder"],
  ["La Torre", "ruptura repentina, revelación, caída de lo falso", "miedo al cambio, desastre evitado"],
  ["La Estrella", "esperanza, inspiración, serenidad", "desánimo, falta de fe"],
  ["La Luna", "ilusión, subconsciente, incertidumbre", "claridad, miedos que se disipan"],
  ["El Sol", "alegría, éxito, vitalidad", "optimismo excesivo, alegría pasajera"],
  ["El Juicio", "despertar, renacimiento, llamada interior", "autocrítica, dudas, evasión del llamado"],
  ["El Mundo", "plenitud, logro, cierre de ciclo", "ciclo incompleto, falta de cierre"],
];

const PALOS = {
  bastos:  { nombre: "Bastos",  elemento: "Fuego",  tema: "acción, pasión y ambición" },
  copas:   { nombre: "Copas",   elemento: "Agua",   tema: "emociones, vínculos e intuición" },
  espadas: { nombre: "Espadas", elemento: "Aire",   tema: "mente, verdad y conflicto" },
  oros:    { nombre: "Oros",    elemento: "Tierra", tema: "dinero, trabajo y cuerpo" },
};

const RANGOS = [
  ["As", "semilla, oportunidad, inicio", "oportunidad perdida, retraso"],
  ["Dos", "dualidad, elección, equilibrio", "indecisión, desequilibrio"],
  ["Tres", "crecimiento, colaboración, expansión", "falta de cooperación, demoras"],
  ["Cuatro", "estabilidad, pausa, base sólida", "estancamiento, inquietud"],
  ["Cinco", "conflicto, desafío, pérdida", "superar la crisis, reconciliación"],
  ["Seis", "armonía, ayuda, progreso", "dependencia, avance lento"],
  ["Siete", "reflexión, prueba, perseverancia", "dispersión, abandono"],
  ["Ocho", "movimiento, dominio, esfuerzo", "bloqueo, esfuerzo sin dirección"],
  ["Nueve", "casi logrado, resiliencia, plenitud", "agotamiento, ansiedad"],
  ["Diez", "culminación, cierre de ciclo, carga", "sobrecarga, final difícil"],
  ["Sota", "mensaje, curiosidad, aprendiz", "inmadurez, noticias confusas"],
  ["Caballero", "acción, impulso, búsqueda", "impulsividad, estancamiento"],
  ["Reina", "madurez, cuidado, dominio interior", "inseguridad, control emocional débil"],
  ["Rey", "liderazgo, maestría, autoridad", "abuso de poder, rigidez"],
];

const CARTAS = [
  ...MAYORES.map(([nombre, derecha, invertida], i) => ({
    id: `mayor-${i}`, numero: i, arcano: "mayor", nombre,
    derecha, invertida, imagen: `assets/cards/mayor-${i}.jpg`,
  })),
  ...Object.entries(PALOS).flatMap(([clave, palo]) =>
    RANGOS.map(([rango, derecha, invertida], i) => ({
      id: `${clave}-${i + 1}`, numero: i + 1, arcano: "menor", palo: clave,
      nombre: `${rango} de ${palo.nombre}`,
      derecha: `${derecha} (${palo.tema})`,
      invertida,
      imagen: `assets/cards/${clave}-${i + 1}.jpg`,
    }))
  ),
];

const TIRADAS = {
  una:    { nombre: "Una carta", posiciones: ["Mensaje del día"] },
  tres:   { nombre: "Pasado · Presente · Futuro", posiciones: ["Pasado", "Presente", "Futuro"] },
  cruz:   { nombre: "Cruz celta (simplificada)", posiciones: ["Situación", "Desafío", "Raíz", "Pasado reciente", "Corona", "Futuro cercano"] },
};

if (typeof module !== "undefined") module.exports = { CARTAS, TIRADAS, PALOS };
