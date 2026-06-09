"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, Calendar as CalendarIcon, Filter, CreditCard, ChevronDown, ChevronUp } from "lucide-react";
import api from "@/services/api";
import { toast } from "react-toastify";

export default function AdminBookings() {
  const [bookings, setBookings] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      const res = await api.get("/admin/bookings");
      setBookings(res.data);
    } catch (err) {
      toast.error("Failed to load bookings");
    } finally {
      setIsLoading(false);
    }
  };

  const filteredBookings = bookings.filter(b => 
    b.bookingId.toLowerCase().includes(searchTerm.toLowerCase()) || 
    (b.user?.phoneNumber || "").includes(searchTerm) ||
    (b.user?.fullName || "").toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Bookings</h1>
          <p className="text-slate-400 mt-1">Monitor all park reservations and payments.</p>
        </div>
        <div className="flex gap-3">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
              <Search size={18} />
            </div>
            <input
              type="text"
              placeholder="Search ID, Name, Phone..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-slate-900/80 border border-slate-700 text-white placeholder-slate-500 rounded-xl py-2 pl-10 pr-4 focus:outline-none focus:ring-2 focus:ring-cyan-500 w-full md:w-64"
            />
          </div>
          <button className="bg-slate-800 hover:bg-slate-700 text-white px-4 py-2 rounded-xl flex items-center gap-2 transition-colors border border-slate-700">
            <Filter size={18} /> Filter
          </button>
        </div>
      </div>

      <div className="space-y-4">
        {isLoading ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cyan-500"></div>
          </div>
        ) : filteredBookings.length === 0 ? (
          <div className="text-center py-12 text-slate-500 bg-slate-900/50 rounded-2xl border border-slate-800">
            No bookings found matching your search.
          </div>
        ) : (
          filteredBookings.map((booking, i) => (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: Math.min(i * 0.05, 0.5) }}
              key={booking.id}
              className="bg-slate-900/50 backdrop-blur-xl border border-slate-800 rounded-2xl overflow-hidden shadow-md"
            >
              <div 
                className="p-5 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 cursor-pointer hover:bg-slate-800/30 transition-colors"
                onClick={() => setExpandedId(expandedId === booking.id ? null : booking.id)}
              >
                <div className="flex items-center gap-4 min-w-[200px]">
                  <div className="w-12 h-12 rounded-xl bg-cyan-500/10 flex items-center justify-center text-cyan-400 border border-cyan-500/20 shrink-0">
                    <CalendarIcon size={20} />
                  </div>
                  <div>
                    <p className="font-bold text-white text-lg">#{booking.bookingId}</p>
                    <p className="text-sm text-slate-400">{new Date(booking.bookingDate).toLocaleDateString()}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-6 flex-1 w-full text-sm">
                  <div>
                    <p className="text-slate-500 mb-1 text-xs uppercase tracking-wider">Customer</p>
                    <p className="text-white font-medium">{booking.user?.fullName || "Guest"}</p>
                    <p className="text-slate-400">{booking.user?.phoneNumber}</p>
                  </div>
                  <div>
                    <p className="text-slate-500 mb-1 text-xs uppercase tracking-wider">Amount</p>
                    <p className="text-white font-bold text-base">₹{booking.amount}</p>
                    <p className="text-slate-400">{booking.totalPersons} Persons</p>
                  </div>
                  <div>
                    <p className="text-slate-500 mb-1 text-xs uppercase tracking-wider">Payment</p>
                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-bold border ${
                      booking.paymentStatus === 'SUCCESS' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 
                      booking.paymentStatus === 'PENDING' ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' : 
                      'bg-red-500/10 text-red-400 border-red-500/20'
                    }`}>
                      <CreditCard size={14} /> {booking.paymentStatus}
                    </span>
                  </div>
                  <div className="flex items-center justify-end">
                    {expandedId === booking.id ? <ChevronUp className="text-slate-500" /> : <ChevronDown className="text-slate-500" />}
                  </div>
                </div>
              </div>

              <AnimatePresence>
                {expandedId === booking.id && (
                  <motion.div 
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="border-t border-slate-800 bg-slate-950/50"
                  >
                    <div className="p-6">
                      <h4 className="text-sm font-semibold text-slate-300 uppercase tracking-wider mb-4">Generated Tickets</h4>
                      {booking.tickets && booking.tickets.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                          {booking.tickets.map((ticket: any) => (
                            <div key={ticket.id} className="bg-slate-900 border border-slate-700 rounded-xl p-4 flex justify-between items-center">
                              <div>
                                <p className="font-mono text-cyan-400 font-bold">{ticket.ticketId}</p>
                                <p className="text-xs text-slate-400 mt-1">{ticket.ticketType} • {ticket.totalPersons} Person(s)</p>
                              </div>
                              <span className={`px-2 py-1 rounded text-[10px] font-bold border ${
                                ticket.status === 'ACTIVE' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 
                                ticket.status === 'USED' ? 'bg-slate-500/10 text-slate-400 border-slate-500/20' : 
                                'bg-red-500/10 text-red-400 border-red-500/20'
                              }`}>
                                {ticket.status}
                              </span>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-sm text-slate-500">No tickets generated for this booking.</p>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
}
