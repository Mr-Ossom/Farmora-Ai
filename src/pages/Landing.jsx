
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { Sprout, BarChart3, CloudRain, ShieldCheck, ArrowRight } from 'lucide-react';

export function Landing() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-black text-white overflow-x-hidden relative selection:bg-brand-500">
      {/* Background glow */}
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] rounded-full bg-brand-500/20 blur-[150px] pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] rounded-full bg-blue-500/10 blur-[150px] pointer-events-none" />
      
      {/* Navbar */}
      <nav className="h-24 px-8 lg:px-16 flex items-center justify-between relative z-10">
        <div className="flex items-center gap-2">
          <Sprout className="text-brand-500" size={32} />
          <span className="text-2xl font-bold tracking-widest">FARMORA<span className="text-brand-500">.AI</span></span>
        </div>
        <div className="hidden md:flex gap-8 text-white/70 font-medium">
          <a href="#features" className="hover:text-white transition-colors">Features</a>
          <a href="#how-it-works" className="hover:text-white transition-colors">How it works</a>
          <a href="#testimonials" className="hover:text-white transition-colors">Testimonials</a>
        </div>
        <div className="flex gap-4">
          <Button variant="ghost" onClick={() => navigate('/login')}>Login</Button>
          <Button onClick={() => navigate('/register')}>Get Started</Button>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-20 pb-32 px-8 lg:px-16 max-w-7xl mx-auto flex flex-col lg:flex-row items-center gap-16 z-10">
        <motion.div 
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8 }}
          className="flex-1 space-y-8"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-brand-500/10 border border-brand-500/20 text-brand-400 font-medium text-sm">
            <span className="w-2 h-2 rounded-full bg-brand-500 animate-pulse"></span>
            Farming Reimagined with AI
          </div>
          
          <h1 className="text-5xl lg:text-7xl font-bold leading-tight">
            AI-Powered <br/>
            <span className="text-gradient neon-glow">Smart Farming</span> <br/>
            Starts Here
          </h1>
          
          <p className="text-xl text-white/60 max-w-xl">
            Leverage advanced crop intelligence, precise weather insights, instant disease detection, and real-time market analysis to multiply your yield.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 pt-4">
            <Button size="lg" className="gap-2" onClick={() => navigate('/register')}>
              Get Started <ArrowRight size={20} />
            </Button>
            <Button size="lg" variant="secondary" onClick={() => navigate('/dashboard')}>
              Watch Demo
            </Button>
          </div>
        </motion.div>
        
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="flex-1 relative w-full"
        >
          {/* Mockup Container */}
          <div className="glass-panel p-4 rounded-3xl neon-border relative overflow-hidden aspect-[4/3] w-full max-w-lg mx-auto transform rotate-[-2deg] hover:rotate-0 transition-transform duration-500">
            <div className="absolute inset-0 bg-gradient-to-tr from-brand-500/20 to-transparent mix-blend-overlay"></div>
            <img src="https://images.unsplash.com/photo-1625246333195-78d9c38ad449?auto=format&fit=crop&q=80" alt="Dashboard" className="w-full h-full object-cover rounded-xl opacity-50" />
            
            {/* Floating Cards */}
            <motion.div 
              animate={{ y: [0, -10, 0] }}
              transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
              className="absolute top-8 -left-8 glass p-4 rounded-xl flex items-center gap-4"
            >
              <div className="w-10 h-10 rounded-full bg-brand-500/20 flex items-center justify-center">
                <ShieldCheck className="text-brand-400" />
              </div>
              <div>
                <p className="text-xs text-white/60">Crop Health</p>
                <p className="text-lg font-bold text-brand-400">98%</p>
              </div>
            </motion.div>
            
            <motion.div 
              animate={{ y: [0, 15, 0] }}
              transition={{ repeat: Infinity, duration: 5, ease: "easeInOut" }}
              className="absolute bottom-8 -right-8 glass p-4 rounded-xl flex items-center gap-4"
            >
              <div className="w-10 h-10 rounded-full bg-blue-500/20 flex items-center justify-center">
                <CloudRain className="text-blue-400" />
              </div>
              <div>
                <p className="text-xs text-white/60">Rainfall Alert</p>
                <p className="text-lg font-bold text-white">Tomorrow</p>
              </div>
            </motion.div>
          </div>
        </motion.div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-24 px-8 lg:px-16 bg-white/[0.02]">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16 space-y-4">
            <h2 className="text-3xl lg:text-5xl font-bold">Everything you need to <span className="text-brand-500">succeed</span></h2>
            <p className="text-white/60 max-w-2xl mx-auto">A comprehensive suite of tools designed to optimize every aspect of your farming operations.</p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { icon: Sprout, title: "Crop Disease AI", desc: "Upload a picture of a leaf and our AI will instantly detect diseases and recommend treatments." },
              { icon: CloudRain, title: "Weather & Climate", desc: "Hyper-local weather forecasts and risk alerts to help you plan your farming activities." },
              { icon: BarChart3, title: "Market Intelligence", desc: "Track commodity prices across regions and know the exact best time to sell your harvest." }
            ].map((feature, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                className="glass-panel p-8 rounded-3xl hover:neon-border transition-all duration-300 group"
              >
                <div className="w-14 h-14 rounded-2xl bg-brand-500/10 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                  <feature.icon size={28} className="text-brand-500" />
                </div>
                <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
                <p className="text-white/60 leading-relaxed">{feature.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
      
      {/* Footer */}
      <footer className="py-12 px-8 border-t border-white/10 text-center text-white/40">
        <p>&copy; 2026 FARMORA AI. Startup-level Agritech Platform.</p>
      </footer>
    </div>
  );
}
