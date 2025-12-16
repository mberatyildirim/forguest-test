import React from 'react';
import { Plus } from 'lucide-react';
import { MenuItem } from '../types';

interface MenuCardProps {
  item: MenuItem;
  onAdd: (item: MenuItem) => void;
  onView: (item: MenuItem) => void;
}

const MenuCard: React.FC<MenuCardProps> = ({ item, onAdd, onView }) => {
  return (
    <div className="group bg-slate-900/40 rounded-2xl p-2 border border-white/5 hover:border-orange-500/30 transition-all duration-300 animate-fade-in flex flex-col h-full shadow-sm">
      
      {/* Image Container */}
      <div 
        className="relative aspect-square rounded-xl overflow-hidden mb-2 cursor-pointer"
        onClick={() => onView(item)}
      >
        <img 
          src={item.image} 
          alt={item.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
          loading="lazy"
        />
        {item.popular && (
          <span className="absolute top-2 left-2 bg-orange-600/90 backdrop-blur-md text-white text-[9px] font-bold px-2 py-0.5 rounded-full shadow-lg border border-white/10 tracking-wide">
            POPÜLER
          </span>
        )}
      </div>
      
      {/* Content */}
      <div className="flex flex-col flex-1 px-1">
        <h3 className="font-bold text-sm text-white leading-tight mb-1 line-clamp-2 min-h-[2.5em]">
          {item.name}
        </h3>
        
        <div className="mt-auto flex items-center justify-between pt-1">
          <span className="font-medium text-orange-500 text-sm tracking-tight">
            ₺{item.price.toFixed(0)}
          </span>
          <button 
            onClick={(e) => {
              e.stopPropagation();
              onAdd(item);
            }}
            className="w-8 h-8 rounded-full flex items-center justify-center bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-lg shadow-orange-500/20 hover:shadow-orange-500/40 transition-all border border-white/10"
          >
            <Plus size={18} strokeWidth={1.5} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default MenuCard;