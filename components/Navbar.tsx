import React from 'react';

interface NavbarProps {
  onNavigate: (view: 'HOME' | 'HISTORY' | 'SAVED') => void;
  activeView: 'HOME' | 'HISTORY' | 'SAVED';
}

const Navbar: React.FC<NavbarProps> = ({ onNavigate, activeView }) => {
  return (
    <nav className="bg-white/80 backdrop-blur-md sticky top-0 z-50 border-b border-slate-200 shadow-sm transition-all">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <div 
          className="flex items-center gap-3 cursor-pointer hover:opacity-80 transition-opacity"
          onClick={() => onNavigate('HOME')}
        >
          <img src="https://cdn-icons-png.flaticon.com/128/11246/11246926.png" alt="Logo" className="w-8 h-8" />
          <span className="font-bold text-lg text-slate-900 hidden sm:block">Product Safety AI</span>
        </div>
        
        <div className="flex gap-2 sm:gap-4">
          <button 
            onClick={() => onNavigate('HISTORY')}
            className={`text-sm font-medium px-3 py-2 rounded-lg transition-colors ${activeView === 'HISTORY' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:text-indigo-600 hover:bg-slate-50'}`}
          >
            History
          </button>
          <button 
            onClick={() => onNavigate('SAVED')}
            className={`text-sm font-medium px-3 py-2 rounded-lg transition-colors ${activeView === 'SAVED' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:text-indigo-600 hover:bg-slate-50'}`}
          >
            Saved
          </button>
          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-indigo-100 to-purple-100 flex items-center justify-center text-indigo-700 font-bold text-xs cursor-pointer border border-indigo-200">
            US
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
