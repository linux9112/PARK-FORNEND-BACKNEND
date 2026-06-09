"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Search, Tag, Power, PowerOff } from "lucide-react";
import api from "@/services/api";
import { toast } from "react-toastify";

export default function AdminCoupons() {
  const [coupons, setCoupons] = useState<any[]>([]);
  const [ticketTypes, setTicketTypes] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  
  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [newCoupon, setNewCoupon] = useState({ 
    code: "", 
    discountType: "PERCENTAGE", 
    discountValue: "", 
    maxUses: "0",
    minTickets: "1",
    minAmount: "0",
    applicableTypes: "ALL",
    expiresAt: ""
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [couponsRes, typesRes] = await Promise.all([
        api.get("/admin/coupons"),
        api.get("/admin/pricing")
      ]);
      setCoupons(couponsRes.data);
      setTicketTypes(typesRes.data);
    } catch (err) {
      toast.error("Failed to load data");
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCoupon.code) return toast.error("Coupon code is required");
    
    setIsSubmitting(true);
    try {
      await api.post("/admin/coupons", {
        ...newCoupon,
        code: newCoupon.code.toUpperCase(),
        discountValue: parseFloat(newCoupon.discountValue) || 0,
        maxUses: parseInt(newCoupon.maxUses) || 0,
        minTickets: parseInt(newCoupon.minTickets) || 1,
        minAmount: parseFloat(newCoupon.minAmount) || 0,
        expiresAt: newCoupon.expiresAt ? new Date(newCoupon.expiresAt).toISOString() : null
      });
      toast.success("Coupon created successfully");
      setIsModalOpen(false);
      setNewCoupon({ 
        code: "", discountType: "PERCENTAGE", discountValue: "", maxUses: "0", 
        minTickets: "1", minAmount: "0", applicableTypes: "ALL", expiresAt: "" 
      });
      fetchData();
    } catch (err: any) {
      toast.error(err.response?.data?.error || "Failed to create coupon");
    } finally {
      setIsSubmitting(false);
    }
  };

  const toggleStatus = async (id: string) => {
    try {
      await api.patch(`/admin/coupons/${id}/toggle`);
      fetchData();
      toast.success("Coupon status updated");
    } catch (err) {
      toast.error("Failed to update status");
    }
  };

  const filteredCoupons = coupons.filter(c => 
    c.code.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Advanced Coupon Rules</h1>
          <p className="text-slate-400 mt-1">Manage promotional discounts, minimum limits, and category restrictions.</p>
        </div>
        <div className="flex gap-3">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
              <Search size={18} />
            </div>
            <input
              type="text"
              placeholder="Search code..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-slate-900/80 border border-slate-700 text-white placeholder-slate-500 rounded-xl py-2 pl-10 pr-4 focus:outline-none focus:ring-2 focus:ring-cyan-500 w-full md:w-48"
            />
          </div>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="bg-cyan-600 hover:bg-cyan-500 text-white px-4 py-2 rounded-xl flex items-center gap-2 font-medium transition-colors shadow-lg shadow-cyan-900/20"
          >
            <Plus size={18} /> Create Code
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {isLoading ? (
          <div className="col-span-full flex justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-500"></div>
          </div>
        ) : filteredCoupons.map((coupon, i) => (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.05 }}
            key={coupon.id}
            className={`bg-slate-900/50 backdrop-blur-xl border ${coupon.isActive ? 'border-cyan-500/50' : 'border-red-900/50 opacity-70'} rounded-2xl p-6 relative group flex flex-col justify-between shadow-xl`}
          >
            <div>
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-2">
                  <Tag className={coupon.isActive ? "text-cyan-400" : "text-slate-500"} size={20} />
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${coupon.isActive ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-red-500/10 text-red-400 border-red-500/20'}`}>
                    {coupon.isActive ? 'ACTIVE' : 'DISABLED'}
                  </span>
                </div>
                <button onClick={() => toggleStatus(coupon.id)} className={`p-1.5 rounded-md hover:bg-slate-800 transition-colors ${coupon.isActive ? 'text-red-400' : 'text-emerald-400'}`}>
                  {coupon.isActive ? <PowerOff size={18} /> : <Power size={18} />}
                </button>
              </div>
              
              <h3 className={`text-3xl font-black font-mono tracking-wider mb-2 ${coupon.isActive ? 'text-white' : 'text-slate-500 line-through'}`}>
                {coupon.code}
              </h3>
              
              <p className="text-xl font-bold text-cyan-400 mb-4">
                {coupon.discountType === 'PERCENTAGE' ? `${coupon.discountValue}% OFF` : `₹${coupon.discountValue} OFF`}
              </p>

              <div className="space-y-2 text-xs text-slate-300 bg-slate-950/50 rounded-lg p-3 border border-slate-800">
                <div className="flex justify-between">
                  <span className="text-slate-500">Applicable on:</span>
                  <span className="font-medium">{coupon.applicableTypes === 'ALL' ? 'All Tickets' : coupon.applicableTypes}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Min Tickets:</span>
                  <span className="font-medium">{coupon.minTickets} ticket(s)</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Min Order Value:</span>
                  <span className="font-medium">₹{coupon.minAmount}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Usage Limit:</span>
                  <span className="font-medium">{coupon.usedCount} / {coupon.maxUses === 0 ? 'Unlimited' : coupon.maxUses}</span>
                </div>
                {coupon.expiresAt && (
                  <div className="flex justify-between text-amber-400">
                    <span>Expires:</span>
                    <span className="font-medium">{new Date(coupon.expiresAt).toLocaleDateString()}</span>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Create Coupon Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
              onClick={() => setIsModalOpen(false)}
            />
            <motion.div 
              initial={{ scale: 0.95, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.95, opacity: 0, y: 20 }}
              className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-2xl relative z-10 p-6 shadow-2xl overflow-y-auto max-h-[90vh]"
            >
              <h2 className="text-xl font-bold text-white mb-6">Create Discount Code</h2>
              <form onSubmit={handleAddCoupon} className="space-y-6">
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-medium text-slate-400 uppercase tracking-wider mb-1 block">Coupon Code</label>
                    <input type="text" required value={newCoupon.code} onChange={e => setNewCoupon({...newCoupon, code: e.target.value.toUpperCase()})} className="w-full bg-slate-950/50 border border-slate-700 text-white rounded-xl py-2.5 px-4 font-mono font-bold uppercase focus:ring-2 focus:ring-cyan-500 outline-none" placeholder="SUMMER2026" />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-slate-400 uppercase tracking-wider mb-1 block">Expiry Date (Optional)</label>
                    <input type="date" value={newCoupon.expiresAt} onChange={e => setNewCoupon({...newCoupon, expiresAt: e.target.value})} min={new Date().toISOString().split('T')[0]} className="w-full bg-slate-950/50 border border-slate-700 text-white rounded-xl py-2.5 px-4 focus:ring-2 focus:ring-cyan-500 outline-none" />
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4 p-4 rounded-xl border border-slate-800 bg-slate-800/20">
                  <div>
                    <label className="text-xs font-medium text-slate-400 uppercase tracking-wider mb-1 block">Discount Type</label>
                    <select value={newCoupon.discountType} onChange={e => setNewCoupon({...newCoupon, discountType: e.target.value as any})} className="w-full bg-slate-950/50 border border-slate-700 text-white rounded-xl py-2.5 px-4 focus:ring-2 focus:ring-cyan-500 outline-none">
                      <option value="PERCENTAGE">Percentage (%)</option>
                      <option value="FLAT">Flat Amount (₹)</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-medium text-slate-400 uppercase tracking-wider mb-1 block">Discount Value</label>
                    <input type="number" required min="1" value={newCoupon.discountValue} onChange={e => setNewCoupon({...newCoupon, discountValue: e.target.value})} className="w-full bg-slate-950/50 border border-slate-700 text-white rounded-xl py-2.5 px-4 focus:ring-2 focus:ring-cyan-500 outline-none" placeholder="e.g. 20" />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-medium text-slate-400 uppercase tracking-wider mb-1 block">Min. Tickets Required</label>
                    <input type="number" required min="1" value={newCoupon.minTickets} onChange={e => setNewCoupon({...newCoupon, minTickets: e.target.value})} className="w-full bg-slate-950/50 border border-slate-700 text-white rounded-xl py-2.5 px-4 focus:ring-2 focus:ring-cyan-500 outline-none" placeholder="e.g. 5 for group discount" />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-slate-400 uppercase tracking-wider mb-1 block">Min. Order Amount (₹)</label>
                    <input type="number" required min="0" value={newCoupon.minAmount} onChange={e => setNewCoupon({...newCoupon, minAmount: e.target.value})} className="w-full bg-slate-950/50 border border-slate-700 text-white rounded-xl py-2.5 px-4 focus:ring-2 focus:ring-cyan-500 outline-none" placeholder="e.g. 2000" />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-medium text-slate-400 uppercase tracking-wider mb-1 block">Applicable Ticket Category</label>
                  <select 
                    value={newCoupon.applicableTypes} 
                    onChange={e => setNewCoupon({...newCoupon, applicableTypes: e.target.value})} 
                    className="w-full bg-slate-950/50 border border-slate-700 text-white rounded-xl py-2.5 px-4 focus:ring-2 focus:ring-cyan-500 outline-none"
                  >
                    <option value="ALL">All Ticket Types (Global)</option>
                    {ticketTypes.filter(t => t.isActive).map(t => (
                      <option key={t.id} value={t.name}>Only {t.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-medium text-slate-400 uppercase tracking-wider mb-1 block">Max Total Uses (0 = Unlimited)</label>
                  <input type="number" required min="0" value={newCoupon.maxUses} onChange={e => setNewCoupon({...newCoupon, maxUses: e.target.value})} className="w-full bg-slate-950/50 border border-slate-700 text-white rounded-xl py-2.5 px-4 focus:ring-2 focus:ring-cyan-500 outline-none" />
                </div>

                <div className="flex gap-3 mt-8 pt-6 border-t border-slate-800">
                  <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 py-3 rounded-xl font-bold text-slate-300 hover:bg-slate-800 transition-colors">Cancel</button>
                  <button type="submit" disabled={isSubmitting} className="flex-1 bg-cyan-600 hover:bg-cyan-500 text-white rounded-xl font-bold transition-colors disabled:opacity-50 shadow-[0_0_15px_rgba(8,145,178,0.3)]">
                    {isSubmitting ? 'Creating...' : 'Create Coupon Rule'}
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
