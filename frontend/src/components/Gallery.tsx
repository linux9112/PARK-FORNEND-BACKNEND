"use client";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";

const GALLERY_IMAGES = [
  { id: 1, src: "/assets/images/gallery/gallery_wave_pool_1777623699285.png", alt: "Crystal Clear Wave Pool" },
  { id: 2, src: "/assets/images/gallery/gallery_slide_neon_1777623682920.png", alt: "Neon Glowing Water Slide" },
  { id: 3, src: "/assets/images/gallery/gallery_lazy_river_1777623715606.png", alt: "Tropical Lazy River" },
  { id: 4, src: "/assets/images/gallery/gallery_kids_zone_1777623730187.png", alt: "Vibrant Kids Splash Zone" },
];

export default function Gallery() {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  return (
    <section id="gallery" className="py-24 bg-gradient-to-b from-white to-teal-50 relative border-t border-cyan-100">
      <div className="container mx-auto px-6 relative z-10">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-slate-800 mb-4 font-heading tracking-wider">Park Gallery</h2>
          <p className="text-slate-600 font-medium text-lg max-w-2xl mx-auto">Explore the breathtaking moments and thrilling rides that await you at Aquaxa.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 auto-rows-[300px]">
          {GALLERY_IMAGES.map((img, index) => (
            <motion.div
              key={img.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="relative overflow-hidden rounded-2xl group cursor-pointer border-4 border-white shadow-xl hover:shadow-[0_10px_40px_rgba(6,182,212,0.2)]"
              onClick={() => setSelectedImage(img.src)}
            >
              <div className="absolute inset-0 bg-cyan-500/10 mix-blend-overlay group-hover:opacity-0 transition-opacity duration-500 z-10"></div>
              <img 
                src={img.src} 
                alt={img.alt} 
                loading="lazy"
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
              />
              <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-20 bg-black/30 backdrop-blur-sm">
                <span className="text-white font-bold text-xl tracking-wider border-2 border-white px-6 py-2 rounded-full">View</span>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Lightbox */}
      <AnimatePresence>
        {selectedImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-xl flex items-center justify-center p-4"
            onClick={() => setSelectedImage(null)}
          >
            <button 
              className="absolute top-6 right-6 text-slate-400 hover:text-white transition-colors bg-slate-900/50 rounded-full p-2"
              onClick={() => setSelectedImage(null)}
            >
              <X size={32} />
            </button>
            <motion.img
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              src={selectedImage}
              alt="Gallery Preview"
              className="max-w-full max-h-[90vh] object-contain rounded-xl shadow-[0_0_50px_rgba(6,182,212,0.3)]"
              onClick={(e) => e.stopPropagation()}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
