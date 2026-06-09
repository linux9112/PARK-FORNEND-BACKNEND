"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import Header from "@/components/Header";
import BookingWizard from "@/components/BookingWizard";
import OTPModal from "@/components/OTPModal";
import Gallery from "@/components/Gallery";
import { motion } from "framer-motion";
import Cookies from "js-cookie";

export default function Home() {
  const [isBookingOpen, setIsBookingOpen] = useState(false);
  const [isOTPOpen, setIsOTPOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    setIsLoggedIn(!!Cookies.get("token"));
  }, []);

  const handleBookNow = () => {
    if (isLoggedIn) {
      setIsBookingOpen(true);
    } else {
      setIsOTPOpen(true);
    }
  };

  const handleLoginSuccess = () => {
    setIsLoggedIn(true);
    setIsOTPOpen(false);
    setIsBookingOpen(true); // Open booking after login
  };

  return (
    <main className="flex-grow">
      <Header onBookNow={handleBookNow} />

      {/* Hero Section */}
      <section id="home" className="relative h-screen flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img 
            src="/assets/images/hero.png" 
            alt="Aquaxa Premium Water Park and Family Resort in Deoghar" 
            className="w-full h-full object-cover"
            fetchPriority="high"
          />
          <div className="absolute inset-0 bg-cyan-900/40 mix-blend-multiply"></div>
          <div className="absolute inset-0 bg-gradient-to-t from-teal-50 via-transparent to-transparent"></div>
        </div>

        <div className="relative z-10 text-center px-6 max-w-4xl mx-auto mt-20">
          <motion.h1 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-5xl md:text-7xl font-bold text-white mb-6 drop-shadow-xl"
          >
            Dive Into Ultimate Fun
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-xl md:text-2xl text-cyan-50 mb-10 drop-shadow-md font-medium"
          >
            Slides, Waves, Music & Memories
          </motion.p>
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <button onClick={handleBookNow} className="btn-accent text-lg px-8 py-4 w-full sm:w-auto shadow-orange-500/50">
              Book Tickets
            </button>
            <a href="#attractions" className="border-2 border-white text-white hover:bg-white hover:text-cyan-600 font-bold text-lg px-8 py-4 w-full sm:w-auto rounded-xl transition-all duration-300 bg-white/10 backdrop-blur-md shadow-lg">
              Explore Rides
            </a>
          </motion.div>
        </div>
      </section>

      {/* Attractions */}
      <section id="attractions" className="py-24 relative">
        <div className="container mx-auto px-6 relative z-10">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-slate-800 mb-4">Top Attractions</h2>
            <p className="text-slate-600 text-lg font-medium">Experience the thrill of our world-class tropical rides</p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { img: "slide.png", title: "The Neon Looptail", desc: "A fast-paced translucent slide that takes you through a neon tube over the whole park." },
              { img: "wave.png", title: "Tropical Tsunami", desc: "Our massive wave pool with sunset festival vibes. Feel the ultimate ocean thrill!" },
              { img: "hero.png", title: "Sunset Lazy River", desc: "Relax and float under the golden hours of the day on crystal clear aqua waters." }
            ].map((ride, i) => (
              <motion.div 
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                key={i} 
                className="glass-card overflow-hidden group cursor-pointer"
              >
                <div className="h-64 overflow-hidden relative">
                  <div className="absolute inset-0 bg-cyan-500/10 mix-blend-overlay group-hover:bg-transparent transition-all z-10"></div>
                  <img 
                    src={`/assets/images/${ride.img}`} 
                    alt={`Aquaxa Water Park ${ride.title}`} 
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" 
                  />
                </div>
                <div className="p-8 relative z-20 bg-white/80 backdrop-blur-xl">
                  <h3 className="text-2xl font-bold text-slate-800 mb-3">{ride.title}</h3>
                  <p className="text-slate-600 mb-6 font-medium">{ride.desc}</p>
                  <button onClick={handleBookNow} className="text-cyan-600 font-bold hover:text-cyan-500 flex items-center gap-2 group-hover:translate-x-2 transition-transform">
                    Book Ride <span>➔</span>
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Gallery Section */}
      <Gallery />

      {/* Location SEO Section */}
      <section className="py-16 bg-white/60 backdrop-blur-md border-y border-cyan-100">
        <div className="container mx-auto px-6 max-w-5xl text-center">
          <h2 className="text-3xl font-bold text-slate-800 mb-6">The Best Family Water Park in Deoghar & Jasidih</h2>
          <p className="text-slate-600 text-lg leading-relaxed mb-6">
            Looking for the ultimate summer getaway? Aquaxa is the premier <strong>family water park</strong> and <strong>resort in Deoghar</strong>, located conveniently near Jasidih. Whether you're planning a thrilling weekend of sliding, a relaxing afternoon in the Tropical Tsunami wave pool, or a luxurious resort booking for the entire family, we have it all.
          </p>
          <p className="text-slate-600 text-lg leading-relaxed">
            Host your unforgettable <strong>events</strong>, birthday parties, and corporate retreats with us. Dive into the finest amusement park experience in Jharkhand and make memories that will last a lifetime under our poolside sunsets.
          </p>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-20 relative">
        <div className="container mx-auto px-6 max-w-4xl relative z-10">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-slate-800 mb-4">Frequently Asked Questions</h2>
            <p className="text-slate-600 text-lg font-medium">Everything you need to know about your visit</p>
          </div>
          
          <div className="space-y-4">
            {[
              { q: "What are the timings of the water park?", a: "Aquaxa is open every day from 10:00 AM to 6:00 PM. We recommend arriving early to make the most of your day!" },
              { q: "Is outside food allowed?", a: "To ensure safety and hygiene, outside food and beverages are not permitted. However, we have multiple multi-cuisine restaurants and snack bars inside the park." },
              { q: "Are costumes provided?", a: "Yes, clean and hygienic nylon/lycra swimwear is available for rent and purchase at the park." },
              { q: "Can I book a resort stay along with the park tickets?", a: "Absolutely! We offer premium resort booking packages that include complimentary access to the water park." }
            ].map((faq, i) => (
              <div key={i} className="glass-card p-6 border border-cyan-100 bg-white/70">
                <h3 className="text-xl font-bold text-slate-800 mb-2">{faq.q}</h3>
                <p className="text-slate-600 font-medium">{faq.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Modals */}
      {isOTPOpen && <OTPModal onClose={() => setIsOTPOpen(false)} onSuccess={handleLoginSuccess} />}
      {isBookingOpen && <BookingWizard onClose={() => setIsBookingOpen(false)} />}
      
      {/* Footer */}
      <footer className="bg-cyan-950 py-16 border-t border-cyan-900">
        <div className="container mx-auto px-6">
          <div className="grid md:grid-cols-3 gap-12">
            
            {/* Contact Info */}
            <div>
              <h3 className="text-xl font-bold text-white mb-6">CONTACT</h3>
              <div className="space-y-4 text-sm text-cyan-100/70 font-medium">
                <div>
                  <strong className="text-cyan-50 block mb-2">AQUAXA ENTERTAINMENT PRIVATE LIMITED</strong>
                  <p className="flex items-start gap-3">
                    <span className="text-orange-400 mt-1">📍</span>
                    <span className="leading-relaxed">VILLAGE/TOWN-JASIDIH INDUSTRIAL AREA, ROAD/STREET/LANE-62 MILE MANIKPUR, DISTRIC-DEOGHAR, PIN-814142, BLOCK-DEOGHAR STATE-JHARKHAND, Pin 814112</span>
                  </p>
                </div>
                <p className="flex items-center gap-3">
                  <span className="text-orange-400">📞</span>
                  <span>+91 9204523453</span>
                </p>
                <p className="flex items-center gap-3">
                  <span className="text-orange-400">✉️</span>
                  <span>ENJOY.AQUAXA@gmail.com</span>
                </p>
              </div>
            </div>

            {/* Help Center */}
            <div>
              <h3 className="text-xl font-bold text-white mb-6">HELP CENTER</h3>
              <ul className="space-y-4 text-sm text-cyan-100/70 font-medium">
                <li><Link href="/contact" className="hover:text-white transition-colors">Contact/Feedback</Link></li>
                <li><Link href="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link></li>
                <li><Link href="/refund" className="hover:text-white transition-colors">Refund/Cancellation Policy</Link></li>
                <li><Link href="/terms" className="hover:text-white transition-colors">Term & Conditions</Link></li>
              </ul>
              <div className="mt-8 pt-6 border-t border-cyan-900">
                <Link href="/worker-login" className="text-sm font-bold text-cyan-500 hover:text-cyan-400 transition-colors">
                  Staff Login
                </Link>
              </div>
            </div>

            {/* Google Map */}
            <div className="rounded-2xl overflow-hidden shadow-lg h-64 border border-cyan-800">
              <iframe 
                width="100%" 
                height="100%" 
                frameBorder="0" 
                style={{ border: 0 }}
                src="https://maps.google.com/maps?q=24.531242,86.608661&hl=en&z=17&output=embed"
                allowFullScreen
                loading="lazy"
              ></iframe>
            </div>

          </div>
        </div>
      </footer>
    </main>
  );
}
