"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { Menu, X, User } from "lucide-react";
import Cookies from "js-cookie";

export default function Header({ onBookNow }: { onBookNow: () => void }) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener("scroll", handleScroll);
    
    // Check auth
    if (Cookies.get("token")) {
      setIsLoggedIn(true);
    }
    
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled ? "bg-white/80 backdrop-blur-md shadow-[0_4px_30px_rgba(0,0,0,0.05)] py-3 border-b border-white/40" : "bg-transparent py-5"
      }`}
    >
      <div className="container mx-auto px-6 flex justify-between items-center">
        <Link href="/" className="flex items-center gap-3">
          <img
            src="/assets/wp-content/uploads/2024/04/cropped-Aquatica_Transparent_Logo-1-192x192.png"
            alt="Aquaxa"
            className="w-10 h-10 object-contain"
          />
          <span className={`font-heading font-bold text-2xl tracking-wider ${isScrolled ? "text-cyan-600" : "text-white drop-shadow-md"}`}>
            AQUAXA
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-8">
          <Link href="/#attractions" className={`font-medium transition-colors ${isScrolled ? "text-slate-600 hover:text-cyan-500" : "text-slate-100 hover:text-white drop-shadow-sm"}`}>
            Attractions
          </Link>
          <Link href="/#events" className={`font-medium transition-colors ${isScrolled ? "text-slate-600 hover:text-cyan-500" : "text-slate-100 hover:text-white drop-shadow-sm"}`}>
            Events
          </Link>
          
          <div className="flex items-center gap-4 ml-4">
            {isLoggedIn ? (
              <div className="relative group">
                <button className={`flex items-center gap-2 font-medium p-2 transition-colors ${isScrolled ? "text-cyan-600 hover:text-cyan-500" : "text-cyan-300 hover:text-cyan-200"}`}>
                  <User size={20} />
                  <span>My Account</span>
                </button>
                <div className="absolute right-0 mt-2 w-48 bg-white/95 backdrop-blur-lg border border-cyan-100 rounded-2xl shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 overflow-hidden flex flex-col p-1">
                  <Link href="/user/dashboard" className="px-4 py-3 text-sm hover:bg-cyan-50 text-slate-700 rounded-xl transition-colors">My Dashboard</Link>
                  <Link href="/user/dashboard?tab=tickets" className="px-4 py-3 text-sm hover:bg-cyan-50 text-slate-700 rounded-xl transition-colors">My Tickets</Link>
                  <Link href="/user/dashboard?tab=orders" className="px-4 py-3 text-sm hover:bg-cyan-50 text-slate-700 rounded-xl transition-colors">Order History</Link>
                  <hr className="border-slate-100 my-1" />
                  <button 
                    onClick={() => {
                      Cookies.remove("token");
                      window.location.href = "/";
                    }} 
                    className="px-4 py-3 text-sm text-left text-red-400 hover:bg-red-500/10 transition-colors"
                  >
                    Logout
                  </button>
                </div>
              </div>
            ) : (
              <button onClick={() => window.location.href = "/login"} className={`font-medium transition-colors ${isScrolled ? "text-slate-600 hover:text-cyan-600" : "text-slate-100 hover:text-white"}`}>
                Login / Signup
              </button>
            )}
            <button onClick={onBookNow} className="btn-primary">
              Book Now
            </button>
          </div>
        </nav>

        {/* Mobile Toggle */}
        <button
          className={`md:hidden ${isScrolled ? "text-slate-800" : "text-white"}`}
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        >
          {mobileMenuOpen ? <X size={28} /> : <Menu size={28} />}
        </button>
      </div>

      {/* Mobile Nav */}
      {mobileMenuOpen && (
        <div className="md:hidden absolute top-full left-0 right-0 bg-white/95 backdrop-blur-xl border-t border-slate-100 p-6 flex flex-col gap-4 shadow-xl">
          <Link href="/#attractions" onClick={() => setMobileMenuOpen(false)} className="text-lg font-medium text-slate-700">Attractions</Link>
          <Link href="/#events" onClick={() => setMobileMenuOpen(false)} className="text-lg font-medium text-slate-700">Events</Link>
          <hr className="border-slate-100 my-2" />
          {isLoggedIn ? (
            <>
              <Link href="/user/dashboard" onClick={() => setMobileMenuOpen(false)} className="text-lg font-medium text-cyan-600">My Dashboard</Link>
              <Link href="/user/dashboard?tab=tickets" onClick={() => setMobileMenuOpen(false)} className="text-lg font-medium text-cyan-600">My Tickets</Link>
              <Link href="/user/dashboard?tab=orders" onClick={() => setMobileMenuOpen(false)} className="text-lg font-medium text-cyan-600">Order History</Link>
              <button 
                onClick={() => {
                  Cookies.remove("token");
                  window.location.href = "/";
                }} 
                className="text-lg font-medium text-red-500 text-left"
              >
                Logout
              </button>
            </>
          ) : (
            <Link href="/login" onClick={() => setMobileMenuOpen(false)} className="text-lg font-medium text-cyan-600">
              Login / Signup
            </Link>
          )}
          <button onClick={() => { setMobileMenuOpen(false); onBookNow(); }} className="btn-primary w-full mt-2">
            Book Now
          </button>
        </div>
      )}
    </header>
  );
}
