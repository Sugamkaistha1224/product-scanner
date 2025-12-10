import React, { useRef, useState, useEffect, useCallback } from 'react';
import { ScanMode } from '../types';

interface ScannerProps {
  onScanImages: (files: string[]) => void;
  onScanText: (text: string, mode: 'BARCODE' | 'FSSAI' | 'LINK') => void;
  isAnalyzing: boolean;
}

const Scanner: React.FC<ScannerProps> = ({ onScanImages, onScanText, isAnalyzing }) => {
  const [activeTab, setActiveTab] = useState<ScanMode>('CAMERA');
  const [inputValue, setInputValue] = useState('');
  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);
  const [is360Scanning, setIs360Scanning] = useState(false);
  const [scanProgress, setScanProgress] = useState(0);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Initialize camera when activeTab is CAMERA
  useEffect(() => {
    let stream: MediaStream | null = null;

    const startCamera = async () => {
      if (activeTab === 'CAMERA') {
        try {
          stream = await navigator.mediaDevices.getUserMedia({ 
            video: { facingMode: 'environment' } 
          });
          setCameraStream(stream);
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
          }
        } catch (err) {
          console.error("Error accessing camera:", err);
          alert("Camera access denied or not available. Please upload a photo instead.");
        }
      }
    };

    if (activeTab === 'CAMERA') {
      startCamera();
    } else {
      if (cameraStream) {
        cameraStream.getTracks().forEach(track => track.stop());
        setCameraStream(null);
      }
    }

    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [activeTab]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          onScanImages([reader.result]);
        }
      };
      reader.readAsDataURL(e.target.files[0]);
    }
  };

  const captureFrame = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        return canvas.toDataURL('image/jpeg', 0.8);
      }
    }
    return null;
  };

  const handleSingleSnap = () => {
    const image = captureFrame();
    if (image) {
      onScanImages([image]);
    }
  };

  const handleStart360Scan = async () => {
    if (is360Scanning) return;
    setIs360Scanning(true);
    setScanProgress(0);
    const frames: string[] = [];
    const totalFrames = 4;
    
    // Capture 4 frames over 4 seconds
    for (let i = 1; i <= totalFrames; i++) {
      await new Promise(resolve => setTimeout(resolve, 1000));
      const frame = captureFrame();
      if (frame) frames.push(frame);
      setScanProgress((i / totalFrames) * 100);
    }

    setIs360Scanning(false);
    if (frames.length > 0) {
      onScanImages(frames);
    }
  };

  const handleTextSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim()) return;
    if (activeTab === 'BARCODE' || activeTab === 'FSSAI' || activeTab === 'LINK') {
      onScanText(inputValue, activeTab);
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto bg-white rounded-3xl shadow-xl overflow-hidden border border-slate-100 transition-all duration-300">
      {/* Tabs */}
      <div className="flex overflow-x-auto bg-slate-50 p-2 gap-2 hide-scrollbar">
        {[
          { id: 'CAMERA', label: '📸 Snap / 360°', icon: '📷' },
          { id: 'UPLOAD', label: '📁 Upload', icon: '📤' },
          { id: 'BARCODE', label: '📊 Barcode', icon: '📏' },
          { id: 'FSSAI', label: '🇮🇳 FSSAI', icon: '🛡️' },
          { id: 'LINK', label: '🔗 Link', icon: '🌍' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as ScanMode)}
            className={`flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-medium transition-all whitespace-nowrap ${
              activeTab === tab.id
                ? 'bg-indigo-600 text-white shadow-md transform scale-105'
                : 'bg-white text-slate-600 hover:bg-slate-200'
            }`}
          >
            <span>{tab.icon}</span>
            {tab.label}
          </button>
        ))}
      </div>

      <div className="p-4 md:p-6 min-h-[350px] flex flex-col items-center justify-center bg-slate-50/50 relative">
        {activeTab === 'CAMERA' && (
          <div className="w-full h-full flex flex-col items-center relative">
            <div className="relative w-full max-w-md aspect-[3/4] md:aspect-video bg-black rounded-2xl overflow-hidden shadow-lg">
              <video 
                ref={videoRef} 
                autoPlay 
                playsInline 
                muted 
                className="w-full h-full object-cover"
              />
              <canvas ref={canvasRef} className="hidden" />
              
              {is360Scanning && (
                <div className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center text-white p-4">
                  <div className="text-2xl font-bold animate-pulse mb-2">Rotating...</div>
                  <div className="w-48 h-2 bg-slate-700 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-indigo-500 transition-all duration-1000 ease-linear"
                      style={{ width: `${scanProgress}%` }}
                    />
                  </div>
                  <p className="mt-2 text-sm text-center">Rotate product slowly</p>
                </div>
              )}
            </div>

            <div className="flex gap-4 mt-6">
              <button
                onClick={handleSingleSnap}
                disabled={is360Scanning || isAnalyzing}
                className="flex flex-col items-center gap-2 group"
              >
                <div className="w-16 h-16 rounded-full border-4 border-slate-300 flex items-center justify-center bg-white group-hover:border-indigo-500 transition-colors shadow-sm">
                   <div className="w-12 h-12 rounded-full bg-slate-200 group-hover:bg-indigo-500 transition-colors"></div>
                </div>
                <span className="text-xs font-medium text-slate-600">Snap Photo</span>
              </button>

              <button
                onClick={handleStart360Scan}
                disabled={is360Scanning || isAnalyzing}
                className="flex flex-col items-center gap-2 group"
              >
                <div className="w-16 h-16 rounded-full border-4 border-indigo-200 flex items-center justify-center bg-white group-hover:border-indigo-500 transition-colors shadow-md">
                   <div className="w-12 h-12 rounded-full bg-indigo-100 group-hover:bg-indigo-600 flex items-center justify-center text-xl transition-colors">
                     🔄
                   </div>
                </div>
                <span className="text-xs font-medium text-indigo-700 font-bold">360° Scan</span>
              </button>
            </div>
            <p className="mt-4 text-xs text-slate-400 text-center max-w-xs">
              Use <span className="font-bold">360° Scan</span> to analyze multiple sides of the product automatically.
            </p>
          </div>
        )}

        {activeTab === 'UPLOAD' && (
          <div className="text-center w-full animate-fade-in-up">
            <label className="flex flex-col items-center justify-center w-full h-64 border-2 border-slate-300 border-dashed rounded-3xl cursor-pointer bg-white hover:bg-slate-50 transition-colors">
              <div className="flex flex-col items-center justify-center pt-5 pb-6">
                <svg xmlns="http://www.w3.org/2000/svg" className="w-12 h-12 text-slate-400 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                </svg>
                <p className="mb-2 text-sm text-slate-500"><span className="font-semibold">Click to upload</span> or drag and drop</p>
                <p className="text-xs text-slate-400">PNG, JPG or GIF (MAX. 10MB)</p>
              </div>
              <input 
                type="file" 
                ref={fileInputRef}
                className="hidden" 
                accept="image/*" 
                onChange={handleFileChange} 
              />
            </label>
          </div>
        )}

        {(activeTab === 'BARCODE' || activeTab === 'FSSAI' || activeTab === 'LINK') && (
          <form onSubmit={handleTextSubmit} className="w-full max-w-md animate-fade-in-up">
            <label className="block text-sm font-medium text-slate-700 mb-2">
              {activeTab === 'BARCODE' ? 'Enter Barcode / QR Content' : activeTab === 'FSSAI' ? 'Enter FSSAI License No.' : 'Paste Product Link'}
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder={activeTab === 'BARCODE' ? 'e.g., 8901234567890' : activeTab === 'FSSAI' ? 'e.g., 100123456789' : 'https://amazon...'}
                className="flex-1 block w-full rounded-xl border-slate-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-4 border"
                required
              />
              <button
                type="submit"
                disabled={isAnalyzing}
                className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-xl shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
              >
                {isAnalyzing ? '...' : 'Analyze'}
              </button>
            </div>
            {activeTab === 'LINK' && <p className="mt-2 text-xs text-slate-500">We will extract product details and compare prices.</p>}
          </form>
        )}
      </div>

      {isAnalyzing && (
        <div className="absolute inset-0 bg-white/90 backdrop-blur-sm flex flex-col items-center justify-center z-20 rounded-3xl">
          <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-indigo-600 mb-4"></div>
          <p className="text-lg font-bold text-indigo-900 animate-pulse">Analyzing Product Safety...</p>
          <p className="text-sm text-indigo-600 mt-2">Checking ingredients, dates & authenticity</p>
        </div>
      )}
    </div>
  );
};

export default Scanner;
