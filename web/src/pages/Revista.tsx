import React, { useEffect, useState } from 'react';
import { collection, getDocs, query, orderBy } from 'firebase/firestore';
import { db } from '../firebase/config';
import { ArticuloRevista } from '../firebase/types';
import { BookOpen, Calendar, User, Clock, ChevronLeft, FileText, Download, ExternalLink } from 'lucide-react';

const Revista: React.FC = () => {
  const [articulos, setArticulos] = useState<ArticuloRevista[]>([]);
  const [selectedArticulo, setSelectedArticulo] = useState<ArticuloRevista | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchArticulos = async () => {
      try {
        const q = query(collection(db, 'articulos_revista'), orderBy('fecha_publicacion', 'desc'));
        const querySnapshot = await getDocs(q);
        const fetchedList: ArticuloRevista[] = [];
        
        querySnapshot.forEach((doc) => {
          fetchedList.push({
            id: doc.id,
            ...doc.data()
          } as ArticuloRevista);
        });
        
        setArticulos(fetchedList);
      } catch (error) {
        console.error("Error al obtener artículos:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchArticulos();
  }, []);

  const formatearFecha = (timestamp: any) => {
    if (!timestamp) return '';
    const fecha = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    return fecha.toLocaleDateString('es-ES', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center pt-16">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 rounded-full border-4 border-teal-100 border-t-teal-500 animate-spin" />
          <p className="text-slate-400 text-xs uppercase tracking-widest font-semibold">Cargando revista y biblioteca...</p>
        </div>
      </div>
    );
  }

  // Vista Expandida de un Artículo / Documento PDF
  if (selectedArticulo) {
    return (
      <div className="max-w-5xl mx-auto px-6 pt-28 pb-16 min-h-[85vh] bg-[#f4fbf8] text-left">
        <button
          onClick={() => setSelectedArticulo(null)}
          className="flex items-center gap-1.5 text-xs font-semibold tracking-widest text-teal-600 hover:text-teal-700 transition-colors uppercase mb-8"
        >
          <ChevronLeft className="h-4 w-4" /> Volver a la Biblioteca y Revista
        </button>

        <article className="space-y-6">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex px-3 py-1 rounded-full bg-teal-50 border border-teal-100 text-teal-600 text-xs font-semibold uppercase tracking-wider">
              {selectedArticulo.categoria}
            </span>
            {selectedArticulo.pdf_url && (
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-100 border border-emerald-200 text-emerald-800 text-xs font-extrabold uppercase tracking-wider">
                <FileText className="h-3.5 w-3.5" /> PDF Adjunto ({selectedArticulo.pdf_size || 'Documento'})
              </span>
            )}
          </div>

          <h1 className="text-3xl md:text-4xl font-display font-bold tracking-tight text-slate-800">
            {selectedArticulo.titulo}
          </h1>

          <div className="flex flex-wrap items-center gap-6 text-xs font-medium uppercase tracking-wider text-slate-500 border-y border-slate-200 py-4">
            <div className="flex items-center gap-2">
              <User className="h-4 w-4 text-slate-400" />
              <span>Por: <span className="font-bold text-slate-700">{selectedArticulo.autor}</span></span>
            </div>
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-slate-400" />
              <span>{formatearFecha(selectedArticulo.fecha_publicacion)}</span>
            </div>
          </div>

          <div className="prose max-w-none text-slate-700 leading-relaxed text-sm md:text-base whitespace-pre-wrap pt-2">
            {selectedArticulo.contenido}
          </div>

          {/* Sección de Documento PDF Adjunto */}
          {selectedArticulo.pdf_url && (
            <div className="mt-8 space-y-4 pt-6 border-t border-slate-200">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl bg-emerald-50 border border-emerald-200">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-bold">
                    <FileText className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-extrabold text-emerald-950 truncate max-w-md">
                      {selectedArticulo.pdf_nombre || 'Documento PDF Adjunto'}
                    </p>
                    <p className="text-[10px] text-emerald-700 font-medium mt-0.5">
                      Tamaño: {selectedArticulo.pdf_size || 'N/A'} • Almacenado en Firebase Storage
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <a
                    href={selectedArticulo.pdf_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold transition-all shadow-sm"
                  >
                    <Download className="h-4 w-4" /> Descargar PDF
                  </a>
                  <a
                    href={selectedArticulo.pdf_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2.5 rounded-xl bg-white border border-emerald-200 text-emerald-700 hover:bg-emerald-100 transition-all"
                    title="Abrir en pestaña nueva"
                  >
                    <ExternalLink className="h-4 w-4" />
                  </a>
                </div>
              </div>

              {/* Visor PDF Integrado en la Aplicación */}
              <div className="rounded-2xl border border-slate-200 overflow-hidden shadow-sm bg-slate-900">
                <div className="p-3 bg-slate-800 text-slate-300 text-xs font-bold flex items-center justify-between">
                  <span>📄 Visor Integrado de Documento PDF / Libro</span>
                  <span className="text-[10px] text-slate-400 font-mono">MoveCare Viewer</span>
                </div>
                <iframe
                  src={selectedArticulo.pdf_url}
                  className="w-full h-[650px] bg-white border-none"
                  title={selectedArticulo.titulo}
                />
              </div>
            </div>
          )}
        </article>
      </div>
    );
  }

  return (
    <div className="min-h-[85vh] bg-[#f4fbf8] pt-24 pb-16 px-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-16 space-y-3">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-teal-500/20 bg-teal-50 text-teal-600 text-[11px] font-semibold tracking-widest uppercase">
            <BookOpen className="h-3.5 w-3.5" />
            Publicaciones y Biblioteca Digital
          </div>
          <h1 className="font-display font-bold text-4xl md:text-5xl tracking-tight text-slate-800">
            Revista y Documentos Científicos
          </h1>
          <p className="text-slate-500 text-sm max-w-xl mx-auto leading-relaxed">
            Casos clínicos, proyectos de investigación, tesis de grado y libros de fisioterapia
            disponibles para consulta en línea y descarga de estudiantes y pacientes.
          </p>
        </div>

        {articulos.length === 0 ? (
          <div className="glass-card text-center py-20 rounded-2xl border border-slate-200">
            <BookOpen className="h-10 w-10 mx-auto text-slate-300 mb-4" />
            <p className="text-slate-400 text-sm font-semibold">No hay publicaciones o libros disponibles en este momento</p>
            <p className="text-slate-300 text-xs mt-1">Vuelve pronto para ver nuevo contenido científico.</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {articulos.map((articulo) => (
              <div
                key={articulo.id}
                onClick={() => setSelectedArticulo(articulo)}
                className="glass-card p-6 rounded-2xl hover:-translate-y-1 hover:shadow-lg transition-all cursor-pointer group flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="inline-flex px-2.5 py-1 rounded-full bg-teal-50 border border-teal-100 text-teal-600 text-[10px] font-semibold uppercase tracking-widest">
                      {articulo.categoria}
                    </span>
                    <div className="flex items-center gap-1 text-slate-400 text-[11px] font-medium">
                      <Clock className="h-3.5 w-3.5" /> 5 min
                    </div>
                  </div>

                  <h3 className="font-display font-semibold text-lg text-slate-800 group-hover:text-teal-600 transition-colors mb-3 line-clamp-2 text-left">
                    {articulo.titulo}
                  </h3>

                  <p className="text-slate-500 text-xs leading-relaxed line-clamp-3 mb-4 text-left">
                    {articulo.contenido}
                  </p>

                  {/* Indicación si posee documento PDF */}
                  {articulo.pdf_url && (
                    <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-extrabold mb-4">
                      <FileText className="h-4 w-4 text-emerald-600" />
                      <span className="truncate">PDF: {articulo.pdf_nombre || 'Documento adjunto'}</span>
                      <span className="ml-auto text-[9px] bg-emerald-200 text-emerald-900 px-1.5 py-0.5 rounded font-mono">
                        {articulo.pdf_size || 'PDF'}
                      </span>
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-slate-100 text-[10px] text-slate-400 font-medium uppercase tracking-wider">
                  <div className="flex items-center gap-1.5">
                    <User className="h-3.5 w-3.5" />
                    <span>{articulo.autor}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5" />
                    <span>{formatearFecha(articulo.fecha_publicacion)}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Revista;
