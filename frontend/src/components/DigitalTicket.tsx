"use client";
import { useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { motion, AnimatePresence } from "framer-motion";
import { Download, Share2, ChevronDown, ChevronUp, User, Users, Calendar, Clock, CreditCard, Ticket as TicketIcon } from "lucide-react";

interface TicketProps {
  ticket: {
    id: string;
    ticketId: string;
    type: string;
    visitDate: string;
    status: "Active" | "Used" | "Expired" | string;
    totalPersons?: number;
    userName?: string;
    bookingDate?: string;
    paymentStatus?: string;
  };
}

export default function DigitalTicket({ ticket }: TicketProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const isStatusActive = ticket.status.toLowerCase() === "active";
  const isStatusUsed = ticket.status.toLowerCase() === "used";
  const isStatusExpired = ticket.status.toLowerCase() === "expired";

  const getStatusStyles = () => {
    if (isStatusActive) {
      return {
        badge: "bg-green-500/20 text-green-400 border-green-500/50 shadow-[0_0_15px_rgba(34,197,94,0.3)]",
        border: "border-green-500/30",
        glow: "shadow-[0_0_30px_rgba(34,197,94,0.15)]",
        icon: "text-green-400"
      };
    }
    if (isStatusExpired) {
      return {
        badge: "bg-red-500/20 text-red-400 border-red-500/50 shadow-[0_0_15px_rgba(239,68,68,0.3)]",
        border: "border-red-500/30",
        glow: "shadow-[0_0_30px_rgba(239,68,68,0.15)]",
        icon: "text-red-400"
      };
    }
    // Used
    return {
      badge: "bg-slate-700/50 text-slate-400 border-slate-600/50",
      border: "border-slate-700",
      glow: "shadow-none",
      icon: "text-slate-400"
    };
  };

  const styles = getStatusStyles();

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'My Aquaxa Pass',
          text: `Here is my Aquaxa Water Park entry pass! ID: ${ticket.ticketId}`,
          url: window.location.href,
        });
      } catch (err) {
        console.error("Share failed", err);
      }
    } else {
      alert("Sharing is not supported on this device.");
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.01 }}
      className={`relative w-full overflow-hidden rounded-3xl border transition-all duration-500 bg-slate-900/60 backdrop-blur-xl ${styles.border} ${styles.glow} ${isStatusUsed ? 'grayscale-[0.5] opacity-90' : ''}`}
    >
      {/* Decorative Background Glows */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-500/10 rounded-full blur-[80px] pointer-events-none -z-10" />
      <div className="absolute bottom-0 left-0 w-64 h-64 bg-blue-500/10 rounded-full blur-[80px] pointer-events-none -z-10" />

      {/* Header Area */}
      <div className="p-6 md:p-8 flex flex-col md:flex-row gap-6 relative z-10">
        
        {/* Main Content */}
        <div className="flex-1 border-b md:border-b-0 md:border-r border-slate-700/50 border-dashed pb-6 md:pb-0 md:pr-8">
          <div className="flex justify-between items-start mb-8">
            <div>
              <h2 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-blue-400 font-sans tracking-tight">
                AQUAXA PASS
              </h2>
              <p className="text-slate-400 font-mono mt-1 tracking-wider text-sm">{ticket.ticketId}</p>
            </div>
            <div className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest border backdrop-blur-md ${styles.badge}`}>
              {ticket.status}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-y-6 gap-x-4">
            <div>
              <p className="text-slate-500 text-xs uppercase font-bold tracking-widest mb-1 flex items-center gap-1.5">
                <TicketIcon size={14} /> Pass Type
              </p>
              <p className="text-slate-200 font-semibold text-lg">{ticket.type}</p>
            </div>
            <div>
              <p className="text-slate-500 text-xs uppercase font-bold tracking-widest mb-1 flex items-center gap-1.5">
                <Users size={14} /> Admissions
              </p>
              <p className="text-slate-200 font-semibold text-lg">
                {ticket.totalPersons || 1} Person{(ticket.totalPersons || 1) > 1 ? 's' : ''}
              </p>
            </div>
            <div className="col-span-2">
              <p className="text-slate-500 text-xs uppercase font-bold tracking-widest mb-1 flex items-center gap-1.5">
                <Calendar size={14} /> Visit Date
              </p>
              <p className="text-white font-bold text-xl">
                {new Date(ticket.visitDate).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
              </p>
            </div>
          </div>
        </div>

        {/* QR Section */}
        <div className="flex flex-col items-center justify-center shrink-0 w-full md:w-48 relative">
          {/* Ticket Notches */}
          <div className="hidden md:block absolute -top-8 -left-3 w-6 h-6 bg-slate-950 rounded-full border-r border-b border-slate-700/50" />
          <div className="hidden md:block absolute -bottom-8 -left-3 w-6 h-6 bg-slate-950 rounded-full border-r border-t border-slate-700/50" />

          <div className={`p-3 bg-white rounded-2xl shadow-xl transition-all duration-300 ${!isStatusActive ? 'opacity-40' : 'group-hover:shadow-[0_0_20px_rgba(255,255,255,0.2)]'}`}>
            <QRCodeSVG value={ticket.ticketId} size={140} level="H" />
          </div>
          <p className="text-slate-500 text-[10px] mt-4 uppercase tracking-[0.2em] font-bold">Scan at Entrance</p>
        </div>
      </div>

      {/* Expandable Details Section */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden border-t border-slate-800/50 bg-slate-900/40 relative z-0"
          >
            <div className="p-6 md:p-8 grid grid-cols-2 md:grid-cols-4 gap-6">
              <div>
                <p className="text-slate-500 text-xs uppercase font-bold tracking-widest mb-1 flex items-center gap-1.5">
                  <User size={14} /> Booked By
                </p>
                <p className="text-slate-300 text-sm font-medium">{ticket.userName || 'Aquaxa Guest'}</p>
              </div>
              <div>
                <p className="text-slate-500 text-xs uppercase font-bold tracking-widest mb-1 flex items-center gap-1.5">
                  <Clock size={14} /> Booked On
                </p>
                <p className="text-slate-300 text-sm font-medium">
                  {ticket.bookingDate ? new Date(ticket.bookingDate).toLocaleDateString() : 'N/A'}
                </p>
              </div>
              <div>
                <p className="text-slate-500 text-xs uppercase font-bold tracking-widest mb-1 flex items-center gap-1.5">
                  <CreditCard size={14} /> Payment
                </p>
                <p className="text-slate-300 text-sm font-medium">{ticket.paymentStatus || 'SUCCESS'}</p>
              </div>
              <div className="flex gap-3 items-end md:justify-end">
                <button onClick={handleShare} className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg transition-colors" title="Share Ticket">
                  <Share2 size={18} />
                </button>
                <button className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg transition-colors" title="Download Pass">
                  <Download size={18} />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom Toggle Bar */}
      <button 
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full py-3 bg-slate-800/30 hover:bg-slate-800/50 border-t border-slate-800/50 flex justify-center items-center text-slate-400 hover:text-white transition-colors relative z-10"
      >
        <span className="text-xs uppercase tracking-widest font-bold mr-2">
          {isExpanded ? 'Hide Details' : 'View Full Ticket'}
        </span>
        {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
      </button>

      {/* Expired / Used overlay watermark */}
      {!isStatusActive && (
        <div className="absolute inset-0 z-20 pointer-events-none flex items-center justify-center overflow-hidden">
          <div className={`text-6xl md:text-8xl font-black uppercase tracking-widest transform -rotate-12 opacity-10 ${isStatusUsed ? 'text-slate-500' : 'text-red-500'}`}>
            {ticket.status}
          </div>
        </div>
      )}
    </motion.div>
  );
}
