import React, { useEffect, useState } from 'react';
import { Lightbulb, Sparkles } from 'lucide-react';
import { generateDailyKinesiologyTip } from '../services/aiContentService';

const DailyTip: React.FC = () => {
  const [tipDelDia, setTipDelDia] = useState<{ titulo: string; descripcion: string } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTip = async () => {
      try {
        const todayStr = new Date().toISOString().split('T')[0];
        const cacheKey = `kinesiologyTip_${todayStr}`;
        const cachedTip = localStorage.getItem(cacheKey);

        if (cachedTip) {
          setTipDelDia(JSON.parse(cachedTip));
          setLoading(false);
          return;
        }

        const newTip = await generateDailyKinesiologyTip();
        localStorage.setItem(cacheKey, JSON.stringify(newTip));
        setTipDelDia(newTip);
      } catch (error) {
        console.error("Error fetching tip:", error);
        setTipDelDia({
          titulo: "El Movimiento Sana",
          descripcion: "Realiza tus ejercicios terapéuticos diariamente para mantener un buen estado de salud articular y muscular."
        });
      } finally {
        setLoading(false);
      }
    };

    fetchTip();
  }, []);

  return (
    <div className="w-full glass-panel p-6 rounded-3xl border-l-4 border-l-emerald-500 bg-white/90 relative overflow-hidden group hover:shadow-md transition-all">
      <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
        <Sparkles className="h-24 w-24 text-emerald-600" />
      </div>
      <div className="flex items-start gap-4 relative z-10">
        <div className="bg-emerald-100 text-emerald-600 p-3 rounded-2xl shrink-0">
          <Lightbulb className={`h-6 w-6 ${loading ? 'animate-bounce' : 'animate-pulse'}`} />
        </div>
        <div className="space-y-1 text-left flex-1">
          <span className="text-[10px] font-extrabold uppercase tracking-widest text-emerald-600">DATO KINESIOLÓGICO DEL DÍA (IA)</span>
          {loading ? (
            <div className="space-y-2 py-1">
              <div className="h-4 bg-slate-200 rounded w-1/3 animate-pulse"></div>
              <div className="h-3 bg-slate-200 rounded w-full animate-pulse"></div>
              <div className="h-3 bg-slate-200 rounded w-2/3 animate-pulse"></div>
            </div>
          ) : (
            <>
              <h4 className="font-extrabold text-slate-800 text-base">{tipDelDia?.titulo}</h4>
              <p className="text-slate-600 text-xs md:text-sm leading-relaxed">{tipDelDia?.descripcion}</p>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default DailyTip;
