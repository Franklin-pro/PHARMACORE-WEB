import React from "react";
import Navbar from "./Navbar";
import analytics from "../../assets/analytics.png";
import dashboard from '../../assets/dashboard.png';
import inventory from '../../assets/inventory.png';
import finance from '../../assets/finance.png';

function Demo() {
  return (
    <>
      <Navbar />

      <div className="bg-[#f8fafc] min-h-screen">

        {/* HERO SECTION */}
        <section className="max-w-6xl mx-auto px-6 py-20 text-center">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900">
            See How Our Pharmacy System Works
          </h1>

          <p className="mt-4 text-gray-600 text-lg max-w-2xl mx-auto">
            Manage sales, inventory, insurance claims, EBM integration,
            financial reports, and stock control in one powerful system.
          </p>

          <div className="mt-8 flex justify-center gap-4">
            <button className="px-6 py-3 bg-[#2ba044] text-white rounded-xl font-semibold hover:bg-[#23903a]">
              Book Free Demo
            </button>

            <button
              onClick={() => window.scrollTo({ top: 600, behavior: "smooth" })}
              className="px-6 py-3 bg-white border-2 border-gray-200 text-gray-700 rounded-xl font-semibold hover:border-[#2ba044] hover:text-[#2ba044]"
            >
              Watch Demo
            </button>
          </div>
        </section>

        {/* VIDEO SECTION */}
        <section className="max-w-5xl mx-auto px-6 pb-20">
          <div className="bg-white rounded-2xl shadow-md p-4">
            <iframe
              className="w-full h-[400px] rounded-xl"
              src="https://www.youtube.com/embed/dQw4w9WgXcQ"
              title="Demo Video"
              allowFullScreen
            />
          </div>
        </section>

        {/* FEATURES */}
        <section className="max-w-6xl mx-auto px-6 pb-20">
          <h2 className="text-3xl font-bold text-center mb-10">
            Powerful Pharmacy Features
          </h2>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              "💊 Sales & POS System",
              "📦 Inventory Management",
              "📊 Financial Reports",
              "📈 Sales Analytics",
              "🏥 Insurance Claims",
              "🧾 EBM Integration",
              "⚠️ Expiry Tracking",
              "🔔 Low Stock Alerts",
              "👥 User Management",
            ].map((item, i) => (
              <div
                key={i}
                className="bg-white p-6 rounded-xl shadow hover:shadow-md transition"
              >
                <p className="text-gray-800 font-medium">{item}</p>
              </div>
            ))}
          </div>
        </section>

        {/* SCREENSHOTS */}
        <section className="max-w-6xl mx-auto px-6 pb-20">
          <h2 className="text-3xl font-bold text-center mb-10">
            System Preview
          </h2>

          <div className="grid md:grid-cols-2 gap-6">
            <img
              src={dashboard}
              className="rounded-xl shadow"
              alt="dashboard"
            />
            <img
              src={analytics}
              className="rounded-xl shadow"
              alt="analytics"
            />
            <img
              src={inventory}
              className="rounded-xl shadow"
              alt="inventory"
            />
            <img
              src={finance}
              className="rounded-xl shadow"
              alt="finance"
            />
          </div>
        </section>

        {/* TESTIMONIAL */}
        <section className="bg-white py-20">
          <div className="max-w-4xl mx-auto text-center px-6">
            <p className="text-xl text-gray-700 italic">
              “This system reduced our stock losses and improved our pharmacy
              operations by over 70%.”
            </p>

            <h4 className="mt-6 font-semibold text-gray-900">
              — Pharmacy Owner, Kigali
            </h4>
          </div>
        </section>

        {/* CTA */}
        <section className="max-w-6xl mx-auto px-6 py-20 text-center">
          <h2 className="text-3xl font-bold text-gray-900">
            Ready to Upgrade Your Pharmacy?
          </h2>

          <p className="text-gray-600 mt-3">
            Book a live demo and see how everything works in real time.
          </p>

          <button className="mt-6 px-8 py-3 bg-[#2ba044] text-white rounded-xl font-semibold hover:bg-[#23903a]">
            Schedule Demo
          </button>
        </section>
      </div>
    </>
  );
}

export default Demo;