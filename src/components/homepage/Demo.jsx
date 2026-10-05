import React, { useState } from "react";
import Navbar from "./Navbar";
import Footer from "./Footer";

// Icons
import {
  LayoutDashboard,
  ShoppingCart,
  Package,
  BarChart3,
  CreditCard,
  FileCheck,
  AlertTriangle,
  Bell,
  Users,
  PlayCircle,
  Calendar,
  Star,
  X,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

// Images (uniform 600x400)
import dashboardImg from "../../assets/dashboard.png";
import analyticsImg from "../../assets/expring.png";
import inventoryImg from "../../assets/inventory.png";
import financeImg from "../../assets/finance.png";

const Demo = () => {
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);

  const screenshots = [
    { src: dashboardImg, title: "Dashboard Overview" },
    { src: analyticsImg, title: "Expiring Control" },
    { src: inventoryImg, title: "Inventory Control" },
    { src: financeImg, title: "Financial Reports" },
  ];

  const features = [
    { icon: ShoppingCart, label: "Sales & POS System" },
    { icon: Package, label: "Inventory Management" },
    { icon: CreditCard, label: "Financial Reports" },
    { icon: BarChart3, label: "Expiring Control" },
    { icon: FileCheck, label: "Insurance Claims" },
    { icon: LayoutDashboard, label: "EBM Integration" },
    { icon: AlertTriangle, label: "Expiry Tracking" },
    { icon: Bell, label: "Low Stock Alerts" },
    { icon: Users, label: "User Management" },
  ];

  const openLightbox = (index) => {
    setCurrentIndex(index);
    setLightboxOpen(true);
    document.body.style.overflow = "hidden";
  };

  const closeLightbox = () => {
    setLightboxOpen(false);
    document.body.style.overflow = "auto";
  };

  const goPrev = (e) => {
    e.stopPropagation();
    setCurrentIndex((prev) => (prev === 0 ? screenshots.length - 1 : prev - 1));
  };

  const goNext = (e) => {
    e.stopPropagation();
    setCurrentIndex((prev) => (prev === screenshots.length - 1 ? 0 : prev + 1));
  };

  // Keyboard navigation
  React.useEffect(() => {
    const handleKeyDown = (e) => {
      if (!lightboxOpen) return;
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") setCurrentIndex((prev) => (prev === 0 ? screenshots.length - 1 : prev - 1));
      if (e.key === "ArrowRight") setCurrentIndex((prev) => (prev === screenshots.length - 1 ? 0 : prev + 1));
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [lightboxOpen]);

  return (
    <>
      <Navbar />

      <main className="bg-slate-50 min-h-screen font-sans antialiased">
        {/* Hero Section */}
        <section className="relative overflow-hidden bg-gradient-to-br from-emerald-50 via-white to-cyan-50 py-20 md:py-28">
          <div className="max-w-6xl mx-auto px-6 text-center relative z-10">
            <span className="inline-block bg-emerald-100 text-emerald-700 text-sm font-semibold px-4 py-1.5 rounded-full mb-6 tracking-wide">
              Next-Gen Pharmacy Management
            </span>
            <h1 className="text-4xl md:text-6xl font-bold text-slate-900 leading-tight">
              See How Our <br className="sm:hidden" />
              <span className="bg-gradient-to-r from-emerald-600 to-cyan-600 bg-clip-text text-transparent">
                Pharmacy System
              </span>{" "}
              Works
            </h1>
            <p className="mt-4 text-slate-600 text-lg max-w-2xl mx-auto">
              Streamline sales, inventory, insurance claims, EBM integration,
              financial reporting, and stock control — all in one powerful,
              intuitive platform.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-4">
              <button className="inline-flex items-center gap-2 px-7 py-3.5 bg-emerald-600 text-white rounded-xl font-semibold shadow-lg shadow-emerald-200 hover:bg-emerald-700 transition-all hover:scale-[1.02]">
                <Calendar size={20} />
                Book Free Demo
              </button>
              <button
                onClick={() => window.scrollTo({ top: 600, behavior: "smooth" })}
                className="inline-flex items-center gap-2 px-7 py-3.5 bg-white text-slate-700 rounded-xl font-semibold border border-slate-200 shadow-sm hover:border-emerald-400 hover:text-emerald-600 hover:shadow-md transition-all"
              >
                <PlayCircle size={20} />
                Watch Demo
              </button>
            </div>
          </div>
          <div className="absolute top-0 right-0 w-72 h-72 bg-emerald-200/30 rounded-full blur-3xl -z-0" />
          <div className="absolute bottom-0 left-0 w-96 h-96 bg-cyan-200/20 rounded-full blur-3xl -z-0" />
        </section>

        {/* Video Section */}
        <section className="max-w-5xl mx-auto px-6 -mt-10 relative z-20">
          <div className="bg-white rounded-2xl shadow-xl shadow-slate-200/60 p-3 ring-1 ring-slate-200/50">
            <div className="relative rounded-xl overflow-hidden bg-slate-900 aspect-video">
              <iframe
                className="absolute inset-0 w-full h-full"
                src="https://www.youtube.com/embed/dQw4w9WgXcQ"
                title="Pharmacy Demo Video"
                allowFullScreen
              />
            </div>
          </div>
        </section>

        {/* Features Grid */}
        <section className="max-w-6xl mx-auto px-6 py-20">
          <div className="text-center mb-14">
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900">
              Powerful Pharmacy Features
            </h2>
            <p className="mt-2 text-slate-500 max-w-xl mx-auto">
              Everything you need to run a modern, efficient pharmacy.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {features.map(({ icon: Icon, label }, i) => (
              <div
                key={i}
                className="group bg-white p-6 rounded-2xl shadow-sm hover:shadow-md hover:shadow-emerald-100/50 transition-all duration-200 border border-slate-100 hover:border-emerald-200 flex items-center gap-4"
              >
                <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center group-hover:bg-emerald-100 transition-colors">
                  <Icon size={22} strokeWidth={1.8} />
                </div>
                <p className="text-slate-700 font-medium text-sm tracking-wide">
                  {label}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Screenshots Gallery - with click to zoom */}
        <section className="max-w-6xl mx-auto px-6 pb-20">
          <div className="text-center mb-14">
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900">
              System Preview
            </h2>
            <p className="mt-2 text-slate-500">
              Click any image to zoom in and browse the gallery.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {screenshots.map((item, idx) => (
              <div
                key={idx}
                onClick={() => openLightbox(idx)}
                className="group relative rounded-2xl overflow-hidden shadow-lg shadow-slate-200/60 ring-1 ring-slate-200/50 bg-white transition hover:shadow-xl hover:shadow-emerald-100/40 cursor-pointer"
              >
                <div className="aspect-[4/3] w-full bg-slate-100">
                  <img
                    src={item.src}
                    alt={item.title}
                    className="w-full h-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.04]"
                  />
                </div>
                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent p-4">
                  <span className="text-white font-medium text-sm tracking-wide drop-shadow-sm">
                    {item.title}
                  </span>
                </div>
                {/* Zoom hint overlay */}
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors flex items-center justify-center">
                  <span className="opacity-0 group-hover:opacity-100 transition-opacity bg-white/90 text-slate-800 text-xs font-semibold px-4 py-2 rounded-full shadow-lg backdrop-blur-sm">
                    Click to zoom
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Testimonial */}
        <section className="bg-white border-y border-slate-100 py-16">
          <div className="max-w-4xl mx-auto text-center px-6">
            <div className="flex justify-center mb-4">
              <Star size={24} className="text-amber-400 fill-amber-400" />
              <Star size={24} className="text-amber-400 fill-amber-400" />
              <Star size={24} className="text-amber-400 fill-amber-400" />
              <Star size={24} className="text-amber-400 fill-amber-400" />
              <Star size={24} className="text-amber-400 fill-amber-400" />
            </div>
            <blockquote className="text-xl md:text-2xl text-slate-700 font-light italic leading-relaxed">
              “This system reduced our stock losses and improved our pharmacy
              operations by over 70%.”
            </blockquote>
            <cite className="mt-4 block text-slate-500 text-sm not-italic font-medium">
              — Pharmacy Owner, Kigali
            </cite>
          </div>
        </section>

        {/* Final CTA */}
        <section className="max-w-4xl mx-auto px-6 py-20 text-center">
          <div className="bg-gradient-to-br from-emerald-50 to-white rounded-3xl p-12 shadow-sm ring-1 ring-emerald-100">
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900">
              Ready to Upgrade Your Pharmacy?
            </h2>
            <p className="text-slate-500 mt-3 max-w-md mx-auto">
              Book a live demo and see how everything works in real time.
            </p>
            <button className="mt-8 inline-flex items-center gap-2 px-8 py-4 bg-emerald-600 text-white rounded-xl font-semibold shadow-lg shadow-emerald-200 hover:bg-emerald-700 transition-all hover:scale-[1.02]">
              <Calendar size={20} />
              Schedule Demo
            </button>
          </div>
        </section>
      </main>

      {/* Lightbox / Fullscreen Zoom */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-[999] bg-black/90 backdrop-blur-md flex items-center justify-center p-4"
          onClick={closeLightbox}
        >
          {/* Close button */}
          <button
            onClick={closeLightbox}
            className="absolute top-6 right-6 text-white/80 hover:text-white transition-colors p-2 rounded-full hover:bg-white/10"
            aria-label="Close"
          >
            <X size={32} />
          </button>

          {/* Image counter */}
          <div className="absolute top-6 left-6 text-white/70 text-sm font-medium">
            {currentIndex + 1} / {screenshots.length}
          </div>

          {/* Main image */}
          <div
            className="relative max-w-5xl w-full max-h-[85vh] flex items-center justify-center"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={screenshots[currentIndex].src}
              alt={screenshots[currentIndex].title}
              className="max-w-full max-h-[85vh] object-contain rounded-xl shadow-2xl"
            />

            {/* Navigation arrows */}
            <button
              onClick={goPrev}
              className="absolute left-2 md:left-4 top-1/2 -translate-y-1/2 bg-green-700 hover:bg-green-700/75 text-white rounded-full p-2 md:p-3 transition-all backdrop-blur-sm border border-white/10"
              aria-label="Previous"
            >
              <ChevronLeft size={28} />
            </button>
            <button
              onClick={goNext}
              className="absolute right-2 md:right-4 top-1/2 -translate-y-1/2 bg-green-700 hover:bg-green-700/75 text-white rounded-full p-2 md:p-3 transition-all backdrop-blur-sm border border-white/10"
              aria-label="Next"
            >
              <ChevronRight size={28} />
            </button>

            {/* Image title */}
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-black/50 backdrop-blur-sm text-white text-sm font-medium px-4 py-2 rounded-full whitespace-nowrap">
              {screenshots[currentIndex].title}
            </div>
          </div>

          {/* Click outside to close */}
          <div className="absolute inset-0 -z-10" onClick={closeLightbox} />
        </div>
      )}

      <Footer />
    </>
  );
};

export default Demo;