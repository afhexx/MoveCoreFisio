/**
 * aiContentService.ts
 * ---------------------------------------------------------------------------
 * Servicio de IA para generación automática de contenido clínico usando
 * Google Gemini. Genera detalles de ejercicios y artículos de la revista
 * digital a partir de una breve descripción del fisioterapeuta.
 * ---------------------------------------------------------------------------
 */

import { GoogleGenerativeAI } from '@google/generative-ai';

/* ─── Tipos de Respuesta ────────────────────────────────────────────────── */

export interface AIExerciseDetails {
  titulo: string;
  tipo_lesion: string;
  zona_anatomica: string;
  descripcion: string;
  instrucciones: string[];
}

export interface AIArticleDetails {
  titulo: string;
  categoria: string;
  contenido: string;
}

/* ─── Zonas Anatómicas Válidas ──────────────────────────────────────────── */

const ZONAS_VALIDAS = [
  'rodilla', 'lumbar', 'cuello', 'hombro', 'tobillo',
  'cabeza', 'codo', 'muneca', 'dorsal', 'cadera', 'general'
];

const CATEGORIAS_VALIDAS = [
  'prevencion', 'nutricion', 'estiramientos', 'casos_clinicos'
];

/* ─── Inicialización de Gemini ──────────────────────────────────────────── */

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY as string;

function getModel() {
  if (!API_KEY) {
    throw new Error('No se encontró VITE_GEMINI_API_KEY en las variables de entorno.');
  }
  const genAI = new GoogleGenerativeAI(API_KEY);
  return genAI.getGenerativeModel({ model: 'gemini-3.1-flash-lite' });
}

/* ─── Generación de Detalles de Ejercicio ───────────────────────────────── */

export async function generateExerciseDetails(
  descripcionUsuario: string,
  videoFileName?: string
): Promise<AIExerciseDetails> {
  const model = getModel();

  const prompt = `
Eres un fisioterapeuta clínico experto en rehabilitación física, kinesiología y prescripción de ejercicios terapéuticos.

Un fisioterapeuta está subiendo un nuevo ejercicio a su plataforma clínica y necesita que generes los detalles completos del ejercicio basándote en la descripción que te proporciona.

DESCRIPCIÓN DEL FISIOTERAPEUTA:
"${descripcionUsuario}"

${videoFileName ? `NOMBRE DEL ARCHIVO DE VIDEO: ${videoFileName}` : ''}

ZONAS ANATÓMICAS DISPONIBLES (debes elegir EXACTAMENTE una de estas):
${ZONAS_VALIDAS.map(z => `"${z}"`).join(', ')}

INSTRUCCIONES:
1. Genera un "titulo" profesional y conciso para el ejercicio (máximo 10 palabras).
2. Genera un "tipo_lesion" que indique la patología o condición clínica principal para la que está indicado este ejercicio (ej: "Lesión de ligamento cruzado anterior", "Cervicalgia mecánica", "Tendinopatía del manguito rotador").
3. Selecciona la "zona_anatomica" más apropiada de la lista proporcionada. Debe ser EXACTAMENTE uno de los valores de la lista.
4. Genera una "descripcion" clínica detallada del ejercicio en 2-3 oraciones. Incluye beneficios, músculos trabajados y contexto clínico.
5. Genera una lista de "instrucciones" con 4 a 7 pasos claros y secuenciales para ejecutar el ejercicio correctamente. Cada paso debe ser una instrucción directa y comprensible para un paciente.

RESPONDE EXCLUSIVAMENTE con un JSON válido (sin markdown, sin backticks, sin texto adicional) con esta estructura:

{
  "titulo": "Nombre del ejercicio",
  "tipo_lesion": "Patología o condición indicada",
  "zona_anatomica": "zona_de_la_lista",
  "descripcion": "Descripción clínica detallada del ejercicio...",
  "instrucciones": [
    "Paso 1: ...",
    "Paso 2: ...",
    "Paso 3: ...",
    "Paso 4: ..."
  ]
}
`.trim();

  let result;
  try {
    result = await model.generateContent(prompt);
  } catch (apiError) {
    console.error("Gemini API Error (Exercise):", apiError);
    throw new Error('Error al conectar con la IA de Google Gemini. Verifica tu conexión o intenta más tarde.');
  }
  let text = result.response.text();
  text = text.replace(/```json\s*/gi, '').replace(/```\s*/gi, '').trim();

  try {
    const parsed: AIExerciseDetails = JSON.parse(text);

    if (!parsed.titulo || !parsed.descripcion || !parsed.instrucciones) {
      throw new Error('Respuesta incompleta de la IA.');
    }

    // Validar zona anatómica
    if (!ZONAS_VALIDAS.includes(parsed.zona_anatomica)) {
      parsed.zona_anatomica = 'general';
    }

    // Asegurar que instrucciones sea un array
    if (!Array.isArray(parsed.instrucciones)) {
      parsed.instrucciones = [String(parsed.instrucciones)];
    }

    return parsed;
  } catch (parseError) {
    console.error('Error parseando respuesta de Gemini (ejercicio):', text);
    throw new Error('La IA devolvió una respuesta no válida. Intenta nuevamente con una descripción más detallada.');
  }
}

/* ─── Generación de Detalles de Artículo / Documento ────────────────────── */

export async function generateArticleDetails(
  descripcionUsuario: string,
  pdfFileName?: string
): Promise<AIArticleDetails> {
  const model = getModel();

  const prompt = `
Eres un redactor científico experto en fisioterapia, kinesiología y ciencias de la salud. Trabajas para una plataforma clínica de rehabilitación física llamada MoveCoreFisio.

Un fisioterapeuta está publicando un nuevo documento o artículo en la biblioteca digital de la plataforma y necesita que generes los detalles de la publicación.

DESCRIPCIÓN DEL FISIOTERAPEUTA SOBRE EL DOCUMENTO:
"${descripcionUsuario}"

${pdfFileName ? `NOMBRE DEL ARCHIVO PDF: ${pdfFileName}` : ''}

CATEGORÍAS DISPONIBLES (debes elegir EXACTAMENTE una):
- "prevencion" → Prevención de Lesiones
- "nutricion" → Nutrición Deportiva
- "estiramientos" → Estiramientos y Movilidad
- "casos_clinicos" → Casos Clínicos / Tesis / Libros

INSTRUCCIONES:
1. Genera un "titulo" profesional y atractivo para la publicación (máximo 15 palabras). Debe sonar académico y profesional.
2. Selecciona la "categoria" más apropiada de las opciones proporcionadas. Debe ser EXACTAMENTE uno de los valores entre comillas.
3. Genera un "contenido" que funcione como resumen introductorio del documento. Debe tener entre 3 y 5 párrafos bien redactados, informativos y en español profesional. Incluye:
   - Introducción al tema
   - Relevancia clínica o académica
   - Puntos clave o hallazgos principales que podría contener el documento
   - Público objetivo (fisioterapeutas, estudiantes, pacientes)

RESPONDE EXCLUSIVAMENTE con un JSON válido (sin markdown, sin backticks, sin texto adicional) con esta estructura:

{
  "titulo": "Título profesional del documento",
  "categoria": "categoria_de_la_lista",
  "contenido": "Párrafo 1...\\n\\nPárrafo 2...\\n\\nPárrafo 3..."
}
`.trim();

  let result;
  try {
    result = await model.generateContent(prompt);
  } catch (apiError) {
    console.error("Gemini API Error (Article):", apiError);
    throw new Error('Error al conectar con la IA de Google Gemini. Verifica tu conexión o intenta más tarde.');
  }
  let text = result.response.text();
  text = text.replace(/```json\s*/gi, '').replace(/```\s*/gi, '').trim();

  try {
    const parsed: AIArticleDetails = JSON.parse(text);

    if (!parsed.titulo || !parsed.contenido) {
      throw new Error('Respuesta incompleta de la IA.');
    }

    // Validar categoría
    if (!CATEGORIAS_VALIDAS.includes(parsed.categoria)) {
      parsed.categoria = 'casos_clinicos';
    }

    return parsed;
  } catch (parseError) {
    console.error('Error parseando respuesta de Gemini (artículo):', text);
    throw new Error('La IA devolvió una respuesta no válida. Intenta nuevamente con una descripción más detallada.');
  }
}

/* ─── Generación de Dato Kinesiológico Diario ───────────────────────────── */

export async function generateDailyKinesiologyTip(): Promise<{ titulo: string, descripcion: string }> {
  const model = getModel();

  const prompt = `
Eres un experto fisioterapeuta y divulgador de salud.
Genera un dato kinesiológico útil, corto y práctico para el día de hoy, dirigido a pacientes de fisioterapia.
No repitas consejos básicos típicos de manera aburrida. Hazlo dinámico y fácil de entender.

RESPONDE EXCLUSIVAMENTE con un JSON válido (sin markdown, sin backticks) con esta estructura:
{
  "titulo": "Título corto y llamativo (máximo 5 palabras)",
  "descripcion": "Descripción detallada del tip o dato en 2 o 3 oraciones."
}
`.trim();

  try {
    const result = await model.generateContent(prompt);
    let text = result.response.text();
    text = text.replace(/```json\s*/gi, '').replace(/```\s*/gi, '').trim();
    return JSON.parse(text);
  } catch (error) {
    console.error("Error generating daily tip:", error);
    return {
      titulo: "Movimiento es Vida",
      descripcion: "El ejercicio terapéutico es la herramienta más poderosa para la recuperación física. Recuerda mantener un estilo de vida activo y seguir las indicaciones de tu fisioterapeuta."
    };
  }
}

/* ─── Recomendación de Bobby (IA) ───────────────────────────────────────── */

export async function generateBobbyRecommendation(contexto: string): Promise<string> {
  const model = getModel();

  const prompt = `
Eres Bobby, el simpático y empático asistente virtual de Inteligencia Artificial de la clínica MoveCoreFisio.
Tu objetivo es animar al paciente y darle un pequeño consejo o nota clínica basada en su contexto.

CONTEXTO DEL PACIENTE:
"${contexto}"

INSTRUCCIONES:
Redacta un mensaje motivacional y amistoso de 2 o 3 oraciones.
Empieza saludando amigablemente o mencionando algo alentador.
No uses formato JSON, responde directamente con el texto del mensaje.
`.trim();

  try {
    const result = await model.generateContent(prompt);
    return result.response.text().trim();
  } catch (error) {
    console.error("Error generating Bobby recommendation:", error);
    return "¡Hola! Soy Bobby, tu asistente virtual. Recuerda que la constancia es la clave en tu recuperación. ¡Sigue así, lo estás haciendo genial!";
  }
}
