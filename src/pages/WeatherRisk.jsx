import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { CloudRain, Sun, Wind, Droplets, AlertTriangle, MapPin, Loader2 } from 'lucide-react';
import { GlassCard } from '../components/ui/GlassCard';
import { PageTransition } from '../components/ui/PageTransition';
import { weatherService } from '../services/weatherService';
import { toast } from 'react-hot-toast';

export function WeatherRisk() {
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(true);
  const [locationName, setLocationName] = useState('Your Location');

  useEffect(() => {
    const fetchWeather = async (lat, lon, name) => {
      setLoading(true);
      try {
        const data = await weatherService.getLiveWeather(lat, lon);
        setWeather(data);
        setLocationName(name);
      } catch {
        toast.error('Failed to fetch weather data.');
      } finally {
        setLoading(false);
      }
    };

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => fetchWeather(pos.coords.latitude, pos.coords.longitude, 'Current Location'),
        () => {
          // Fallback to Lagos, Nigeria if geolocation denied
          fetchWeather(6.5244, 3.3792, 'Lagos, Nigeria (Default)');
        }
      );
    } else {
      fetchWeather(6.5244, 3.3792, 'Lagos, Nigeria (Default)');
    }
  }, []);

  const stats = weather ? [
    { label: 'Temperature', value: `${weather.current.temp}°C`, icon: Sun, color: 'text-yellow-400' },
    { label: 'Humidity', value: `${weather.current.humidity}%`, icon: Droplets, color: 'text-blue-400' },
    { label: 'Wind Speed', value: `${weather.current.windSpeed} km/h`, icon: Wind, color: 'text-teal-400' },
    { label: 'Precipitation', value: `${weather.current.precipitation} mm`, icon: CloudRain, color: 'text-indigo-400' },
  ] : [];

  const maxRain = weather ? Math.max(...weather.forecast.map(d => d.amount)) : 0;
  const hasAlert = maxRain > 15;

  return (
    <PageTransition className="space-y-6 pb-20">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-2">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Weather & Climate Risk</h1>
          <p className="text-white/60">Hyper-local climate intelligence for your farm coordinates.</p>
        </div>
        <div className="flex items-center gap-2 text-sm text-white/50 bg-white/5 border border-white/10 px-3 py-2 rounded-full">
          <MapPin size={14} className="text-brand-500" />
          {locationName}
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="flex flex-col items-center gap-4">
            <Loader2 className="w-10 h-10 text-brand-500 animate-spin" />
            <p className="text-white/50">Fetching live weather data...</p>
          </div>
        </div>
      ) : weather ? (
        <>
          {hasAlert && (
            <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
              <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-4 flex items-start sm:items-center gap-4">
                <div className="p-2 bg-amber-500/20 rounded-full shrink-0"><AlertTriangle className="text-amber-400" /></div>
                <div>
                  <h4 className="font-bold text-amber-400">High Risk: Heavy Rainfall Expected</h4>
                  <p className="text-sm text-white/70">Peak rainfall of {maxRain.toFixed(1)}mm expected. Postpone spraying or fertilizing activities on those days.</p>
                </div>
              </div>
            </motion.div>
          )}

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {stats.map((item, i) => (
              <GlassCard key={i} className="p-4 flex flex-col items-center justify-center text-center" hoverEffect>
                <item.icon size={28} className={`mb-2 ${item.color}`} />
                <p className="text-white/60 text-sm">{item.label}</p>
                <p className="text-xl font-bold">{item.value}</p>
              </GlassCard>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <GlassCard className="lg:col-span-2 h-[380px] flex flex-col">
              <h3 className="text-lg font-bold mb-6">7-Day Rainfall Forecast (mm)</h3>
              <div className="flex-1 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={weather.forecast}>
                    <defs>
                      <linearGradient id="rainGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.5} />
                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                    <XAxis dataKey="day" stroke="rgba(255,255,255,0.3)" axisLine={false} tickLine={false} />
                    <YAxis stroke="rgba(255,255,255,0.3)" axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={{ backgroundColor: '#000', borderColor: '#3b82f6', borderRadius: '12px' }} />
                    <Area type="monotone" dataKey="amount" name="Rainfall (mm)" stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#rainGrad)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </GlassCard>

            <GlassCard className="flex flex-col">
              <h3 className="text-lg font-bold mb-4">AI Farming Advice</h3>
              <div className="flex-1 space-y-4 overflow-y-auto">
                <div className="p-4 bg-white/5 rounded-xl border border-white/10">
                  <h4 className="font-bold text-brand-400 mb-1">Planting</h4>
                  <p className="text-sm text-white/70">{weather.current.humidity > 70 ? 'Soil moisture is high. Hold off on planting for 2-3 days.' : 'Soil moisture is optimal for planting. Proceed within 48 hours.'}</p>
                </div>
                <div className="p-4 bg-white/5 rounded-xl border border-white/10">
                  <h4 className="font-bold text-amber-400 mb-1">Harvesting</h4>
                  <p className="text-sm text-white/70">{hasAlert ? 'Delay harvesting on heavy rain days to avoid crop rot and losses.' : 'Conditions are favorable for harvesting this week.'}</p>
                </div>
                <div className="p-4 bg-white/5 rounded-xl border border-white/10">
                  <h4 className="font-bold text-blue-400 mb-1">Irrigation</h4>
                  <p className="text-sm text-white/70">{maxRain > 10 ? 'Natural rainfall will meet crop water requirements. Suspend irrigation.' : 'Low rainfall expected. Maintain your regular irrigation schedule.'}</p>
                </div>
              </div>
            </GlassCard>
          </div>
        </>
      ) : null}
    </PageTransition>
  );
}
