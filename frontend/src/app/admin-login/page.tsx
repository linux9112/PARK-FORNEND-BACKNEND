"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import api from "@/services/api";
import Cookies from "js-cookie";
import { Loader2, Phone, ShieldCheck, Lock } from "lucide-react";

export default function AdminLogin() {
  const router = useRouter();
  
  const [step, setStep] = useState<"details" | "otp">("details");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  
  const [isLoading, setIsLoading] = useState(false);
  const [countdown, setCountdown] = useState(0);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (countdown > 0) {
      timer = setTimeout(() => setCountdown((c) => c - 1), 1000);
    }
    return () => clearTimeout(timer);
  }, [countdown]);

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (phoneNumber.length !== 10) {
      toast.error("Please enter a valid 10-digit phone number");
      return;
    }

    setIsLoading(true);
    try {
      await api.post("/auth/request-otp", {
        phoneNumber,
        type: "login"
      });
      
      toast.success(`OTP sent to Administrator`);
      setStep("otp");
      setCountdown(60);
    } catch (err: any) {
      toast.error(err.response?.data?.error || "Failed to send OTP. Are you sure this is the admin number?");
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    const enteredOtp = otp.join("");
    if (enteredOtp.length !== 6) {
      toast.error("Please enter a 6-digit OTP");
      return;
    }

    setIsLoading(true);
    try {
      const res = await api.post("/auth/verify-otp", {
        phoneNumber,
        otp: enteredOtp,
        type: "login"
      });

      if (res.data.token) {
        Cookies.set("token", res.data.token, { expires: 30, sameSite: 'Lax' });
      }

      toast.success("Admin Authentication Successful");
      
      setTimeout(() => {
        router.push("/admin");
      }, 1000);
      
    } catch (err: any) {
      toast.error(err.response?.data?.error || "Invalid OTP");
      setOtp(["", "", "", "", "", ""]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleOtpChange = (index: number, value: string) => {
    if (value.length > 1) value = value[value.length - 1];
    if (!/^\d*$/.test(value)) return;

    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    if (value && index < 5) {
      const nextInput = document.getElementById(`otp-${index + 1}`);
      nextInput?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      const prevInput = document.getElementById(`otp-${index - 1}`);
      prevInput?.focus();
    }
  };

  const containerVariants = {
    hidden: { opacity: 0, scale: 0.95, y: 20 },
    visible: { opacity: 1, scale: 1, y: 0, transition: { duration: 0.5 } },
    exit: { opacity: 0, scale: 0.95, y: -20, transition: { duration: 0.3 } }
  };

  return (
    <div className="min-h-screen bg-[#0B1120] flex items-center justify-center p-4 relative overflow-hidden">
      {/* Dark Premium Admin Background */}
      <div className="absolute inset-0 z-0">
        <div className="absolute inset-0 bg-[url('/assets/grid.svg')] bg-center [mask-image:linear-gradient(180deg,white,rgba(255,255,255,0))] opacity-20" />
        <div className="absolute top-0 right-0 -mr-20 -mt-20 w-96 h-96 rounded-full bg-cyan-900/40 blur-3xl" />
        <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-96 h-96 rounded-full bg-blue-900/40 blur-3xl" />
      </div>

      <div className="z-10 w-full max-w-md">
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-cyan-500/10 mb-4 border border-cyan-500/20">
            <Lock className="text-cyan-400" size={32} />
          </div>
          <h1 className="text-3xl font-bold text-white mb-2 tracking-tight">
            Admin Portal
          </h1>
          <p className="text-slate-400 text-sm">
            Restricted Access. Authorized Personnel Only.
          </p>
        </motion.div>

        <div className="backdrop-blur-xl bg-slate-900/50 border border-slate-700/50 rounded-2xl p-8 shadow-2xl relative overflow-hidden">
          <AnimatePresence mode="wait">
            {step === "details" ? (
              <motion.form 
                key="details"
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
                onSubmit={handleSendOtp}
                className="relative z-10"
              >
                <div className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-slate-400 ml-1 uppercase tracking-wider">Admin Phone Number</label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                        <Phone size={18} />
                      </div>
                      <span className="absolute inset-y-0 left-9 flex items-center text-slate-500 font-medium">
                        +91
                      </span>
                      <input
                        type="tel"
                        required
                        maxLength={10}
                        value={phoneNumber}
                        onChange={(e) => setPhoneNumber(e.target.value.replace(/\D/g, ""))}
                        className="w-full bg-slate-950/50 border border-slate-700 text-white placeholder-slate-600 rounded-xl py-3 pl-20 pr-4 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent transition-all tracking-wider"
                        placeholder="00000 00000"
                      />
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full mt-8 bg-cyan-600 hover:bg-cyan-500 text-white font-semibold py-3.5 rounded-xl transition-all shadow-[0_0_15px_rgba(8,145,178,0.3)] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                >
                  {isLoading ? <Loader2 className="animate-spin" size={20} /> : "Send Authentication Code"}
                </button>
              </motion.form>

            ) : (

              <motion.form 
                key="otp"
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
                onSubmit={handleVerifyOtp}
                className="relative z-10 flex flex-col items-center"
              >
                <div className="w-16 h-16 bg-cyan-900/30 rounded-full flex items-center justify-center mb-4 text-cyan-400 border border-cyan-500/20">
                  <ShieldCheck size={32} />
                </div>
                <h2 className="text-xl font-bold text-white mb-2">Security Verification</h2>
                <p className="text-slate-400 text-sm text-center mb-8">
                  OTP sent to Admin: <br/>
                  <span className="font-semibold text-white">+91 {phoneNumber}</span>
                  <button 
                    type="button" 
                    onClick={() => setStep("details")}
                    className="ml-2 text-xs text-cyan-500 hover:underline"
                  >
                    Change
                  </button>
                </p>

                <div className="flex gap-2 justify-between w-full mb-8">
                  {otp.map((digit, index) => (
                    <input
                      key={index}
                      id={`otp-${index}`}
                      type="text"
                      inputMode="numeric"
                      maxLength={1}
                      value={digit}
                      onChange={(e) => handleOtpChange(index, e.target.value)}
                      onKeyDown={(e) => handleOtpKeyDown(index, e)}
                      className="w-12 h-14 bg-slate-950/50 border border-slate-700 text-white text-center text-2xl font-bold rounded-xl focus:outline-none focus:ring-2 focus:ring-cyan-500 transition-all"
                    />
                  ))}
                </div>

                <button
                  type="submit"
                  disabled={isLoading || otp.join("").length !== 6}
                  className="w-full bg-cyan-600 hover:bg-cyan-500 text-white font-semibold py-3.5 rounded-xl transition-all shadow-[0_0_15px_rgba(8,145,178,0.3)] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center mb-4"
                >
                  {isLoading ? <Loader2 className="animate-spin" size={20} /> : "Verify & Access"}
                </button>

                <div className="text-center text-sm">
                  {countdown > 0 ? (
                    <span className="text-slate-500">Resend code in <span className="text-white font-mono">{countdown}s</span></span>
                  ) : (
                    <button
                      type="button"
                      onClick={handleSendOtp}
                      className="text-cyan-400 hover:text-cyan-300 font-semibold transition-colors"
                    >
                      Resend OTP
                    </button>
                  )}
                </div>
              </motion.form>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
