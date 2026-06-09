"use client";
import { useState, useEffect } from "react";
import { Users, Ticket, IndianRupee, Activity, Search, LogOut, ShieldCheck, Plus, Trash2 } from "lucide-react";
import Link from "next/link";
import Cookies from "js-cookie";

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState<"overview" | "bookings" | "tickets" | "workers" | "pricing">("overview");
  const [workerPhone, setWorkerPhone] = useState("");
  const [workers, setWorkers] = useState<string[]>([]);
  const [pricing, setPricing] = useState({ standard: 800, vip: 1500, event: 5000 });
  const [loadingPricing, setLoadingPricing] = useState(false);

  useEffect(() => {
    // Load mock workers from cookies
    const allowed = Cookies.get("allowed_workers");
    if (allowed) {
      setWorkers(JSON.parse(allowed));
    }
  }, []);

  const handleAddWorker = () => {
    if (workerPhone.length >= 10) {
      const newWorkers = [...workers, workerPhone];
      setWorkers(newWorkers);
      Cookies.set("allowed_workers", JSON.stringify(newWorkers), { expires: 365 });
      setWorkerPhone("");
    }
  };

  const handleRemoveWorker = (phone: string) => {
    const newWorkers = workers.filter(w => w !== phone);
    setWorkers(newWorkers);
    Cookies.set("allowed_workers", JSON.stringify(newWorkers), { expires: 365 });
  };

  const stats = {
    totalRevenue: 45000,
    ticketsSoldToday: 120,
    visitorsEntered: 85,
    pendingBookings: 12,
    activeTickets: 300,
    expiredTickets: 45
  };

  return (
    <div className="min-h-screen bg-slate-900 flex text-white font-sans">
      
      {/* Sidebar */}
      <aside className="w-64 bg-slate-800 border-r border-slate-700 hidden md:flex flex-col">
        <div className="p-6 border-b border-slate-700">
          <Link href="/" className="flex items-center gap-3">
            <span className="font-heading font-bold text-2xl tracking-wider text-cyan-400">
              AQUAXA <span className="text-sm text-slate-400 block">ADMIN</span>
            </span>
          </Link>
        </div>
        
        <nav className="flex-1 p-4 space-y-2">
          <button 
            onClick={() => setActiveTab("overview")}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${activeTab === 'overview' ? 'bg-cyan-500/10 text-cyan-400' : 'text-slate-400 hover:bg-slate-700 hover:text-white'}`}
          >
            <Activity size={20} />
            <span className="font-medium">Overview</span>
          </button>
          <button 
            onClick={() => setActiveTab("bookings")}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${activeTab === 'bookings' ? 'bg-cyan-500/10 text-cyan-400' : 'text-slate-400 hover:bg-slate-700 hover:text-white'}`}
          >
            <IndianRupee size={20} />
            <span className="font-medium">Bookings</span>
          </button>
          <button 
            onClick={() => setActiveTab("tickets")}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${activeTab === 'tickets' ? 'bg-cyan-500/10 text-cyan-400' : 'text-slate-400 hover:bg-slate-700 hover:text-white'}`}
          >
            <Ticket size={20} />
            <span className="font-medium">Tickets & Entry</span>
          </button>
          <button 
            onClick={() => setActiveTab("workers")}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${activeTab === 'workers' ? 'bg-cyan-500/10 text-cyan-400' : 'text-slate-400 hover:bg-slate-700 hover:text-white'}`}
          >
            <ShieldCheck size={20} />
            <span className="font-medium">Worker Management</span>
          </button>
        </nav>

        <div className="p-4 border-t border-slate-700">
          <button onClick={() => window.location.href = "/"} className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-red-400 hover:bg-red-500/10 transition-colors">
            <LogOut size={20} />
            <span className="font-medium">Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto">
        <header className="bg-slate-800 p-6 flex justify-between items-center border-b border-slate-700 sticky top-0 z-20">
          <h1 className="text-2xl font-bold font-heading capitalize">{activeTab}</h1>
          <div className="flex items-center gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-2.5 text-slate-500" size={18} />
              <input type="text" placeholder="Search..." className="bg-slate-900 border border-slate-700 rounded-full pl-10 pr-4 py-2 text-sm focus:outline-none focus:border-cyan-500" />
            </div>
            <div className="w-10 h-10 bg-gradient-to-tr from-cyan-500 to-blue-500 rounded-full flex items-center justify-center font-bold shadow-lg shadow-cyan-500/20">
              A
            </div>
          </div>
        </header>

        <div className="p-6 md:p-8">
          
          {activeTab === "overview" && (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4">
              
              {/* Stat Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="bg-slate-800 p-6 rounded-2xl border border-slate-700 shadow-lg relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-4 opacity-10"><IndianRupee size={80} /></div>
                  <p className="text-slate-400 font-bold uppercase text-xs tracking-wider mb-2">Total Revenue Today</p>
                  <p className="text-3xl font-bold text-white">₹{stats.totalRevenue.toLocaleString()}</p>
                  <p className="text-green-400 text-sm mt-2 font-medium">+15% from yesterday</p>
                </div>
                
                <div className="bg-slate-800 p-6 rounded-2xl border border-slate-700 shadow-lg relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-4 opacity-10"><Ticket size={80} /></div>
                  <p className="text-slate-400 font-bold uppercase text-xs tracking-wider mb-2">Tickets Sold Today</p>
                  <p className="text-3xl font-bold text-white">{stats.ticketsSoldToday}</p>
                </div>
                
                <div className="bg-slate-800 p-6 rounded-2xl border border-slate-700 shadow-lg relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-4 opacity-10"><Users size={80} /></div>
                  <p className="text-slate-400 font-bold uppercase text-xs tracking-wider mb-2">Visitors Entered</p>
                  <p className="text-3xl font-bold text-white">{stats.visitorsEntered}</p>
                </div>

                <div className="bg-slate-800 p-6 rounded-2xl border border-slate-700 shadow-lg relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-4 opacity-10"><Activity size={80} /></div>
                  <p className="text-slate-400 font-bold uppercase text-xs tracking-wider mb-2">Pending Bookings</p>
                  <p className="text-3xl font-bold text-amber-400">{stats.pendingBookings}</p>
                </div>
              </div>

              {/* System Health */}
              <div className="bg-slate-800 rounded-2xl border border-slate-700 p-6">
                <h2 className="text-xl font-bold mb-6">Ticket System Status</h2>
                <div className="flex gap-4">
                  <div className="flex-1 bg-slate-900 rounded-xl p-4 border border-slate-700 text-center">
                    <p className="text-cyan-400 font-bold text-2xl mb-1">{stats.activeTickets}</p>
                    <p className="text-slate-400 text-xs uppercase tracking-widest font-bold">Active</p>
                  </div>
                  <div className="flex-1 bg-slate-900 rounded-xl p-4 border border-slate-700 text-center">
                    <p className="text-slate-400 font-bold text-2xl mb-1">{stats.visitorsEntered}</p>
                    <p className="text-slate-400 text-xs uppercase tracking-widest font-bold">Used</p>
                  </div>
                  <div className="flex-1 bg-slate-900 rounded-xl p-4 border border-slate-700 text-center">
                    <p className="text-red-400 font-bold text-2xl mb-1">{stats.expiredTickets}</p>
                    <p className="text-slate-400 text-xs uppercase tracking-widest font-bold">Expired</p>
                  </div>
                </div>
              </div>
              
            </div>
          )}

          {(activeTab === "bookings" || activeTab === "tickets") && (
            <div className="bg-slate-800 rounded-2xl border border-slate-700 overflow-hidden animate-in fade-in">
              <div className="p-6 border-b border-slate-700 flex justify-between items-center">
                <h2 className="text-lg font-bold">Recent {activeTab}</h2>
                <button className="btn-outline py-1 px-4 text-sm">Export CSV</button>
              </div>
              <div className="p-8 text-center text-slate-500">
                <p>Data table placeholder. Connects to `GET /api/admin/{activeTab}`</p>
              </div>
            </div>
          )}

          {activeTab === "workers" && (
            <div className="bg-slate-800 rounded-2xl border border-slate-700 overflow-hidden animate-in fade-in">
              <div className="p-6 border-b border-slate-700">
                <h2 className="text-lg font-bold mb-2">Worker Management</h2>
                <p className="text-slate-400 text-sm">Add phone numbers that are authorized to login to the Worker Panel scanner.</p>
              </div>
              <div className="p-6 border-b border-slate-700 bg-slate-900/50">
                <div className="flex gap-4 max-w-md">
                  <input 
                    type="tel" 
                    placeholder="Enter Worker Mobile Number" 
                    value={workerPhone}
                    onChange={(e) => setWorkerPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                    className="flex-1 bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-cyan-500 transition-colors"
                  />
                  <button 
                    onClick={handleAddWorker}
                    disabled={workerPhone.length < 10}
                    className="bg-cyan-500 hover:bg-cyan-400 text-white px-6 py-3 rounded-xl font-bold transition-colors disabled:opacity-50 flex items-center gap-2"
                  >
                    <Plus size={20} />
                    Add
                  </button>
                </div>
              </div>
              <div className="p-6">
                <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4">Authorized Workers ({workers.length})</h3>
                <div className="space-y-3 max-w-md">
                  {workers.length === 0 ? (
                    <p className="text-slate-500 text-sm">No workers added yet.</p>
                  ) : (
                    workers.map((phone, idx) => (
                      <div key={idx} className="flex justify-between items-center bg-slate-900 border border-slate-700 p-4 rounded-xl">
                        <div className="flex items-center gap-3">
                          <ShieldCheck size={18} className="text-cyan-500" />
                          <span className="font-mono text-white tracking-widest">{phone}</span>
                        </div>
                        <button 
                          onClick={() => handleRemoveWorker(phone)}
                          className="text-red-400 hover:text-red-300 hover:bg-red-400/10 p-2 rounded-lg transition-colors"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}

        </div>
      </main>
    </div>
  );
}
