import { useState, useRef, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { UploadCloud, FileImage, ShieldAlert, CheckCircle2, ChevronRight, Loader2, X, ImagePlus } from 'lucide-react';
import { GlassCard } from '../components/ui/GlassCard';
import { Button } from '../components/ui/Button';
import { PageTransition } from '../components/ui/PageTransition';
import { aiService } from '../services/aiService';

import { firestoreService } from '../services/firestoreService';
import { useAuth } from '../contexts/AuthContext';
import { toast } from 'react-hot-toast';

export function CropDisease() {
  const { currentUser } = useAuth();
  const fileInputRef = useRef(null);

  const [isScanning, setIsScanning] = useState(false);
  const [result, setResult] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  
  const [recentScans, setRecentScans] = useState([]);
  const [loadingScans, setLoadingScans] = useState(true);

  const fetchRecentScans = useCallback(async () => {
    if (!currentUser) return;
    try {
      setLoadingScans(true);
      const data = await firestoreService.getUserDocuments('disease_scans', currentUser.uid, 'createdAt', 'desc');
      
      const formatted = data.map(scan => {
        const date = new Date(scan.createdAt);
        const isToday = new Date().toDateString() === date.toDateString();
        
        let status = 'warn';
        if (scan.disease === 'Healthy') status = 'safe';
        else if (scan.urgency === 'Critical' || scan.urgency === 'High') status = 'danger';

        return {
          id: scan.id,
          name: scan.fileName || 'Unknown Crop',
          result: scan.disease,
          date: isToday ? date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : date.toLocaleDateString(),
          status
        };
      });
      setRecentScans(formatted);
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingScans(false);
    }
  }, [currentUser]);

  useEffect(() => {
    fetchRecentScans();
  }, [fetchRecentScans]);

  const processFile = (file) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image file (JPG, PNG, WebP)');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error('File size must be under 5MB');
      return;
    }
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    setResult(null);
  };

  const handleFileChange = (e) => {
    processFile(e.target.files[0]);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    processFile(e.dataTransfer.files[0]);
  };

  const handleScan = async () => {
    if (!selectedFile) return;
    setIsScanning(true);
    setResult(null);

    try {
      // Convert image to base64 for Gemini vision
      const base64 = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result.split(',')[1]);
        reader.onerror = reject;
        reader.readAsDataURL(selectedFile);
      });

      const diagnosis = await aiService.detectDisease({
        base64,
        mimeType: selectedFile.type,
      });

      setResult(diagnosis);

      // Save to Firestore if user is logged in
      if (currentUser) {
        await firestoreService.createDocument('disease_scans', {
          uid: currentUser.uid,
          fileName: selectedFile.name,
          ...diagnosis,
        });
        fetchRecentScans(); // Refresh list
      }
    } catch (error) {
      console.error('Disease detection error:', error);
      toast.error(error.message?.includes('API key') 
        ? 'Gemini API key not configured. Please add VITE_GEMINI_API_KEY to your .env file.' 
        : 'Failed to analyze image. Please try again.');
    } finally {
      setIsScanning(false);
    }
  };

  const clearSelection = () => {
    setSelectedFile(null);
    setPreviewUrl(null);
    setResult(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const urgencyColor = {
    Low: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
    Medium: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
    High: 'text-orange-400 bg-orange-500/10 border-orange-500/20',
    Critical: 'text-red-400 bg-red-500/10 border-red-500/20',
  };

  return (
    <PageTransition className="space-y-6 pb-20 max-w-6xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">AI Crop Disease Detector</h1>
        <p className="text-white/60">Upload a leaf or plant image for instant AI vision diagnosis and treatment plan.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <GlassCard className="p-8">
            {!result && !isScanning ? (
              <>
                {/* Drop Zone */}
                <div
                  className={`border-2 border-dashed rounded-3xl p-10 text-center transition-all cursor-pointer group relative ${
                    isDragging ? 'border-brand-500 bg-brand-500/5' : 'border-white/20 hover:bg-white/5 hover:border-white/30'
                  }`}
                  onClick={() => fileInputRef.current?.click()}
                  onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={handleDrop}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleFileChange}
                  />

                  {previewUrl ? (
                    <div className="relative">
                      <img src={previewUrl} alt="Preview" className="max-h-64 mx-auto rounded-2xl object-contain" />
                      <button
                        onClick={(e) => { e.stopPropagation(); clearSelection(); }}
                        className="absolute top-2 right-2 w-8 h-8 bg-black/60 hover:bg-red-500/80 rounded-full flex items-center justify-center transition-colors"
                      >
                        <X size={14} />
                      </button>
                      <p className="text-sm text-white/60 mt-3">{selectedFile?.name}</p>
                    </div>
                  ) : (
                    <>
                      <div className="w-20 h-20 rounded-full bg-brand-500/10 flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform">
                        <UploadCloud className="text-brand-500" size={40} />
                      </div>
                      <h3 className="text-xl font-bold mb-2">Drag & Drop Image</h3>
                      <p className="text-white/50 mb-6">Supports JPG, PNG, WebP (Max 5MB)</p>
                      <Button className="gap-2">
                        <ImagePlus size={18} /> Select Image
                      </Button>
                    </>
                  )}
                </div>

                {/* Scan Button (shows after file selected) */}
                {selectedFile && (
                  <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-6">
                    <Button onClick={handleScan} className="w-full gap-2" size="lg">
                      Run AI Diagnosis
                    </Button>
                  </motion.div>
                )}
              </>
            ) : isScanning ? (
              <div className="h-80 flex flex-col items-center justify-center space-y-6">
                <div className="relative">
                  <div className="w-24 h-24 border-4 border-brand-500/20 rounded-full" />
                  <div className="w-24 h-24 border-4 border-brand-500 rounded-full border-t-transparent animate-spin absolute inset-0" />
                  <Loader2 className="absolute inset-0 m-auto text-brand-500 animate-pulse" size={32} />
                </div>
                <h3 className="text-xl font-bold neon-glow">Analyzing Image...</h3>
                <p className="text-white/50">Running through Gemini Vision AI models</p>
              </div>
            ) : result ? (
              <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
                <div className="flex justify-between items-start mb-6">
                  <h3 className="text-xl font-bold text-brand-400">Analysis Complete</h3>
                  <Button variant="outline" size="sm" onClick={clearSelection}>Scan Another</Button>
                </div>

                {/* Image preview in results */}
                {previewUrl && (
                  <img src={previewUrl} alt="Scanned" className="w-full max-h-48 object-contain rounded-xl mb-6 opacity-80" />
                )}

                <div className={`rounded-2xl p-6 mb-6 border ${result.disease === 'Healthy' ? urgencyColor.Low : urgencyColor[result.urgency] || urgencyColor.Medium}`}>
                  <div className="flex items-center gap-3 mb-2">
                    {result.disease === 'Healthy'
                      ? <CheckCircle2 className="text-emerald-400" size={22} />
                      : <ShieldAlert size={22} />
                    }
                    <h4 className="text-lg font-bold">{result.disease}</h4>
                  </div>
                  <div className="flex gap-4 text-sm">
                    <span className="text-white/60">Confidence: <span className="font-bold text-white">{result.confidence}%</span></span>
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium border ${urgencyColor[result.urgency] || urgencyColor.Medium}`}>
                      {result.urgency} Urgency
                    </span>
                  </div>
                </div>

                <div className="space-y-3">
                  <h4 className="font-bold">Treatment Recommendation</h4>
                  <div className="bg-white/5 rounded-xl p-4 text-white/80 leading-relaxed border border-white/10">
                    {result.recommendation}
                  </div>
                </div>
              </motion.div>
            ) : null}
          </GlassCard>
        </div>

        {/* Sidebar - Recent Scans */}
        <div>
          <GlassCard>
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
              <FileImage size={20} className="text-brand-500" />
              Recent Scans
            </h3>
            <div className="space-y-3">
              {loadingScans ? (
                <div className="py-4 text-center">
                  <Loader2 className="animate-spin mx-auto text-brand-500 mb-2" size={20} />
                  <p className="text-xs text-white/50">Loading history...</p>
                </div>
              ) : recentScans.length === 0 ? (
                <p className="text-sm text-white/40 text-center py-4">No recent scans found.</p>
              ) : (
                recentScans.slice(0, 5).map((item, i) => (
                  <div key={item.id || i} className="p-3 rounded-xl bg-white/5 border border-white/10 flex items-center justify-between hover:bg-white/10 transition-colors cursor-pointer">
                    <div className="flex items-center gap-3 overflow-hidden">
                      <div className="w-10 h-10 rounded-lg bg-brand-500/10 flex items-center justify-center shrink-0">
                        <FileImage size={16} className="text-brand-500/70" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium truncate" title={item.name}>{item.name}</p>
                        <p className="text-xs text-white/50 truncate" title={`${item.result} • ${item.date}`}>{item.result} • {item.date}</p>
                      </div>
                    </div>
                    <div className="shrink-0 pl-2">
                      {item.status === 'safe'
                        ? <CheckCircle2 size={16} className="text-emerald-400" />
                        : <ShieldAlert size={16} className={item.status === 'warn' ? 'text-amber-400' : 'text-red-400'} />
                      }
                    </div>
                  </div>
                ))
              )}
            </div>
            <Button variant="ghost" className="w-full mt-4 text-sm gap-1">View All History <ChevronRight size={16} /></Button>
          </GlassCard>

          {/* Info Card */}
          <GlassCard className="mt-4">
            <h3 className="text-sm font-bold text-white/70 mb-3">How it works</h3>
            <ol className="space-y-2 text-sm text-white/60">
              <li className="flex gap-2"><span className="text-brand-500 font-bold">1.</span> Upload a clear photo of the affected plant part</li>
              <li className="flex gap-2"><span className="text-brand-500 font-bold">2.</span> Our Gemini Vision AI analyzes the image</li>
              <li className="flex gap-2"><span className="text-brand-500 font-bold">3.</span> Receive instant diagnosis and treatment plan</li>
            </ol>
          </GlassCard>
        </div>
      </div>
    </PageTransition>
  );
}
