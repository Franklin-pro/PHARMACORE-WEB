import React from 'react';
import Navbar from './navbar';
import { 
  Shield, 
  Users, 
  Award, 
  TrendingUp, 
  Heart, 
  Globe, 
  Target,
  CheckCircle
} from 'lucide-react';
import Footer from './Footer';

function About() {
  const stats = [
    { label: 'Pharmacies Digitized', value: '5+', icon: Users },
    { label: 'Regions Supported', value: '1+', icon: Globe },
    { label: 'Medication Transactions Processed', value: '500+', icon: TrendingUp },
    { label: 'System Uptime Reliability', value: '99.9%', icon: Award },
  ];

  const values = [
    {
      title: 'Healthcare-First Technology',
      description: 'We design every feature around real pharmacy workflows including dispensing, inventory, prescriptions, and compliance.',
      icon: Heart,
    },
    {
      title: 'Security & Compliance',
      description: 'Patient and pharmacy data is protected using secure cloud infrastructure and role-based access control.',
      icon: Shield,
    },
    {
      title: 'Operational Efficiency',
      description: 'We help pharmacies reduce stock-outs, eliminate manual errors, and improve dispensing speed.',
      icon: TrendingUp,
    },
    {
      title: 'Smart Decision Making',
      description: 'Real-time analytics and reporting help pharmacy owners make data-driven business decisions.',
      icon: Target,
    },
  ];

  return (
    <>
      <Navbar />

      <div className="min-h-screen bg-gradient-to-b from-white via-gray-50 to-white">

        {/* Hero Section */}
        <section className="relative overflow-hidden bg-gradient-to-br from-[#2ba044]/5 via-white to-blue-500/5">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28 relative">
            <div className="text-center max-w-3xl mx-auto">

              <h1 className="text-4xl lg:text-6xl font-bold tracking-tight mb-6">
                Built for Modern
                <span className="bg-gradient-to-r from-[#2ba044] to-[#2B7A78] bg-clip-text text-transparent">
                  {" "}Pharmacy Operations
                </span>
              </h1>

              <p className="text-xl text-gray-600 leading-relaxed">
                PharmaLinkr is a pharmacy management system designed to digitize dispensing,
                inventory tracking, sales, insurance claims, and reporting — helping pharmacies
                operate smarter, faster, and more accurately.
              </p>
            </div>
          </div>
        </section>

        {/* Mission Section */}
        <section className="py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-2 gap-12 items-center">

            <div>
              <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-6">
                Our Mission
              </h2>

              <p className="text-lg text-gray-600 mb-6">
                To simplify pharmacy operations by replacing manual processes with a
                centralized digital system that improves accuracy, efficiency, and patient safety.
              </p>

              <div className="space-y-4">
                {[
                  "Real-time inventory tracking to prevent stock shortages and expiries",
                  "Faster dispensing and billing workflows at the counter",
                  "Accurate financial, sales, and insurance reporting",
                  "Multi-branch pharmacy management from one dashboard"
                ].map((item, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-[#2ba044] mt-1" />
                    <p className="text-gray-700">{item}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-gradient-to-br from-[#2ba044] to-[#2B7A78] rounded-2xl p-8 text-white">
              <h3 className="text-xl font-semibold mb-4">Why pharmacies choose us</h3>
              <p className="text-white/90 leading-relaxed">
                Traditional pharmacy systems rely heavily on manual registers and disconnected tools.
                PharmaLinkr brings everything into one platform — from stock management to patient records —
                improving accuracy and reducing operational stress.
              </p>
            </div>

          </div>
        </section>

        {/* Stats Section */}
        <section className="py-16 bg-gradient-to-r from-[#2ba044] to-[#2B7A78]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
              {stats.map((stat, index) => {
                const Icon = stat.icon;
                return (
                  <div key={index} className="text-center text-white">
                    <Icon className="w-6 h-6 mx-auto mb-3 opacity-90" />
                    <div className="text-3xl font-bold mb-1">{stat.value}</div>
                    <div className="text-white/90 text-sm">{stat.label}</div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Values Section */}
        <section className="py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

            <div className="text-center max-w-2xl mx-auto mb-12">
              <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
                What We Stand For
              </h2>
              <p className="text-lg text-gray-600">
                Principles that guide the development of PharmaLinkr
              </p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
              {values.map((value, index) => {
                const Icon = value.icon;
                return (
                  <div key={index} className="bg-white rounded-xl p-6 shadow-lg border border-gray-100">
                    <Icon className="w-6 h-6 text-[#2ba044] mb-3" />
                    <h3 className="text-lg font-semibold mb-2">{value.title}</h3>
                    <p className="text-gray-600 text-sm leading-relaxed">
                      {value.description}
                    </p>
                  </div>
                );
              })}
            </div>

          </div>
        </section>

      </div>

      <Footer />
    </>
  );
}

export default About;