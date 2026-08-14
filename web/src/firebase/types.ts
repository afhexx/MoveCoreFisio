import { DocumentReference, Timestamp } from 'firebase/firestore';

/**
 * Roles permitidos dentro del ecosistema MoveCare Fisio.
 */
export type UserRole = 'paciente' | 'fisioterapeuta' | 'admin';

/**
 * Representa un usuario registrado en el sistema, enriquecido con Ficha Clínica.
 * Colección: `/usuarios`
 */
export interface Usuario {
  /** ID del documento, coincide exactamente con el UID de Firebase Auth */
  id: string;
  nombre: string;
  correo: string;
  email?: string;
  rol: UserRole;
  /** Fecha en la que el usuario creó su cuenta */
  fecha_registro: Timestamp;

  // --- CAMPOS DE FICHA CLÍNICA (Opcionales) ---
  cedula?: string;
  edad?: number;
  /** Peso en kilogramos. Ej. 70.5 */
  peso?: number;
  /** Estatura en centímetros. Ej. 175 */
  estatura?: number;
  sexo?: 'masculino' | 'femenino' | 'otro';
  discapacidad?: string;
  /** Diagnóstico oficial del fisioterapeuta */
  diagnostico?: string;
  /** Notas de historial clínico redactadas por el fisioterapeuta */
  historial_clinico?: string;

  // --- CAMPOS ADICIONALES DE REGISTRO ---
  telefono?: string;
  fecha_nacimiento?: string;

  // --- CONTROL LEGAL / ÉTICO ---
  acepto_politicas?: boolean;
  fecha_aceptacion?: Timestamp;

  // --- GAMIFICACIÓN: Racha de Ejercicios ---
  /** Número de días consecutivos con rutina completada al 100% */
  racha_ejercicios?: number;
  /** Fecha del último día en que se completó la racha */
  ultima_racha_fecha?: Timestamp;
}

/**
 * Catálogo de ejercicios de rehabilitación física.
 * Colección: `/ejercicios`
 */
export interface Ejercicio {
  /** ID único autogenerado o asignado manualmente (slug) */
  id: string;
  titulo: string;
  descripcion: string;
  /** Región del cuerpo afectada. Ej. 'rodilla', 'lumbar', 'cuello', 'hombro' */
  zona_anatomica: string;
  /** Patología objetivo del ejercicio. Ej. 'esguince', 'post-quirúrgico' */
  tipo_lesion: string;
  /** Pasos detallados en orden para la realización del ejercicio */
  instrucciones: string[];
  /** Enlace al video o recurso multimedia almacenado en Cloud Storage */
  multimedia_url: string;
  /** Si el ejercicio está en la vitrina pública de la semana */
  esFeatured?: boolean;
  /** Fecha hasta la que este ejercicio estará en la vitrina pública */
  featuredHasta?: Timestamp;
}

/**
 * Registro diario/sesión de progreso clínico de los pacientes.
 * Colección: `/progreso_pacientes`
 */
export interface ProgresoPaciente {
  /** ID único de la sesión de progreso */
  id: string;
  /** Referencia tipada al documento del usuario (paciente) en `/usuarios` */
  usuario_id: DocumentReference<Usuario>;
  /** Referencia tipada al documento del ejercicio en `/ejercicios` */
  ejercicio_id: DocumentReference<Ejercicio>;
  /** Fecha y hora en la que se guardó el progreso de la actividad */
  fecha: Timestamp;
  /** Indica si el paciente finalizó la serie completa del ejercicio */
  completado: boolean;
  /** Observaciones, comentarios sobre dolor o sensaciones durante la ejecución */
  observaciones: string;

  // --- PARÁMETROS DE PRESCRIPCIÓN MÉDICA ---
  /** Número de series prescritas por el fisioterapeuta. Ej. 3 */
  series?: number;
  /** Número de repeticiones por serie. Ej. 12 */
  repeticiones?: number;
  /** Tiempo de descanso en segundos entre series. Ej. 45 */
  descanso_segundos?: number;
  /** Indicaciones específicas del fisioterapeuta para este ejercicio */
  indicaciones?: string;
}

/**
 * Pre-consulta enviada por el paciente durante el onboarding.
 * El paciente indica su fisioterapeuta, zona de dolor y síntomas.
 * Colección: `/preconsultas`
 */
export interface Preconsulta {
  /** ID único del documento */
  id: string;
  /** UID del paciente que envió la pre-consulta */
  paciente_id: string;
  /** Nombre del paciente para visualización rápida en el dashboard del fisio */
  paciente_nombre: string;
  /** UID del fisioterapeuta al que se asigna esta pre-consulta */
  fisioterapeuta_id: string;
  /** Nombre del fisioterapeuta seleccionado */
  fisioterapeuta_nombre: string;
  /** ID de la región del cuerpo donde el paciente siente dolor (ej. 'hombro', 'rodilla') */
  zona_dolor: string;
  /** Nombre legible de la zona para mostrar en el dashboard */
  zona_dolor_nombre: string;
  /** Descripción libre del paciente sobre sus síntomas */
  descripcion_sintomas: string;
  /** Nivel de dolor del 1 al 10 autoreportado por el paciente */
  nivel_dolor: number;
  /** Fecha en la que se creó la pre-consulta */
  fecha_creacion: Timestamp;
  /** Estado de la pre-consulta: pendiente = el fisio no la ha revisado aún */
  estado: 'pendiente' | 'revisada' | 'cerrada';
}

/**
 * Artículos informativos y científicos publicados para educación al paciente.
 * Colección: `/articulos_revista`
 */
export interface ArticuloRevista {
  /** ID único o slug del artículo */
  id: string;
  titulo: string;
  /** Nombre completo del fisioterapeuta o profesional redactor */
  autor: string;
  /** Contenido del artículo en formato Markdown o HTML */
  contenido: string;
  /** Temática del artículo. Ej. 'prevencion', 'nutricion', 'estiramientos', 'casos_clinicos' */
  categoria: string;
  fecha_publicacion: Timestamp;

  // --- RECURSO MULTIMEDIA / DOCUMENTO ADJUNTO ---
  /** URL del archivo PDF (libro, proyecto, paper) en Firebase Storage */
  pdf_url?: string;
  /** Nombre original del archivo PDF */
  pdf_nombre?: string;
  /** Tamaño del archivo formateado (ej. '14.2 MB') */
  pdf_size?: string;
}

/**
 * Registro diario del nivel de dolor autoreportado por el paciente.
 * Se usa para seguimiento clínico y gamificación visual del maniquí.
 * Colección: `/registros_dolor_diario`
 */
export interface RegistroDolorDiario {
  id?: string;
  /** UID del paciente */
  usuario_id: string;
  /** Timestamp del momento del registro */
  fecha: Timestamp;
  /** String legible de la fecha para queries rápidas. Ej: '2026-06-21' */
  fecha_str: string;
  /** ID de la zona anatómica donde siente dolor (ej. 'rodilla', 'lumbar') */
  zona: string;
  /** Nivel de dolor del 0 al 10 autoreportado */
  nivel: number;
}

/**
 * Notificaciones en tiempo real para pacientes.
 * Colección: `/notificaciones`
 */
export interface Notificacion {
  id: string;
  /** UID del usuario paciente destinatario */
  usuario_id: string;
  titulo: string;
  mensaje: string;
  tipo: 'racha' | 'rutina' | 'dolor' | 'hito' | 'preconsulta' | 'revista';
  leida: boolean;
  fecha_creacion: Timestamp;
  link?: string;
  metadata?: Record<string, any>;
}

/**
 * Estructura anatómica almacenada en Firestore.
 * Subcolección: `/atlas_regiones/{region_id}/estructuras`
 */
export interface EstructuraAnatomicaDoc {
  id: string;
  name: string;
  nameEn: string;
  layer: 'skin' | 'muscles' | 'vessels' | 'nerves' | 'bones';
  type: 'muscle' | 'bone' | 'artery' | 'vein' | 'nerve' | 'ligament' | 'tendon' | 'cartilage' | 'organ' | 'fascia';
  description: string;
  function?: string;
  position: { x: number; y: number };
  relatedInjuries: string[];
}

/**
 * Región anatómica del atlas almacenada en Firestore.
 * Colección: `/atlas_regiones`
 */
export interface AtlasRegionDoc {
  id: string;
  name: string;
  nameEn: string;
  icon: string;
  thumbnail: string;
  views: ('front' | 'back' | 'lateral')[];
  layers: {
    skin: string;
    muscles: string;
    vessels: string;
    nerves: string;
    bones: string;
  };
  clickAreas: { top: string; left: string; width: string; height: string }[];
  injuries: string[];
  structures?: EstructuraAnatomicaDoc[];
}

/**
 * Entrada de lesión/dolor para tarjetas educativas.
 * Colección: `/diccionario_lesiones`
 */
export interface PainEntryDoc {
  id: string;
  zona: string;
  titulo: string;
  sintoma: string;
  causas: string[];
  prevencion: string[];
  emoji: string;
  severidad: 'leve' | 'moderada' | 'alta';
}

