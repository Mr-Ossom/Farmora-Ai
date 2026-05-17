import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Map, Trash2, Edit2, Loader2, Sprout, Tractor, X, Check } from 'lucide-react';
import { GlassCard } from '../components/ui/GlassCard';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { PageTransition } from '../components/ui/PageTransition';
import { useAuth } from '../contexts/AuthContext';
import { firestoreService } from '../services/firestoreService';
import { toast } from 'react-hot-toast';

export function FarmManager() {
  const { currentUser } = useAuth();
  const [farms, setFarms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  
  // For Editing
  const [editingId, setEditingId] = useState(null);

  const [form, setForm] = useState({
    name: '',
    crop: '',
    size: '',
    location: '',
    status: 'Active'
  });

  const fetchFarms = useCallback(async () => {
    if (!currentUser) return;
    setLoading(true);
    try {
      const data = await firestoreService.getUserDocuments('farms', currentUser.uid, null);
      // Sort in memory by createdAt descending
      const sortedData = data.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      setFarms(sortedData);
    } catch (err) {
      console.error(err);
      toast.error("Failed to load farms");
    } finally {
      setLoading(false);
    }
  }, [currentUser]);

  useEffect(() => {
    fetchFarms();
  }, [fetchFarms]);

  const handleOpenModal = (farm = null) => {
    if (farm) {
      setForm({
        name: farm.name || '',
        crop: farm.crop || '',
        size: farm.size || '',
        location: farm.location || '',
        status: farm.status || 'Active'
      });
      setEditingId(farm.id);
    } else {
      setForm({ name: '', crop: '', size: '', location: '', status: 'Active' });
      setEditingId(null);
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setForm({ name: '', crop: '', size: '', location: '', status: 'Active' });
    setEditingId(null);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!currentUser) return;
    
    if (!form.name || !form.crop || !form.size) {
      toast.error("Please fill in the required fields");
      return;
    }

    setSaving(true);
    try {
      if (editingId) {
        await firestoreService.updateDocument('farms', editingId, form);
        toast.success("Farm updated successfully");
      } else {
        await firestoreService.createDocument('farms', {
          uid: currentUser.uid,
          ...form
        });
        toast.success("Farm added successfully");
      }
      handleCloseModal();
      fetchFarms();
    } catch (err) {
      console.error(err);
      toast.error("Failed to save: " + (err.message || 'Unknown error'));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Are you sure you want to delete this farm?")) return;
    
    try {
      await firestoreService.deleteDocument('farms', id);
      toast.success("Farm deleted");
      fetchFarms();
    } catch (err) {
      console.error(err);
      toast.error("Failed to delete farm");
    }
  };

  return (
    <PageTransition className="space-y-6 pb-20 max-w-6xl mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Farm Manager</h1>
          <p className="text-white/60">Manage your farm blocks, planted crops, and operational status.</p>
        </div>
        <Button onClick={() => handleOpenModal()} className="flex items-center gap-2">
          <Plus size={16} /> Add New Block
        </Button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <Loader2 className="w-10 h-10 text-brand-500 animate-spin" />
        </div>
      ) : farms.length === 0 ? (
        <GlassCard className="p-12 text-center flex flex-col items-center">
          <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mb-6">
            <Map className="w-10 h-10 text-brand-500/50" />
          </div>
          <h3 className="text-xl font-bold mb-2">No farms added yet</h3>
          <p className="text-white/50 mb-6 max-w-md mx-auto">Start building your digital farm by adding your first field or operational block.</p>
          <Button onClick={() => handleOpenModal()}>Add Your First Farm</Button>
        </GlassCard>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {farms.map((farm, idx) => (
            <motion.div
              key={farm.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
            >
              <GlassCard hoverEffect className="p-0 overflow-hidden flex flex-col h-full relative">
                {/* Status indicator */}
                <div className={`absolute top-4 right-4 px-2 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider backdrop-blur-md ${
                  farm.status === 'Active' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' :
                  farm.status === 'Fallow' ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30' :
                  'bg-white/10 text-white/70 border border-white/20'
                }`}>
                  {farm.status}
                </div>

                <div className="p-6 bg-gradient-to-br from-brand-500/10 to-transparent border-b border-white/5">
                  <div className="w-12 h-12 rounded-xl bg-brand-500/20 text-brand-400 flex items-center justify-center mb-4 border border-brand-500/30">
                    <Tractor size={24} />
                  </div>
                  <h3 className="text-xl font-bold truncate pr-16">{farm.name}</h3>
                  <p className="text-white/50 text-sm flex items-center gap-1 mt-1 truncate">
                    <Map size={14} /> {farm.location || 'Location not set'}
                  </p>
                </div>
                
                <div className="p-6 flex-1 flex flex-col justify-between gap-6">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs text-white/40 mb-1">Crop Type</p>
                      <p className="font-medium flex items-center gap-2">
                        <Sprout size={16} className="text-emerald-400" /> {farm.crop}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-white/40 mb-1">Size</p>
                      <p className="font-medium">{farm.size} Hectares</p>
                    </div>
                  </div>
                  
                  <div className="flex justify-end gap-2 pt-4 border-t border-white/5">
                    <button 
                      onClick={() => handleOpenModal(farm)}
                      className="w-10 h-10 rounded-xl bg-white/5 text-white/60 hover:text-white hover:bg-white/10 flex items-center justify-center transition-colors"
                      title="Edit"
                    >
                      <Edit2 size={16} />
                    </button>
                    <button 
                      onClick={() => handleDelete(farm.id)}
                      className="w-10 h-10 rounded-xl bg-red-500/10 text-red-400 hover:text-red-300 hover:bg-red-500/20 flex items-center justify-center transition-colors"
                      title="Delete"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              </GlassCard>
            </motion.div>
          ))}
        </div>
      )}

      {/* Add/Edit Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
              onClick={handleCloseModal}
            >
              <motion.div
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.95, opacity: 0 }}
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-lg"
              >
                <GlassCard className="p-6 border-white/20 shadow-2xl overflow-hidden relative">
                  <button onClick={handleCloseModal} className="absolute top-6 right-6 text-white/50 hover:text-white">
                    <X size={20} />
                  </button>
                  
                  <h3 className="text-2xl font-bold mb-6">{editingId ? 'Edit Farm Block' : 'Add New Farm Block'}</h3>
                  
                  <form onSubmit={handleSave} className="space-y-4">
                    <div className="space-y-1">
                      <label className="text-xs font-medium text-white/70">Block Name <span className="text-red-400">*</span></label>
                      <Input 
                        value={form.name} 
                        onChange={(e) => setForm({...form, name: e.target.value})} 
                        placeholder="e.g. Sector A" 
                        required 
                      />
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-xs font-medium text-white/70">Crop <span className="text-red-400">*</span></label>
                        <Input 
                          value={form.crop} 
                          onChange={(e) => setForm({...form, crop: e.target.value})} 
                          placeholder="e.g. Maize" 
                          icon={Sprout}
                          required 
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs font-medium text-white/70">Size (Hectares) <span className="text-red-400">*</span></label>
                        <Input 
                          type="number" 
                          step="0.1"
                          min="0"
                          value={form.size} 
                          onChange={(e) => setForm({...form, size: e.target.value})} 
                          placeholder="e.g. 5.5" 
                          required 
                        />
                      </div>
                    </div>
                    
                    <div className="space-y-1">
                      <label className="text-xs font-medium text-white/70">Location</label>
                      <Input 
                        value={form.location} 
                        onChange={(e) => setForm({...form, location: e.target.value})} 
                        placeholder="Coordinates or Area" 
                        icon={Map}
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-medium text-white/70">Current Status</label>
                      <div className="flex gap-2 p-1 bg-white/5 rounded-xl border border-white/10">
                        {['Active', 'Fallow', 'Harvested'].map((status) => (
                          <button
                            key={status}
                            type="button"
                            onClick={() => setForm({...form, status})}
                            className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all ${
                              form.status === status 
                                ? 'bg-white/10 text-white shadow-sm' 
                                : 'text-white/50 hover:text-white/80'
                            }`}
                          >
                            {status}
                          </button>
                        ))}
                      </div>
                    </div>
                    
                    <div className="pt-4 flex gap-3">
                      <Button type="button" variant="ghost" className="flex-1" onClick={handleCloseModal}>
                        Cancel
                      </Button>
                      <Button type="submit" disabled={saving} className="flex-1">
                        {saving ? <Loader2 size={18} className="animate-spin mx-auto" /> : (
                          <span className="flex items-center justify-center gap-2">
                            <Check size={18} /> {editingId ? 'Update' : 'Save'}
                          </span>
                        )}
                      </Button>
                    </div>
                  </form>
                </GlassCard>
              </motion.div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </PageTransition>
  );
}
