import React from 'react';
import { ProductAnalysis, SafetyLevel } from '../types';

interface ProductListProps {
  title: string;
  items: ProductAnalysis[];
  onSelect: (item: ProductAnalysis) => void;
  emptyMessage: string;
  onClear?: () => void;
}

const ProductList: React.FC<ProductListProps> = ({ title, items, onSelect, emptyMessage, onClear }) => {
  const getSafetyColor = (level: SafetyLevel) => {
    switch (level) {
      case SafetyLevel.SAFE: return 'text-green-600 bg-green-50 border-green-200';
      case SafetyLevel.MODERATE: return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case SafetyLevel.UNSAFE: return 'text-red-600 bg-red-50 border-red-200';
      default: return 'text-slate-600 bg-slate-50 border-slate-200';
    }
  };

  return (
    <div className="max-w-4xl mx-auto animate-fade-in-up">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-slate-800">{title}</h2>
        {items.length > 0 && onClear && (
          <button 
            onClick={onClear}
            className="text-sm text-red-500 hover:text-red-700 hover:bg-red-50 px-3 py-1 rounded-lg transition-colors"
          >
            Clear All
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-3xl border border-slate-100">
          <div className="text-4xl mb-4">📭</div>
          <p className="text-slate-500">{emptyMessage}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {items.map((item) => (
            <div 
              key={item.id}
              onClick={() => onSelect(item)}
              className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm hover:shadow-md transition-all cursor-pointer group"
            >
              <div className="flex justify-between items-start mb-2">
                <div>
                  <h3 className="font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">{item.productName}</h3>
                  <p className="text-xs text-slate-500">{item.brandName}</p>
                </div>
                <span className={`text-xs font-bold px-2 py-1 rounded-md border ${getSafetyColor(item.safetyLevel)}`}>
                  {item.safetyLevel}
                </span>
              </div>
              <div className="flex justify-between items-end mt-4">
                <span className="text-xs text-slate-400">
                  {new Date(item.timestamp).toLocaleDateString()}
                </span>
                <span className="text-xs font-medium text-indigo-600 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  View Details →
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ProductList;
