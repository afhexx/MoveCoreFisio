import React, { useState, useMemo } from 'react';
import { Search, X } from 'lucide-react';

interface SearchableStructure {
  id: string;
  name: string;
  nameEn: string;
  type: string;
  layer: string;
  regionId: string;
  regionName: string;
}

interface SearchPanelProps {
  structures: SearchableStructure[];
  isOpen: boolean;
  onClose: () => void;
  onSelectStructure: (regionId: string, structureId: string, layer: string) => void;
}

const TYPE_ICONS: Record<string, string> = {
  muscle: '💪',
  bone: '🦴',
  artery: '❤️',
  vein: '💙',
  nerve: '⚡',
  ligament: '🔗',
  tendon: '🧵',
  cartilage: '🫧',
  organ: '🫀',
  fascia: '📋',
};

const SearchPanel: React.FC<SearchPanelProps> = ({ structures, isOpen, onClose, onSelectStructure }) => {
  const [query, setQuery] = useState('');

  const results = useMemo(() => {
    if (!query.trim()) return [];
    const q = query.toLowerCase().trim();
    return structures
      .filter(s =>
        s.name.toLowerCase().includes(q) ||
        s.nameEn.toLowerCase().includes(q) ||
        s.regionName.toLowerCase().includes(q) ||
        s.type.toLowerCase().includes(q)
      )
      .slice(0, 20); // Limit results for performance
  }, [query, structures]);

  if (!isOpen) return null;

  return (
    <div className="absolute inset-0 z-[100] bg-black/40 backdrop-blur-sm flex items-start justify-center pt-16 px-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden atlas-search-enter">
        {/* Search Header */}
        <div className="flex items-center gap-3 p-4 border-b border-slate-100">
          <Search className="h-5 w-5 text-slate-400 flex-shrink-0" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar estructura anatómica..."
            className="flex-1 text-sm font-medium text-slate-800 placeholder:text-slate-300 outline-none bg-transparent"
            autoFocus
          />
          <button
            onClick={() => { setQuery(''); onClose(); }}
            className="p-1.5 rounded-lg hover:bg-slate-100 transition-colors"
          >
            <X className="h-4 w-4 text-slate-400" />
          </button>
        </div>

        {/* Results */}
        <div className="max-h-80 overflow-y-auto anatomy-scroll">
          {query.trim() === '' ? (
            <div className="p-6 text-center">
              <div className="text-3xl mb-2">🔍</div>
              <p className="text-xs text-slate-400 font-medium">
                Escribe el nombre de un músculo, hueso, arteria, nervio...
              </p>
            </div>
          ) : results.length === 0 ? (
            <div className="p-6 text-center">
              <div className="text-3xl mb-2">😕</div>
              <p className="text-xs text-slate-400 font-medium">
                No se encontraron resultados para "{query}"
              </p>
            </div>
          ) : (
            <div className="p-2">
              {results.map((result) => (
                <button
                  key={`${result.regionId}-${result.id}`}
                  onClick={() => {
                    onSelectStructure(result.regionId, result.id, result.layer);
                    setQuery('');
                    onClose();
                  }}
                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-slate-50 transition-colors text-left group"
                >
                  <span className="text-lg">{TYPE_ICONS[result.type] || '🔬'}</span>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-bold text-slate-700 truncate group-hover:text-emerald-600 transition-colors">
                      {result.name}
                    </div>
                    <div className="text-[9px] text-slate-400 font-medium">
                      {result.nameEn} · <span className="uppercase">{result.regionName}</span>
                    </div>
                  </div>
                  <span className="text-[9px] font-bold text-slate-300 uppercase tracking-wider">
                    {result.layer}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Results count */}
        {results.length > 0 && (
          <div className="px-4 py-2 bg-slate-50 border-t border-slate-100">
            <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">
              {results.length} resultado{results.length !== 1 ? 's' : ''} encontrado{results.length !== 1 ? 's' : ''}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default SearchPanel;
