import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar
} from 'recharts';
import { Sprout, CloudRain, ShieldCheck, TrendingUp, AlertTriangle, Loader2 } from 'lucide-react';
import { GlassCard } from '../components/ui/GlassCard';
import { PageTransition } from '../components/ui/PageTransition';
import { useAuth } from '../contexts/AuthContext';
import { firestoreService } from '../services/firestoreService';
import { weatherService } from '../services/weatherService';
import { aiService } from '../services/aiService';

export function Dashboard() {
  const { currentUser, userData } = useAuth();
  const [loading, setLoading] = useState(true);
  
  // Real data state
  const [logbook, setLogbook] = useState([]);
  const [farms, setFarms] = useState([]);
  const [yieldData, setYieldData] = useState([]);
  const [cropHealthData, setCropHealthData] = useState([]);
  const [weatherAlerts, setWeatherAlerts] = useState(0);
  const [recommendations, setRecommendations] = useState([]);

  const firstName = userData?.fullName?.split(' ')[0]
    || currentUser?.displayName?.split(' ')[0]
    || 'Farmer';

  const today = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });

  useEffect(() => {
    const fetchDashboardData = async () => {
      if (!currentUser) return;
      setLoading(true);
      try {
        // Fetch all data
        const [logs, predictions, diseases, userFarms] = await Promise.all([
          firestoreService.getUserDocuments('logbook', currentUser.uid),
          firestoreService.getUserDocuments('yield_predictions', currentUser.uid),
          firestoreService.getUserDocuments('disease_scans', currentUser.uid),
          firestoreService.getUserDocuments('farms', currentUser.uid, null)
        ]);
        
        setLogbook(logs);
        setFarms(userFarms);

        // Process Yield Data for Chart
        let processedYields = [];
        if (predictions.length > 0) {
          // Group by crop type
          const cropMap = {};
          predictions.forEach(p => {
            const crop = p.cropType;
            // Extract numeric value from "12.5 Tons" etc.
            const valMatch = p.harvest.match(/[\d.]+/);
            const val = valMatch ? parseFloat(valMatch[0]) : 0;
            if (!cropMap[crop]) cropMap[crop] = 0;
            cropMap[crop] += val;
          });
          processedYields = Object.keys(cropMap).map(k => ({ name: k, value: cropMap[k] }));
        } else {
          processedYields = [
            { name: 'Jan', value: 0 }, { name: 'Feb', value: 0 }, { name: 'Mar', value: 0 }
          ];
        }
        setYieldData(processedYields);

        // Process Crop Health Data
        let processedHealth = [];
        if (diseases.length > 0) {
          // Calculate health score per crop based on recent scans
          const healthMap = {};
          const countMap = {};
          diseases.forEach(d => {
            const crop = d.fileName ? d.fileName.split('.')[0] : 'Crop'; // basic extract
            if (!healthMap[crop]) { healthMap[crop] = 0; countMap[crop] = 0; }
            
            let score = 100;
            if (d.disease !== 'Healthy') {
              if (d.urgency === 'Critical') score = 30;
              else if (d.urgency === 'High') score = 50;
              else if (d.urgency === 'Medium') score = 70;
              else score = 85;
            }
            healthMap[crop] += score;
            countMap[crop] += 1;
          });
          
          processedHealth = Object.keys(healthMap).map(k => ({
            name: k.length > 8 ? k.substring(0, 8) + '...' : k,
            health: Math.round(healthMap[k] / countMap[k])
          }));
        } else {
          processedHealth = [{ name: 'No Data', health: 0 }];
        }
        setCropHealthData(processedHealth);

        // Fetch Weather
        let weatherInfo = null;
        try {
          weatherInfo = await weatherService.getLiveWeather(6.5244, 3.3792); // Default to Lagos for now, or user location
          const maxRain = Math.max(...weatherInfo.forecast.map(f => f.amount));
          if (maxRain > 15) setWeatherAlerts(1);
          if (weatherInfo.current.windSpeed > 30) setWeatherAlerts(prev => prev + 1);
        } catch (e) {
          console.error("Weather fetch failed:", e);
        }

        // Generate AI Recommendations
        try {
          const farmState = {
            weather: weatherInfo,
            recentDiseases: diseases.slice(0, 3),
            yieldPredictions: predictions.slice(0, 3)
          };
          const aiRecs = await aiService.getDashboardRecommendations(farmState);
          setRecommendations(aiRecs);
        } catch (e) {
          console.error("AI recommendation failed:", e);
          // Fallback
          setRecommendations([
            { type: 'general', title: 'System Online', description: 'Log farm activities to receive AI insights.' }
          ]);
        }

      } catch (err) {
        console.error("Error fetching dashboard data:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [currentUser]);

  const avgHealth = cropHealthData.length && cropHealthData[0].name !== 'No Data'
    ? Math.round(cropHealthData.reduce((acc, curr) => acc + curr.health, 0) / cropHealthData.length)
    : 0;

  // Only count explicit farms from Farm Manager
  const totalFarms = farms.length;

  return (
    <PageTransition className="space-y-6 pb-20">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Command Center</h1>
          <p className="text-white/60">Welcome back, <span className="text-brand-400 font-semibold">{firstName}</span>. {today} — Here's what's happening on your farms.</p>
        </div>
        <div className="glass px-4 py-2 rounded-full border-brand-500/30 flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-brand-500 animate-pulse" />
          <span className="text-sm font-medium text-brand-400">System Status: {loading ? 'Syncing...' : 'Optimal'}</span>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="flex flex-col items-center gap-4">
            <Loader2 className="w-10 h-10 text-brand-500 animate-spin" />
            <p className="text-white/50">Fetching live farm data...</p>
          </div>
        </div>
      ) : (
        <>
          {/* Stats Row */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { title: 'Total Farm Blocks', value: `${totalFarms || 0} Active`, icon: Sprout, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
              { title: 'Avg Crop Health', value: `${avgHealth}%`, icon: ShieldCheck, color: 'text-brand-400', bg: 'bg-brand-500/10' },
              { title: 'Yield Projections', value: `${yieldData.length} Saved`, icon: TrendingUp, color: 'text-blue-400', bg: 'bg-blue-500/10' },
              { title: 'Weather Alerts', value: `${weatherAlerts} Warnings`, icon: AlertTriangle, color: weatherAlerts > 0 ? 'text-amber-400' : 'text-white/40', bg: weatherAlerts > 0 ? 'bg-amber-500/10' : 'bg-white/5' },
            ].map((stat, i) => (
              <motion.div
                key={stat.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
              >
                <GlassCard hoverEffect className="flex items-center gap-4">
                  <div className={`w-14 h-14 rounded-2xl ${stat.bg} flex items-center justify-center shrink-0`}>
                    <stat.icon className={stat.color} size={28} />
                  </div>
                  <div>
                    <p className="text-white/60 text-sm font-medium">{stat.title}</p>
                    <h3 className="text-2xl font-bold">{stat.value}</h3>
                  </div>
                </GlassCard>
              </motion.div>
            ))}
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            {/* Main Chart */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.4 }}
              className="xl:col-span-2"
            >
              <GlassCard className="h-[400px] flex flex-col">
                <div className="mb-6 flex justify-between items-center">
                  <div>
                    <h3 className="text-xl font-bold">Yield Projection</h3>
                    <p className="text-white/50 text-sm">Estimated harvest output by crop</p>
                  </div>
                </div>
                <div className="flex-1 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={yieldData}>
                      <defs>
                        <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#10c868" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="#10c868" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--theme-white)" strokeOpacity={0.05} vertical={false} />
                      <XAxis dataKey="name" stroke="var(--theme-white)" strokeOpacity={0.3} tick={{ fill: 'var(--theme-white)', opacity: 0.5 }} axisLine={false} tickLine={false} />
                      <YAxis stroke="var(--theme-white)" strokeOpacity={0.3} tick={{ fill: 'var(--theme-white)', opacity: 0.5 }} axisLine={false} tickLine={false} />
                      <Tooltip
                        contentStyle={{ backgroundColor: 'var(--theme-black)', border: '1px solid var(--theme-white)', borderRadius: '12px' }}
                        itemStyle={{ color: '#10c868' }}
                      />
                      <Area type="monotone" dataKey="value" name="Yield Unit" stroke="#10c868" strokeWidth={3} fillOpacity={1} fill="url(#colorValue)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </GlassCard>
            </motion.div>

            {/* Right Column */}
            <div className="space-y-6">
              <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.5 }}>
                <GlassCard>
                  <h3 className="text-lg font-bold mb-4">Crop Health Score</h3>
                  <div className="h-[200px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={cropHealthData} layout="vertical">
                        <XAxis type="number" hide domain={[0, 100]} />
                        <YAxis dataKey="name" type="category" stroke="var(--theme-white)" strokeOpacity={0.5} axisLine={false} tickLine={false} width={70} tick={{ fill: 'var(--theme-white)', opacity: 0.5, fontSize: 13 }} />
                        <Tooltip cursor={{ fill: 'var(--theme-white)', opacity: 0.05 }} contentStyle={{ backgroundColor: 'var(--theme-black)', border: '1px solid var(--theme-white)', borderRadius: '8px' }} formatter={(v) => [`${v}%`, 'Health']} />
                        <Bar dataKey="health" fill="#10c868" radius={[0, 4, 4, 0]} barSize={18} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </GlassCard>
              </motion.div>

              <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.6 }}>
                <GlassCard>
                  <h3 className="text-lg font-bold mb-4">AI Recommendations</h3>
                  <div className="space-y-3">
                    {recommendations.map((rec, i) => {
                      const Icon = rec.type === 'weather' ? CloudRain : rec.type === 'disease' ? ShieldCheck : AlertTriangle;
                      const color = rec.type === 'weather' ? 'text-blue-400' : rec.type === 'disease' ? 'text-emerald-400' : 'text-amber-400';
                      const bg = rec.type === 'weather' ? 'bg-blue-500/10 border-blue-500/20' : rec.type === 'disease' ? 'bg-emerald-500/10 border-emerald-500/20' : 'bg-amber-500/10 border-amber-500/20';
                      return (
                        <div key={i} className={`p-3 rounded-xl border flex gap-3 ${bg}`}>
                          <Icon className={`${color} shrink-0 mt-0.5`} size={18} />
                          <div>
                            <p className="text-sm font-medium text-white">{rec.title}</p>
                            <p className="text-xs text-white/60">{rec.description}</p>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </GlassCard>
              </motion.div>
            </div>
          </div>
        </>
      )}
    </PageTransition>
  );
}
