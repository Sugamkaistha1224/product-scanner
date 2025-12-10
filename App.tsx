import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Scanner from './components/Scanner';
import AnalysisResult from './components/AnalysisResult';
import ProductList from './components/ProductList';
import { ProductAnalysis } from './types';
import { analyzeProductImage, analyzeProductText } from './services/geminiService';

type ViewState = 'HOME' | 'HISTORY' | 'SAVED';

function App() {
  const [analysis, setAnalysis] = useState<ProductAnalysis | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentView, setCurrentView] = useState<ViewState>('HOME');
  
  // Storage State
  const [history, setHistory] = useState<ProductAnalysis[]>([]);
  const [saved, setSaved] = useState<ProductAnalysis[]>([]);

  // Load from local storage on mount
  useEffect(() => {
    try {
      const storedHistory = localStorage.getItem('product_scan_history');
      if (storedHistory) setHistory(JSON.parse(storedHistory));
      
      const storedSaved = localStorage.getItem('product_saved_items');
      if (storedSaved) setSaved(JSON.parse(storedSaved));
    } catch (e) {
      console.error("Failed to load local storage", e);
    }
  }, []);

  // Save to local storage whenever state changes
  useEffect(() => {
    localStorage.setItem('product_scan_history', JSON.stringify(history));
  }, [history]);

  useEffect(() => {
    localStorage.setItem('product_saved_items', JSON.stringify(saved));
  }, [saved]);

  const addToHistory = (item: ProductAnalysis) => {
    setHistory(prev => {
      const newHistory = [item, ...prev].slice(0, 20); // Keep last 20
      return newHistory;
    });
  };

  const toggleSave = (item: ProductAnalysis) => {
    if (saved.some(s => s.id === item.id)) {
      setSaved(prev => prev.filter(s => s.id !== item.id));
    } else {
      setSaved(prev => [item, ...prev]);
    }
  };

  const handleRemoveSaved = (id: string) => {
    setSaved(prev => prev.filter(s => s.id !== id));
  };

  const handleImageScan = async (files: string[]) => {
    setIsAnalyzing(true);
    setError(null);
    setCurrentView('HOME'); // Ensure we are on home view
    try {
      const result = await analyzeProductImage(files);
      setAnalysis(result);
      addToHistory(result);
    } catch (err: any) {
      setError(err.message || "Failed to analyze images. Please try again with better lighting.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleTextScan = async (text: string, mode: 'BARCODE' | 'FSSAI' | 'LINK') => {
    setIsAnalyzing(true);
    setError(null);
    setCurrentView('HOME');
    try {
      const result = await analyzeProductText(text, mode);
      setAnalysis(result);
      addToHistory(result);
    } catch (err: any) {
      setError(err.message || "Failed to fetch product details. Please check the code/link.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleReset = () => {
    setAnalysis(null);
    setError(null);
  };

  const handleNavigate = (view: ViewState) => {
    setCurrentView(view);
    setError(null);
    // If navigating away from home, we effectively hide the current analysis until we go back or select one
    if (view === 'HOME') {
      // Keep current analysis if it exists
    } else {
      // If going to lists, we might want to clear the active analysis or just hide it
      setAnalysis(null); 
    }
  };

  const handleSelectFromList = (item: ProductAnalysis) => {
    setAnalysis(item);
    setCurrentView('HOME');
  };

  const clearHistory = () => setHistory([]);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 font-sans">
      <Navbar onNavigate={handleNavigate} activeView={currentView} />
      
      <main className="flex-grow container mx-auto px-4 py-8">
        
        {/* Error Banner */}
        {error && (
          <div className="max-w-2xl mx-auto mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-4 rounded-xl flex items-start gap-3 animate-fade-in-up shadow-sm">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <div>
              <p className="font-bold">Analysis Failed</p>
              <p className="text-sm">{error}</p>
            </div>
          </div>
        )}

        {/* View Switcher */}
        {currentView === 'HOME' && (
          <>
            {!analysis ? (
              <>
                <div className="max-w-3xl mx-auto text-center mb-10 mt-6 animate-fade-in-up">
                  <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-600 tracking-tight">
                    Is it Safe? Check Now.
                  </h1>
                  <p className="text-lg text-slate-600 mb-8 leading-relaxed">
                    Scan barcodes, ingredients, FSSAI codes, or use 360° scan to get instant AI-powered safety ratings.
                  </p>
                </div>
                
                <Scanner 
                  onScanImages={handleImageScan} 
                  onScanText={handleTextScan}
                  isAnalyzing={isAnalyzing}
                />

                <div className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
                   <FeatureCard 
                     icon="🔄" 
                     title="360° Live Scan" 
                     desc="Rotate your product to capture every detail for better accuracy." 
                   />
                   <FeatureCard 
                     icon="🛒" 
                     title="Smart Buying" 
                     desc="Get direct links to trusted stores and safer alternatives." 
                   />
                   <FeatureCard 
                     icon="⚖️" 
                     title="Safety Rating" 
                     desc="Simple Green/Yellow/Red indicators for quick decisions." 
                   />
                </div>
              </>
            ) : (
              <AnalysisResult 
                analysis={analysis} 
                onReset={handleReset} 
                onSave={toggleSave}
                onRemove={handleRemoveSaved}
                isSaved={saved.some(s => s.id === analysis.id)}
              />
            )}
          </>
        )}

        {currentView === 'HISTORY' && (
          <ProductList 
            title="Scan History" 
            items={history} 
            onSelect={handleSelectFromList} 
            emptyMessage="No products scanned yet. Go back to Home to start scanning!"
            onClear={clearHistory}
          />
        )}

        {currentView === 'SAVED' && (
          <ProductList 
            title="Saved Products" 
            items={saved} 
            onSelect={handleSelectFromList} 
            emptyMessage="No products saved yet. Save items from your scan results to see them here."
          />
        )}

      </main>

      <Footer />
    </div>
  );
}

const FeatureCard = ({ icon, title, desc }: { icon: string, title: string, desc: string }) => (
  <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 hover:shadow-lg hover:-translate-y-1 transition-all duration-300 group">
    <div className="text-4xl mb-4 group-hover:scale-110 transition-transform duration-300 inline-block">{icon}</div>
    <h3 className="font-bold text-lg text-slate-800 mb-2">{title}</h3>
    <p className="text-sm text-slate-500 leading-relaxed">{desc}</p>
  </div>
);

export default App;
