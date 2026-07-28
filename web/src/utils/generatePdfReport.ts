/**
 * generatePdfReport.ts
 * ---------------------------------------------------------------------------
 * Utilidad para generar un reporte PDF clínico (Epicrisis) del paciente.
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

/** Parámetros requeridos para generar el PDF */
export interface PdfReportParams {
  paciente: DatosPaciente;
  estadisticas: EstadisticasRehabilitacion;
  dolorHistorial?: EntradaDolor[];
  fisioterapeuta: string;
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
  primario: [15, 76, 129] as [number, number, number],       // azul oscuro profesional
  texto: [33, 33, 33] as [number, number, number],            // casi negro
  textoSecundario: [100, 100, 100] as [number, number, number],
  separador: [200, 200, 200] as [number, number, number],     // gris claro
  fondoCelda: [245, 245, 245] as [number, number, number],    // gris muy claro
  acento: [0, 137, 123] as [number, number, number],          // teal médico
} as const;

/** Tamaños de fuente */
const FUENTE = {
  titulo: 18,
  subtitulo: 13,
  seccion: 11,
  cuerpo: 10,
  pie: 8,
} as const;

/** Interlineado base */
const INTERLINEADO = 6;

/* ─── Utilidades internas ────────────────────────────────────────────────── */

/**
 * Formatea la fecha actual en formato legible (dd/mm/aaaa).
 */
function fechaFormateada(): string {
  const ahora = new Date();
  const dia = String(ahora.getDate()).padStart(2, '0');
  const mes = String(ahora.getMonth() + 1).padStart(2, '0');
  const anio = ahora.getFullYear();
  return `${dia}/${mes}/${anio}`;
}

/**
 * Devuelve la fecha en formato corto para el nombre de archivo (AAAA-MM-DD).
 */
function fechaArchivo(): string {
  const ahora = new Date();
  const dia = String(ahora.getDate()).padStart(2, '0');
  const mes = String(ahora.getMonth() + 1).padStart(2, '0');
  return `${ahora.getFullYear()}-${mes}-${dia}`;
}

/**
 * Calcula el Índice de Masa Corporal.
 */
function calcularIMC(peso?: number, estaturaCm?: number): string {
  if (!peso || !estaturaCm || estaturaCm === 0) return 'N/D';
  const estaturaM = estaturaCm / 100;
  const imc = peso / (estaturaM * estaturaM);
  return imc.toFixed(1);
}

/**
 * Clasifica el IMC en una categoría clínica.
 */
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

/**
 * Controla la posición vertical del cursor y gestiona saltos de página
 * automáticos cuando el contenido excede el espacio disponible.
 */
class CursorY {
  private y: number;
  private readonly doc: jsPDF;
  private readonly alturaPagina: number;

  constructor(doc: jsPDF, yInicial: number) {
    this.doc = doc;
    this.y = yInicial;
    this.alturaPagina = doc.internal.pageSize.getHeight();
  }

  /** Posición Y actual */
  get valor(): number {
    return this.y;
  }

  /** Avanza el cursor hacia abajo */
  avanzar(cantidad: number): void {
    this.y += cantidad;
  }

  /** Establece una posición Y explícita */
  establecer(nuevoY: number): void {
    this.y = nuevoY;
  }

  /**
   * Verifica si queda espacio suficiente; si no, agrega una nueva página
   * y reinicia el cursor.
   */
  verificarEspacio(espacioNecesario: number): void {
    if (this.y + espacioNecesario > this.alturaPagina - MARGEN.inferior) {
      this.doc.addPage();
      this.y = MARGEN.superior;
    }
  }
}

/* ─── Función principal ──────────────────────────────────────────────────── */

/**
 * Genera y descarga un reporte PDF clínico (Epicrisis) del paciente.
 *
 * @param params - Datos necesarios para construir el reporte.
 */
export async function generatePdfReport(params: PdfReportParams): Promise<void> {
  const { paciente, estadisticas, dolorHistorial, fisioterapeuta } = params;
  const fecha = fechaFormateada();
  const anchoPagina = 210; // A4 mm
  const anchoUtil = anchoPagina - MARGEN.izquierdo - MARGEN.derecho;

  // Crear documento A4 vertical
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const cursor = new CursorY(doc, MARGEN.superior);

  /* ── Funciones auxiliares de dibujo ──────────────────────────────────── */

  /** Dibuja una línea horizontal separadora */
  const dibujarSeparador = (grosor = 0.3, color = COLOR.separador): void => {
    doc.setDrawColor(...color);
    doc.setLineWidth(grosor);
    doc.line(MARGEN.izquierdo, cursor.valor, anchoPagina - MARGEN.derecho, cursor.valor);
    cursor.avanzar(4);
  };

  /** Dibuja un encabezado de sección con estilo */
  const dibujarSeccion = (titulo: string): void => {
    cursor.verificarEspacio(20);
    cursor.avanzar(4);

    // Línea de acento a la izquierda del título
    doc.setDrawColor(...COLOR.acento);
    doc.setLineWidth(1.2);
    doc.line(MARGEN.izquierdo, cursor.valor - 4, MARGEN.izquierdo, cursor.valor + 2);

    // Texto del título
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(FUENTE.seccion);
    doc.setTextColor(...COLOR.primario);
    doc.text(titulo.toUpperCase(), MARGEN.izquierdo + 4, cursor.valor);
    cursor.avanzar(3);

    // Separador debajo del título
    doc.setDrawColor(...COLOR.separador);
    doc.setLineWidth(0.2);
    doc.line(MARGEN.izquierdo, cursor.valor, anchoPagina - MARGEN.derecho, cursor.valor);
    cursor.avanzar(5);
  };

  /** Escribe una fila de dato: etiqueta + valor */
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

  /** Escribe un bloque de texto largo con ajuste de línea */
  const escribirTextoLargo = (etiqueta: string, texto: string): void => {
    if (!texto) return;
    cursor.verificarEspacio(14);

    // Etiqueta
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(FUENTE.cuerpo);
    doc.setTextColor(...COLOR.textoSecundario);
    doc.text(`${etiqueta}:`, MARGEN.izquierdo + 4, cursor.valor);
    cursor.avanzar(INTERLINEADO);

    // Contenido con ajuste automático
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
     SECCIÓN: ENCABEZADO DEL DOCUMENTO
     ══════════════════════════════════════════════════════════════════════ */

  // Rectángulo superior decorativo
  doc.setFillColor(...COLOR.primario);
  doc.rect(0, 0, anchoPagina, 3, 'F');

  cursor.establecer(MARGEN.superior + 5);

  // Título principal
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(FUENTE.titulo);
  doc.setTextColor(...COLOR.primario);
  doc.text('MoveCore Fisio', MARGEN.izquierdo, cursor.valor);

  // Subtítulo
  cursor.avanzar(7);
  doc.setFont('Helvetica', 'normal');
  doc.setFontSize(FUENTE.subtitulo);
  doc.setTextColor(...COLOR.textoSecundario);
  doc.text('Epicrisis Clínica', MARGEN.izquierdo, cursor.valor);

  // Fecha alineada a la derecha
  doc.setFont('Helvetica', 'normal');
  doc.setFontSize(FUENTE.cuerpo);
  doc.setTextColor(...COLOR.textoSecundario);
  doc.text(`Fecha: ${fecha}`, anchoPagina - MARGEN.derecho, cursor.valor, { align: 'right' });

  cursor.avanzar(5);

  // Línea separadora principal (más gruesa)
  doc.setDrawColor(...COLOR.primario);
  doc.setLineWidth(0.8);
  doc.line(MARGEN.izquierdo, cursor.valor, anchoPagina - MARGEN.derecho, cursor.valor);
  cursor.avanzar(8);

  /* ══════════════════════════════════════════════════════════════════════
     SECCIÓN 1: DATOS DEL PACIENTE
     ══════════════════════════════════════════════════════════════════════ */

  dibujarSeccion('Datos del Paciente');

  escribirCampo('Nombre', paciente.nombre);
  escribirCampo('Cédula', paciente.cedula);
  escribirCampo('Edad', paciente.edad, ' años');
  escribirCampo('Sexo', paciente.sexo);
  escribirCampo('Peso', paciente.peso, ' kg');
  escribirCampo('Estatura', paciente.estatura, ' cm');

  // IMC calculado
  const imcValor = calcularIMC(paciente.peso, paciente.estatura);
  const imcClase = clasificarIMC(paciente.peso, paciente.estatura);
  if (imcValor !== 'N/D') {
    escribirCampo('IMC', `${imcValor} (${imcClase})`);
  }

  escribirCampo('Discapacidad', paciente.discapacidad);

  cursor.avanzar(2);
  dibujarSeparador();

  /* ══════════════════════════════════════════════════════════════════════
     SECCIÓN 2: DIAGNÓSTICO
     ══════════════════════════════════════════════════════════════════════ */

  dibujarSeccion('Diagnóstico');

  if (paciente.diagnostico) {
    escribirTextoLargo('Diagnóstico clínico', paciente.diagnostico);
  } else {
    escribirCampo('Diagnóstico clínico', 'No especificado');
  }

  if (paciente.historial_clinico) {
    escribirTextoLargo('Notas del historial clínico', paciente.historial_clinico);
  }

  dibujarSeparador();

  /* ══════════════════════════════════════════════════════════════════════
     SECCIÓN 3: PROGRESO DE REHABILITACIÓN
     ══════════════════════════════════════════════════════════════════════ */

  dibujarSeccion('Progreso de Rehabilitación');

  // Tarjetas de estadísticas (cuadros informativos)
  const tarjetas = [
    { etiqueta: 'Ejercicios Asignados', valor: String(estadisticas.totalAsignados) },
    { etiqueta: 'Ejercicios Completados', valor: String(estadisticas.totalCompletados) },
    { etiqueta: 'Adherencia', valor: `${estadisticas.adherencia.toFixed(1)}%` },
    { etiqueta: 'Racha Actual', valor: `${estadisticas.rachaActual} días` },
  ];

  const anchoTarjeta = (anchoUtil - 12) / 4; // 4 tarjetas con espacio
  const altoTarjeta = 22;

  cursor.verificarEspacio(altoTarjeta + 10);

  tarjetas.forEach((tarjeta, i) => {
    const x = MARGEN.izquierdo + i * (anchoTarjeta + 4);

    // Fondo de la tarjeta
    doc.setFillColor(...COLOR.fondoCelda);
    doc.roundedRect(x, cursor.valor, anchoTarjeta, altoTarjeta, 2, 2, 'F');

    // Borde superior de color
    doc.setFillColor(...COLOR.acento);
    doc.rect(x, cursor.valor, anchoTarjeta, 1.5, 'F');

    // Valor (grande)
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(14);
    doc.setTextColor(...COLOR.primario);
    doc.text(tarjeta.valor, x + anchoTarjeta / 2, cursor.valor + 10, { align: 'center' });

    // Etiqueta (pequeña)
    doc.setFont('Helvetica', 'normal');
    doc.setFontSize(7);
    doc.setTextColor(...COLOR.textoSecundario);
    const etiquetaLineas = doc.splitTextToSize(tarjeta.etiqueta, anchoTarjeta - 4);
    doc.text(etiquetaLineas, x + anchoTarjeta / 2, cursor.valor + 16, { align: 'center' });
  });

  cursor.avanzar(altoTarjeta + 6);
  dibujarSeparador();

  /* ══════════════════════════════════════════════════════════════════════
     SECCIÓN 4: HISTORIAL DE DOLOR (condicional)
     ══════════════════════════════════════════════════════════════════════ */

  if (dolorHistorial && dolorHistorial.length > 0) {
    dibujarSeccion('Historial de Dolor');

    // Encabezados de la tabla
    const colFecha = MARGEN.izquierdo + 4;
    const colZona = MARGEN.izquierdo + 45;
    const colNivel = MARGEN.izquierdo + 120;

    // Fondo del encabezado de la tabla
    cursor.verificarEspacio(10);
    doc.setFillColor(...COLOR.primario);
    doc.rect(MARGEN.izquierdo, cursor.valor - 4, anchoUtil, 7, 'F');

    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(FUENTE.cuerpo);
    doc.setTextColor(255, 255, 255);
    doc.text('Fecha', colFecha, cursor.valor);
    doc.text('Zona', colZona, cursor.valor);
    doc.text('Nivel de Dolor', colNivel, cursor.valor);
    cursor.avanzar(5);

    // Filas de datos
    dolorHistorial.forEach((entrada, idx) => {
      cursor.verificarEspacio(8);

      // Fondo alterno para las filas
      if (idx % 2 === 0) {
        doc.setFillColor(...COLOR.fondoCelda);
        doc.rect(MARGEN.izquierdo, cursor.valor - 4, anchoUtil, 6.5, 'F');
      }

      doc.setFont('Helvetica', 'normal');
      doc.setFontSize(FUENTE.cuerpo);
      doc.setTextColor(...COLOR.texto);
      doc.text(entrada.fecha, colFecha, cursor.valor);
      doc.text(entrada.zona, colZona, cursor.valor);

      // Indicador visual del nivel de dolor (barra)
      const nivelClamped = Math.max(0, Math.min(10, entrada.nivel));
      const barraAncho = 30;
      const barraAlto = 3;
      const barraX = colNivel;
      const barraY = cursor.valor - 2.5;

      // Fondo de la barra
      doc.setFillColor(220, 220, 220);
      doc.roundedRect(barraX, barraY, barraAncho, barraAlto, 1, 1, 'F');

      // Relleno de la barra según el nivel (rojo degradado)
      const rojo = Math.round(50 + (nivelClamped / 10) * 200);
      const verde = Math.round(180 - (nivelClamped / 10) * 160);
      doc.setFillColor(rojo, verde, 50);
      doc.roundedRect(barraX, barraY, (nivelClamped / 10) * barraAncho, barraAlto, 1, 1, 'F');

      // Número del nivel
      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(8);
      doc.text(`${nivelClamped}/10`, barraX + barraAncho + 3, cursor.valor);

      cursor.avanzar(INTERLINEADO);
    });

    cursor.avanzar(2);
    dibujarSeparador();
  }

  /* ══════════════════════════════════════════════════════════════════════
     PIE DE PÁGINA (en todas las páginas)
     ══════════════════════════════════════════════════════════════════════ */

  const totalPaginas = doc.getNumberOfPages();

  for (let pag = 1; pag <= totalPaginas; pag++) {
    doc.setPage(pag);
    const alturaPag = doc.internal.pageSize.getHeight();

    // Línea separadora del pie
    doc.setDrawColor(...COLOR.separador);
    doc.setLineWidth(0.3);
    doc.line(MARGEN.izquierdo, alturaPag - 18, anchoPagina - MARGEN.derecho, alturaPag - 18);

    // Texto del pie — lado izquierdo
    doc.setFont('Helvetica', 'normal');
    doc.setFontSize(FUENTE.pie);
    doc.setTextColor(...COLOR.textoSecundario);
    doc.text('Generado por MoveCore Fisio — Reporte Clínico Digital', MARGEN.izquierdo, alturaPag - 13);

    // Fisioterapeuta
    doc.setFont('Helvetica', 'italic');
    doc.text(`Fisioterapeuta: ${fisioterapeuta}`, MARGEN.izquierdo, alturaPag - 9);

    // Número de página — lado derecho
    doc.setFont('Helvetica', 'normal');
    doc.text(`Página ${pag} de ${totalPaginas}`, anchoPagina - MARGEN.derecho, alturaPag - 13, {
      align: 'right',
    });

    // Barra decorativa inferior
    doc.setFillColor(...COLOR.primario);
    doc.rect(0, alturaPag - 3, anchoPagina, 3, 'F');
  }

  /* ══════════════════════════════════════════════════════════════════════
     GUARDAR ARCHIVO
     ══════════════════════════════════════════════════════════════════════ */

  const nombreLimpio = paciente.nombre.replace(/\s+/g, '_');
  const nombreArchivo = `epicrisis_${nombreLimpio}_${fechaArchivo()}.pdf`;

  doc.save(nombreArchivo);
}
