import { useState, useEffect } from 'react';
import { AlertTriangle, Shield, Lightbulb, RotateCw } from 'lucide-react';
import { PAIN_DICTIONARY, type PainEntry } from '../data/painDictionary';
import { getCachedPainDictionary } from '../services/dataCache';

/** Propiedades del componente de tarjetas educativas */
interface InteractiveEduCardsProps {
  zona: string;
  className?: string;
}

/** Colores del badge de severidad según el nivel */
const SEVERIDAD_STYLES: Record<
  PainEntry['severidad'],
  { bg: string; text: string; border: string; label: string }
> = {
  leve: {
    bg: 'bg-emerald-50',
    text: 'text-emerald-700',
    border: 'border-emerald-200',
    label: 'Leve',
  },
  moderada: {
    bg: 'bg-amber-50',
    text: 'text-amber-700',
    border: 'border-amber-200',
    label: 'Moderada',
  },
  alta: {
    bg: 'bg-red-50',
    text: 'text-red-700',
    border: 'border-red-200',
    label: 'Alta',
  },
};

/** Tarjeta individual con animación de volteo 3D */
function FlipCard({ entry }: { entry: PainEntry }) {
  const [flipped, setFlipped] = useState(false);
  const severidad = SEVERIDAD_STYLES[entry.severidad];

  return (
    <div
      className="group cursor-pointer"
      style={{ perspective: '1200px' }}
      onClick={() => setFlipped((prev) => !prev)}
      role="button"
      tabIndex={0}
      aria-label={`Tarjeta educativa: ${entry.titulo}. ${flipped ? 'Mostrando causas y prevención' : 'Toca para ver causas'}`}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          setFlipped((prev) => !prev);
        }
      }}
    >
      <div
        className="relative w-full"
        style={{
          transformStyle: 'preserve-3d',
          transition: 'transform 0.6s ease-in-out',
          transform: flipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
          minHeight: '340px',
        }}
      >
        {/* ── CARA FRONTAL ── */}
        <div
          className="absolute inset-0 rounded-3xl border border-slate-200/60 bg-white shadow-lg shadow-slate-200/50 overflow-hidden"
          style={{ backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden' }}
        >
          {/* Degradado decorativo superior */}
          <div className="h-1.5 w-full bg-gradient-to-r from-blue-500 via-indigo-500 to-violet-500" />

          <div className="flex flex-col justify-between h-[calc(100%-6px)] p-5">
            {/* Cabecera: emoji + severidad */}
            <div>
              <div className="flex items-start justify-between mb-4">
                <span className="text-4xl" role="img" aria-hidden="true">
                  {entry.emoji}
                </span>
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold border ${severidad.bg} ${severidad.text} ${severidad.border}`}
                >
                  <AlertTriangle className="h-3 w-3" />
                  {severidad.label}
                </span>
              </div>

              {/* Título */}
              <h3 className="text-lg font-bold text-slate-800 leading-tight mb-3">
                {entry.titulo}
              </h3>

              {/* Síntoma */}
              <p className="text-sm text-slate-500 leading-relaxed italic">
                &ldquo;{entry.sintoma}&rdquo;
              </p>
            </div>

            {/* Indicación de volteo */}
            <div className="flex items-center justify-between mt-4 pt-3 border-t border-slate-100">
              <span className="text-xs text-slate-400 font-medium">
                Toca para ver causas →
              </span>
              <RotateCw className="h-4 w-4 text-slate-300 group-hover:text-indigo-400 transition-colors duration-300" />
            </div>
          </div>
        </div>

        {/* ── CARA POSTERIOR ── */}
        <div
          className="absolute inset-0 rounded-3xl border border-slate-200/60 bg-gradient-to-br from-slate-50 to-white shadow-lg shadow-slate-200/50 overflow-hidden"
          style={{
            backfaceVisibility: 'hidden',
            WebkitBackfaceVisibility: 'hidden',
            transform: 'rotateY(180deg)',
          }}
        >
          {/* Degradado decorativo superior */}
          <div className="h-1.5 w-full bg-gradient-to-r from-violet-500 via-indigo-500 to-blue-500" />

          <div className="flex flex-col justify-between h-[calc(100%-6px)] p-5 overflow-y-auto">
            {/* Sección de causas */}
            <div className="mb-4">
              <div className="flex items-center gap-2 mb-2.5">
                <div className="flex items-center justify-center h-6 w-6 rounded-lg bg-red-50">
                  <Lightbulb className="h-3.5 w-3.5 text-red-500" />
                </div>
                <h4 className="text-sm font-bold text-slate-700 uppercase tracking-wide">
                  Posibles Causas
                </h4>
              </div>
              <ul className="space-y-1.5 ml-1">
                {entry.causas.map((causa, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2 text-sm text-slate-600 leading-snug"
                  >
                    <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-red-300 flex-shrink-0" />
                    {causa}
                  </li>
                ))}
              </ul>
            </div>

            {/* Sección de prevención */}
            <div className="mb-3">
              <div className="flex items-center gap-2 mb-2.5">
                <div className="flex items-center justify-center h-6 w-6 rounded-lg bg-emerald-50">
                  <Shield className="h-3.5 w-3.5 text-emerald-500" />
                </div>
                <h4 className="text-sm font-bold text-slate-700 uppercase tracking-wide">
                  Prevención
                </h4>
              </div>
              <ul className="space-y-1.5 ml-1">
                {entry.prevencion.map((tip, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2 text-sm text-slate-600 leading-snug"
                  >
                    <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-emerald-300 flex-shrink-0" />
                    {tip}
                  </li>
                ))}
              </ul>
            </div>

            {/* Indicación de regreso */}
            <div className="flex items-center justify-between pt-3 border-t border-slate-100">
              <span className="text-xs text-slate-400 font-medium">
                ← Toca para volver
              </span>
              <RotateCw className="h-4 w-4 text-slate-300 group-hover:text-indigo-400 transition-colors duration-300" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/** Componente principal: cuadrícula de tarjetas educativas filtradas por zona */
export default function InteractiveEduCards({
  zona,
  className = '',
}: InteractiveEduCardsProps) {
  const [dictionary, setDictionary] = useState<PainEntry[]>(PAIN_DICTIONARY);

  useEffect(() => {
    let isMounted = true;
    getCachedPainDictionary().then(data => {
      if (isMounted && data.length > 0) {
        setDictionary(data);
      }
    }).catch(err => console.warn('Usando diccionario estático:', err));
    return () => { isMounted = false; };
  }, []);

  // Filtrar las entradas del diccionario por la zona indicada
  const entries = dictionary.filter((entry) => entry.zona === zona);

  if (entries.length === 0) {
    return (
      <div className={`text-center py-12 ${className}`}>
        <p className="text-slate-400 text-sm">
          No hay información disponible para esta zona aún.
        </p>
      </div>
    );
  }

  return (
    <div className={className}>
      {/* Cuadrícula responsiva: 1 columna móvil, 2 tablet, 3 escritorio */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {entries.map((entry) => (
          <FlipCard key={entry.id} entry={entry} />
        ))}
      </div>
    </div>
  );
}
