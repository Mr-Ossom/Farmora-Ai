import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { TrendingUp, TrendingDown, DollarSign, BarChart2, Loader2, RefreshCw } from 'lucide-react';
import { GlassCard } from '../components/ui/GlassCard';
import { PageTransition } from '../components/ui/PageTransition';
import { marketService } from '../services/marketService';
import { aiService } from '../services/aiService';
import { toast } from 'react-hot-toast';

export function MarketPrice() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [insights, setInsights] = useState([]);
  const [loadingInsights, setLoadingInsights] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const result = await marketService.getLiveMarketData();
      setData(result);
      setLastUpdated(new Date().toLocaleTimeString());
      
      // Fetch dynamic insights
      setLoadingInsights(true);
      try {
        const aiInsights = await aiService.getMarketInsights(result);
        setInsights(aiInsights);
      } catch (err) {
        console.error("Failed to generate AI insights:", err);
        // Fallback
        setInsights([
          { action: 'Hold', title: 'Awaiting AI Analysis', description: 'Ensure your VITE_GEMINI_API_KEY is configured to receive dynamic market insights.' }
        ]);
      } finally {
        setLoadingInsights(false);
      }
      
    } catch {
      toast.error('Failed to fetch market data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 60000);
    return () => clearInterval(interval);
  }, [fetchData]);

  return (
    <PageTransition className="space-y-6 pb-20">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Market Intelligence</h1>
          <p className="text-white/60">Live commodity prices with AI-driven market forecasts.</p>
        </div>
        <div className="flex items-center gap-3">
          {lastUpdated && <span className="text-xs text-white/40">Updated: {lastUpdated}</span>}
          <button onClick={fetchData} disabled={loading} className="flex items-center gap-2 px-3 py-2 rounded-xl border border-white/10 bg-white/5 text-sm text-white/70 hover:text-white hover:bg-white/10 transition-colors disabled:opacity-50">
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} /> Refresh
          </button>
        </div>
      </div>

      {loading && !data ? (
        <div className="flex items-center justify-center h-64">
          <div className="flex flex-col items-center gap-4">
            <Loader2 className="w-10 h-10 text-brand-500 animate-spin" />
            <p className="text-white/50">Fetching live market prices...</p>
          </div>
        </div>
      ) : data ? (
        <>
          {/* Commodity Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {data.commodities.map((item, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}>
                <GlassCard hoverEffect className="p-5">
                  <div className="flex justify-between items-start mb-4">
                    <div className="p-2 bg-white/5 rounded-xl">
                      <DollarSign size={20} className={item.color} />
                    </div>
                    <div className={`flex items-center gap-1 text-sm font-medium ${item.trend === 'up' ? 'text-brand-400' : 'text-red-400'}`}>
                      {item.trend === 'up' ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
                      {item.change}
                    </div>
                  </div>
                  <p className="text-white/60 text-sm">{item.name}</p>
                  <h3 className="text-2xl font-bold">${item.price}<span className="text-sm font-normal text-white/40">/{item.unit}</span></h3>
                </GlassCard>
              </motion.div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Chart */}
            <GlassCard className="lg:col-span-2 h-[420px] flex flex-col">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-bold">6-Month Price Trends</h3>
                <div className="flex gap-4 text-xs">
                  <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-brand-500 inline-block" /> Maize</span>
                  <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-blue-500 inline-block" /> Cassava</span>
                  <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-red-500 inline-block" /> Tomato</span>
                </div>
              </div>
              <div className="flex-1 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={data.historicalData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                    <XAxis dataKey="month" stroke="rgba(255,255,255,0.3)" axisLine={false} tickLine={false} />
                    <YAxis stroke="rgba(255,255,255,0.3)" axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={{ backgroundColor: 'rgba(0,0,0,0.9)', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '12px' }} />
                    <Line type="monotone" dataKey="maize" name="Maize" stroke="#10c868" strokeWidth={3} dot={false} />
                    <Line type="monotone" dataKey="cassava" name="Cassava" stroke="#3b82f6" strokeWidth={3} dot={false} />
                    <Line type="monotone" dataKey="tomato" name="Tomato" stroke="#ef4444" strokeWidth={3} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </GlassCard>

            {/* AI Insights */}
            <div className="space-y-4">
              <GlassCard>
                <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                  <BarChart2 className="text-brand-500" size={20} /> AI Market Insights
                </h3>
                {loadingInsights ? (
                  <div className="py-8 text-center flex flex-col items-center">
                    <Loader2 className="animate-spin text-brand-500 mb-2" size={24} />
                    <p className="text-sm text-white/50">Analyzing market trends...</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {insights.map((insight, idx) => {
                      const colorClass = insight.action === 'Buy' || insight.action === 'Hold' ? 'text-brand-400' : insight.action === 'Sell' ? 'text-amber-400' : 'text-blue-400';
                      const bgClass = insight.action === 'Buy' || insight.action === 'Hold' ? 'bg-brand-500/10 border-brand-500/30' : insight.action === 'Sell' ? 'bg-amber-500/10 border-amber-500/30' : 'bg-blue-500/10 border-blue-500/30';
                      return (
                        <div key={idx} className={`p-4 border rounded-xl ${bgClass}`}>
                          <h4 className={`font-bold mb-2 ${colorClass}`}>{insight.title}</h4>
                          <p className="text-sm text-white/70">{insight.description}</p>
                        </div>
                      )
                    })}
                  </div>
                )}
              </GlassCard>
            </div>
          </div>
        </>
      ) : null}
    </PageTransition>
  );
}
