import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Sprout, Mail, Lock, User, MapPin, ArrowRight, Loader2 } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { PageTransition } from '../components/ui/PageTransition';
import { authService } from '../services/authService';

export function Register() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    fullName: '',
    farmLocation: '',
    email: '',
    password: ''
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    if (!formData.email || !formData.password || !formData.fullName) {
      return toast.error("Please fill in all required fields.");
    }

    setLoading(true);
    try {
      await authService.registerWithEmail(formData.email, formData.password, {
        fullName: formData.fullName,
        farmLocation: formData.farmLocation,
        farmName: `${formData.fullName.split(' ')[0]}'s Farm`
      });
      toast.success("Account created successfully!");
      navigate('/dashboard');
    } catch (error) {
      console.error(error);
      toast.error(error.message || "Failed to create account.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleRegister = async () => {
    setLoading(true);
    try {
      await authService.loginWithGoogle();
      toast.success("Google Sign-In successful!");
      navigate('/dashboard');
    } catch (error) {
      console.error(error);
      toast.error(error.message || "Failed to sign in with Google.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <PageTransition className="min-h-screen bg-black flex items-center justify-center p-6 relative overflow-hidden">
      {/* Background Glow */}
      <div className="absolute bottom-[20%] left-[20%] w-[40%] h-[40%] rounded-full bg-brand-500/20 blur-[120px] pointer-events-none" />
      <div className="absolute inset-0 bg-grid-white/[0.02] pointer-events-none" />

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-lg"
      >
        <div className="glass-panel p-8 sm:p-10 rounded-3xl neon-border relative z-10">
          <div className="flex flex-col items-center mb-8">
            <div className="w-16 h-16 rounded-2xl bg-brand-500/10 flex items-center justify-center mb-4">
              <Sprout className="text-brand-500" size={32} />
            </div>
            <h1 className="text-2xl font-bold tracking-wider mb-2">Create Account</h1>
            <p className="text-white/50 text-center text-sm">Join the next generation of smart farming</p>
          </div>

          <form onSubmit={handleRegister} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-medium text-white/70 ml-1">Full Name</label>
                <Input type="text" name="fullName" value={formData.fullName} onChange={handleChange} icon={User} placeholder="John Doe" required />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium text-white/70 ml-1">Farm Location</label>
                <Input type="text" name="farmLocation" value={formData.farmLocation} onChange={handleChange} icon={MapPin} placeholder="Region, Country" required />
              </div>
            </div>
            
            <div className="space-y-1">
              <label className="text-xs font-medium text-white/70 ml-1">Email Address</label>
              <Input type="email" name="email" value={formData.email} onChange={handleChange} icon={Mail} placeholder="farmer@farmora.ai" required />
            </div>
            
            <div className="space-y-1">
              <label className="text-xs font-medium text-white/70 ml-1">Password</label>
              <Input type="password" name="password" value={formData.password} onChange={handleChange} icon={Lock} placeholder="••••••••" required />
            </div>

            <Button type="submit" className="w-full mt-6 gap-2" size="lg" disabled={loading}>
              {loading ? <Loader2 className="animate-spin" size={18} /> : <>Start Free Trial <ArrowRight size={18} /></>}
            </Button>
          </form>

          <div className="mt-6 flex items-center gap-4">
            <div className="flex-1 h-px bg-white/10"></div>
            <span className="text-xs text-white/40">OR</span>
            <div className="flex-1 h-px bg-white/10"></div>
          </div>

          <Button 
            variant="outline" 
            className="w-full mt-6 gap-2" 
            onClick={handleGoogleRegister}
            disabled={loading}
          >
            <svg viewBox="0 0 24 24" className="w-5 h-5" xmlns="http://www.w3.org/2000/svg"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/></svg>
            Continue with Google
          </Button>

          <div className="mt-8 text-center">
            <p className="text-white/50 text-sm">
              Already have an account?{' '}
              <button onClick={() => navigate('/login')} className="text-brand-400 hover:text-brand-300 font-medium transition-colors">
                Sign in
              </button>
            </p>
          </div>
        </div>
      </motion.div>
    </PageTransition>
  );
}
