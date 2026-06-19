import React, { useState, useEffect } from 'react';
import Navbar from './Navbar';
import { 
  Package, 
  BarChart3, 
  Bell, 
  Shield, 
  TrendingUp, 
  Users, 
  Clock,
  FileText,
  Smartphone,
  Cloud,
  Zap,
  Gift,
  CheckCircle,
  ArrowRight,
  Download,
  Eye,
  ShoppingCart,
  Calendar,
  AlertTriangle,
  DollarSign,
  Heart,
  Target,
  Award,
  Globe,
  ChevronRight,
  Play,
  Star,
  Quote,
  Mail,
  Phone,
  MapPin,
  Activity
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

// Hero Section Image Component
const HeroImage = () => {
  return (
    <div className="relative">
      {/* Main Dashboard Image */}
      <div className="relative z-10">
        <img 
          src="https://images.openai.com/static-rsc-4/4khPsats_bPkKxdghsrNy41IvhDA6l9MsMCsn1Ck035fyasiCGlkoYFzymgg9riq4Lohjhcwj9jZKlS5aWYcR7AACQlpoYmO6VCi7uT7Vw-mP4Yie2PIUM2wxw_ZwK3Cql6gZJYeElpxjdEmKG6Qhy6ErAmnECE3buhzCkQTfp7eSoSmX7sRDkPsFPGKznHu?purpose=fullsize"
          alt="Pharmacy Management Dashboard"
          className="rounded-2xl shadow-2xl border border-gray-200 w-full h-96 object-cover"
        />
        
        {/* Floating Elements */}
        <div className="absolute -top-6 -left-6 bg-white rounded-xl shadow-xl p-3 animate-float">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-red-100 flex items-center justify-center">
              <AlertTriangle className="w-5 h-5 text-red-600" />
            </div>
            <div>
              <p className="text-xs text-gray-500">Low Stock Alert</p>
              <p className="text-lg font-bold text-gray-900">12 items</p>
            </div>
          </div>
        </div>
        
        <div className="absolute -top-4 -right-6 bg-white rounded-xl shadow-xl p-3 animate-float-delayed">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-orange-100 flex items-center justify-center">
              <Calendar className="w-5 h-5 text-orange-600" />
            </div>
            <div>
              <p className="text-xs text-gray-500">Expiring Soon</p>
              <p className="text-lg font-bold text-gray-900">8 medicines</p>
            </div>
          </div>
        </div>
        
        <div className="absolute -bottom-6 -left-4 bg-white rounded-xl shadow-xl p-3 animate-float-slower">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center">
              <DollarSign className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <p className="text-xs text-gray-500">Revenue This Month</p>
              <p className="text-lg font-bold text-gray-900">RWF 5.2M</p>
            </div>
          </div>
        </div>
      </div>
      
      {/* Background Gradient */}
      <div className="absolute -bottom-20 -right-20 w-72 h-72 bg-gradient-to-r from-[#2ba044]/20 to-blue-500/20 rounded-full blur-3xl -z-10"></div>
      <div className="absolute -top-20 -left-20 w-72 h-72 bg-gradient-to-r from-blue-500/20 to-[#2ba044]/20 rounded-full blur-3xl -z-10"></div>
    </div>
  );
};

// AboutSection Component
const AboutSection = () => {
  const stats = [
    { label: 'Active Pharmacies', value: '500+', icon: Users, color: 'text-blue-600' },
    { label: 'Countries Served', value: '8', icon: Globe, color: 'text-green-600' },
    { label: 'Customer Satisfaction', value: '98%', icon: Heart, color: 'text-red-600' },
    { label: 'Years of Excellence', value: '5+', icon: Award, color: 'text-yellow-600' },
  ];

  const values = [
    { title: 'Innovation First', description: 'Continuously evolving with cutting-edge technology', icon: TrendingUp },
    { title: 'Trust & Security', description: 'Enterprise-grade security for your data', icon: Shield },
    { title: 'Customer Success', description: 'Dedicated support for your pharmacy growth', icon: Users },
    { title: 'Healthcare Excellence', description: 'Driving better patient outcomes', icon: Target },
  ];

  return (
    <section id="about" className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#2ba044]/10 border border-[#2ba044]/20 mb-4">
            <Heart className="w-4 h-4 text-[#2ba044]" />
            <span className="text-sm font-medium text-[#2ba044]">About Us</span>
          </div>
          <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
            Revolutionizing Pharmacy Management
          </h2>
          <p className="text-lg text-gray-600">
            We're on a mission to transform how pharmacies operate across Africa, making healthcare management 
            more efficient, transparent, and accessible.
          </p>
        </div>

        <div className="bg-gradient-to-r from-gray-50 to-blue-50/30 rounded-2xl p-8 mb-16">
          <div className="grid lg:grid-cols-2 gap-8 items-center">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-100 mb-4">
                <Target className="w-4 h-4 text-blue-600" />
                <span className="text-sm font-medium text-blue-600">Our Mission</span>
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-4">Empowering Pharmacies to Deliver Better Healthcare</h3>
              <p className="text-gray-600 leading-relaxed mb-6">
                We believe that technology should simplify, not complicate. That's why we built PharmaLinkr - 
                to give pharmacy owners and healthcare providers the tools they need to focus on what really matters: patient care.
              </p>
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <CheckCircle className="w-5 h-5 text-[#2ba044]" />
                  <span className="text-gray-700">Streamline inventory management and reduce waste</span>
                </div>
                <div className="flex items-center gap-3">
                  <CheckCircle className="w-5 h-5 text-[#2ba044]" />
                  <span className="text-gray-700">Improve patient outcomes with real-time insights</span>
                </div>
                <div className="flex items-center gap-3">
                  <CheckCircle className="w-5 h-5 text-[#2ba044]" />
                  <span className="text-gray-700">Scale pharmacy operations efficiently</span>
                </div>
              </div>
            </div>
            <div className="relative">
              <img 
                src="https://images.openai.com/static-rsc-4/s3uAboYr6GgXwfAI54z5tBSQ9LrdavcgwqylBedVYhERxod9lwIoy-1kp2n2AluSvtzIixXtolJ_Ysn1VoWO9qjEuer5Rf4PObsqIcuaK_DGpb-IWggiYL_Rz0RsL6NFcW0Qx5Hifn_Rh73TWRaERrhij7TCRAb3n6LnXFULDLIv7hW1EHENTyzcCMmadP_-?purpose=fullsize"
                alt="Pharmacy professional"
                className="rounded-2xl shadow-xl w-full h-96 object-cover"
              />
              <div className="absolute -bottom-4 -right-4 bg-white rounded-xl p-4 shadow-xl">
                <Quote className="w-6 h-6 text-[#2ba044] mb-2" />
                <p className="text-sm text-gray-700 max-w-xs">
                  "PharmaLinkr has transformed how we manage our pharmacy chain."
                </p>
                <p className="text-xs font-semibold text-gray-900 mt-2">Dr. Kipchoge Kigen</p>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
          {stats.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <div key={index} className="text-center p-6 bg-gradient-to-br from-gray-50 to-white rounded-xl shadow-sm">
                <div className="inline-flex p-3 rounded-full bg-[#2ba044]/10 mb-4">
                  <Icon className={`w-6 h-6 ${stat.color}`} />
                </div>
                <div className="text-2xl lg:text-3xl font-bold text-gray-900 mb-1">{stat.value}</div>
                <div className="text-sm text-gray-600">{stat.label}</div>
              </div>
            );
          })}
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {values.map((value, index) => {
            const Icon = value.icon;
            return (
              <div key={index} className="text-center p-6 hover:shadow-lg transition-shadow rounded-xl">
                <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-[#2ba044]/10 to-[#2B7A78]/10 flex items-center justify-center mx-auto mb-4">
                  <Icon className="w-6 h-6 text-[#2ba044]" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">{value.title}</h3>
                <p className="text-sm text-gray-600">{value.description}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

// FeaturesSection Component
const FeaturesSection = () => {
  const [selectedFeature, setSelectedFeature] = useState(0);

  const mainFeatures = [
    {
      title: 'Smart Inventory Management',
      description: 'Real-time tracking, automated reordering, and expiry monitoring.',
      icon: Package,
      color: 'from-blue-500 to-blue-600',
      details: [
        'Automatic low stock alerts',
        'Batch & serial number tracking',
        'Expiry date management',
        'Barcode scanning integration',
        'Multi-location inventory sync'
      ],
      image: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?ixlib=rb-4.0.3&auto=format&fit=crop&w=1170&q=80'
    },
    {
      title: 'Advanced Analytics',
      description: 'Data-driven insights to optimize pharmacy performance.',
      icon: BarChart3,
      color: 'from-green-500 to-[#2ba044]',
      details: [
        'Real-time sales dashboards',
        'Inventory turnover analysis',
        'Profit margin tracking',
        'Demand forecasting',
        'Custom report generation'
      ],
      image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?ixlib=rb-4.0.3&auto=format&fit=crop&w=1170&q=80'
    },
    {
      title: 'Alert & Notification System',
      description: 'Never miss critical updates with intelligent alerts.',
      icon: Bell,
      color: 'from-orange-500 to-red-500',
      details: [
        'Low stock notifications',
        'Expiry date reminders',
        'Order status updates',
        'Price change alerts',
        'Custom notification rules'
      ],
      image: 'https://images.unsplash.com/photo-1611162617213-7d7a39e9b1d7?ixlib=rb-4.0.3&auto=format&fit=crop&w=1074&q=80'
    },
    {
      title: 'Enterprise Security',
      description: 'Bank-grade security for your pharmacy data.',
      icon: Shield,
      color: 'from-purple-500 to-indigo-500',
      details: [
        '256-bit encryption',
        'Role-based access control',
        'Audit trails & logs',
        'Two-factor authentication',
        'GDPR compliant'
      ],
      image: 'https://images.unsplash.com/photo-1563986768609-322da13575f3?ixlib=rb-4.0.3&auto=format&fit=crop&w=1170&q=80'
    }
  ];

  const additionalFeatures = [
    { icon: TrendingUp, title: 'Revenue Optimization', description: 'Maximize profits with smart pricing analytics' },
    { icon: Users, title: 'Customer Management', description: 'Patient profiles and loyalty programs' },
    { icon: Clock, title: '24/7 Support', description: 'Round-the-clock customer assistance' },
    { icon: FileText, title: 'Digital Prescriptions', description: 'E-prescription management' },
    { icon: Smartphone, title: 'Mobile App', description: 'Manage from anywhere' },
    { icon: Cloud, title: 'Cloud-Based', description: 'Access data anytime, anywhere' },
  ];

  return (
    <section id="features" className="py-20 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#2ba044]/10 border border-[#2ba044]/20 mb-4">
            <Zap className="w-4 h-4 text-[#2ba044]" />
            <span className="text-sm font-medium text-[#2ba044]">Powerful Features</span>
          </div>
          <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
            Everything You Need to Run Your Pharmacy
          </h2>
          <p className="text-lg text-gray-600">
            All the tools you need to streamline operations, reduce waste, and grow your pharmacy business.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-12 items-start mb-20">
          <div className="space-y-4">
            {mainFeatures.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <button
                  key={index}
                  onClick={() => setSelectedFeature(index)}
                  className={`w-full text-left p-6 rounded-xl transition-all duration-300 ${
                    selectedFeature === index
                      ? 'bg-white shadow-xl border-l-4 border-[#2ba044]'
                      : 'hover:bg-white hover:shadow-lg border-l-4 border-transparent'
                  }`}
                >
                  <div className="flex items-start gap-4">
                    <div className={`p-3 rounded-lg bg-gradient-to-r ${feature.color} flex-shrink-0`}>
                      <Icon className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-1">{feature.title}</h3>
                      <p className="text-gray-600 text-sm">{feature.description}</p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="bg-white rounded-2xl shadow-xl p-8 sticky top-24">
            <img 
              src={mainFeatures[selectedFeature].image}
              alt={mainFeatures[selectedFeature].title}
              className="w-full h-48 object-cover rounded-xl mb-6"
            />
            <div className="text-center mb-6">
              <div className={`inline-flex p-4 rounded-xl bg-gradient-to-r ${mainFeatures[selectedFeature].color} text-white mb-4`}>
                {React.createElement(mainFeatures[selectedFeature].icon, { className: "w-8 h-8" })}
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-4">
                {mainFeatures[selectedFeature].title}
              </h3>
            </div>
            <div className="space-y-3">
              {mainFeatures[selectedFeature].details.map((detail, idx) => (
                <div key={idx} className="flex items-center gap-3">
                  <CheckCircle className="w-5 h-5 text-[#2ba044] flex-shrink-0" />
                  <span className="text-gray-700">{detail}</span>
                </div>
              ))}
            </div>
            <button className="w-full mt-8 bg-gradient-to-r from-[#2ba044] to-[#2B7A78] text-white py-3 rounded-xl font-semibold hover:shadow-lg transition-all">
              Learn More
            </button>
          </div>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {additionalFeatures.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <div key={index} className="bg-white rounded-xl p-6 shadow-sm hover:shadow-lg transition-all duration-300 group">
                <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-[#2ba044]/10 to-[#2B7A78]/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <Icon className="w-6 h-6 text-[#2ba044]" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">{feature.title}</h3>
                <p className="text-gray-600 text-sm">{feature.description}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

// TestimonialsSection Component
const TestimonialsSection = () => {
  const testimonials = [
    {
      name: "Dr. Sarah Johnson",
      role: "CEO, City Pharmacy",
      content: "PharmaLinkr has revolutionized our operations. The inventory management system alone saved us 30% in waste reduction.",
      rating: 5,
      image: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?ixlib=rb-4.0.3&auto=format&fit=crop&w=1170&q=80"
    },
    {
      name: "John Mbeki",
      role: "Pharmacy Manager, HealthPlus",
      content: "The analytics dashboard gives us real-time insights we never had before. Game-changer for our business.",
      rating: 5,
      image: "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?ixlib=rb-4.0.3&auto=format&fit=crop&w=1170&q=80"
    },
    {
      name: "Dr. Amina Diallo",
      role: "Owner, MedCare Pharmacy",
      content: "Excellent support team and the platform just works. Our efficiency has improved dramatically.",
      rating: 5,
      image: "https://images.unsplash.com/photo-1594824476967-48c8b964273f?ixlib=rb-4.0.3&auto=format&fit=crop&w=1170&q=80"
    }
  ];

  return (
    <section className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#2ba044]/10 border border-[#2ba044]/20 mb-4">
            <Star className="w-4 h-4 text-[#2ba044]" />
            <span className="text-sm font-medium text-[#2ba044]">Testimonials</span>
          </div>
          <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
            Trusted by Pharmacy Professionals
          </h2>
          <p className="text-lg text-gray-600">
            See what our customers have to say about their experience with PharmaLinkr
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {testimonials.map((testimonial, index) => (
            <div key={index} className="bg-gradient-to-br from-gray-50 to-white rounded-xl p-6 shadow-md hover:shadow-xl transition-all">
              <div className="flex gap-1 mb-4">
                {[...Array(testimonial.rating)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                ))}
              </div>
              <p className="text-gray-700 leading-relaxed mb-6 italic">"{testimonial.content}"</p>
              <div className="flex items-center gap-3">
                <img 
                  src={testimonial.image}
                  alt={testimonial.name}
                  className="w-12 h-12 rounded-full object-cover"
                />
                <div>
                  <p className="font-semibold text-gray-900">{testimonial.name}</p>
                  <p className="text-sm text-gray-500">{testimonial.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

// CTASection Component
const CTASection = () => {
  return (
    <section className="py-20 bg-gradient-to-r from-[#2ba044] to-[#2B7A78]">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <Gift className="w-16 h-16 text-white/90 mx-auto mb-6" />
        <h2 className="text-3xl lg:text-4xl font-bold text-white mb-4">
          Ready to Transform Your Pharmacy?
        </h2>
        <p className="text-lg text-white/90 mb-8 max-w-2xl mx-auto">
          Join 500+ pharmacies already using PharmaLinkr to streamline operations and boost efficiency
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <button className="bg-white text-[#2ba044] px-8 py-3 rounded-xl font-semibold hover:shadow-lg transition-all flex items-center justify-center gap-2 group">
            Start Free Trial
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </button>
          <button className="border-2 border-white text-white px-8 py-3 rounded-xl font-semibold hover:bg-white/10 transition-all">
            Request Demo
          </button>
        </div>
        <p className="text-white/70 text-sm mt-6">No credit card required • Free 14-day trial</p>
      </div>
    </section>
  );
};

// Main Homepage Component
function Homepage() {
  const [isVisible, setIsVisible] = useState({});
   const navigate = useNavigate();

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsVisible((prev) => ({ ...prev, [entry.target.id]: true }));
          }
        });
      },
      { threshold: 0.1 }
    );

    const sections = document.querySelectorAll('section[id]');
    sections.forEach((section) => observer.observe(section));

    return () => sections.forEach((section) => observer.unobserve(section));
  }, []);

  return (
    <div className="min-h-screen bg-white">
      <Navbar />

      {/* Hero Section with Images */}
      <section id="hero" className="relative overflow-hidden bg-gradient-to-br from-white via-gray-50 to-blue-50/30 pt-20 pb-20">
        <div className="absolute inset-0">
          <div className="absolute top-20 right-20 w-96 h-96 bg-[#2ba044]/10 rounded-full blur-3xl"></div>
          <div className="absolute bottom-20 left-20 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl"></div>
        </div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Left Content */}
            <div className="space-y-8">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#2ba044]/10 border border-[#2ba044]/20 w-fit">
                <Activity className="w-4 h-4 text-[#2ba044]" />
                <span className="text-sm font-medium text-[#2ba044]">Healthcare Software Solution</span>
              </div>
              
              <div className="space-y-4">
                <h1 className="text-4xl lg:text-6xl font-bold leading-tight tracking-tight">
                  <span className="bg-gradient-to-r from-slate-900 to-slate-700 bg-clip-text text-transparent">
                    Smart Pharmacy
                  </span>
                  <br />
                  <span className="bg-gradient-to-r from-[#2ba044] to-[#2B7A78] bg-clip-text text-transparent">
                    Management Platform
                  </span>
                </h1>
                <p className="text-lg lg:text-xl text-gray-600 leading-relaxed">
                  Manage inventory, track expiries, monitor sales, and streamline pharmacy operations in one intelligent system.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-4">
                <button className="group px-6 py-3 bg-gradient-to-r from-[#2ba044] to-[#2B7A78] text-white rounded-xl font-semibold shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200 flex items-center justify-center gap-2">
                  Start Free Trial
                  <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </button>
                <button onClick={()=> navigate('/demo')} className="px-6 py-3 bg-white border-2 border-gray-200 text-gray-700 rounded-xl font-semibold hover:border-[#2ba044] hover:text-[#2ba044] transition-all duration-200 flex items-center justify-center gap-2">
                  <Play className="w-4 h-4" />
                  Watch Demo
                </button>
              </div>

              {/* Trust Indicators */}
              <div className="flex items-center gap-6 pt-4">
                <div className="flex -space-x-2">
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="w-10 h-10 rounded-full bg-gradient-to-br from-gray-300 to-gray-400 border-2 border-white flex items-center justify-center overflow-hidden">
                      <img 
                        src={`https://randomuser.me/api/portraits/${i % 2 === 0 ? 'women' : 'men'}/${i + 30}.jpg`}
                        alt="User"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ))}
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-900">Trusted by 500+ pharmacies</p>
                  <p className="text-xs text-gray-500">Across East Africa</p>
                </div>
              </div>
            </div>

            {/* Right Side - Hero Image with Dashboard Preview */}
            <HeroImage />
          </div>
        </div>
      </section>

      {/* About Section */}
      <AboutSection />

      {/* Features Section */}
      <FeaturesSection />

      {/* Testimonials Section */}
      <TestimonialsSection />

      {/* CTA Section */}
      <CTASection />

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#2ba044] to-[#2B7A78] flex items-center justify-center">
                  <Package className="w-4 h-4 text-white" />
                </div>
                <span className="font-bold text-lg">PharmaLinkr</span>
              </div>
              <p className="text-gray-400 text-sm">Smart pharmacy management platform for modern healthcare.</p>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Product</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><a href="#features" className="hover:text-white transition">Features</a></li>
                <li><a href="#pricing" className="hover:text-white transition">Pricing</a></li>
                <li><a href="#demo" className="hover:text-white transition">Demo</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Company</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><a href="#about" className="hover:text-white transition">About</a></li>
                <li><a href="#blog" className="hover:text-white transition">Blog</a></li>
                <li><a href="#careers" className="hover:text-white transition">Careers</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Contact</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li className="flex items-center gap-2"><Mail className="w-4 h-4" /> franklin@pharmalinkr.com</li>
                <li className="flex items-center gap-2"><Phone className="w-4 h-4" /> +250 790 019 543</li>
                <li className="flex items-center gap-2"><MapPin className="w-4 h-4" /> Kigali, Rwanda</li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-sm text-gray-400">
            © 2024 PharmaLinkr. All rights reserved.
          </div>
        </div>
      </footer>

      <style jsx>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-10px); }
        }
        @keyframes float-delayed {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-15px); }
        }
        @keyframes float-slower {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-8px); }
        }
        .animate-float {
          animation: float 3s ease-in-out infinite;
        }
        .animate-float-delayed {
          animation: float-delayed 4s ease-in-out infinite;
        }
        .animate-float-slower {
          animation: float-slower 3.5s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
}

export default Homepage;