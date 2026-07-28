import React from 'react';
import { Search, Home, Layers } from 'lucide-react';

interface AtlasToolbarProps {
  onOpenSearch: () => void;
  onOpenViews: () => void;
  onCenterView: () => void;
}

const AtlasToolbar: React.FC<AtlasToolbarProps> = ({
  onOpenSearch,
  onOpenViews,
  onCenterView,
}) => {
  const buttons = [
    {
      id: 'search',
      icon: <Search className="h-4 w-4" />,
      label: 'BUSCAR',
      onClick: onOpenSearch,
    },
    {
      id: 'views',
      icon: <Layers className="h-4 w-4" />,
      label: 'REGIONES',
      onClick: onOpenViews,
    },
    {
      id: 'center',
      icon: <Home className="h-4 w-4" />,
      label: 'INICIO',
      onClick: onCenterView,
    },
  ];

  return (
    <div className="flex items-center justify-center gap-1 px-3 py-2 bg-white/90 backdrop-blur-md rounded-2xl border border-slate-200/60 shadow-lg">
      {buttons.map((btn) => (
        <button
          key={btn.id}
          onClick={btn.onClick}
          className="flex flex-col items-center gap-0.5 px-4 py-2 rounded-xl transition-all duration-200 group text-slate-400 hover:text-slate-600 hover:bg-slate-50"
          title={btn.label}
        >
          <span className="transition-transform duration-200 group-hover:scale-110">
            {btn.icon}
          </span>
          <span className="text-[7px] font-bold tracking-wider uppercase">
            {btn.label}
          </span>
        </button>
      ))}
    </div>
  );
};

export default AtlasToolbar;
