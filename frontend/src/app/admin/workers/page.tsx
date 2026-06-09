"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Search, UserCheck, UserX, Trash2 } from "lucide-react";
import api from "@/services/api";
import { toast } from "react-toastify";

interface Worker {
  id: string;
  workerName: string;
  workerPhone: string;
  workerId: string;
  activeStatus: boolean;
  createdAt: string;
}

export default function AdminWorkers() {
  const [workers, setWorkers] = useState<Worker[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  
  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [newWorker, setNewWorker] = useState({ workerName: "", workerPhone: "", workerId: "" });

  useEffect(() => {
    fetchWorkers();
  }, []);

  const fetchWorkers = async () => {
    try {
      const res = await api.get("/admin/workers");
      setWorkers(res.data);
    } catch (err) {
      toast.error("Failed to load workers");
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddWorker = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newWorker.workerPhone.length !== 10) return toast.error("Phone must be 10 digits");
    
    setIsSubmitting(true);
    try {
      await api.post("/admin/workers", newWorker);
      toast.success("Worker created successfully");
      setIsModalOpen(false);
      setNewWorker({ workerName: "", workerPhone: "", workerId: "" });
      fetchWorkers();
    } catch (err: any) {
      toast.error(err.response?.data?.error || "Failed to create worker");
    } finally {
      setIsSubmitting(false);
    }
  };

  const toggleStatus = async (id: string) => {
    try {
      await api.patch(`/admin/workers/${id}/toggle`);
      fetchWorkers();
      toast.success("Worker status updated");
    } catch (err) {
      toast.error("Failed to update status");
    }
  };

  const filteredWorkers = workers.filter(w => 
    w.workerName.toLowerCase().includes(searchTerm.toLowerCase()) || 
    w.workerId.includes(searchTerm)
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Worker Management</h1>
          <p className="text-slate-400 mt-1">Manage park staff and scanner access.</p>
        </div>
        <div className="flex gap-3">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
              <Search size={18} />
            </div>
            <input
              type="text"
              placeholder="Search workers..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-slate-900/80 border border-slate-700 text-white placeholder-slate-500 rounded-xl py-2 pl-10 pr-4 focus:outline-none focus:ring-2 focus:ring-cyan-500 w-full md:w-48"
            />
          </div>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="bg-cyan-600 hover:bg-cyan-500 text-white px-4 py-2 rounded-xl flex items-center gap-2 font-medium transition-colors shadow-lg shadow-cyan-900/20"
          >
            <Plus size={18} /> Add Worker
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {isLoading ? (
          <div className="col-span-full flex justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cyan-500"></div>
          </div>
        ) : filteredWorkers.map((worker, i) => (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            key={worker.id}
            className={`bg-slate-900/50 backdrop-blur-xl border ${worker.activeStatus ? 'border-cyan-500/30' : 'border-red-500/30'} rounded-2xl p-6 relative overflow-hidden group`}
          >
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="text-lg font-bold text-white group-hover:text-cyan-400 transition-colors">{worker.workerName}</h3>
                <p className="text-sm text-slate-400 mt-0.5">ID: <span className="font-mono text-cyan-200">{worker.workerId}</span></p>
                <p className="text-sm text-slate-400">Phone: {worker.workerPhone}</p>
              </div>
              <span className={`px-2.5 py-1 rounded-md text-xs font-bold border ${
                worker.activeStatus ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-red-500/10 text-red-400 border-red-500/20'
              }`}>
                {worker.activeStatus ? 'ACTIVE' : 'DISABLED'}
              </span>
            </div>
            
            <div className="flex gap-2 mt-6 pt-4 border-t border-slate-800">
              <button 
                onClick={() => toggleStatus(worker.id)}
                className={`flex-1 py-2 rounded-lg text-sm font-medium flex items-center justify-center gap-2 transition-colors ${
                  worker.activeStatus 
                    ? 'bg-amber-500/10 text-amber-400 hover:bg-amber-500/20'
                    : 'bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20'
                }`}
              >
                {worker.activeStatus ? <UserX size={16} /> : <UserCheck size={16} />}
                {worker.activeStatus ? 'Disable Access' : 'Enable Access'}
              </button>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Add Worker Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
              onClick={() => setIsModalOpen(false)}
            />
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }}
              className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md relative z-10 p-6 shadow-2xl"
            >
              <h2 className="text-xl font-bold text-white mb-6">Create New Worker</h2>
              <form onSubmit={handleAddWorker} className="space-y-4">
                <div>
                  <label className="text-xs font-medium text-slate-400 uppercase tracking-wider mb-1 block">Full Name</label>
                  <input type="text" required value={newWorker.workerName} onChange={e => setNewWorker({...newWorker, workerName: e.target.value})} className="w-full bg-slate-950/50 border border-slate-700 text-white rounded-xl py-2.5 px-4 focus:ring-2 focus:ring-cyan-500 outline-none" />
                </div>
                <div>
                  <label className="text-xs font-medium text-slate-400 uppercase tracking-wider mb-1 block">Phone Number (Login ID)</label>
                  <input type="text" required maxLength={10} value={newWorker.workerPhone} onChange={e => setNewWorker({...newWorker, workerPhone: e.target.value.replace(/\D/g, '')})} className="w-full bg-slate-950/50 border border-slate-700 text-white rounded-xl py-2.5 px-4 focus:ring-2 focus:ring-cyan-500 outline-none" />
                </div>
                <div>
                  <label className="text-xs font-medium text-slate-400 uppercase tracking-wider mb-1 block">Internal Worker ID</label>
                  <input type="text" required value={newWorker.workerId} onChange={e => setNewWorker({...newWorker, workerId: e.target.value})} className="w-full bg-slate-950/50 border border-slate-700 text-white rounded-xl py-2.5 px-4 focus:ring-2 focus:ring-cyan-500 outline-none" placeholder="e.g. W-001" />
                </div>
                <div className="flex gap-3 mt-8 pt-4">
                  <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 py-2.5 rounded-xl font-medium text-slate-300 hover:bg-slate-800 transition-colors">Cancel</button>
                  <button type="submit" disabled={isSubmitting} className="flex-1 bg-cyan-600 hover:bg-cyan-500 text-white rounded-xl font-medium transition-colors disabled:opacity-50">
                    {isSubmitting ? 'Creating...' : 'Create Worker'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
