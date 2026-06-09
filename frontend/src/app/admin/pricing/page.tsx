"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { IndianRupee, Save, Plus, Trash2, Edit2, Settings as SettingsIcon } from "lucide-react";
import api from "@/services/api";
import { toast } from "react-toastify";

export default function AdminPricing() {
  const [ticketTypes, setTicketTypes] = useState<any[]>([]);
  const [settings, setSettings] = useState({ maxBookingDays: 30 });
  
  const [isLoading, setIsLoading] = useState(true);
  const [isSavingSettings, setIsSavingSettings] = useState(false);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  
  const [formData, setFormData] = useState({
    name: "",
    price: "",
    description: ""
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [pricingRes, settingsRes] = await Promise.all([
        api.get("/admin/pricing"),
        api.get("/admin/settings")
      ]);
      setTicketTypes(pricingRes.data);
      setSettings(settingsRes.data);
    } catch (err) {
      toast.error("Failed to load data");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingSettings(true);
    try {
      await api.put("/admin/settings", settings);
      toast.success("Settings updated");
    } catch (err) {
      toast.error("Failed to update settings");
    } finally {
      setIsSavingSettings(false);
    }
  };

  const handleSaveTicketType = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      if (editingId) {
        await api.put(`/admin/pricing/${editingId}`, formData);
        toast.success("Ticket Type updated");
      } else {
        await api.post("/admin/pricing", formData);
        toast.success("Ticket Type created");
      }
      setIsModalOpen(false);
      fetchData();
    } catch (err: any) {
      toast.error(err.response?.data?.error || "Failed to save ticket type");
    } finally {
      setIsSubmitting(false);
    }
  };

  const toggleStatus = async (id: string) => {
    try {
      await api.patch(`/admin/pricing/${id}/toggle`);
      fetchData();
      toast.success("Status updated");
    } catch (err) {
      toast.error("Failed to update status");
    }
  };

  const openEdit = (t: any) => {
    setEditingId(t.id);
    setFormData({ name: t.name, price: t.price.toString(), description: t.description || "" });
    setIsModalOpen(true);
  };

  const openNew = () => {
    setEditingId(null);
    setFormData({ name: "", price: "", description: "" });
    setIsModalOpen(true);
  };

  if (isLoading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-500"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold text-white tracking-tight">System Configuration</h1>
        <p className="text-slate-400 mt-1">Manage ticket categories, pricing, and global booking limits.</p>
      </div>

      {/* Booking Settings */}
      <div className="bg-slate-900/50 backdrop-blur-xl border border-slate-800 rounded-2xl p-6 shadow-xl">
        <h3 className="text-lg font-bold text-white flex items-center gap-2 mb-6">
          <SettingsIcon className="text-cyan-400" size={20} /> Booking Limitations
        </h3>
        <form onSubmit={handleSaveSettings} className="flex flex-col md:flex-row gap-6 items-end">
          <div className="flex-1 w-full">
            <label className="text-sm font-bold text-slate-300 mb-2 block">Maximum Advance Booking Days</label>
            <p className="text-xs text-slate-500 mb-3">How many days into the future can users book tickets?</p>
            <input
              type="number"
              min="1"
              max="365"
              value={settings.maxBookingDays}
              onChange={e => setSettings({ ...settings, maxBookingDays: parseInt(e.target.value) || 0 })}
              className="w-full bg-slate-950/50 border border-slate-700 text-white rounded-xl py-3 px-4 focus:ring-2 focus:ring-cyan-500 outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={isSavingSettings}
            className="bg-slate-800 hover:bg-slate-700 text-white px-8 py-3 rounded-xl font-bold transition-all w-full md:w-auto"
          >
            {isSavingSettings ? "Saving..." : "Save Limit"}
          </button>
        </form>
      </div>

      {/* Ticket Types */}
      <div className="bg-slate-900/50 backdrop-blur-xl border border-slate-800 rounded-2xl p-6 shadow-xl">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <IndianRupee className="text-emerald-400" size={20} /> Dynamic Ticket Types
          </h3>
          <button 
            onClick={openNew}
            className="bg-cyan-600 hover:bg-cyan-500 text-white px-4 py-2 rounded-xl flex items-center gap-2 font-medium transition-colors text-sm"
          >
            <Plus size={16} /> Add Ticket Type
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {ticketTypes.map(type => (
            <div key={type.id} className={`border rounded-xl p-5 relative flex flex-col justify-between ${type.isActive ? 'border-slate-700 bg-slate-800/30' : 'border-red-900/30 bg-red-950/10'}`}>
              <div>
                <div className="flex justify-between items-start mb-2">
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${type.isActive ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-red-500/10 text-red-400 border-red-500/20'}`}>
                    {type.isActive ? 'ACTIVE' : 'DISABLED'}
                  </span>
                  <div className="flex gap-2">
                    <button onClick={() => openEdit(type)} className="text-slate-400 hover:text-white p-1"><Edit2 size={16} /></button>
                  </div>
                </div>
                <h4 className="text-xl font-bold text-white mb-1">{type.name}</h4>
                <p className="text-2xl font-black text-cyan-400 mb-2">₹{type.price}</p>
                <p className="text-xs text-slate-400 leading-relaxed min-h-[40px]">{type.description || "No description provided."}</p>
              </div>
              <button 
                onClick={() => toggleStatus(type.id)}
                className={`w-full mt-4 py-2 rounded-lg text-xs font-bold transition-colors ${type.isActive ? 'bg-slate-900 text-red-400 hover:bg-red-900/20' : 'bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20'}`}
              >
                {type.isActive ? 'Disable Ticket' : 'Enable Ticket'}
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Modal */}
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
              <h2 className="text-xl font-bold text-white mb-6">{editingId ? 'Edit Ticket Type' : 'Create Ticket Type'}</h2>
              <form onSubmit={handleSaveTicketType} className="space-y-4">
                <div>
                  <label className="text-xs font-medium text-slate-400 uppercase tracking-wider mb-1 block">Ticket Name</label>
                  <input type="text" required disabled={!!editingId} value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full bg-slate-950/50 border border-slate-700 text-white rounded-xl py-2.5 px-4 focus:ring-2 focus:ring-cyan-500 outline-none disabled:opacity-50" placeholder="e.g. VIP Pass" />
                </div>
                <div>
                  <label className="text-xs font-medium text-slate-400 uppercase tracking-wider mb-1 block">Price (₹)</label>
                  <input type="number" required min="0" value={formData.price} onChange={e => setFormData({...formData, price: e.target.value})} className="w-full bg-slate-950/50 border border-slate-700 text-white rounded-xl py-2.5 px-4 focus:ring-2 focus:ring-cyan-500 outline-none" placeholder="e.g. 1500" />
                </div>
                <div>
                  <label className="text-xs font-medium text-slate-400 uppercase tracking-wider mb-1 block">Description</label>
                  <textarea rows={3} value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="w-full bg-slate-950/50 border border-slate-700 text-white rounded-xl py-2.5 px-4 focus:ring-2 focus:ring-cyan-500 outline-none resize-none" placeholder="What does this include?" />
                </div>
                <div className="flex gap-3 mt-8 pt-4 border-t border-slate-800">
                  <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 py-2.5 rounded-xl font-medium text-slate-300 hover:bg-slate-800 transition-colors">Cancel</button>
                  <button type="submit" disabled={isSubmitting} className="flex-1 bg-cyan-600 hover:bg-cyan-500 text-white rounded-xl font-medium transition-colors disabled:opacity-50">
                    {isSubmitting ? 'Saving...' : 'Save Ticket'}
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
