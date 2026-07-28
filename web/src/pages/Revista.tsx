import React, { useEffect, useState } from 'react';
import { collection, getDocs, query, orderBy } from 'firebase/firestore';
import { db } from '../firebase/config';
import { ArticuloRevista } from '../firebase/types';
import { BookOpen, Calendar, User, Clock, ChevronLeft } from 'lucide-react';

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
          <p className="text-slate-400 text-xs uppercase tracking-widest font-semibold">Cargando revista...</p>
        </div>
      </div>
    );
  }

  // Vista Expandida de un Artículo
  if (selectedArticulo) {
    return (
      <div className="max-w-4xl mx-auto px-6 pt-28 pb-16 min-h-[85vh] bg-[#f4fbf8]">
        <button
          onClick={() => setSelectedArticulo(null)}
          className="flex items-center gap-1.5 text-xs font-semibold tracking-widest text-teal-600 hover:text-teal-700 transition-colors uppercase mb-8"
        >
          <ChevronLeft className="h-4 w-4" /> Volver a la Revista
        </button>

        <article className="space-y-6">
          <div className="inline-flex px-3 py-1 rounded-full bg-teal-50 border border-teal-100 text-teal-600 text-xs font-semibold uppercase tracking-wider">
            {selectedArticulo.categoria}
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

          <div className="prose max-w-none text-slate-700 leading-relaxed text-sm md:text-base whitespace-pre-wrap pt-4">
            {selectedArticulo.contenido}
          </div>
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
            Publicaciones Científicas
          </div>
          <h1 className="font-display font-bold text-4xl md:text-5xl tracking-tight text-slate-800">
            Revista Digital
          </h1>
          <p className="text-slate-500 text-sm max-w-lg mx-auto leading-relaxed">
            Casos clínicos, proyectos de investigación kinesiológica y guías de salud escritas
            por estudiantes y profesionales de la universidad.
          </p>
        </div>

        {articulos.length === 0 ? (
          <div className="glass-card text-center py-20 rounded-2xl border border-slate-200">
            <BookOpen className="h-10 w-10 mx-auto text-slate-300 mb-4" />
            <p className="text-slate-400 text-sm font-semibold">No hay artículos publicados en este momento</p>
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

                  <p className="text-slate-500 text-xs leading-relaxed line-clamp-3 mb-6 text-left">
                    {articulo.contenido}
                  </p>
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
