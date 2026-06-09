"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import api from "@/services/api";
import Cookies from "js-cookie";
import { Loader2, Phone, User, ShieldCheck } from "lucide-react";

export default function Login() {
  const router = useRouter();
  
  // States
  const [isLogin, setIsLogin] = useState(true);
  const [step, setStep] = useState<"details" | "otp">("details");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [fullName, setFullName] = useState("");
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  
  const [isLoading, setIsLoading] = useState(false);
  const [countdown, setCountdown] = useState(0);

  // Countdown timer logic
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
    if (!isLogin && !fullName.trim()) {
      toast.error("Full name is required for sign up");
      return;
    }

    setIsLoading(true);
    try {
      await api.post("/auth/request-otp", {
        phoneNumber,
        fullName: isLogin ? undefined : fullName,
        type: isLogin ? "login" : "signup"
      });
      
      toast.success(`OTP sent to ${phoneNumber}`);
      setStep("otp");
      setCountdown(60);
    } catch (err: any) {
      toast.error(err.response?.data?.error || "Failed to send OTP");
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
        fullName: isLogin ? undefined : fullName,
        type: isLogin ? "login" : "signup"
      });

      toast.success(res.data.message);
      
      // Explicitly set cookie for frontend backwards compatibility
      if (res.data.token) {
        Cookies.set("token", res.data.token, { expires: 30, sameSite: 'Lax' });
      }

      // Auto-login: Redirect to dashboard or booking
      setTimeout(() => {
        router.push("/user/dashboard");
      }, 1000);
      
    } catch (err: any) {
      toast.error(err.response?.data?.error || "Invalid OTP");
      setOtp(["", "", "", "", "", ""]); // Reset OTP fields on error
    } finally {
      setIsLoading(false);
    }
  };

  const handleOtpChange = (index: number, value: string) => {
    if (value.length > 1) value = value[value.length - 1]; // Take only last char
    if (!/^\d*$/.test(value)) return; // Only allow digits

    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    // Auto-focus next input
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
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Dynamic Animated Tropical Background */}
      <div className="absolute inset-0 z-0">
        <video 
          autoPlay 
          loop 
          muted 
          playsInline
          className="w-full h-full object-cover opacity-40 blur-sm"
        >
          <source src="/assets/hero-bg.mp4" type="video/mp4" />
          {/* Fallback color if video is missing */}
          <div className="w-full h-full bg-gradient-to-br from-cyan-900 via-blue-800 to-indigo-900" />
        </video>
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/60 to-transparent" />
      </div>

      <div className="z-10 w-full max-w-md">
        {/* Logo / Header */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <h1 className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500 mb-2">
            Aquaxa
          </h1>
          <p className="text-cyan-100/80 font-medium tracking-wide">
            Premium Water Park Experience
          </p>
        </motion.div>

        {/* Main Card - Glassmorphism */}
        <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-3xl p-8 shadow-2xl relative overflow-hidden">
          {/* Decorative gradients */}
          <div className="absolute -top-24 -right-24 w-48 h-48 bg-cyan-500 rounded-full mix-blend-multiply filter blur-2xl opacity-20 animate-blob" />
          <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-blue-500 rounded-full mix-blend-multiply filter blur-2xl opacity-20 animate-blob animation-delay-2000" />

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
                <div className="flex justify-center mb-6 bg-slate-800/50 p-1 rounded-xl w-max mx-auto">
                  <button
                    type="button"
                    onClick={() => setIsLogin(true)}
                    className={`px-6 py-2 rounded-lg text-sm font-semibold transition-all ${
                      isLogin ? "bg-cyan-500 text-white shadow-lg" : "text-slate-300 hover:text-white"
                    }`}
                  >
                    Login
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsLogin(false)}
                    className={`px-6 py-2 rounded-lg text-sm font-semibold transition-all ${
                      !isLogin ? "bg-cyan-500 text-white shadow-lg" : "text-slate-300 hover:text-white"
                    }`}
                  >
                    Sign Up
                  </button>
                </div>

                <div className="space-y-4">
                  {!isLogin && (
                    <div className="space-y-1">
                      <label className="text-xs font-medium text-cyan-200 ml-1">Full Name</label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-cyan-500">
                          <User size={18} />
                        </div>
                        <input
                          type="text"
                          required={!isLogin}
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          className="w-full bg-slate-800/60 border border-white/10 text-white placeholder-slate-400 rounded-xl py-3 pl-10 pr-4 focus:outline-none focus:ring-2 focus:ring-cyan-500 transition-all"
                          placeholder="John Doe"
                        />
                      </div>
                    </div>
                  )}

                  <div className="space-y-1">
                    <label className="text-xs font-medium text-cyan-200 ml-1">Phone Number</label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-cyan-500">
                        <Phone size={18} />
                      </div>
                      <span className="absolute inset-y-0 left-9 flex items-center text-slate-300 font-medium">
                        +91
                      </span>
                      <input
                        type="tel"
                        required
                        maxLength={10}
                        value={phoneNumber}
                        onChange={(e) => setPhoneNumber(e.target.value.replace(/\D/g, ""))}
                        className="w-full bg-slate-800/60 border border-white/10 text-white placeholder-slate-400 rounded-xl py-3 pl-20 pr-4 focus:outline-none focus:ring-2 focus:ring-cyan-500 transition-all tracking-wider"
                        placeholder="00000 00000"
                      />
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full mt-8 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold py-3.5 rounded-xl transition-all shadow-[0_0_20px_rgba(6,182,212,0.4)] disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center"
                >
                  {isLoading ? <Loader2 className="animate-spin" size={20} /> : "Continue"}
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
                <div className="w-16 h-16 bg-cyan-500/20 rounded-full flex items-center justify-center mb-4 text-cyan-400">
                  <ShieldCheck size={32} />
                </div>
                <h2 className="text-xl font-bold text-white mb-2">Verify Your Number</h2>
                <p className="text-slate-300 text-sm text-center mb-8">
                  We sent a 6-digit code to <br/>
                  <span className="font-semibold text-cyan-400">+91 {phoneNumber}</span>
                  <button 
                    type="button" 
                    onClick={() => setStep("details")}
                    className="ml-2 text-xs text-blue-400 hover:underline"
                  >
                    Edit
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
                      className="w-12 h-14 bg-slate-800/60 border border-white/20 text-white text-center text-2xl font-bold rounded-xl focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:bg-slate-800 transition-all"
                    />
                  ))}
                </div>

                <button
                  type="submit"
                  disabled={isLoading || otp.join("").length !== 6}
                  className="w-full bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold py-3.5 rounded-xl transition-all shadow-[0_0_20px_rgba(6,182,212,0.4)] disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center mb-4"
                >
                  {isLoading ? <Loader2 className="animate-spin" size={20} /> : "Verify & Secure Login"}
                </button>

                <div className="text-center text-sm">
                  {countdown > 0 ? (
                    <span className="text-slate-400">Resend OTP in <span className="text-cyan-400 font-mono">{countdown}s</span></span>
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
