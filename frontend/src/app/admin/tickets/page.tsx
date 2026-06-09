"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Search, Ticket, QrCode, ShieldAlert, CheckCircle2, History, Calendar as CalendarIcon } from "lucide-react";
import api from "@/services/api";
import { toast } from "react-toastify";

export default function AdminTickets() {
  const [tickets, setTickets] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchTickets();
  }, []);

  const fetchTickets = async () => {
    try {
      const res = await api.get("/admin/tickets");
      setTickets(res.data);
    } catch (err) {
      toast.error("Failed to load tickets");
    } finally {
      setIsLoading(false);
    }
  };

  const filteredTickets = tickets.filter(t => 
    t.ticketId.toLowerCase().includes(searchTerm.toLowerCase()) || 
    (t.booking?.user?.phoneNumber || "").includes(searchTerm)
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Ticket Verification Logs</h1>
          <p className="text-slate-400 mt-1">Track ticket statuses and scan history.</p>
        </div>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
            <Search size={18} />
          </div>
          <input
            type="text"
            placeholder="Search Ticket ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="bg-slate-900/80 border border-slate-700 text-white placeholder-slate-500 rounded-xl py-2 pl-10 pr-4 focus:outline-none focus:ring-2 focus:ring-cyan-500 w-full md:w-64"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          {isLoading ? (
            <div className="flex justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cyan-500"></div>
            </div>
          ) : filteredTickets.length === 0 ? (
            <div className="text-center py-12 text-slate-500 bg-slate-900/50 rounded-2xl border border-slate-800">
              No tickets found.
            </div>
          ) : (
            filteredTickets.map((ticket, i) => (
              <motion.div 
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: Math.min(i * 0.05, 0.5) }}
                key={ticket.id}
                className="bg-slate-900/50 backdrop-blur-xl border border-slate-800 rounded-2xl p-5 hover:bg-slate-800/30 transition-colors shadow-md flex flex-col md:flex-row justify-between gap-4"
              >
                <div className="flex items-start gap-4">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 border ${
                    ticket.status === 'ACTIVE' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                    ticket.status === 'USED' ? 'bg-slate-500/10 text-slate-400 border-slate-500/20' :
                    'bg-red-500/10 text-red-400 border-red-500/20'
                  }`}>
                    <Ticket size={24} />
                  </div>
                  <div>
                    <h3 className="font-bold text-lg text-white font-mono">{ticket.ticketId}</h3>
                    <p className="text-sm text-slate-400 mt-1">
                      {ticket.ticketType} • {ticket.totalPersons} Person(s)
                    </p>
                    <p className="text-xs text-slate-500 mt-2 flex items-center gap-1">
                      <CalendarIcon size={12} /> Visit: {new Date(ticket.visitDate).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                <div className="flex flex-col items-start md:items-end justify-center border-t md:border-t-0 md:border-l border-slate-800 pt-4 md:pt-0 md:pl-6">
                  <span className={`px-3 py-1 rounded-md text-xs font-bold border mb-2 ${
                    ticket.status === 'ACTIVE' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                    ticket.status === 'USED' ? 'bg-slate-500/10 text-slate-400 border-slate-500/20' :
                    'bg-red-500/10 text-red-400 border-red-500/20'
                  }`}>
                    {ticket.status}
                  </span>
                  {ticket.usedAt && (
                    <p className="text-xs text-slate-500 flex items-center gap-1">
                      <History size={12} /> Scanned: {new Date(ticket.usedAt).toLocaleString()}
                    </p>
                  )}
                  <p className="text-xs text-slate-500 mt-1">
                    Booked by: {ticket.booking?.user?.phoneNumber}
                  </p>
                </div>
              </motion.div>
            ))
          )}
        </div>

        {/* Scan History Feed */}
        <div className="bg-slate-900/50 backdrop-blur-xl border border-slate-800 rounded-2xl p-6 h-fit sticky top-24">
          <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
            <QrCode className="text-cyan-400" size={20} /> Live Scan Feed
          </h3>
          
          <div className="space-y-4">
            {tickets.flatMap(t => t.scans || []).sort((a, b) => new Date(b.scannedAt).getTime() - new Date(a.scannedAt).getTime()).slice(0, 10).length > 0 ? (
              tickets.flatMap(t => t.scans || []).sort((a, b) => new Date(b.scannedAt).getTime() - new Date(a.scannedAt).getTime()).slice(0, 10).map((scan: any) => (
                <div key={scan.id} className="flex gap-3 pb-4 border-b border-slate-800/50 last:border-0">
                  <div className="mt-1">
                    {scan.status.includes('SUCCESS') ? (
                      <CheckCircle2 size={16} className="text-emerald-400" />
                    ) : (
                      <ShieldAlert size={16} className="text-red-400" />
                    )}
                  </div>
                  <div>
                    <p className="text-sm text-slate-300">
                      Ticket <span className="font-mono text-cyan-400">{tickets.find(t => t.id === scan.ticketId)?.ticketId}</span>
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Scanned by Worker: {scan.worker?.fullName}
                    </p>
                    <p className="text-[10px] text-slate-600 mt-1">
                      {new Date(scan.scannedAt).toLocaleString()} • {scan.status}
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-sm text-slate-500 text-center py-8">No scan activity yet.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
