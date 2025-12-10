import React, { useState, useEffect } from 'react';
import { ProductAnalysis, SafetyLevel, IngredientAnalysis } from '../types';

interface AnalysisResultProps {
  analysis: ProductAnalysis;
  onReset: () => void;
  onSave: (item: ProductAnalysis) => void;
  onRemove: (id: string) => void;
  isSaved: boolean;
}

const AnalysisResult: React.FC<AnalysisResultProps> = ({ analysis, onReset, onSave, onRemove, isSaved }) => {
  const [localSaved, setLocalSaved] = useState(isSaved);

  useEffect(() => {
    setLocalSaved(isSaved);
  }, [isSaved]);

  const handleSaveToggle = () => {
    if (localSaved) {
      onRemove(analysis.id);
      setLocalSaved(false);
    } else {
      onSave(analysis);
      setLocalSaved(true);
    }
  };

  const getSafetyColor = (level: SafetyLevel) => {
    switch (level) {
      case SafetyLevel.SAFE: return 'bg-green-100 text-green-800 border-green-200';
      case SafetyLevel.MODERATE: return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case SafetyLevel.UNSAFE: return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getSafetyIcon = (level: SafetyLevel) => {
    switch (level) {
      case SafetyLevel.SAFE: return '🟢';
      case SafetyLevel.MODERATE: return '🟡';
      case SafetyLevel.UNSAFE: return '🔴';
      default: return '⚪';
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in-up pb-10">
      <div className="flex justify-between items-center">
        <button onClick={onReset} className="text-sm text-slate-500 hover:text-slate-800 flex items-center gap-1 mb-4">
          ← Scan another product
        </button>
        <button 
          onClick={handleSaveToggle}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
            localSaved 
              ? 'bg-indigo-100 text-indigo-700' 
              : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
          }`}
        >
          {localSaved ? (
            <>
              <svg className="w-4 h-4 fill-current" viewBox="0 0 20 20"><path d="M5 4a2 2 0 012-2h6a2 2 0 012 2v14l-5-2.5L5 18V4z" /></svg>
              Saved
            </>
          ) : (
            <>
              <svg className="w-4 h-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" /></svg>
              Save Product
            </>
          )}
        </button>
      </div>

      {/* Main Header Card */}
      <div className="bg-white rounded-3xl shadow-xl overflow-hidden border border-slate-100 transform transition-all hover:shadow-2xl">
        <div className={`p-6 border-b-4 ${analysis.safetyLevel === SafetyLevel.SAFE ? 'border-green-500' : analysis.safetyLevel === SafetyLevel.MODERATE ? 'border-yellow-500' : 'border-red-500'}`}>
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500 bg-slate-100 px-2 py-1 rounded-md">{analysis.category}</span>
                {analysis.isAuthentic ? (
                  <span className="text-xs font-bold uppercase tracking-wider text-blue-600 bg-blue-50 px-2 py-1 rounded-md flex items-center gap-1">
                    <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg>
                    Verified Authentic
                  </span>
                ) : (
                  <span className="text-xs font-bold uppercase tracking-wider text-orange-600 bg-orange-50 px-2 py-1 rounded-md">Unverified</span>
                )}
              </div>
              <h1 className="text-3xl font-bold text-slate-900">{analysis.productName}</h1>
              <p className="text-lg text-slate-600">{analysis.brandName}</p>
            </div>
            <div className={`flex flex-col items-center px-6 py-4 rounded-2xl border ${getSafetyColor(analysis.safetyLevel)} shadow-sm`}>
              <span className="text-4xl mb-1 filter drop-shadow-sm">{getSafetyIcon(analysis.safetyLevel)}</span>
              <span className="font-bold text-lg">{analysis.safetyLevel}</span>
              <span className="text-xs opacity-75">Safety Score</span>
            </div>
          </div>

          <div className="mt-6 bg-slate-50 p-4 rounded-xl text-slate-700 border border-slate-100">
            <h3 className="font-semibold mb-2 flex items-center gap-2">
              📝 Analysis Summary
            </h3>
            <p className="text-sm leading-relaxed">{analysis.safetyReason}</p>
            <div className="mt-4 flex flex-wrap gap-4 text-sm border-t border-slate-200 pt-3">
              {analysis.expiryDate && (
                 <div className="flex flex-col">
                   <span className="text-slate-400 text-xs">Expiry Date</span>
                   <span className="font-medium text-slate-800">{analysis.expiryDate}</span>
                 </div>
              )}
              {analysis.fssai && (
                 <div className="flex flex-col">
                   <span className="text-slate-400 text-xs">FSSAI Lic.</span>
                   <span className="font-medium text-slate-800">{analysis.fssai}</span>
                 </div>
              )}
               <div className="flex flex-col">
                 <span className="text-slate-400 text-xs">Usefulness</span>
                 <span className={`font-medium ${analysis.isUseful ? 'text-green-600' : 'text-red-500'}`}>
                   {analysis.isUseful ? '✅ Useful' : '❌ Not Useful'}
                 </span>
               </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Ingredients Analysis */}
        <div className="bg-white rounded-3xl shadow-lg p-6 border border-slate-100">
          <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
            🧬 Ingredient Breakdown
          </h3>
          <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
            {analysis.ingredients.map((ing, idx) => (
              <div key={idx} className="p-3 rounded-xl bg-slate-50 hover:bg-slate-100 transition-colors border border-transparent hover:border-slate-200">
                <div className="flex justify-between items-start mb-1">
                  <span className="font-semibold text-slate-800">{ing.name}</span>
                  <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                    ing.safety.toLowerCase().includes('harm') ? 'bg-red-100 text-red-700' :
                    ing.safety.toLowerCase().includes('benefi') ? 'bg-green-100 text-green-700' :
                    'bg-slate-200 text-slate-700'
                  }`}>
                    {ing.safety}
                  </span>
                </div>
                <p className="text-xs text-slate-500">{ing.description}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Smart Buying Assistant */}
        <div className="bg-white rounded-3xl shadow-lg p-6 border border-slate-100 flex flex-col">
          <h3 className="text-xl font-bold mb-4 flex items-center gap-2 text-indigo-900">
            🛍️ Smart Buying Assistant
          </h3>
          
          <div className="mb-6">
            <h4 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-3">Found Online</h4>
            <div className="bg-slate-50 rounded-xl p-4 border border-slate-200">
               <div className="flex justify-between items-center group">
                 <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-white rounded-lg shadow-sm flex items-center justify-center text-xs font-bold text-orange-500">
                       AMZ
                    </div>
                    <div>
                      <p className="font-medium text-slate-900">Amazon</p>
                      <p className="text-xs text-slate-500">Best Price Match</p>
                    </div>
                 </div>
                 <a 
                   href={`https://www.amazon.in/s?k=${encodeURIComponent(analysis.productName + ' ' + analysis.brandName)}`} 
                   target="_blank" 
                   rel="noopener noreferrer"
                   className="bg-orange-500 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-orange-600 transition-colors shadow-sm group-hover:shadow-md"
                 >
                   Check Price
                 </a>
               </div>
               <div className="flex justify-between items-center mt-3 pt-3 border-t border-slate-200 group">
                 <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-white rounded-lg shadow-sm flex items-center justify-center text-xs font-bold text-blue-500">
                       FLP
                    </div>
                    <div>
                      <p className="font-medium text-slate-900">Flipkart</p>
                      <p className="text-xs text-slate-500">Available</p>
                    </div>
                 </div>
                 <a 
                   href={`https://www.flipkart.com/search?q=${encodeURIComponent(analysis.productName + ' ' + analysis.brandName)}`} 
                   target="_blank" 
                   rel="noopener noreferrer"
                   className="bg-blue-500 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-600 transition-colors shadow-sm group-hover:shadow-md"
                 >
                   Check Price
                 </a>
               </div>
            </div>
          </div>

          <div>
             <h4 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-3">Better Alternatives</h4>
             {analysis.alternatives.length > 0 ? (
               <div className="space-y-3">
                 {analysis.alternatives.map((alt, idx) => (
                   <div key={idx} className="flex flex-col bg-green-50 p-4 rounded-xl border border-green-100 hover:shadow-md transition-shadow">
                      <div className="flex justify-between items-center mb-2">
                        <span className="font-bold text-green-900">{alt.name}</span>
                        <span className="text-xs bg-green-200 text-green-800 px-2 py-0.5 rounded">Safer</span>
                      </div>
                      <p className="text-sm text-green-800 mb-1">by {alt.brand}</p>
                      <p className="text-xs text-green-700 italic">"{alt.reason}"</p>
                      <a 
                        href={`https://www.google.com/search?q=${encodeURIComponent(alt.name + ' ' + alt.brand + ' buy online')}`}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-2 text-xs text-green-600 hover:underline font-semibold text-right"
                      >
                        Find Best Price →
                      </a>
                   </div>
                 ))}
               </div>
             ) : (
               <p className="text-slate-500 text-sm italic bg-slate-50 p-3 rounded-lg text-center">
                 ✨ Great choice! This product is already a top-tier option in its category.
               </p>
             )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnalysisResult;
