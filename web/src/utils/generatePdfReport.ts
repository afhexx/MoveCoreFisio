/**
 * generatePdfReport.ts
 * ---------------------------------------------------------------------------
 * Utilidad para generar un reporte PDF clínico profesional (Epicrisis y Plan de Rehabilitación).
 * Construye el documento de forma programática con jsPDF.
 * Todos los textos están en español.
 * ---------------------------------------------------------------------------
 */

import jsPDF from 'jspdf';

/* ─── Interfaces ─────────────────────────────────────────────────────────── */

/** Datos del paciente incluidos en el reporte */
interface DatosPaciente {
  nombre: string;
  cedula?: string;
  edad?: number;
  sexo?: string;
  peso?: number;
  estatura?: number;
  diagnostico?: string;
  historial_clinico?: string;
  discapacidad?: string;
}

/** Estadísticas de rehabilitación */
interface EstadisticasRehabilitacion {
  totalAsignados: number;
  totalCompletados: number;
  adherencia: number; // porcentaje 0-100
  rachaActual: number;
}

/** Entrada individual del historial de dolor */
interface EntradaDolor {
  fecha: string;
  zona: string;
  nivel: number;
}

/** Ejercicio prescrito en el plan de tratamiento */
export interface EjercicioPrescrito {
  titulo: string;
  zona: string;
  series: number;
  repeticiones: number;
  descanso_segundos: number;
  indicaciones?: string;
  completado: boolean;
}

/** Parámetros requeridos para generar el PDF */
export interface PdfReportParams {
  paciente: DatosPaciente;
  estadisticas: EstadisticasRehabilitacion;
  dolorHistorial?: EntradaDolor[];
  ejerciciosPrescritos?: EjercicioPrescrito[];
  fisioterapeuta: string;
  fechaInicioTratamiento?: string;
  /** Justificación clínica generada por la IA */
  aiJustificacion?: string;
  /** Resumen clínico de la estrategia de la IA */
  aiResumenClinico?: string;
}

/* ─── Constantes de diseño ───────────────────────────────────────────────── */

/** Márgenes del documento en milímetros */
const MARGEN = {
  izquierdo: 20,
  derecho: 20,
  superior: 20,
  inferior: 25,
} as const;

/** Colores utilizados (RGB) */
const COLOR = {
  primario: [15, 76, 129] as [number, number, number],       // azul oscuro profesional (#0F4C81)
  texto: [33, 33, 33] as [number, number, number],            // casi negro
  textoSecundario: [100, 100, 100] as [number, number, number],
  separador: [200, 200, 200] as [number, number, number],     // gris claro
  fondoCelda: [245, 245, 245] as [number, number, number],    // gris muy claro
  acento: [0, 137, 123] as [number, number, number],          // teal médico (#00897B)
  exito: [16, 185, 129] as [number, number, number],          // verde esmeralda
  pendiente: [245, 158, 11] as [number, number, number],      // ámbar
} as const;

/** Tamaños de fuente */
const FUENTE = {
  titulo: 18,
  subtitulo: 12,
  seccion: 11,
  cuerpo: 10,
  pie: 8,
} as const;

/** Interlineado base */
const INTERLINEADO = 6;

/* ─── Utilidades internas ────────────────────────────────────────────────── */

function fechaFormateada(): string {
  const ahora = new Date();
  const dia = String(ahora.getDate()).padStart(2, '0');
  const mes = String(ahora.getMonth() + 1).padStart(2, '0');
  const anio = ahora.getFullYear();
  return `${dia}/${mes}/${anio}`;
}

function fechaArchivo(): string {
  const ahora = new Date();
  const dia = String(ahora.getDate()).padStart(2, '0');
  const mes = String(ahora.getMonth() + 1).padStart(2, '0');
  return `${ahora.getFullYear()}-${mes}-${dia}`;
}

function calcularIMC(peso?: number, estaturaCm?: number): string {
  if (!peso || !estaturaCm || estaturaCm === 0) return 'N/D';
  const estaturaM = estaturaCm / 100;
  const imc = peso / (estaturaM * estaturaM);
  return imc.toFixed(1);
}

function clasificarIMC(peso?: number, estaturaCm?: number): string {
  if (!peso || !estaturaCm || estaturaCm === 0) return '';
  const estaturaM = estaturaCm / 100;
  const imc = peso / (estaturaM * estaturaM);
  if (imc < 18.5) return 'Bajo peso';
  if (imc < 25) return 'Normal';
  if (imc < 30) return 'Sobrepeso';
  return 'Obesidad';
}

/* ─── Clase auxiliar para manejar el cursor Y ────────────────────────────── */

class CursorY {
  private y: number;
  private readonly doc: jsPDF;
  private readonly alturaPagina: number;

  constructor(doc: jsPDF, yInicial: number) {
    this.doc = doc;
    this.y = yInicial;
    this.alturaPagina = doc.internal.pageSize.getHeight();
  }

  get valor(): number {
    return this.y;
  }

  avanzar(cantidad: number): void {
    this.y += cantidad;
  }

  establecer(nuevoY: number): void {
    this.y = nuevoY;
  }

  verificarEspacio(espacioNecesario: number): void {
    if (this.y + espacioNecesario > this.alturaPagina - MARGEN.inferior) {
      this.doc.addPage();
      this.y = MARGEN.superior;
    }
  }
}

/* ─── Función principal ──────────────────────────────────────────────────── */

export async function generatePdfReport(params: PdfReportParams): Promise<void> {
  const { 
    paciente, 
    estadisticas, 
    dolorHistorial, 
    ejerciciosPrescritos,
    fisioterapeuta,
    fechaInicioTratamiento,
    aiJustificacion,
    aiResumenClinico,
  } = params;

  const fecha = fechaFormateada();
  const anchoPagina = 210; // A4 mm
  const anchoUtil = anchoPagina - MARGEN.izquierdo - MARGEN.derecho;

  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const cursor = new CursorY(doc, MARGEN.superior);

  /* ── Helper drawings ───────────────────────────────────────────────── */

  const dibujarSeparador = (grosor = 0.3, color = COLOR.separador): void => {
    doc.setDrawColor(...color);
    doc.setLineWidth(grosor);
    doc.line(MARGEN.izquierdo, cursor.valor, anchoPagina - MARGEN.derecho, cursor.valor);
    cursor.avanzar(4);
  };

  const dibujarSeccion = (titulo: string): void => {
    cursor.verificarEspacio(20);
    cursor.avanzar(4);

    doc.setDrawColor(...COLOR.acento);
    doc.setLineWidth(1.2);
    doc.line(MARGEN.izquierdo, cursor.valor - 4, MARGEN.izquierdo, cursor.valor + 2);

    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(FUENTE.seccion);
    doc.setTextColor(...COLOR.primario);
    doc.text(titulo.toUpperCase(), MARGEN.izquierdo + 4, cursor.valor);
    cursor.avanzar(3);

    doc.setDrawColor(...COLOR.separador);
    doc.setLineWidth(0.2);
    doc.line(MARGEN.izquierdo, cursor.valor, anchoPagina - MARGEN.derecho, cursor.valor);
    cursor.avanzar(5);
  };

  const escribirCampo = (etiqueta: string, valor: string | number | undefined, sufijo = ''): void => {
    if (valor === undefined || valor === null || valor === '') return;
    cursor.verificarEspacio(8);
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(FUENTE.cuerpo);
    doc.setTextColor(...COLOR.textoSecundario);
    doc.text(`${etiqueta}:`, MARGEN.izquierdo + 4, cursor.valor);

    doc.setFont('Helvetica', 'normal');
    doc.setTextColor(...COLOR.texto);
    doc.text(`${valor}${sufijo}`, MARGEN.izquierdo + 50, cursor.valor);
    cursor.avanzar(INTERLINEADO);
  };

  const escribirTextoLargo = (etiqueta: string, texto: string): void => {
    if (!texto) return;
    cursor.verificarEspacio(14);

    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(FUENTE.cuerpo);
    doc.setTextColor(...COLOR.textoSecundario);
    doc.text(`${etiqueta}:`, MARGEN.izquierdo + 4, cursor.valor);
    cursor.avanzar(INTERLINEADO);

    doc.setFont('Helvetica', 'normal');
    doc.setTextColor(...COLOR.texto);
    const lineas = doc.splitTextToSize(texto, anchoUtil - 8);
    for (const linea of lineas) {
      cursor.verificarEspacio(7);
      doc.text(linea, MARGEN.izquierdo + 4, cursor.valor);
      cursor.avanzar(5);
    }
    cursor.avanzar(2);
  };

  /* ══════════════════════════════════════════════════════════════════════
     ENCABEZADO
     ══════════════════════════════════════════════════════════════════════ */

  doc.setFillColor(...COLOR.primario);
  doc.rect(0, 0, anchoPagina, 3, 'F');

  cursor.establecer(MARGEN.superior + 3);

  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(FUENTE.titulo);
  doc.setTextColor(...COLOR.primario);
  doc.text('MoveCore Fisio', MARGEN.izquierdo, cursor.valor);

  cursor.avanzar(6);
  doc.setFont('Helvetica', 'normal');
  doc.setFontSize(FUENTE.subtitulo);
  doc.setTextColor(...COLOR.textoSecundario);
  doc.text('Centro de Rehabilitación Física & Kinesiología Digital', MARGEN.izquierdo, cursor.valor);

  doc.setFont('Helvetica', 'normal');
  doc.setFontSize(FUENTE.cuerpo);
  doc.setTextColor(...COLOR.textoSecundario);
  doc.text(`Fecha de emisión: ${fecha}`, anchoPagina - MARGEN.derecho, cursor.valor, { align: 'right' });

  cursor.avanzar(5);

  doc.setDrawColor(...COLOR.primario);
  doc.setLineWidth(0.8);
  doc.line(MARGEN.izquierdo, cursor.valor, anchoPagina - MARGEN.derecho, cursor.valor);
  cursor.avanzar(8);

  /* ══════════════════════════════════════════════════════════════════════
     SECCIÓN 1: DATOS DEL PACIENTE
     ══════════════════════════════════════════════════════════════════════ */

  dibujarSeccion('Datos de la Ficha Clínica');

  escribirCampo('Nombre del Paciente', paciente.nombre);
  escribirCampo('Cédula / ID', paciente.cedula);
  escribirCampo('Edad', paciente.edad, ' años');
  escribirCampo('Sexo', paciente.sexo);
  escribirCampo('Peso', paciente.peso, ' kg');
  escribirCampo('Estatura', paciente.estatura, ' cm');

  const imcValor = calcularIMC(paciente.peso, paciente.estatura);
  const imcClase = clasificarIMC(paciente.peso, paciente.estatura);
  if (imcValor !== 'N/D') {
    escribirCampo('IMC', `${imcValor} (${imcClase})`);
  }

  escribirCampo('Condición Especial', paciente.discapacidad);
  if (fechaInicioTratamiento) {
    escribirCampo('Inicio de Tratamiento', fechaInicioTratamiento);
  }

  cursor.avanzar(2);
  dibujarSeparador();

  /* ══════════════════════════════════════════════════════════════════════
     SECCIÓN 2: DIAGNÓSTICO KINESIOLÓGICO
     ══════════════════════════════════════════════════════════════════════ */

  dibujarSeccion('Diagnóstico & Evaluación Médica');

  if (paciente.diagnostico) {
    escribirTextoLargo('Diagnóstico Clínico', paciente.diagnostico);
  } else {
    escribirCampo('Diagnóstico Clínico', 'Evaluación kinesiomédica general');
  }

  if (paciente.historial_clinico) {
    escribirTextoLargo('Antecedentes y Observaciones', paciente.historial_clinico);
  }

  dibujarSeparador();

  /* ══════════════════════════════════════════════════════════════════════
     SECCIÓN 3: PROGRESO Y ADHERENCIA
     ══════════════════════════════════════════════════════════════════════ */

  dibujarSeccion('Métricas de Adherencia y Racha');

  const tarjetas = [
    { etiqueta: 'Ejercicios Prescritos', valor: String(estadisticas.totalAsignados) },
    { etiqueta: 'Ejercicios Completados', valor: String(estadisticas.totalCompletados) },
    { etiqueta: 'Tasa de Adherencia', valor: `${estadisticas.adherencia.toFixed(0)}%` },
    { etiqueta: 'Racha Activa', valor: `${estadisticas.rachaActual} días` },
  ];

  const anchoTarjeta = (anchoUtil - 12) / 4;
  const altoTarjeta = 22;

  cursor.verificarEspacio(altoTarjeta + 10);

  tarjetas.forEach((tarjeta, i) => {
    const x = MARGEN.izquierdo + i * (anchoTarjeta + 4);

    doc.setFillColor(...COLOR.fondoCelda);
    doc.roundedRect(x, cursor.valor, anchoTarjeta, altoTarjeta, 2, 2, 'F');

    doc.setFillColor(...COLOR.acento);
    doc.rect(x, cursor.valor, anchoTarjeta, 1.5, 'F');

    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(13);
    doc.setTextColor(...COLOR.primario);
    doc.text(tarjeta.valor, x + anchoTarjeta / 2, cursor.valor + 10, { align: 'center' });

    doc.setFont('Helvetica', 'normal');
    doc.setFontSize(7);
    doc.setTextColor(...COLOR.textoSecundario);
    const etiquetaLineas = doc.splitTextToSize(tarjeta.etiqueta, anchoTarjeta - 4);
    doc.text(etiquetaLineas, x + anchoTarjeta / 2, cursor.valor + 16, { align: 'center' });
  });

  cursor.avanzar(altoTarjeta + 6);
  dibujarSeparador();

  /* ══════════════════════════════════════════════════════════════════════
     SECCIÓN 4: PLAN DE EJERCICIOS PRESCRITOS
     ══════════════════════════════════════════════════════════════════════ */

  if (ejerciciosPrescritos && ejerciciosPrescritos.length > 0) {
    dibujarSeccion('Plan de Ejercicios Prescritos');

    const colEx = MARGEN.izquierdo + 4;
    const colZona = MARGEN.izquierdo + 65;
    const colDosis = MARGEN.izquierdo + 110;
    const colEstado = MARGEN.izquierdo + 152;

    cursor.verificarEspacio(10);
    doc.setFillColor(...COLOR.primario);
    doc.rect(MARGEN.izquierdo, cursor.valor - 4, anchoUtil, 7, 'F');

    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(255, 255, 255);
    doc.text('Ejercicio', colEx, cursor.valor);
    doc.text('Zona', colZona, cursor.valor);
    doc.text('Dosis Prescrita', colDosis, cursor.valor);
    doc.text('Estado', colEstado, cursor.valor);
    cursor.avanzar(6);

    ejerciciosPrescritos.forEach((ej, idx) => {
      cursor.verificarEspacio(12);

      if (idx % 2 === 0) {
        doc.setFillColor(...COLOR.fondoCelda);
        doc.rect(MARGEN.izquierdo, cursor.valor - 4, anchoUtil, 10, 'F');
      }

      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(9);
      doc.setTextColor(...COLOR.texto);
      doc.text(ej.titulo.length > 28 ? ej.titulo.substring(0, 26) + '...' : ej.titulo, colEx, cursor.valor);

      doc.setFont('Helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(...COLOR.textoSecundario);
      doc.text(ej.zona || 'General', colZona, cursor.valor);

      const dosisText = `${ej.series || 3} ser × ${ej.repeticiones || 12} rep (desc. ${ej.descanso_segundos || 45}s)`;
      doc.text(dosisText, colDosis, cursor.valor);

      doc.setFont('Helvetica', 'bold');
      if (ej.completado) {
        doc.setTextColor(...COLOR.exito);
        doc.text('Completado', colEstado, cursor.valor);
      } else {
        doc.setTextColor(...COLOR.pendiente);
        doc.text('Pendiente', colEstado, cursor.valor);
      }

      if (ej.indicaciones) {
        cursor.avanzar(4);
        doc.setFont('Helvetica', 'italic');
        doc.setFontSize(7.5);
        doc.setTextColor(...COLOR.textoSecundario);
        doc.text(`Nota: ${ej.indicaciones}`, colEx, cursor.valor);
      }

      cursor.avanzar(6);
    });

    cursor.avanzar(2);
    dibujarSeparador();
  }

  /* ════════════════════════════════════════════════════════════════════
     SECCIÓN 4.5: RECOMENDACIÓN DE INTELIGENCIA ARTIFICIAL
     ════════════════════════════════════════════════════════════════════ */

  if (aiJustificacion || aiResumenClinico) {
    dibujarSeccion('Recomendación Clínica de Bobby (IA)');

    // Icono y badge de IA
    cursor.verificarEspacio(12);
    doc.setFillColor(124, 58, 237); // violet-600
    doc.roundedRect(MARGEN.izquierdo, cursor.valor - 4, anchoUtil, 8, 2, 2, 'F');
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(255, 255, 255);
    doc.text('Rutina sugerida y analizada por Bobby (IA)', MARGEN.izquierdo + 4, cursor.valor + 1);
    cursor.avanzar(10);

    if (aiResumenClinico) {
      escribirTextoLargo('Estrategia de Rehabilitación', aiResumenClinico);
    }

    if (aiJustificacion) {
      escribirTextoLargo('Justificación Clínica Detallada', aiJustificacion);
    }

    cursor.avanzar(2);
    dibujarSeparador();
  }

  /* ══════════════════════════════════════════════════════════════════════
     SECCIÓN 5: HISTORIAL DE DOLOR Y EVA
     ══════════════════════════════════════════════════════════════════════ */

  if (dolorHistorial && dolorHistorial.length > 0) {
    dibujarSeccion('Evolución del Nivel de Dolor (Escala EVA)');

    const colFecha = MARGEN.izquierdo + 4;
    const colZona = MARGEN.izquierdo + 45;
    const colNivel = MARGEN.izquierdo + 120;

    cursor.verificarEspacio(10);
    doc.setFillColor(...COLOR.primario);
    doc.rect(MARGEN.izquierdo, cursor.valor - 4, anchoUtil, 7, 'F');

    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(255, 255, 255);
    doc.text('Fecha', colFecha, cursor.valor);
    doc.text('Zona Sintomática', colZona, cursor.valor);
    doc.text('Intensidad EVA (0-10)', colNivel, cursor.valor);
    cursor.avanzar(5);

    dolorHistorial.forEach((entrada, idx) => {
      cursor.verificarEspacio(8);

      if (idx % 2 === 0) {
        doc.setFillColor(...COLOR.fondoCelda);
        doc.rect(MARGEN.izquierdo, cursor.valor - 4, anchoUtil, 6.5, 'F');
      }

      doc.setFont('Helvetica', 'normal');
      doc.setFontSize(9);
      doc.setTextColor(...COLOR.texto);
      doc.text(entrada.fecha, colFecha, cursor.valor);
      doc.text(entrada.zona, colZona, cursor.valor);

      const nivelClamped = Math.max(0, Math.min(10, entrada.nivel));
      const barraAncho = 30;
      const barraAlto = 3;
      const barraX = colNivel;
      const barraY = cursor.valor - 2.5;

      doc.setFillColor(220, 220, 220);
      doc.roundedRect(barraX, barraY, barraAncho, barraAlto, 1, 1, 'F');

      const rojo = Math.round(50 + (nivelClamped / 10) * 200);
      const verde = Math.round(180 - (nivelClamped / 10) * 160);
      doc.setFillColor(rojo, verde, 50);
      doc.roundedRect(barraX, barraY, (nivelClamped / 10) * barraAncho, barraAlto, 1, 1, 'F');

      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(8);
      doc.text(`${nivelClamped}/10`, barraX + barraAncho + 3, cursor.valor);

      cursor.avanzar(INTERLINEADO);
    });

    cursor.avanzar(2);
    dibujarSeparador();
  }

  /* ══════════════════════════════════════════════════════════════════════
     PIE DE PÁGINA
     ══════════════════════════════════════════════════════════════════════ */

  const totalPaginas = doc.getNumberOfPages();

  for (let pag = 1; pag <= totalPaginas; pag++) {
    doc.setPage(pag);
    const alturaPag = doc.internal.pageSize.getHeight();

    doc.setDrawColor(...COLOR.separador);
    doc.setLineWidth(0.3);
    doc.line(MARGEN.izquierdo, alturaPag - 18, anchoPagina - MARGEN.derecho, alturaPag - 18);

    doc.setFont('Helvetica', 'normal');
    doc.setFontSize(FUENTE.pie);
    doc.setTextColor(...COLOR.textoSecundario);
    doc.text('Generado por MoveCore Fisio — Ficha Kinesiomédica Oficial', MARGEN.izquierdo, alturaPag - 13);

    doc.setFont('Helvetica', 'bold');
    doc.text(`Fisioterapeuta Tratante: ${fisioterapeuta}`, MARGEN.izquierdo, alturaPag - 9);

    doc.setFont('Helvetica', 'normal');
    doc.text(`Página ${pag} de ${totalPaginas}`, anchoPagina - MARGEN.derecho, alturaPag - 13, {
      align: 'right',
    });

    doc.setFillColor(...COLOR.primario);
    doc.rect(0, alturaPag - 3, anchoPagina, 3, 'F');
  }

  /* ══════════════════════════════════════════════════════════════════════
     GUARDAR ARCHIVO
     ══════════════════════════════════════════════════════════════════════ */

  const nombreLimpio = (paciente?.nombre || 'Paciente').trim().replace(/\s+/g, '_');
  const nombreArchivo = `epicrisis_${nombreLimpio}_${fechaArchivo()}.pdf`;

  doc.save(nombreArchivo);
}
