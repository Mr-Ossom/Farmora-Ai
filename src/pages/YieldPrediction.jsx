import { useState } from 'react';
import { motion } from 'framer-motion';
import { Calculator, Sprout, Loader2, Target, DollarSign, TrendingUp } from 'lucide-react';
import { GlassCard } from '../components/ui/GlassCard';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { PageTransition } from '../components/ui/PageTransition';
import { aiService } from '../services/aiService';
import { firestoreService } from '../services/firestoreService';
import { useAuth } from '../contexts/AuthContext';
import { toast } from 'react-hot-toast';

export function YieldPrediction() {
  const { currentUser } = useAuth();
  const [isPredicting, setIsPredicting] = useState(false);
  const [prediction, setPrediction] = useState(null);
  const [formData, setFormData] = useState({
    cropType: 'Maize',
    landSize: '',
    plantingDate: '',
    seedVariety: 'Hybrid A1',
    fertilizerAmount: '',
  });

  const handleChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handlePredict = async (e) => {
    e.preventDefault();
    if (!formData.landSize || !formData.plantingDate || !formData.fertilizerAmount) {
      toast.error('Please fill in all fields.');
      return;
    }
    setIsPredicting(true);
    setPrediction(null);
    try {
      const result = await aiService.predictYield(formData);
      setPrediction(result);
    } catch (err) {
      toast.error(err.message?.includes('API key')
        ? 'Add VITE_GEMINI_API_KEY to your .env file to enable AI predictions.'
        : 'Prediction failed. Please try again.');
    } finally {
      setIsPredicting(false);
    }
  };

  const saveToLogbook = async () => {
    if (!prediction || !currentUser) return;
    try {
      await firestoreService.createDocument('yield_predictions', {
        uid: currentUser.uid,
        ...formData,
        ...prediction,
      });
      
      await firestoreService.createDocument('logbook', {
        uid: currentUser.uid,
        date: new Date().toISOString().slice(0, 10),
        activity: 'Yield Prediction',
        crop: formData.cropType,
        block: 'N/A',
        cost: 'N/A',
        status: 'Completed',
        notes: `Predicted Harvest: ${prediction.harvest}, Revenue: ${prediction.revenue}`,
      });

      toast.success('Saved to logbook!');
    } catch {
      toast.error('Failed to save.');
    }
  };

  const riskColor = { Low: 'text-emerald-400', Medium: 'text-amber-400', High: 'text-red-400' };

  return (
    <PageTransition className="space-y-6 pb-20 max-w-6xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">AI Yield Prediction</h1>
        <p className="text-white/60">Input your farm variables to generate AI-powered harvest and revenue projections.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <GlassCard className="p-8">
          <div className="flex items-center gap-3 mb-8 border-b border-white/10 pb-4">
            <div className="p-2 bg-brand-500/10 rounded-xl"><Calculator className="text-brand-500" size={24} /></div>
            <h2 className="text-xl font-bold">Simulation Parameters</h2>
          </div>

          <form onSubmit={handlePredict} className="space-y-5">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-medium text-white/70">Crop Type</label>
                <select name="cropType" value={formData.cropType} onChange={handleChange} className="w-full h-12 bg-white/5 border border-white/10 rounded-xl px-4 text-white focus:outline-none focus:border-brand-500/50 appearance-none">
                  {['Maize', 'Cassava', 'Rice', 'Tomato', 'Cocoa', 'Pepper'].map(c => <option key={c} className="bg-black">{c}</option>)}
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium text-white/70">Land Size (Hectares)</label>
                <Input type="number" name="landSize" value={formData.landSize} onChange={handleChange} placeholder="e.g. 5" min="0.1" step="0.1" required />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-medium text-white/70">Planting Date</label>
                <Input type="date" name="plantingDate" value={formData.plantingDate} onChange={handleChange} required />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium text-white/70">Seed Variety</label>
                <select name="seedVariety" value={formData.seedVariety} onChange={handleChange} className="w-full h-12 bg-white/5 border border-white/10 rounded-xl px-4 text-white focus:outline-none focus:border-brand-500/50 appearance-none">
                  {['Hybrid A1', 'Drought Resistant V2', 'Local Standard', 'WEMA DTMA'].map(v => <option key={v} className="bg-black">{v}</option>)}
                </select>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-white/70">Fertilizer Application (kg/ha)</label>
              <Input type="number" name="fertilizerAmount" value={formData.fertilizerAmount} onChange={handleChange} placeholder="e.g. 200" min="0" required />
            </div>

            <Button type="submit" className="w-full mt-4" size="lg" disabled={isPredicting}>
              {isPredicting ? <><Loader2 className="animate-spin mr-2" size={20} /> Running Simulation...</> : 'Generate AI Projection'}
            </Button>
          </form>
        </GlassCard>

        <div>
          {prediction ? (
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="h-full">
              <GlassCard className="h-full flex flex-col justify-center border-brand-500/30 neon-border p-8 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-brand-500/10 rounded-bl-full pointer-events-none" />
                <h3 className="text-xl font-bold mb-8 text-center">AI Projection Results</h3>

                <div className="grid grid-cols-2 gap-6 mb-8">
                  <div className="bg-white/5 rounded-2xl p-6 border border-white/10 text-center">
                    <Target className="text-brand-400 mx-auto mb-2" size={32} />
                    <p className="text-white/60 text-sm mb-1">Expected Harvest</p>
                    <p className="text-3xl font-bold">{prediction.harvest}</p>
                  </div>
                  <div className="bg-white/5 rounded-2xl p-6 border border-white/10 text-center">
                    <DollarSign className="text-emerald-400 mx-auto mb-2" size={32} />
                    <p className="text-white/60 text-sm mb-1">Proj. Revenue</p>
                    <p className="text-3xl font-bold">{prediction.revenue}</p>
                  </div>
                </div>

                <div className="space-y-4">
                  {[
                    { label: 'Estimated Harvest Date', value: prediction.harvestDate },
                    { label: 'AI Confidence Score', value: prediction.accuracy, className: 'text-brand-400' },
                    { label: 'Climate Risk Factor', value: prediction.risk, className: riskColor[prediction.risk] || 'text-white' },
                  ].map(({ label, value, className }) => (
                    <div key={label} className="flex justify-between items-center pb-4 border-b border-white/10">
                      <span className="text-white/60">{label}</span>
                      <span className={`font-medium ${className || 'text-white'}`}>{value}</span>
                    </div>
                  ))}
                </div>

                <Button variant="outline" className="w-full mt-8 gap-2" onClick={saveToLogbook}>
                  <TrendingUp size={18} /> Save to Logbook
                </Button>
              </GlassCard>
            </motion.div>
          ) : (
            <GlassCard className="h-full flex flex-col items-center justify-center p-12 text-center opacity-50 border-dashed border-white/20">
              <Sprout className="text-white/30 mb-4" size={64} />
              <h3 className="text-xl font-medium mb-2">Awaiting Parameters</h3>
              <p className="text-sm text-white/60">Fill out the form and run the simulation to see your AI-generated yield prediction.</p>
            </GlassCard>
          )}
        </div>
      </div>
    </PageTransition>
  );
}
