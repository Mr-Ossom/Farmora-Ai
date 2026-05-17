import { useState } from 'react';
import { User, Bell, MapPin, Shield, Moon, Monitor, Sun, Loader2, Camera } from 'lucide-react';
import { GlassCard } from '../components/ui/GlassCard';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { PageTransition } from '../components/ui/PageTransition';
import { useAuth } from '../contexts/AuthContext';
import { firestoreService } from '../services/firestoreService';
import { toast } from 'react-hot-toast';

const tabs = [
  { name: 'Profile', icon: User },
  { name: 'Farm Details', icon: MapPin },
  { name: 'Notifications', icon: Bell },
  { name: 'Security', icon: Shield },
];

export function Settings() {
  const { currentUser, userData } = useAuth();
  const [activeTab, setActiveTab] = useState('Profile');
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    fullName: userData?.fullName || currentUser?.displayName || '',
    email: currentUser?.email || '',
    farmName: userData?.farmName || '',
    farmLocation: userData?.farmLocation || '',
    farmSize: userData?.farmSize || '',
  });

  const handleChange = (e) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!currentUser) return;
    setSaving(true);
    try {
      await firestoreService.updateDocument('users', currentUser.uid, {
        fullName: form.fullName,
        farmName: form.farmName,
        farmLocation: form.farmLocation,
        farmSize: form.farmSize,
      });
      toast.success('Settings saved successfully!');
    } catch (err) {
      console.error(err);
      toast.error('Failed to save settings.');
    } finally {
      setSaving(false);
    }
  };

  const avatarSrc = currentUser?.photoURL
    || `https://api.dicebear.com/7.x/avataaars/svg?seed=${currentUser?.uid || 'default'}`;

  return (
    <PageTransition className="space-y-6 pb-20 max-w-4xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
        <p className="text-white/60">Manage your profile, farm preferences, and system configurations.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {/* Tab sidebar */}
        <div className="space-y-2">
          {tabs.map((item) => (
            <button
              key={item.name}
              onClick={() => setActiveTab(item.name)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                activeTab === item.name
                  ? 'bg-brand-500/10 text-brand-400 border border-brand-500/20'
                  : 'text-white/60 hover:bg-white/5 hover:text-white'
              }`}
            >
              <item.icon size={18} />
              <span className="font-medium text-sm">{item.name}</span>
            </button>
          ))}
        </div>

        <div className="md:col-span-3 space-y-6">
          {/* Profile Tab */}
          {activeTab === 'Profile' && (
            <GlassCard className="p-8">
              <h3 className="text-xl font-bold mb-6 pb-4 border-b border-white/10">Personal Information</h3>

              {/* Avatar */}
              <div className="flex items-center gap-6 mb-8">
                <div className="relative">
                  <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-brand-500 to-blue-500 p-0.5">
                    <div className="w-full h-full bg-black rounded-full overflow-hidden">
                      <img src={avatarSrc} alt="Profile" className="w-full h-full object-cover" />
                    </div>
                  </div>
                  <button className="absolute -bottom-1 -right-1 w-7 h-7 bg-brand-500 rounded-full flex items-center justify-center hover:bg-brand-400 transition-colors">
                    <Camera size={13} />
                  </button>
                </div>
                <div>
                  <p className="font-semibold text-white">{form.fullName || 'Your Name'}</p>
                  <p className="text-sm text-white/50">{form.email}</p>
                  <p className="text-xs text-brand-400 mt-1">Free Plan</p>
                </div>
              </div>

              <form onSubmit={handleSave} className="space-y-5">
                <div className="space-y-1">
                  <label className="text-xs font-medium text-white/70">Full Name</label>
                  <Input name="fullName" value={form.fullName} onChange={handleChange} placeholder="Your full name" />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-white/70">Email Address</label>
                  <Input name="email" value={form.email} type="email" disabled className="opacity-50 cursor-not-allowed" />
                  <p className="text-xs text-white/40 ml-1">Email cannot be changed here.</p>
                </div>
                <div className="pt-4 flex justify-end gap-3">
                  <Button variant="ghost" type="button" onClick={() => setForm(prev => ({ ...prev, fullName: userData?.fullName || '' }))}>
                    Cancel
                  </Button>
                  <Button type="submit" disabled={saving}>
                    {saving ? <><Loader2 size={16} className="animate-spin mr-2" />Saving...</> : 'Save Changes'}
                  </Button>
                </div>
              </form>
            </GlassCard>
          )}

          {/* Farm Details Tab */}
          {activeTab === 'Farm Details' && (
            <GlassCard className="p-8">
              <h3 className="text-xl font-bold mb-6 pb-4 border-b border-white/10">Farm Information</h3>
              <form onSubmit={handleSave} className="space-y-5">
                <div className="space-y-1">
                  <label className="text-xs font-medium text-white/70">Farm Name</label>
                  <Input name="farmName" value={form.farmName} onChange={handleChange} placeholder="e.g. Green Valley Farm" />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-white/70">Farm Location</label>
                  <Input name="farmLocation" value={form.farmLocation} onChange={handleChange} placeholder="Region, Country" icon={MapPin} />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-white/70">Farm Size (Hectares)</label>
                  <Input name="farmSize" value={form.farmSize} onChange={handleChange} type="number" placeholder="e.g. 12.5" min="0" step="0.1" />
                </div>
                <div className="pt-4 flex justify-end gap-3">
                  <Button variant="ghost" type="button">Cancel</Button>
                  <Button type="submit" disabled={saving}>
                    {saving ? <><Loader2 size={16} className="animate-spin mr-2" />Saving...</> : 'Save Farm Details'}
                  </Button>
                </div>
              </form>
            </GlassCard>
          )}

          {/* Notifications Tab */}
          {activeTab === 'Notifications' && (
            <GlassCard className="p-8">
              <h3 className="text-xl font-bold mb-6 pb-4 border-b border-white/10">Notification Preferences</h3>
              <div className="space-y-4">
                {[
                  { label: 'Weather Alerts', desc: 'Receive alerts for extreme weather events', enabled: true },
                  { label: 'Disease Detections', desc: 'Get notified when a disease is detected in your crops', enabled: true },
                  { label: 'Market Price Changes', desc: 'Alert when commodity prices change significantly', enabled: false },
                  { label: 'Harvest Reminders', desc: 'Reminders based on your predicted harvest dates', enabled: true },
                ].map((item) => (
                  <div key={item.label} className="flex items-start justify-between p-4 bg-white/5 rounded-xl border border-white/10">
                    <div>
                      <p className="font-medium text-sm">{item.label}</p>
                      <p className="text-xs text-white/50 mt-0.5">{item.desc}</p>
                    </div>
                    <button className={`w-11 h-6 rounded-full transition-colors relative shrink-0 ${item.enabled ? 'bg-brand-500' : 'bg-white/10'}`}>
                      <span className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${item.enabled ? 'translate-x-5' : 'translate-x-0.5'}`} />
                    </button>
                  </div>
                ))}
              </div>
            </GlassCard>
          )}

          {/* Security Tab */}
          {activeTab === 'Security' && (
            <GlassCard className="p-8">
              <h3 className="text-xl font-bold mb-6 pb-4 border-b border-white/10">Security Settings</h3>
              <div className="space-y-4">
                <div className="p-4 bg-white/5 rounded-xl border border-white/10 flex items-center justify-between">
                  <div>
                    <p className="font-medium text-sm">Change Password</p>
                    <p className="text-xs text-white/50 mt-0.5">Update your account password</p>
                  </div>
                  <Button variant="outline" size="sm">Change</Button>
                </div>
                <div className="p-4 bg-white/5 rounded-xl border border-white/10 flex items-center justify-between">
                  <div>
                    <p className="font-medium text-sm">Two-Factor Authentication</p>
                    <p className="text-xs text-white/50 mt-0.5">Add an extra layer of security</p>
                  </div>
                  <Button variant="outline" size="sm">Enable</Button>
                </div>
                <div className="p-4 bg-red-500/10 rounded-xl border border-red-500/20 flex items-center justify-between">
                  <div>
                    <p className="font-medium text-sm text-red-400">Delete Account</p>
                    <p className="text-xs text-white/50 mt-0.5">Permanently delete your account and all data</p>
                  </div>
                  <Button variant="outline" size="sm" className="border-red-500/50 text-red-400 hover:bg-red-500/10">Delete</Button>
                </div>
              </div>
            </GlassCard>
          )}

          {/* Appearance — always visible below active tab */}
          <GlassCard className="p-8">
            <h3 className="text-xl font-bold mb-6 pb-4 border-b border-white/10">Appearance</h3>
            <div className="grid grid-cols-3 gap-4">
              {[
                { label: 'Dark Mode', icon: Moon, active: true },
                { label: 'Light Mode', icon: Sun, active: false },
                { label: 'System', icon: Monitor, active: false },
              ].map((t) => (
                <button
                  key={t.label}
                  className={`flex flex-col items-center justify-center gap-3 p-4 rounded-xl border-2 transition-all ${
                    t.active
                      ? 'border-brand-500 bg-brand-500/5 text-white'
                      : 'border-white/10 bg-white/5 text-white/50 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <t.icon size={22} className={t.active ? 'text-brand-400' : ''} />
                  <span className="text-sm font-medium">{t.label}</span>
                </button>
              ))}
            </div>
          </GlassCard>
        </div>
      </div>
    </PageTransition>
  );
}
