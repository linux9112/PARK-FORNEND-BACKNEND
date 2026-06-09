"use client";
import { useState } from "react";
import { X, Phone, KeyRound, User } from "lucide-react";
import { toast } from "react-toastify";
import Cookies from "js-cookie";

export default function OTPModal({ onClose, onSuccess }: { onClose: () => void, onSuccess: () => void }) {
  const [step, setStep] = useState(1);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSendOTP = async () => {
    if (phone.length < 10) return toast.error("Enter valid phone number");
    if (name.trim() === "") return toast.error("Enter your full name");
    setLoading(true);
    try {
      const res = await fetch("http://localhost:5000/api/auth/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phoneNumber: phone }),
      });
      const data = await res.json();
      
      if (res.ok) {
        toast.success("OTP Sent!");
        setStep(2);
      } else {
        toast.error(data.message || "Failed to send OTP");
      }
    } catch (err) {
      toast.error("Failed to connect to server");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async () => {
    if (otp.length < 6) return toast.error("Enter valid 6-digit OTP");
    setLoading(true);
    try {
      const res = await fetch("http://localhost:5000/api/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phoneNumber: phone, otp, fullName: name }),
      });
      const data = await res.json();
      
      if (res.ok) {
        Cookies.set("token", data.token, { expires: 7 });
        toast.success("Login Successful!");
        onSuccess();
      } else {
        toast.error(data.message || "Invalid OTP");
      }
    } catch (err) {
      toast.error("Verification failed. Server might be down.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-white/60 backdrop-blur-md p-4">
      <div className="bg-white/95 border border-white/50 rounded-3xl p-8 max-w-md w-full relative shadow-2xl animate-in fade-in zoom-in duration-300">
        <button onClick={onClose} className="absolute top-4 right-4 text-slate-400 hover:text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-full p-2 transition-colors">
          <X size={20} />
        </button>
        
        <h2 className="text-3xl font-heading font-bold text-slate-800 mb-2 text-center">
          {step === 1 ? "Welcome Back" : "Verify Phone"}
        </h2>
        <p className="text-slate-500 font-medium text-center mb-8">
          {step === 1 ? "Enter your phone number to login or signup" : `Enter the OTP sent to ${phone}`}
        </p>

        {step === 1 ? (
          <div className="space-y-6">
            <div className="relative">
              <User className="absolute left-4 top-3.5 text-slate-400" size={20} />
              <input 
                type="text" 
                placeholder="Full Name" 
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="input-field pl-12"
              />
            </div>
            <div className="relative">
              <Phone className="absolute left-4 top-3.5 text-slate-400" size={20} />
              <input 
                type="tel" 
                placeholder="Phone Number" 
                value={phone}
                onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                className="input-field pl-12"
              />
            </div>
            <button 
              onClick={handleSendOTP} 
              disabled={loading}
              className="btn-primary w-full disabled:opacity-50"
            >
              {loading ? "Sending..." : "Send OTP"}
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="relative">
              <KeyRound className="absolute left-4 top-3.5 text-slate-400" size={20} />
              <input 
                type="text" 
                placeholder="6-digit OTP" 
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                className="input-field pl-12 tracking-widest text-lg font-mono"
              />
            </div>
            <button 
              onClick={handleVerifyOTP} 
              disabled={loading}
              className="btn-primary w-full disabled:opacity-50"
            >
              {loading ? "Verifying..." : "Verify & Login"}
            </button>
            <button 
              onClick={() => setStep(1)} 
              className="text-cyan-600 font-bold text-sm hover:underline w-full text-center"
            >
              Change Phone Number
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
