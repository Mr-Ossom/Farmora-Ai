import React, { useState, useEffect, useCallback } from 'react';
import { Plus, Calendar, Sprout, Search, Trash2, Loader2, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { GlassCard } from '../components/ui/GlassCard';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { PageTransition } from '../components/ui/PageTransition';
import { firestoreService } from '../services/firestoreService';
import { useAuth } from '../contexts/AuthContext';
import { toast } from 'react-hot-toast';

const STATUS_STYLES = {
  Completed: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
  Pending:   'bg-amber-500/10  text-amber-400  border-amber-500/20',
  Scheduled: 'bg-blue-500/10   text-blue-400   border-blue-500/20',
  Planned:   'bg-purple-500/10 text-purple-400  border-purple-500/20',
};

const EMPTY_FORM = {
  date: new Date().toISOString().slice(0, 10),
  activity: 'Planting',
  crop: '',
  block: '',
  cost: '',
  status: 'Planned',
  notes: '',
};

export function FarmLogbook() {
  const { currentUser } = useAuth();
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterActivity, setFilterActivity] = useState('All');
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const fetchRecords = useCallback(async () => {
    if (!currentUser) return;
    setLoading(true);
    try {
      const data = await firestoreService.getUserDocuments('logbook', currentUser.uid, 'createdAt', 'desc');
      setRecords(data);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load logbook records.');
    } finally {
      setLoading(false);
    }
  }, [currentUser]);

  useEffect(() => { fetchRecords(); }, [fetchRecords]);

  const handleChange = (e) => setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!form.crop || !form.block) return toast.error('Please fill in Crop and Block/Sector fields.');
    setSaving(true);
    try {
      await firestoreService.createDocument('logbook', {
        uid: currentUser.uid,
        ...form,
        cost: form.cost ? `$${form.cost}` : 'N/A',
      });
      toast.success('Record added!');
      setShowModal(false);
      setForm(EMPTY_FORM);
      fetchRecords();
    } catch {
      toast.error('Failed to add record.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await firestoreService.deleteDocument('logbook', id);
      setRecords(prev => prev.filter(r => r.id !== id));
      toast.success('Record deleted.');
    } catch {
      toast.error('Failed to delete record.');
    }
  };

  const filtered = records.filter(r => {
    const matchSearch = !searchTerm
      || r.crop?.toLowerCase().includes(searchTerm.toLowerCase())
      || r.activity?.toLowerCase().includes(searchTerm.toLowerCase())
      || r.block?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchFilter = filterActivity === 'All' || r.activity === filterActivity;
    return matchSearch && matchFilter;
  });

  return (
    <PageTransition className="space-y-6 pb-20 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Smart Farm Logbook</h1>
          <p className="text-white/60">Manage your farm operations, expenses, and historical records.</p>
        </div>
        <Button className="gap-2 shrink-0" onClick={() => setShowModal(true)}>
          <Plus size={18} /> Add Record
        </Button>
      </div>

      <GlassCard className="p-6">
        {/* Filters */}
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="flex-1">
            <Input icon={Search} placeholder="Search by crop, activity, or block..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
          </div>
          <div className="flex gap-3">
            <select
              value={filterActivity}
              onChange={e => setFilterActivity(e.target.value)}
              className="h-12 bg-white/5 border border-white/10 rounded-xl px-4 text-white focus:outline-none focus:border-brand-500/50 appearance-none min-w-[160px]"
            >
              {['All', 'Planting', 'Fertilizing', 'Pesticide Spray', 'Irrigation', 'Harvesting', 'Pruning', 'Soil Testing'].map(a => (
                <option key={a} className="bg-black">{a}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Table */}
        {loading ? (
          <div className="flex items-center justify-center h-40">
            <Loader2 className="w-8 h-8 text-brand-500 animate-spin" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16 text-white/40">
            <Sprout size={48} className="mx-auto mb-4 opacity-30" />
            <p className="font-medium">No records found.</p>
            <p className="text-sm mt-1">Click "Add Record" to log your first farm activity.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/10 text-white/50 text-xs uppercase tracking-wider">
                  {['Date', 'Activity', 'Crop', 'Block/Sector', 'Est. Cost', 'Status', ''].map(h => (
                    <th key={h} className="pb-4 font-medium px-3">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filtered.map((record) => (
                  <tr key={record.id} className="hover:bg-white/[0.02] transition-colors group">
                    <td className="py-4 px-3 whitespace-nowrap text-sm">
                      <div className="flex items-center gap-2 text-white/70">
                        <Calendar size={14} className="text-white/30" />
                        {record.date}
                      </div>
                    </td>
                    <td className="py-4 px-3 font-medium text-sm text-white">{record.activity}</td>
                    <td className="py-4 px-3 text-sm">
                      <div className="flex items-center gap-2">
                        <Sprout size={14} className="text-brand-500" />
                        {record.crop}
                      </div>
                    </td>
                    <td className="py-4 px-3 text-sm text-white/70">{record.block}</td>
                    <td className="py-4 px-3 text-sm font-medium">{record.cost}</td>
                    <td className="py-4 px-3">
                      <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border ${STATUS_STYLES[record.status] || STATUS_STYLES.Planned}`}>
                        {record.status}
                      </span>
                    </td>
                    <td className="py-4 px-3">
                      <button
                        onClick={() => handleDelete(record.id)}
                        className="text-white/20 hover:text-red-400 transition-colors opacity-0 group-hover:opacity-100"
                      >
                        <Trash2 size={15} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </GlassCard>

      {/* Add Record Modal */}
      <AnimatePresence>
        {showModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4"
            onClick={() => setShowModal(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="glass-panel rounded-3xl p-8 w-full max-w-lg border border-white/10"
              onClick={e => e.stopPropagation()}
            >
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold">New Logbook Entry</h2>
                <button onClick={() => setShowModal(false)} className="text-white/50 hover:text-white transition-colors">
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleAdd} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-white/70">Date</label>
                    <Input type="date" name="date" value={form.date} onChange={handleChange} required />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-white/70">Activity</label>
                    <select name="activity" value={form.activity} onChange={handleChange} className="w-full h-12 bg-white/5 border border-white/10 rounded-xl px-4 text-white focus:outline-none focus:border-brand-500/50 appearance-none">
                      {['Planting', 'Fertilizing', 'Pesticide Spray', 'Irrigation', 'Harvesting', 'Pruning', 'Soil Testing'].map(a => (
                        <option key={a} className="bg-black">{a}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-white/70">Crop</label>
                    <Input name="crop" value={form.crop} onChange={handleChange} placeholder="e.g. Maize (Hybrid A1)" required />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-white/70">Block / Sector</label>
                    <Input name="block" value={form.block} onChange={handleChange} placeholder="e.g. Sector A" required />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-white/70">Cost (USD)</label>
                    <Input type="number" name="cost" value={form.cost} onChange={handleChange} placeholder="e.g. 250" min="0" />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-white/70">Status</label>
                    <select name="status" value={form.status} onChange={handleChange} className="w-full h-12 bg-white/5 border border-white/10 rounded-xl px-4 text-white focus:outline-none focus:border-brand-500/50 appearance-none">
                      {['Planned', 'Scheduled', 'Pending', 'Completed'].map(s => (
                        <option key={s} className="bg-black">{s}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="pt-2 flex gap-3">
                  <Button variant="ghost" type="button" className="flex-1" onClick={() => setShowModal(false)}>Cancel</Button>
                  <Button type="submit" className="flex-1" disabled={saving}>
                    {saving ? <Loader2 size={16} className="animate-spin mr-2" /> : null}
                    {saving ? 'Saving...' : 'Add Record'}
                  </Button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </PageTransition>
  );
}
