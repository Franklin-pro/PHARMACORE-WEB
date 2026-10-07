import React, { useState, useEffect, useRef } from 'react';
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
import Footer from './Footer';

/* ─── Utility: Intersection observer hook ─────────────────────────── */
function useInView(options = {}) {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setInView(true);
        observer.unobserve(el);
      }
    }, { threshold: 0.15, ...options });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return [ref, inView];
}

/* ─── Utility: Animated counter ─────────────────────────────────── */
function AnimatedCounter({ target, suffix = '', duration = 1600 }) {
  const [count, setCount] = useState(0);
  const [ref, inView] = useInView();
  const numericTarget = parseFloat(target.replace(/[^0-9.]/g, ''));

  useEffect(() => {
    if (!inView) return;
    let start = 0;
    const step = numericTarget / (duration / 16);
    const timer = setInterval(() => {
      start += step;
      if (start >= numericTarget) { setCount(numericTarget); clearInterval(timer); }
      else setCount(Math.floor(start * 10) / 10);
    }, 16);
    return () => clearInterval(timer);
  }, [inView, numericTarget, duration]);

  const display = Number.isInteger(numericTarget) ? Math.floor(count) : count.toFixed(1);
  const prefix = target.startsWith('+') ? '' : '';
  const hasPlusSign = target.includes('+');
  const hasPercent = target.includes('%');

  return (
    <span ref={ref}>
      {prefix}{display}{hasPlusSign ? '+' : ''}{hasPercent ? '%' : ''}{suffix}
    </span>
  );
}

/* ─── Utility: Fade-up reveal wrapper ───────────────────────────── */
function FadeUp({ children, delay = 0, className = '' }) {
  const [ref, inView] = useInView();
  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: inView ? 1 : 0,
        transform: inView ? 'translateY(0)' : 'translateY(32px)',
        transition: `opacity 0.65s ease ${delay}ms, transform 0.65s ease ${delay}ms`,
      }}
    >
      {children}
    </div>
  );
}

/* ─── Hero Section ───────────────────────────────────────────────── */
const HeroImage = () => {
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handle = (e) => {
      setMousePos({
        x: (e.clientX / window.innerWidth - 0.5) * 12,
        y: (e.clientY / window.innerHeight - 0.5) * 8,
      });
    };
    window.addEventListener('mousemove', handle);
    return () => window.removeEventListener('mousemove', handle);
  }, []);

  return (
    <div className="relative" style={{ perspective: '1000px' }}>
      {/* Main card with subtle parallax tilt */}
      <div
        className="relative z-10"
        style={{
          transform: `rotateY(${mousePos.x * 0.3}deg) rotateX(${-mousePos.y * 0.3}deg)`,
          transition: 'transform 0.1s ease-out',
        }}
      >
        <img
          src="https://images.openai.com/static-rsc-4/4khPsats_bPkKxdghsrNy41IvhDA6l9MsMCsn1Ck035fyasiCGlkoYFzymgg9riq4Lohjhcwj9jZKlS5aWYcR7AACQlpoYmO6VCi7uT7Vw-mP4Yie2PIUM2wxw_ZwK3Cql6gZJYeElpxjdEmKG6Qhy6ErAmnECE3buhzCkQTfp7eSoSmX7sRDkPsFPGKznHu?purpose=fullsize"
          alt="Pharmacy Management Dashboard"
          className="rounded-2xl shadow-2xl border border-gray-200 w-full h-96 object-cover"
        />

        {/* Floating pill: Low Stock */}
        <div
          className="absolute -top-6 -left-6 bg-white rounded-xl shadow-xl p-3"
          style={{ animation: 'heroFloat 3.2s ease-in-out infinite' }}
        >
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

        {/* Floating pill: Expiring Soon */}
        <div
          className="absolute -top-4 -right-6 bg-white rounded-xl shadow-xl p-3"
          style={{ animation: 'heroFloat 4s ease-in-out infinite 0.8s' }}
        >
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

        {/* Floating pill: Revenue */}
        <div
          className="absolute -bottom-6 -left-4 bg-white rounded-xl shadow-xl p-3"
          style={{ animation: 'heroFloat 3.6s ease-in-out infinite 1.4s' }}
        >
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

      {/* Background glows */}
      <div className="absolute -bottom-20 -right-20 w-72 h-72 bg-gradient-to-r from-[#2ba044]/20 to-blue-500/20 rounded-full blur-3xl -z-10" style={{ animation: 'glowPulse 5s ease-in-out infinite' }}></div>
      <div className="absolute -top-20 -left-20 w-72 h-72 bg-gradient-to-r from-blue-500/20 to-[#2ba044]/20 rounded-full blur-3xl -z-10" style={{ animation: 'glowPulse 5s ease-in-out infinite 2.5s' }}></div>
    </div>
  );
};

/* ─── About Section ──────────────────────────────────────────────── */
const AboutSection = () => {
  const stats = [
    { label: 'Active Pharmacies', value: '2+', icon: Users, color: 'text-blue-600', bg: 'bg-blue-50' },
    { label: 'Countries Served', value: '1', icon: Globe, color: 'text-green-600', bg: 'bg-green-50' },
    { label: 'Customer Satisfaction', value: '98%', icon: Heart, color: 'text-red-600', bg: 'bg-red-50' },
    { label: 'Years of Excellence', value: '1+', icon: Award, color: 'text-yellow-600', bg: 'bg-yellow-50' },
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
        <FadeUp className="text-center max-w-3xl mx-auto mb-16">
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
        </FadeUp>

        <FadeUp delay={100} className="bg-gradient-to-r from-gray-50 to-blue-50/30 rounded-2xl p-8 mb-16">
          <div className="grid lg:grid-cols-2 gap-8 items-center">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-100 mb-4">
                <Target className="w-4 h-4 text-blue-600" />
                <span className="text-sm font-medium text-blue-600">Our Mission</span>
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-4">Empowering Pharmacies to Deliver Better Healthcare</h3>
              <p className="text-gray-600 leading-relaxed mb-6">
                We believe that technology should simplify, not complicate. That's why we built PharmaLinkr —
                to give pharmacy owners and healthcare providers the tools they need to focus on what really matters: patient care.
              </p>
              <div className="space-y-3">
                {[
                  'Streamline inventory management and reduce waste',
                  'Improve patient outcomes with real-time insights',
                  'Scale pharmacy operations efficiently',
                ].map((text, i) => (
                  <FadeUp key={i} delay={i * 80}>
                    <div className="flex items-center gap-3">
                      <CheckCircle className="w-5 h-5 text-[#2ba044] flex-shrink-0" />
                      <span className="text-gray-700">{text}</span>
                    </div>
                  </FadeUp>
                ))}
              </div>
            </div>
            <div className="relative">
              <img
                src="https://images.openai.com/static-rsc-4/s3uAboYr6GgXwfAI54z5tBSQ9LrdavcgwqylBedVYhERxod9lwIoy-1kp2n2AluSvtzIixXtolJ_Ysn1VoWO9qjEuer5Rf4PObsqIcuaK_DGpb-IWggiYL_Rz0RsL6NFcW0Qx5Hifn_Rh73TWRaERrhij7TCRAb3n6LnXFULDLIv7hW1EHENTyzcCMmadP_-?purpose=fullsize"
                alt="Pharmacy professional"
                className="rounded-2xl shadow-xl w-full h-96 object-cover"
              />
              <div className="absolute -bottom-4 -right-4 bg-white rounded-xl p-4 shadow-xl" style={{ animation: 'heroFloat 4s ease-in-out infinite' }}>
                <Quote className="w-6 h-6 text-[#2ba044] mb-2" />
                <p className="text-sm text-gray-700 max-w-xs">
                  "PharmaLinkr has transformed how we manage our pharmacy chain."
                </p>
                <p className="text-xs font-semibold text-gray-900 mt-2">Dr. Kipchoge Kigen</p>
              </div>
            </div>
          </div>
        </FadeUp>

        {/* Animated stat counters */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
          {stats.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <FadeUp key={index} delay={index * 100}>
                <div className="text-center p-6 bg-gradient-to-br from-gray-50 to-white rounded-xl shadow-sm hover:shadow-lg transition-shadow duration-300 group">
                  <div className={`inline-flex p-3 rounded-full ${stat.bg} mb-4 group-hover:scale-110 transition-transform duration-300`}>
                    <Icon className={`w-6 h-6 ${stat.color}`} />
                  </div>
                  <div className="text-2xl lg:text-3xl font-bold text-gray-900 mb-1">
                    <AnimatedCounter target={stat.value} />
                  </div>
                  <div className="text-sm text-gray-600">{stat.label}</div>
                </div>
              </FadeUp>
            );
          })}
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {values.map((value, index) => {
            const Icon = value.icon;
            return (
              <FadeUp key={index} delay={index * 80}>
                <div className="text-center p-6 hover:shadow-lg transition-all duration-300 rounded-xl group cursor-default">
                  <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-[#2ba044]/10 to-[#2B7A78]/10 flex items-center justify-center mx-auto mb-4 group-hover:scale-110 group-hover:from-[#2ba044]/20 group-hover:to-[#2B7A78]/20 transition-all duration-300">
                    <Icon className="w-6 h-6 text-[#2ba044] group-hover:rotate-6 transition-transform duration-300" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">{value.title}</h3>
                  <p className="text-sm text-gray-600">{value.description}</p>
                </div>
              </FadeUp>
            );
          })}
        </div>
      </div>
    </section>
  );
};

/* ─── Features Section ───────────────────────────────────────────── */
const FeaturesSection = () => {
  const [selectedFeature, setSelectedFeature] = useState(0);
  const [prevFeature, setPrevFeature] = useState(null);
  const [transitioning, setTransitioning] = useState(false);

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
        'Multi-location inventory sync',
      ],
      image: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?ixlib=rb-4.0.3&auto=format&fit=crop&w=1170&q=80',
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
        'Custom report generation',
      ],
      image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?ixlib=rb-4.0.3&auto=format&fit=crop&w=1170&q=80',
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
        'Custom notification rules',
      ],
      image: 'https://images.unsplash.com/photo-1611162617213-7d7a39e9b1d7?ixlib=rb-4.0.3&auto=format&fit=crop&w=1074&q=80',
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
        'GDPR compliant',
      ],
      image: 'https://images.unsplash.com/photo-1563986768609-322da13575f3?ixlib=rb-4.0.3&auto=format&fit=crop&w=1170&q=80',
    },
  ];

  const additionalFeatures = [
    { icon: TrendingUp, title: 'Revenue Optimization', description: 'Maximize profits with smart pricing analytics' },
    { icon: Users, title: 'Customer Management', description: 'Patient profiles and loyalty programs' },
    { icon: Clock, title: '24/7 Support', description: 'Round-the-clock customer assistance' },
    { icon: FileText, title: 'Digital Prescriptions', description: 'E-prescription management' },
    { icon: Smartphone, title: 'Mobile App', description: 'Manage from anywhere' },
    { icon: Cloud, title: 'Cloud-Based', description: 'Access data anytime, anywhere' },
  ];

  const handleFeatureSelect = (index) => {
    if (index === selectedFeature || transitioning) return;
    setTransitioning(true);
    setPrevFeature(selectedFeature);
    setTimeout(() => {
      setSelectedFeature(index);
      setTransitioning(false);
    }, 220);
  };

  return (
    <section id="features" className="py-20 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <FadeUp className="text-center max-w-3xl mx-auto mb-16">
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
        </FadeUp>

        <div className="grid lg:grid-cols-2 gap-12 items-start mb-20">
          <div className="space-y-4">
            {mainFeatures.map((feature, index) => {
              const Icon = feature.icon;
              const isActive = selectedFeature === index;
              return (
                <button
                  key={index}
                  onClick={() => handleFeatureSelect(index)}
                  className={`w-full text-left p-6 rounded-xl transition-all duration-300 ${
                    isActive
                      ? 'bg-white shadow-xl border-l-4 border-[#2ba044] scale-[1.01]'
                      : 'hover:bg-white hover:shadow-lg border-l-4 border-transparent hover:scale-[1.005]'
                  }`}
                  style={{ transformOrigin: 'left center' }}
                >
                  <div className="flex items-start gap-4">
                    <div
                      className={`p-3 rounded-lg bg-gradient-to-r ${feature.color} flex-shrink-0 transition-transform duration-300 ${isActive ? 'scale-110' : ''}`}
                    >
                      <Icon className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-1">{feature.title}</h3>
                      <p className="text-gray-600 text-sm">{feature.description}</p>
                    </div>
                    <ChevronRight
                      className={`w-5 h-5 text-gray-400 ml-auto flex-shrink-0 mt-1 transition-all duration-300 ${isActive ? 'text-[#2ba044] translate-x-1' : ''}`}
                    />
                  </div>
                </button>
              );
            })}
          </div>

          {/* Detail panel with cross-fade transition */}
          <div className="bg-white rounded-2xl shadow-xl p-8 sticky top-24 overflow-hidden">
            <div
              style={{
                opacity: transitioning ? 0 : 1,
                transform: transitioning ? 'translateY(10px)' : 'translateY(0)',
                transition: 'opacity 0.22s ease, transform 0.22s ease',
              }}
            >
              <img
                src={mainFeatures[selectedFeature].image}
                alt={mainFeatures[selectedFeature].title}
                className="w-full h-48 object-cover rounded-xl mb-6"
              />
              <div className="text-center mb-6">
                <div className={`inline-flex p-4 rounded-xl bg-gradient-to-r ${mainFeatures[selectedFeature].color} text-white mb-4`}>
                  {React.createElement(mainFeatures[selectedFeature].icon, { className: 'w-8 h-8' })}
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-4">
                  {mainFeatures[selectedFeature].title}
                </h3>
              </div>
              <div className="space-y-3">
                {mainFeatures[selectedFeature].details.map((detail, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-3"
                    style={{
                      opacity: transitioning ? 0 : 1,
                      transform: transitioning ? 'translateX(-8px)' : 'translateX(0)',
                      transition: `opacity 0.3s ease ${idx * 60 + 100}ms, transform 0.3s ease ${idx * 60 + 100}ms`,
                    }}
                  >
                    <CheckCircle className="w-5 h-5 text-[#2ba044] flex-shrink-0" />
                    <span className="text-gray-700">{detail}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {additionalFeatures.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <FadeUp key={index} delay={index * 70}>
                <div className="bg-white rounded-xl p-6 shadow-sm hover:shadow-xl transition-all duration-300 group hover:-translate-y-1">
                  <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-[#2ba044]/10 to-[#2B7A78]/10 flex items-center justify-center mb-4 group-hover:scale-110 group-hover:from-[#2ba044]/20 group-hover:to-[#2B7A78]/20 transition-all duration-300">
                    <Icon className="w-6 h-6 text-[#2ba044] group-hover:rotate-6 transition-transform duration-300" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">{feature.title}</h3>
                  <p className="text-gray-600 text-sm">{feature.description}</p>
                </div>
              </FadeUp>
            );
          })}
        </div>
      </div>
    </section>
  );
};

/* ─── Testimonials Section ───────────────────────────────────────── */
const TestimonialsSection = () => {
  const testimonials = [
    {
      name: 'Dr. Sarah Johnson',
      role: 'CEO, City Pharmacy',
      content: 'PharmaLinkr has revolutionized our operations. The inventory management system alone saved us 30% in waste reduction.',
      rating: 5,
      image: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?ixlib=rb-4.0.3&auto=format&fit=crop&w=1170&q=80',
    },
    {
      name: 'John Mbeki',
      role: 'Pharmacy Manager, HealthPlus',
      content: 'The analytics dashboard gives us real-time insights we never had before. Game-changer for our business.',
      rating: 5,
      image: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?ixlib=rb-4.0.3&auto=format&fit=crop&w=1170&q=80',
    },
    {
      name: 'Dr. Amina Diallo',
      role: 'Owner, MedCare Pharmacy',
      content: 'Excellent support team and the platform just works. Our efficiency has improved dramatically.',
      rating: 5,
      image: 'https://images.unsplash.com/photo-1594824476967-48c8b964273f?ixlib=rb-4.0.3&auto=format&fit=crop&w=1170&q=80',
    },
  ];

  return (
    <></>
    // <section className="py-20 bg-white">
    //   <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
    //     <FadeUp className="text-center max-w-3xl mx-auto mb-12">
    //       <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#2ba044]/10 border border-[#2ba044]/20 mb-4">
    //         <Star className="w-4 h-4 text-[#2ba044]" />
    //         <span className="text-sm font-medium text-[#2ba044]">Testimonials</span>
    //       </div>
    //       <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
    //         Trusted by Pharmacy Professionals
    //       </h2>
    //       <p className="text-lg text-gray-600">
    //         See what our customers have to say about their experience with PharmaLinkr
    //       </p>
    //     </FadeUp>

    //     <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
    //       {testimonials.map((testimonial, index) => (
    //         <FadeUp key={index} delay={index * 120}>
    //           <div className="bg-gradient-to-br from-gray-50 to-white rounded-xl p-6 shadow-md hover:shadow-xl transition-all duration-300 hover:-translate-y-1 group h-full flex flex-col">
    //             <div className="flex gap-1 mb-4">
    //               {[...Array(testimonial.rating)].map((_, i) => (
    //                 <Star
    //                   key={i}
    //                   className="w-4 h-4 fill-yellow-400 text-yellow-400 group-hover:scale-110 transition-transform duration-200"
    //                   style={{ transitionDelay: `${i * 30}ms` }}
    //                 />
    //               ))}
    //             </div>
    //             <p className="text-gray-700 leading-relaxed mb-6 italic flex-1">"{testimonial.content}"</p>
    //             <div className="flex items-center gap-3">
    //               <img
    //                 src={testimonial.image}
    //                 alt={testimonial.name}
    //                 className="w-12 h-12 rounded-full object-cover ring-2 ring-transparent group-hover:ring-[#2ba044]/30 transition-all duration-300"
    //               />
    //               <div>
    //                 <p className="font-semibold text-gray-900">{testimonial.name}</p>
    //                 <p className="text-sm text-gray-500">{testimonial.role}</p>
    //               </div>
    //             </div>
    //           </div>
    //         </FadeUp>
    //       ))}
    //     </div>
    //   </div>
    // </section>
  );
};

/* ─── Main Homepage ──────────────────────────────────────────────── */
function Homepage() {
  const navigate = useNavigate();
  const [heroVisible, setHeroVisible] = useState(false);

  useEffect(() => {
    // Slight delay to allow paint then trigger hero entrance
    const t = setTimeout(() => setHeroVisible(true), 80);
    return () => clearTimeout(t);
  }, []);

  const heroTextStyle = (delay) => ({
    opacity: heroVisible ? 1 : 0,
    transform: heroVisible ? 'translateY(0)' : 'translateY(24px)',
    transition: `opacity 0.7s ease ${delay}ms, transform 0.7s ease ${delay}ms`,
  });

  const heroImageStyle = {
    opacity: heroVisible ? 1 : 0,
    transform: heroVisible ? 'scale(1) translateX(0)' : 'scale(0.96) translateX(20px)',
    transition: 'opacity 0.8s ease 300ms, transform 0.8s ease 300ms',
  };

  return (
    <div className="min-h-screen bg-white">
      <Navbar />

      {/* ── Hero ── */}
      <section id="hero" className="relative overflow-hidden bg-gradient-to-br from-white via-gray-50 to-blue-50/30 pt-20 pb-20">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-20 right-20 w-96 h-96 bg-[#2ba044]/10 rounded-full blur-3xl" style={{ animation: 'glowPulse 6s ease-in-out infinite' }}></div>
          <div className="absolute bottom-20 left-20 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl" style={{ animation: 'glowPulse 6s ease-in-out infinite 3s' }}></div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Left: staggered text entrance */}
            <div className="space-y-8">
              <div style={heroTextStyle(0)}>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#2ba044]/10 border border-[#2ba044]/20 w-fit">
                  <Activity className="w-4 h-4 text-[#2ba044]" />
                  <span className="text-sm font-medium text-[#2ba044]">Healthcare Software Solution</span>
                </div>
              </div>

              <div style={heroTextStyle(120)} className="space-y-4">
                <h1 className="text-4xl lg:text-6xl font-bold leading-tight tracking-tight">
                  <span className="bg-gradient-to-r from-slate-900 to-slate-700 bg-clip-text text-transparent">
                    Smart Pharmacy
                  </span>
                  <br />
                  <span className="bg-gradient-to-r from-[#2ba044] to-[#2B7A78] bg-clip-text text-transparent" style={{ animation: heroVisible ? 'shimmer 3s ease-in-out infinite 1s' : 'none' }}>
                    Management Platform
                  </span>
                </h1>
                <p className="text-lg lg:text-xl text-gray-600 leading-relaxed">
                  Manage inventory, track expiries, monitor sales, and streamline pharmacy operations in one intelligent system.
                </p>
              </div>

              <div style={heroTextStyle(240)} className="flex flex-col sm:flex-row gap-4">
                <button
                  onClick={() => navigate('/register')}
                  className="group px-6 py-3 bg-gradient-to-r from-[#2ba044] to-[#2B7A78] text-white rounded-xl font-semibold shadow-lg hover:shadow-xl hover:shadow-[#2ba044]/25 transform hover:-translate-y-0.5 transition-all duration-200 flex items-center justify-center gap-2"
                >
                  Start Free Trial
                  <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </button>
                {/* <button
                  onClick={() => navigate('/demo')}
                  className="group px-6 py-3 bg-white border-2 border-gray-200 text-gray-700 rounded-xl font-semibold hover:border-[#2ba044] hover:text-[#2ba044] transition-all duration-200 flex items-center justify-center gap-2"
                >
                  <Play className="w-4 h-4 group-hover:scale-110 transition-transform" />
                  Watch Demo
                </button> */}
              </div>
            </div>

            {/* Right: hero image with parallax */}
            <div style={heroImageStyle}>
              <HeroImage />
            </div>
          </div>
        </div>
      </section>

      <AboutSection />
      <FeaturesSection />
      <TestimonialsSection />
      <Footer/>

      {/* Footer */}


      {/* ── Global keyframes ── */}
      <style>{`
        @keyframes heroFloat {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          33%       { transform: translateY(-10px) rotate(0.5deg); }
          66%       { transform: translateY(-5px) rotate(-0.5deg); }
        }

        @keyframes glowPulse {
          0%, 100% { opacity: 0.6; transform: scale(1); }
          50%       { opacity: 1;   transform: scale(1.08); }
        }

        @keyframes shimmer {
          0%, 100% { filter: brightness(1); }
          50%       { filter: brightness(1.12); }
        }

        @media (prefers-reduced-motion: reduce) {
          *, *::before, *::after {
            animation-duration: 0.01ms !important;
            transition-duration: 0.01ms !important;
          }
        }
      `}</style>
    </div>
  );
}

export default Homepage;