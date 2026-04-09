import React, { useState, useRef, useEffect } from 'react';
import { UploadCloud, FileImage, ScanLine, Loader2, CheckCircle2, X } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

export default function OCRScanner({ isOpen, onClose, onScanComplete }) {
  const { t } = useLanguage();
  const [isDragging, setIsDragging] = useState(false);
  const [file, setFile] = useState(null);
  const [scanningState, setScanningState] = useState('idle'); // idle | scanning | processing | success
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!isOpen) {
      setFile(null);
      setScanningState('idle');
      setProgress(0);
    }
  }, [isOpen]);

  // Handle Drag & Drop
  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };
  const handleDragLeave = () => {
    setIsDragging(false);
  };
  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileInput = (e) => {
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const handleFile = (uploadedFile) => {
    setFile(uploadedFile);
    startScanning();
  };

  const startScanning = () => {
    setScanningState('scanning');
    
    // Simulate File Upload and OCR Scanning
    let currentProgress = 0;
    const interval = setInterval(() => {
      currentProgress += Math.random() * 15;
      if (currentProgress > 60 && currentProgress < 70) {
        setScanningState('processing');
      }
      
      if (currentProgress >= 100) {
        clearInterval(interval);
        setProgress(100);
        setScanningState('success');
        
        // Output mock data after success delay
        setTimeout(() => {
          onScanComplete({
            supplier: 'TechCorp International',
            expectedDate: new Date(Date.now() + 5 * 86400000).toISOString().split('T')[0],
            items: [
              { sku: 'OCR-101', name: 'Server AI Processors', qty: 3, unitCost: 1500 },
              { sku: 'MEM-256', name: '256GB ECC Memory', qty: 6, unitCost: 400 },
              { sku: 'NET-10G', name: '10G Network Switch', qty: 1, unitCost: 1200 }
            ]
          });
          onClose();
        }, 1500);
      } else {
        setProgress(currentProgress);
      }
    }, 400);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in" 
      onClick={scanningState === 'idle' ? onClose : undefined} // Prevent closing while scanning
    >
      <div className="bg-card border border-border rounded-2xl shadow-2xl w-full max-w-lg flex flex-col relative overflow-hidden" onClick={e => e.stopPropagation()}>
        
        {/* Header */}
        <div className="p-4 border-b border-border flex justify-between items-center bg-gradient-to-r from-blue-500/10 to-indigo-500/10">
          <div className="flex items-center gap-2">
             <div className="p-1.5 bg-indigo-500/20 rounded-md text-indigo-600">
                <ScanLine className="w-5 h-5" />
             </div>
             <h2 className="font-bold text-lg text-foreground">{t('ocr.title') || 'AI Receipt Scanner'}</h2>
          </div>
          {scanningState === 'idle' && (
            <button type="button" onClick={onClose} className="text-muted-foreground p-1 hover:bg-secondary rounded">
              <X size={20}/>
            </button>
          )}
        </div>

        {/* Content */}
        <div className="p-8">
          {scanningState === 'idle' ? (
            <div 
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              className={`border-2 border-dashed rounded-2xl p-10 flex flex-col items-center justify-center text-center transition-all cursor-pointer ${
                isDragging ? 'border-indigo-500 bg-indigo-500/10 scale-102' : 'border-border hover:border-indigo-400 hover:bg-indigo-500/5'
              }`}
            >
              <input 
                type="file" 
                accept="image/*,.pdf" 
                className="hidden" 
                id="file-upload" 
                onChange={handleFileInput}
              />
              <label htmlFor="file-upload" className="flex flex-col items-center cursor-pointer w-full h-full">
                <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mb-4 text-indigo-500 shadow-sm">
                  <UploadCloud className="w-8 h-8" />
                </div>
                <h3 className="font-bold text-lg text-foreground mb-1">{t('ocr.dragDrop') || 'Drag & drop invoice here'}</h3>
                <p className="text-sm text-muted-foreground mb-4">{t('ocr.formats') || 'Supports JPG, PNG and PDF'}</p>
                <div className="px-5 py-2 bg-indigo-500 text-white rounded-lg font-semibold hover:bg-indigo-600 transition-colors shadow-sm">
                  {t('ocr.browse') || 'Browse Files'}
                </div>
              </label>
            </div>
          ) : (
            <div className="flex flex-col items-center text-center py-6">
              
              {/* Scanning Visualizer */}
              <div className="relative w-40 h-52 bg-secondary rounded-lg border border-border shadow-inner overflow-hidden flex items-center justify-center mb-6">
                 {file ? <FileImage className="w-16 h-16 text-muted-foreground/30" /> : <ScanLine className="w-12 h-12 text-muted-foreground/30" />}
                 
                 {/* Laser effect */}
                 {(scanningState === 'scanning' || scanningState === 'processing') && (
                   <div 
                     className="absolute left-0 right-0 h-0.5 bg-indigo-500 shadow-[0_0_8px_2px_rgba(99,102,241,0.6)] z-10"
                     style={{
                       top: `${Math.min(progress, 100)}%`,
                       transition: 'top 0.4s ease-out'
                     }}
                   />
                 )}
                 
                 {/* Success Overlay */}
                 {scanningState === 'success' && (
                    <div className="absolute inset-0 bg-emerald-500/20 flex flex-col items-center justify-center backdrop-blur-sm animate-in zoom-in">
                       <CheckCircle2 className="w-12 h-12 text-emerald-500" />
                    </div>
                 )}
              </div>

              {/* Status Text & Progress */}
              <div className="w-full max-w-xs space-y-3">
                 <h3 className="font-bold text-lg text-foreground flex items-center justify-center gap-2">
                   {scanningState === 'scanning' && <><Loader2 className="w-5 h-5 animate-spin text-indigo-500" /> {t('ocr.scanning') || 'Scanning document...'}</>}
                   {scanningState === 'processing' && <><Loader2 className="w-5 h-5 animate-spin text-indigo-500" /> {t('ocr.extracting') || 'Extracting AI data...'}</>}
                   {scanningState === 'success' && <span className="text-emerald-500">{t('ocr.success') || 'Data extracted successfully!'}</span>}
                 </h3>
                 
                 <div className="h-2 w-full bg-secondary rounded-full overflow-hidden">
                    <div 
                      className={`h-full transition-all duration-300 ease-out ${scanningState === 'success' ? 'bg-emerald-500' : 'bg-indigo-500'}`}
                      style={{ width: `${Math.min(progress, 100)}%` }}
                    />
                 </div>
                 
                 <p className="text-xs text-muted-foreground font-mono">
                   {scanningState !== 'success' ? `${Math.floor(progress)}%` : '100%'}
                 </p>
              </div>

            </div>
          )}
        </div>
        
      </div>
    </div>
  );
}
