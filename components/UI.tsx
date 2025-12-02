import React, { useRef } from 'react';
import { ImagePlus, X, Maximize2, Minimize2 } from 'lucide-react';
import { TreeContextType } from '../types';

interface UIProps {
  context: TreeContextType;
}

export const UI: React.FC<UIProps> = ({ context }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { mode, setMode, setPendingPhotoUrl, treeState, setTreeState } = context;

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        setPendingPhotoUrl(result);
        
        // Auto-assemble if dispersed so they can place it
        if (treeState === 'dispersed') {
            setTreeState('assembled');
        }
        setMode('placing');
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCancel = () => {
    setPendingPhotoUrl(null);
    setMode('viewing');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="absolute inset-0 pointer-events-none flex flex-col justify-between z-10 font-sans">
      
      {/* Header */}
      <header className="p-8 flex justify-between items-start pointer-events-auto select-none">
        <div className="text-arix-gold mix-blend-difference">
          <h1 className="font-display text-4xl md:text-5xl tracking-widest font-bold">KEKE</h1>
          <p className="font-serif italic text-arix-gold-light opacity-90 text-xs md:text-sm tracking-[0.3em] mt-1 pl-1">
            SIGNATURE HOLIDAY
          </p>
        </div>
      </header>

      {/* Center Action Overlay */}
      {mode === 'placing' && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none px-4">
          <div className="bg-arix-emerald-dark/95 backdrop-blur-md p-6 md:p-8 border border-arix-gold/40 shadow-2xl shadow-black/50 rounded-sm text-center pointer-events-auto animate-in fade-in zoom-in-95 duration-300 max-w-sm w-full">
            <p className="font-display text-arix-gold text-xl md:text-2xl mb-2 tracking-wide">
              HANG YOUR MEMORY
            </p>
            <div className="h-px w-16 bg-arix-gold/50 mx-auto mb-4"></div>
            <p className="font-serif italic text-white/70 text-base md:text-lg mb-8 mx-auto">
              Select a spot on the tree to place your moment.
            </p>
            
            <button 
              onClick={handleCancel}
              className="group flex items-center justify-center gap-2 mx-auto px-6 py-3 border border-white/10 hover:border-arix-gold hover:bg-arix-gold/10 text-white/60 hover:text-arix-gold transition-all rounded-full text-xs uppercase tracking-widest"
            >
              <X size={14} className="group-hover:rotate-90 transition-transform" /> Cancel
            </button>
          </div>
        </div>
      )}

      {/* Footer Nav - Mobile Optimized */}
      <footer className="pointer-events-auto w-full bg-arix-emerald-dark/80 backdrop-blur-xl border-t border-arix-gold/20 pb-safe">
        <div className="flex justify-around items-center max-w-3xl mx-auto px-4 py-4 md:py-6">
          
          {/* Disperse Button */}
          <button 
             onClick={() => setTreeState('dispersed')}
             className={`flex flex-col items-center gap-1 md:gap-2 px-4 py-2 rounded-lg transition-all duration-300 ${
               treeState === 'dispersed' 
                 ? 'text-arix-gold scale-105' 
                 : 'text-white/40 hover:text-white'
             }`}
          >
            <div className={`p-2 rounded-full transition-all ${treeState === 'dispersed' ? 'bg-arix-gold/10' : ''}`}>
               <Maximize2 size={24} strokeWidth={1.5} />
            </div>
            <span className="text-[10px] uppercase tracking-widest font-bold hidden md:block">Disperse</span>
          </button>

          {/* Upload Button (Center) */}
          <input 
            type="file" 
            ref={fileInputRef}
            onChange={handleFileChange}
            accept="image/*"
            className="hidden" 
          />
          
          <button 
            onClick={() => fileInputRef.current?.click()}
            className="group relative -mt-8 md:-mt-12 bg-arix-emerald-dark border-2 border-arix-gold rounded-full w-16 h-16 md:w-20 md:h-20 flex items-center justify-center shadow-[0_0_30px_rgba(212,175,55,0.3)] hover:shadow-[0_0_50px_rgba(212,175,55,0.5)] transition-all duration-300"
          >
             <div className="absolute inset-0 rounded-full bg-arix-gold opacity-10 group-hover:opacity-20 transition-opacity"></div>
             <ImagePlus className="text-arix-gold w-6 h-6 md:w-8 md:h-8 group-hover:scale-110 transition-transform" />
          </button>

          {/* Assemble Button */}
          <button 
             onClick={() => setTreeState('assembled')}
             className={`flex flex-col items-center gap-1 md:gap-2 px-4 py-2 rounded-lg transition-all duration-300 ${
               treeState === 'assembled' 
                 ? 'text-arix-gold scale-105' 
                 : 'text-white/40 hover:text-white'
             }`}
          >
            <div className={`p-2 rounded-full transition-all ${treeState === 'assembled' ? 'bg-arix-gold/10' : ''}`}>
               <Minimize2 size={24} strokeWidth={1.5} />
            </div>
            <span className="text-[10px] uppercase tracking-widest font-bold hidden md:block">Assemble</span>
          </button>

        </div>
      </footer>

      <div className="absolute inset-0 pointer-events-none opacity-[0.04] mix-blend-overlay bg-[url('https://grainy-gradients.vercel.app/noise.svg')]"></div>
    </div>
  );
};