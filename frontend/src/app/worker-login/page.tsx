"use client";
import { useState } from "react";
import { Phone, KeyRound, ShieldCheck } from "lucide-react";
import { toast } from "react-toastify";
import Cookies from "js-cookie";
import { useRouter } from "next/navigation";

export default function WorkerLogin() {
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleLogin = async () => {
    if (phone.length < 10) return toast.error("Enter valid phone number");
    setLoading(true);
    try {
      const res = await fetch("http://localhost:5000/api/worker/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone })
      });
      const data = await res.json();
      
      if (res.ok) {
        Cookies.set("worker_token", data.token, { expires: 30 });
        toast.success("Worker Login Successful!");
        router.push("/worker/panel");
      } else {
        toast.error(data.error || "Access Denied: Not a registered worker.");
      }
    } catch (err) {
      toast.error("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0a0a0a] relative overflow-hidden">
      {/* Background Effect */}
      <div className="absolute inset-0 z-0 opacity-20" style={{ backgroundImage: 'radial-gradient(#334155 1px, transparent 1px)', backgroundSize: '30px 30px' }}></div>

      <div className="bg-[#111] border border-slate-800 rounded-2xl p-8 max-w-sm w-full relative z-10 shadow-[0_0_30px_rgba(0,0,0,0.5)]">
        <div className="flex flex-col items-center mb-8">
          <div className="w-16 h-16 bg-slate-800 rounded-full flex items-center justify-center mb-4 text-slate-300 border border-slate-700">
            <ShieldCheck size={32} />
          </div>
          <h2 className="text-2xl font-bold font-heading tracking-widest text-slate-200">STAFF PORTAL</h2>
          <p className="text-slate-500 text-sm mt-1">Authorized Personnel Only</p>
        </div>

        <div className="space-y-6">
          <div>
            <label className="block text-slate-400 text-xs font-bold mb-2 uppercase tracking-wider">Mobile Number</label>
            <div className="relative">
              <Phone className="absolute left-4 top-3.5 text-slate-500" size={18} />
              <input 
                type="tel" 
                placeholder="Enter registered number" 
                value={phone}
                onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                className="w-full bg-[#1a1a1a] border border-slate-700 rounded-xl pl-11 pr-4 py-3 text-white focus:outline-none focus:border-slate-500 font-mono"
              />
            </div>
          </div>
          <button 
            onClick={handleLogin} 
            disabled={loading}
            className="w-full bg-slate-200 hover:bg-white text-black font-bold py-3 px-6 rounded-xl transition-all duration-300 disabled:opacity-50 tracking-wider uppercase text-sm"
          >
            {loading ? "Authenticating..." : "Access Scanner"}
          </button>
        </div>
        
        <div className="mt-8 text-center border-t border-slate-800 pt-6">
           <p className="text-xs text-slate-600">IP Logged. Unauthorized access is prohibited.</p>
        </div>
      </div>
    </div>
  );
}
