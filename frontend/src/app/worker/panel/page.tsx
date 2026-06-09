"use client";
import { useState, useEffect } from "react";
import { Html5QrcodeScanner } from "html5-qrcode";
import { QrCode, Search, CheckCircle, XCircle, AlertTriangle, History } from "lucide-react";
import { toast } from "react-toastify";
import Cookies from "js-cookie";
import DigitalTicket from "@/components/DigitalTicket";

export default function WorkerPanel() {
  const [manualId, setManualId] = useState("");
  const [scanResult, setScanResult] = useState<any>(null);
  const [stats, setStats] = useState({ workerName: "Worker", scannedToday: 0, expired: 0 });
  const [isScanning, setIsScanning] = useState(false);
  const [activeTab, setActiveTab] = useState<"Scanner" | "History">("Scanner");
  const [history, setHistory] = useState<any[]>([]);

  const fetchHistory = async () => {
    try {
      const token = Cookies.get("worker_token");
      const res = await fetch("http://localhost:5000/api/worker/history?limit=20", {
        headers: { "Authorization": `Bearer ${token}` }
      });
      if (res.ok) setHistory(await res.json());
    } catch (err) {}
  };

  useEffect(() => {
    if (activeTab === "History") {
      fetchHistory();
    }
  }, [activeTab]);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const token = Cookies.get("worker_token");
      const res = await fetch("http://localhost:5000/api/worker/stats", {
        headers: { "Authorization": `Bearer ${token}` }
      });
      if (res.ok) setStats(await res.json());
    } catch (err) {}
  };

  useEffect(() => {
    if (isScanning) {
      const scanner = new Html5QrcodeScanner(
        "reader",
        { fps: 10, qrbox: { width: 250, height: 250 } },
        false
      );

      scanner.render(
        (decodedText) => {
          scanner.clear();
          setIsScanning(false);
          handleVerify(decodedText);
        },
        (error) => {
          // ignore scan errors
        }
      );

      return () => {
        scanner.clear().catch(e => console.error(e));
      };
    }
  }, [isScanning]);

  const handleVerify = async (ticketId: string) => {
    try {
      const formattedId = ticketId.trim().toUpperCase();
      const token = Cookies.get("worker_token");
      const res = await fetch(`http://localhost:5000/api/worker/scan/${formattedId}`, {
        headers: { "Authorization": `Bearer ${token}` }
      });
      const data = await res.json();
      
      if (!res.ok) throw new Error(data.error || "Verification failed");
      
      setScanResult(data);
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  const handleApprove = async () => {
    try {
      const token = Cookies.get("worker_token");
      const res = await fetch(`http://localhost:5000/api/worker/scan/${scanResult.ticketId}/approve`, {
        method: "POST",
        headers: { "Authorization": `Bearer ${token}` }
      });
      
      if (res.ok) {
        toast.success("Entry Approved!");
        fetchStats();
        setScanResult({ ...scanResult, status: "Used" });
      } else {
        const data = await res.json();
        toast.error(data.error || "Approval failed");
      }
    } catch (err) {
      toast.error("Network error");
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 text-white flex flex-col md:max-w-md md:mx-auto shadow-2xl relative">
      
      {/* Header */}
      <header className="bg-slate-800 p-4 shadow-md sticky top-0 z-10 flex justify-between items-center border-b border-slate-700">
        <h1 className="text-xl font-bold font-heading tracking-wider text-cyan-400">ENTRY GATE</h1>
        <div className="flex gap-2">
          <div className="bg-slate-700 px-3 py-1 rounded text-sm font-medium">Worker: {stats.workerName}</div>
        </div>
      </header>

      {/* Tabs */}
      <div className="bg-slate-800 p-2 border-b border-slate-700 flex">
        <button 
          onClick={() => setActiveTab("Scanner")}
          className={`flex-1 py-2 text-center rounded-lg font-medium transition-colors ${activeTab === 'Scanner' ? 'bg-cyan-500/20 text-cyan-400' : 'text-slate-400 hover:bg-slate-700'}`}
        >
          Scanner
        </button>
        <button 
          onClick={() => setActiveTab("History")}
          className={`flex-1 py-2 text-center rounded-lg font-medium transition-colors ${activeTab === 'History' ? 'bg-cyan-500/20 text-cyan-400' : 'text-slate-400 hover:bg-slate-700'}`}
        >
          History
        </button>
      </div>

      {activeTab === 'Scanner' ? (
        <>
          {/* Stats Area */}
          <div className="p-4 grid grid-cols-2 gap-4 bg-slate-900">
            <div className="bg-slate-800 p-4 rounded-xl border border-slate-700 text-center">
              <p className="text-slate-400 text-xs font-bold uppercase mb-1">Today Scanned</p>
              <p className="text-2xl font-bold text-cyan-400">{stats.scannedToday}</p>
            </div>
            <div className="bg-slate-800 p-4 rounded-xl border border-slate-700 text-center">
              <p className="text-slate-400 text-xs font-bold uppercase mb-1">Expired Found</p>
              <p className="text-2xl font-bold text-red-400">{stats.expired}</p>
            </div>
          </div>

          {/* Action Area */}
      <div className="flex-grow p-4 flex flex-col items-center justify-center">
        
        {!scanResult ? (
          <div className="w-full max-w-sm space-y-6">
            
            {/* Scanner Area */}
            <div className="bg-slate-800 p-6 rounded-2xl border border-slate-700 text-center shadow-lg">
              {isScanning ? (
                <div className="bg-black w-full min-h-[300px] rounded-lg overflow-hidden" id="reader"></div>
              ) : (
                <div className="py-8">
                  <div className="w-20 h-20 bg-cyan-500/10 rounded-full flex items-center justify-center mx-auto mb-4 text-cyan-400">
                    <QrCode size={40} />
                  </div>
                  <h2 className="text-lg font-bold mb-2">Scan Digital Ticket</h2>
                  <p className="text-slate-400 text-sm mb-6">Use device camera to verify QR codes</p>
                  <button onClick={() => setIsScanning(true)} className="btn-primary w-full">
                    Start Scanner
                  </button>
                </div>
              )}
            </div>

            <div className="flex items-center gap-4 text-slate-500 text-sm">
              <div className="flex-grow h-px bg-slate-700"></div>
              <span>OR</span>
              <div className="flex-grow h-px bg-slate-700"></div>
            </div>

            {/* Manual Entry */}
            <div className="bg-slate-800 p-6 rounded-2xl border border-slate-700 shadow-lg">
              <label className="block text-slate-400 text-sm mb-2 font-medium">Enter Ticket ID</label>
              <div className="flex gap-2">
                <input 
                  type="text" 
                  placeholder="TKT-..." 
                  value={manualId}
                  onChange={e => setManualId(e.target.value)}
                  className="input-field uppercase"
                />
                <button 
                  onClick={() => handleVerify(manualId)}
                  disabled={!manualId}
                  className="bg-slate-700 hover:bg-slate-600 text-white px-4 rounded-xl transition-colors disabled:opacity-50"
                >
                  <Search size={20} />
                </button>
              </div>
            </div>

          </div>
        ) : (
          /* Result Area */
          <div className="w-full max-w-sm bg-slate-800 rounded-2xl border border-slate-700 overflow-hidden shadow-2xl animate-in slide-in-from-bottom-8">
            
            <div className={`p-6 text-center ${
              scanResult.status === 'Active' ? 'bg-green-500/20 border-b border-green-500/30' :
              scanResult.status === 'Expired' ? 'bg-red-500/20 border-b border-red-500/30' :
              'bg-amber-500/20 border-b border-amber-500/30'
            }`}>
              {scanResult.status === 'Active' && <CheckCircle className="mx-auto text-green-400 mb-2" size={48} />}
              {scanResult.status === 'Expired' && <XCircle className="mx-auto text-red-400 mb-2" size={48} />}
              {scanResult.status === 'Used' && <AlertTriangle className="mx-auto text-amber-400 mb-2" size={48} />}
              
              <h2 className={`text-2xl font-bold ${
                scanResult.status === 'Active' ? 'text-green-400' :
                scanResult.status === 'Expired' ? 'text-red-400' : 'text-amber-400'
              }`}>
                {scanResult.status === 'Active' ? 'Valid Entry ✅' : 
                 scanResult.status === 'Expired' ? 'Ticket Expired ❌' : 
                 'Already Used ❌'}
              </h2>
            </div>

            <div className="p-6 space-y-4">
              <div className="px-4 py-3 bg-slate-900/50 rounded-xl border border-slate-700/50 flex justify-between items-center">
                <span className="text-slate-400 text-sm font-bold uppercase tracking-wider">Visitor</span>
                <span className="text-white font-medium">{scanResult.userName || 'Aquaxa Guest'}</span>
              </div>

              <div className="w-full">
                <DigitalTicket ticket={{
                  id: scanResult.ticketId,
                  ticketId: scanResult.ticketId,
                  type: scanResult.ticketType,
                  visitDate: scanResult.visitDate,
                  status: scanResult.status,
                  totalPersons: scanResult.totalPersons,
                  userName: scanResult.userName,
                  bookingDate: scanResult.bookingDate,
                  paymentStatus: scanResult.paymentStatus
                }} />
              </div>

              <div className="pt-4 grid grid-cols-2 gap-3">
                <button 
                  onClick={() => setScanResult(null)}
                  className="bg-slate-700 hover:bg-slate-600 text-white font-medium py-3 rounded-xl transition-colors col-span-2 md:col-span-1"
                >
                  {scanResult.status === 'Active' ? 'Cancel' : 'Close & Next Scan'}
                </button>
                {scanResult.status === 'Active' && (
                  <button 
                    onClick={handleApprove}
                    className="bg-green-500 hover:bg-green-400 text-white font-bold py-3 rounded-xl transition-colors shadow-[0_0_15px_rgba(34,197,94,0.4)] col-span-2 md:col-span-1"
                  >
                    Approve Entry
                  </button>
                )}
              </div>
            </div>

          </div>
        )}

      </div>
      </>
      ) : (
        <div className="flex-grow p-4 overflow-y-auto">
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2"><History className="text-cyan-400" /> Scan History</h2>
          <div className="space-y-3">
            {history.length === 0 ? (
              <p className="text-slate-400 text-center py-8">No scan history available.</p>
            ) : (
              history.map((item, idx) => (
                <div key={idx} className="bg-slate-800 p-4 rounded-xl border border-slate-700 flex justify-between items-center">
                  <div>
                    <p className="font-bold text-white">{item.ticketId}</p>
                    <p className="text-sm text-slate-400">{item.userName} • {item.totalPersons} Person(s)</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-slate-500">{new Date(item.scannedAt).toLocaleTimeString()}</p>
                    <p className="text-sm font-medium text-green-400">Approved</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
