import React from 'react';
import Navbar from './navbar';
import { 
  Shield, 
  Users, 
  Award, 
  TrendingUp, 
  Heart, 
  Globe, 
  Clock, 
  Target,
  CheckCircle,
  ArrowRight,
  Mail,
  Phone,
  MapPin,
  Linkedin,
  Twitter,
  Facebook
} from 'lucide-react';

function About() {
  const stats = [
    { label: 'Active Pharmacies', value: '500+', icon: Users, color: 'text-blue-600' },
    { label: 'Countries Served', value: '8', icon: Globe, color: 'text-green-600' },
    { label: 'Customer Satisfaction', value: '98%', icon: Heart, color: 'text-red-600' },
    { label: 'Years of Excellence', value: '5+', icon: Award, color: 'text-yellow-600' },
  ];

  const values = [
    {
      title: 'Innovation First',
      description: 'Continuously evolving our platform with cutting-edge technology to meet modern pharmacy needs.',
      icon: TrendingUp,
    },
    {
      title: 'Trust & Security',
      description: 'Enterprise-grade security ensuring your pharmacy data and patient information remain protected.',
      icon: Shield,
    },
    {
      title: 'Customer Success',
      description: 'Dedicated support team committed to helping your pharmacy thrive and grow.',
      icon: Users,
    },
    {
      title: 'Healthcare Excellence',
      description: 'Driving better patient outcomes through efficient pharmacy management solutions.',
      icon: Target,
    },
  ];

  const team = [
    {
      name: 'Dr. Sarah Johnson',
      role: 'CEO & Co-founder',
      image: '👩‍⚕️',
      bio: 'Former pharmacist with 15+ years experience',
    },
    {
      name: 'Michael Chen',
      role: 'CTO',
      image: '👨‍💻',
      bio: 'Healthcare tech expert, ex-Google',
    },
    {
      name: 'Dr. Amina Diallo',
      role: 'Head of Product',
      image: '👩‍🔬',
      bio: 'Pharmaceutical researcher',
    },
    {
      name: 'James Wilson',
      role: 'Customer Success',
      image: '👨‍💼',
      bio: 'Former pharmacy operations manager',
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-white via-gray-50 to-white">

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#2ba044]/5 via-white to-blue-500/5">
        <div className="absolute inset-0">
          <div className="absolute top-20 right-20 w-72 h-72 bg-[#2ba044]/10 rounded-full blur-3xl"></div>
          <div className="absolute bottom-20 left-20 w-72 h-72 bg-blue-500/10 rounded-full blur-3xl"></div>
        </div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28 relative">
          <div className="text-center max-w-3xl mx-auto">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#2ba044]/10 border border-[#2ba044]/20 mb-6">
              <Heart className="w-4 h-4 text-[#2ba044]" />
              <span className="text-sm font-medium text-[#2ba044]">Our Story</span>
            </div>
            <h1 className="text-4xl lg:text-6xl font-bold tracking-tight mb-6">
              Revolutionizing Pharmacy
              <span className="bg-gradient-to-r from-[#2ba044] to-[#2B7A78] bg-clip-text text-transparent"> Management </span>
              in Africa
            </h1>
            <p className="text-xl text-gray-600 leading-relaxed">
              Founded in 2020, PharmaLinkr is on a mission to transform how pharmacies operate across Africa, 
              making healthcare management more efficient, transparent, and accessible for everyone.
            </p>
          </div>
        </div>
      </section>

      {/* Mission Section */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50">
                <Target className="w-4 h-4 text-blue-600" />
                <span className="text-sm font-medium text-blue-600">Our Mission</span>
              </div>
              <h2 className="text-3xl lg:text-4xl font-bold text-gray-900">
                Empowering Pharmacies to Deliver Better Healthcare
              </h2>
              <p className="text-lg text-gray-600 leading-relaxed">
                We believe that technology should simplify, not complicate. That's why we built PharmaLinkr - 
                to give pharmacy owners and healthcare providers the tools they need to focus on what really matters: 
                patient care.
              </p>
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-[#2ba044] mt-1 flex-shrink-0" />
                  <p className="text-gray-700">Streamline inventory management and reduce waste by up to 40%</p>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-[#2ba044] mt-1 flex-shrink-0" />
                  <p className="text-gray-700">Improve patient outcomes with real-time data insights</p>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-[#2ba044] mt-1 flex-shrink-0" />
                  <p className="text-gray-700">Scale pharmacy operations efficiently across multiple locations</p>
                </div>
              </div>
            </div>
            <div className="relative">
              <div className="bg-gradient-to-br from-[#2ba044] to-[#2B7A78] rounded-2xl p-8 shadow-2xl">
                <div className="bg-white rounded-xl p-6">
                  <blockquote className="text-lg text-gray-700 italic">
                    "PharmaLinkr has transformed how we manage our pharmacy chain. The efficiency gains have been remarkable."
                  </blockquote>
                  <div className="mt-4 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#2ba044] to-[#2B7A78] flex items-center justify-center">
                      <span className="text-white font-bold">Dr. K</span>
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900">Dr. Kipchoge Kigen</p>
                      <p className="text-sm text-gray-500">Nairobi Pharmacy Group</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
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
                  <div className="inline-flex p-3 rounded-full bg-white/20 mb-4">
                    <Icon className={`w-6 h-6 ${stat.color}`} />
                  </div>
                  <div className="text-3xl lg:text-4xl font-bold mb-2">{stat.value}</div>
                  <div className="text-white/90">{stat.label}</div>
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
              Our Core Values
            </h2>
            <p className="text-lg text-gray-600">
              The principles that guide everything we do at PharmaLinkr
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {values.map((value, index) => {
              const Icon = value.icon;
              return (
                <div key={index} className="bg-white rounded-xl p-6 shadow-lg hover:shadow-xl transition-shadow duration-300 border border-gray-100">
                  <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-[#2ba044]/10 to-[#2B7A78]/10 flex items-center justify-center mb-4">
                    <Icon className="w-6 h-6 text-[#2ba044]" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">{value.title}</h3>
                  <p className="text-gray-600 leading-relaxed">{value.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Team Section */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
              Meet Our Leadership
            </h2>
            <p className="text-lg text-gray-600">
              Passionate experts dedicated to revolutionizing pharmacy management
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {team.map((member, index) => (
              <div key={index} className="bg-white rounded-xl overflow-hidden shadow-lg hover:shadow-xl transition-shadow duration-300">
                <div className="h-48 bg-gradient-to-br from-[#2ba044]/20 to-[#2B7A78]/20 flex items-center justify-center">
                  <span className="text-6xl">{member.image}</span>
                </div>
                <div className="p-6">
                  <h3 className="text-xl font-semibold text-gray-900 mb-1">{member.name}</h3>
                  <p className="text-[#2ba044] font-medium mb-3">{member.role}</p>
                  <p className="text-gray-600 text-sm">{member.bio}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-2xl p-8 lg:p-12 shadow-2xl">
            <div className="grid lg:grid-cols-2 gap-12 items-center">
              <div className="text-white">
                <h2 className="text-3xl lg:text-4xl font-bold mb-4">Ready to Transform Your Pharmacy?</h2>
                <p className="text-gray-300 text-lg mb-6">
                  Join 500+ pharmacies already using PharmaLinkr to streamline operations and improve patient care.
                </p>
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <Mail className="w-5 h-5 text-[#2ba044]" />
                    <span>hello@pharmalinkr.com</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <Phone className="w-5 h-5 text-[#2ba044]" />
                    <span>+250 788 123 456</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <MapPin className="w-5 h-5 text-[#2ba044]" />
                    <span>Kigali, Rwanda</span>
                  </div>
                </div>
                <div className="flex gap-4 mt-6">
                  <a href="#" className="text-gray-300 hover:text-white transition-colors">
                    <Linkedin className="w-5 h-5" />
                  </a>
                  <a href="#" className="text-gray-300 hover:text-white transition-colors">
                    <Twitter className="w-5 h-5" />
                  </a>
                  <a href="#" className="text-gray-300 hover:text-white transition-colors">
                    <Facebook className="w-5 h-5" />
                  </a>
                </div>
              </div>
              <div className="bg-white rounded-xl p-6">
                <h3 className="text-xl font-semibold text-gray-900 mb-4">Get in Touch</h3>
                <form className="space-y-4">
                  <input 
                    type="text" 
                    placeholder="Your Name" 
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2ba044] focus:border-transparent"
                  />
                  <input 
                    type="email" 
                    placeholder="Email Address" 
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2ba044] focus:border-transparent"
                  />
                  <textarea 
                    placeholder="Message" 
                    rows="3"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2ba044] focus:border-transparent"
                  ></textarea>
                  <button className="w-full bg-gradient-to-r from-[#2ba044] to-[#2B7A78] text-white py-2 rounded-lg font-semibold hover:shadow-lg transition-all">
                    Send Message
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default About;