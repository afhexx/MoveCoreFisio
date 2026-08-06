/**
 * aiRoutineService.ts
 * ---------------------------------------------------------------------------
 * Servicio de Inteligencia Artificial para generación de rutinas de ejercicios
 * personalizadas usando Google Gemini.
 *
 * Lee el perfil clínico del paciente (diagnóstico, historial, dolor, peso,
 * edad, etc.) y el catálogo de ejercicios disponibles, y genera una rutina
 * con dosis específicas (series, repeticiones, descanso) más una
 * justificación médica detallada.
 * ---------------------------------------------------------------------------
 */

import { GoogleGenerativeAI } from '@google/generative-ai';

/* ─── Tipos ─────────────────────────────────────────────────────────────── */

export interface PatientContext {
  nombre: string;
  edad?: number;
  peso?: number;
  estatura?: number;
  sexo?: string;
  diagnostico?: string;
  historial_clinico?: string;
  discapacidad?: string;
  /** Últimos registros de dolor: zona + nivel (0-10) */
  dolorReciente?: { zona: string; nivel: number; fecha: string }[];
}

export interface AvailableExercise {
  id: string;
  titulo: string;
  zona_anatomica: string;
  tipo_lesion: string;
  descripcion: string;
}

/** Lo que la IA retorna para cada ejercicio seleccionado */
export interface AIExercisePrescription {
  ejercicio_id: string;
  titulo: string;
  series: number;
  repeticiones: number;
  descanso_segundos: number;
  indicaciones: string;
}

/** Respuesta completa del servicio de IA */
export interface AIRoutineResult {
  ejercicios: AIExercisePrescription[];
  justificacion: string;
  resumen_clinico: string;
}

/* ─── Inicialización de Gemini ──────────────────────────────────────────── */

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY as string;

function getModel() {
  if (!API_KEY) {
    throw new Error('No se encontró VITE_GEMINI_API_KEY en las variables de entorno.');
  }
  const genAI = new GoogleGenerativeAI(API_KEY);
  return genAI.getGenerativeModel({ model: 'gemini-3.1-flash-lite' });
}

/* ─── Prompt Builder ────────────────────────────────────────────────────── */

function buildPrompt(
  patient: PatientContext,
  exercises: AvailableExercise[]
): string {
  const dolorText = patient.dolorReciente && patient.dolorReciente.length > 0
    ? patient.dolorReciente.map(d => `- Zona: ${d.zona}, Nivel de dolor: ${d.nivel}/10 (${d.fecha})`).join('\n')
    : 'Sin registros de dolor recientes.';

  const exerciseList = exercises.map(
    (ex) => `  { id: "${ex.id}", titulo: "${ex.titulo}", zona: "${ex.zona_anatomica}", tipo_lesion: "${ex.tipo_lesion}", descripcion: "${ex.descripcion.substring(0, 120)}" }`
  ).join(',\n');

  return `
Eres un fisioterapeuta experto en rehabilitación física y kinesiología.
Tu tarea es diseñar una rutina de ejercicios personalizada para un paciente basándote en su perfil clínico y el catálogo de ejercicios disponibles.

═══════════════════════════════════════════════════════
DATOS DEL PACIENTE
═══════════════════════════════════════════════════════
- Nombre: ${patient.nombre}
- Edad: ${patient.edad ?? 'No especificada'} años
- Sexo: ${patient.sexo ?? 'No especificado'}
- Peso: ${patient.peso ?? 'No especificado'} kg
- Estatura: ${patient.estatura ?? 'No especificada'} cm
- Diagnóstico: ${patient.diagnostico || 'Sin diagnóstico registrado'}
- Historial clínico: ${patient.historial_clinico || 'Sin historial registrado'}
- Condición especial / Discapacidad: ${patient.discapacidad || 'Ninguna'}

═══════════════════════════════════════════════════════
HISTORIAL DE DOLOR RECIENTE
═══════════════════════════════════════════════════════
${dolorText}

═══════════════════════════════════════════════════════
CATÁLOGO DE EJERCICIOS DISPONIBLES
═══════════════════════════════════════════════════════
[
${exerciseList}
]

═══════════════════════════════════════════════════════
INSTRUCCIONES
═══════════════════════════════════════════════════════

1. Selecciona entre 3 y 6 ejercicios del catálogo que sean los MÁS ADECUADOS para este paciente en base a su diagnóstico, historial clínico y nivel de dolor actual.
2. Para cada ejercicio seleccionado, define:
   - series (entre 1 y 5)
   - repeticiones (entre 5 y 20)
   - descanso_segundos (entre 20 y 120)
   - indicaciones: una instrucción clínica específica para este paciente (ej: "Realizar sin carga adicional", "Detener si el dolor supera nivel 5")
3. AJUSTA las dosis según la severidad:
   - Si el dolor es ALTO (7-10): usa pocas repeticiones (5-8), más descanso (60-120s), y series bajas (1-2).
   - Si el dolor es MODERADO (4-6): usa repeticiones medias (8-12), descanso moderado (40-60s), y 2-3 series.
   - Si el dolor es BAJO (1-3) o sin dolor: usa repeticiones normales (10-15), descanso estándar (30-45s), y 3-4 series.
4. Genera una "justificacion" (párrafo de 3-5 oraciones) explicando POR QUÉ elegiste esos ejercicios y esas dosis para este paciente en particular. Hazlo en un tono clínico pero comprensible para el paciente.
5. Genera un "resumen_clinico" (1-2 oraciones) que resuma brevemente la estrategia de rehabilitación.

RESPONDE EXCLUSIVAMENTE con un JSON válido (sin markdown, sin backticks, sin texto adicional antes o después) con esta estructura exacta:

{
  "ejercicios": [
    {
      "ejercicio_id": "id_del_ejercicio",
      "titulo": "nombre del ejercicio",
      "series": 3,
      "repeticiones": 12,
      "descanso_segundos": 45,
      "indicaciones": "instrucción clínica específica"
    }
  ],
  "justificacion": "Explicación detallada de por qué se eligieron estos ejercicios...",
  "resumen_clinico": "Resumen breve de la estrategia de rehabilitación."
}
`.trim();
}

/* ─── Función principal ─────────────────────────────────────────────────── */

export async function generateSmartRoutine(
  patient: PatientContext,
  exercises: AvailableExercise[]
): Promise<AIRoutineResult> {
  const model = getModel();
  const prompt = buildPrompt(patient, exercises);

  let result;
  try {
    result = await model.generateContent(prompt);
  } catch (apiError) {
    console.error("Gemini API Error:", apiError);
    throw new Error('Error al conectar con la IA de Google Gemini. Verifica tu API Key y tu conexión a internet.');
  }
  const response = result.response;
  let text = response.text();

  // Limpiar posibles backticks o etiquetas markdown que el modelo pudiera agregar
  text = text.replace(/```json\s*/gi, '').replace(/```\s*/gi, '').trim();

  try {
    const parsed: AIRoutineResult = JSON.parse(text);

    // Validación mínima
    if (!parsed.ejercicios || !Array.isArray(parsed.ejercicios)) {
      throw new Error('Respuesta de IA no contiene la lista de ejercicios.');
    }

    // Asegurar que los IDs existan en el catálogo
    const validIds = new Set(exercises.map(e => e.id));
    parsed.ejercicios = parsed.ejercicios.filter(e => validIds.has(e.ejercicio_id));

    if (parsed.ejercicios.length === 0) {
      throw new Error('La IA no pudo seleccionar ejercicios válidos del catálogo.');
    }

    return parsed;
  } catch (parseError) {
    console.error('Error parseando respuesta de Gemini:', text);
    throw new Error('La inteligencia artificial devolvió una respuesta no válida. Intenta nuevamente.');
  }
}
