import { useState, useEffect, useRef } from 'react';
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
  CheckCircle,
  ShoppingCart,
  Calendar,
  AlertTriangle,
  DollarSign,
  Heart,
  Target,
  ChevronRight,
  Star,
  Activity
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Footer from './Footer';
import dashboardImage from '../../assets/dashboard.png';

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
          src={dashboardImage}
          alt="Illustrative PharmaLinkr dashboard preview showing stock, sales, and expiry summaries"
          className="rounded-2xl shadow-2xl border border-gray-200 w-full h-72 sm:h-96 object-cover object-center"
        />

        {/* Floating pill: Low Stock */}
        <div
          className="relative mt-3 bg-white rounded-xl shadow-xl p-4 lg:absolute lg:-top-5 lg:-left-6 lg:mt-0"
          style={{ animation: 'heroFloat 3.2s ease-in-out infinite' }}
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-red-100 flex items-center justify-center">
              <AlertTriangle className="w-5 h-5 text-red-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Low Stock Alert</p>
              <p className="text-xl font-bold text-gray-900">12 items</p>
            </div>
          </div>
        </div>

        {/* Floating pill: Expiring Soon */}
        <div
          className="relative mt-3 bg-white rounded-xl shadow-xl p-4 lg:absolute lg:-top-5 lg:-right-6 lg:mt-0"
          style={{ animation: 'heroFloat 4s ease-in-out infinite 0.8s' }}
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-orange-100 flex items-center justify-center">
              <Calendar className="w-5 h-5 text-orange-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Expiring Soon</p>
              <p className="text-xl font-bold text-gray-900">8 medicines</p>
            </div>
          </div>
        </div>

        {/* Floating pill: Revenue */}
        <div
          className="relative mt-3 bg-white rounded-xl shadow-xl p-4 lg:absolute lg:-bottom-5 lg:left-4 lg:mt-0"
          style={{ animation: 'heroFloat 3.6s ease-in-out infinite 1.4s' }}
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center">
              <DollarSign className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Revenue This Month</p>
              <p className="text-xl font-bold text-gray-900">RWF 5.2M</p>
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
  const values = [
    { title: 'Innovation', description: 'Real-time stock and expiry alerts help teams act sooner.', icon: TrendingUp },
    { title: 'Trust', description: 'Role-based access helps keep pharmacy work organized.', icon: Shield },
    { title: 'Customer Success', description: 'RWF-ready billing supports local pharmacy workflows.', icon: Users },
    { title: 'Healthcare Excellence', description: 'Built for Rwanda, with one country served today.', icon: Target },
  ];

  return (
    <section id="about" className="py-14 sm:py-16 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <FadeUp className="text-center max-w-3xl mx-auto mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#2ba044]/10 border border-[#2ba044]/20 mb-4">
            <Heart className="w-4 h-4 text-[#2ba044]" />
            <span className="text-base font-medium text-[#2ba044]">About PharmaLinkr</span>
          </div>
          <h2 className="text-3xl sm:text-[40px] font-bold text-gray-900 mb-4">
            Pharmacy operations, made clearer
          </h2>
          <p className="text-base sm:text-lg text-gray-600">
            PharmaLinkr brings stock, sales, and expiry workflows together for Rwanda’s pharmacy teams.
          </p>
        </FadeUp>

        <FadeUp delay={60} className="mb-8 flex flex-wrap justify-center gap-2">
          {['1 Country', 'Real-time stock alerts', 'RWF-ready billing', 'Built for Rwanda'].map((item) => (
            <span key={item} className="rounded-full border border-green-200 bg-green-50 px-4 py-2 text-base font-medium text-green-900">
              {item}
            </span>
          ))}
        </FadeUp>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {values.map((value, index) => {
            const Icon = value.icon;
            return (
              <FadeUp key={index} delay={index * 80}>
                <div className="h-full rounded-2xl border border-gray-200 bg-white p-6 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-[#2ba044]/40 hover:shadow-lg">
                  <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-green-50">
                    <Icon className="h-5 w-5 text-[#2ba044]" aria-hidden="true" />
                  </div>
                  <h3 className="mb-2 text-xl font-semibold text-gray-900">{value.title}</h3>
                  <p className="text-base leading-relaxed text-gray-600">{value.description}</p>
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

  const mainFeatures = [
    {
      title: 'Smart Inventory',
      description: 'Keep stock levels, batches, and expiry dates visible in one place.',
      icon: Package,
      color: 'from-[#2ba044] to-[#23863a]',
      metricTitle: 'Stock overview',
      stats: [['Items tracked', '1,284'], ['Low stock', '12'], ['Expiring soon', '08']],
      chart: [48, 65, 53, 78, 60, 88, 72],
      rows: [['Amoxicillin 500mg', '12 units', 'Restock soon'], ['Paracetamol 500mg', '84 units', 'In stock']],
      details: [
        'Live stock counts as sales are recorded',
        'Batch and expiry tracking',
        'Low-stock reminders',
      ],
    },
    {
      title: 'Advanced Analytics',
      description: 'Review sales and inventory activity to make informed decisions.',
      icon: BarChart3,
      color: 'from-green-500 to-[#2ba044]',
      metricTitle: 'Business performance',
      stats: [['Sales this month', 'RWF 5.2M'], ['Transactions', '1,248'], ['Top category', 'Analgesics']],
      chart: [42, 58, 46, 70, 63, 84, 76],
      rows: [['Daily sales', 'RWF 185K', 'Today'], ['Stock value', 'RWF 2.8M', 'Current']],
      details: [
        'Sales and stock summaries',
        'Inventory movement reports',
        'Exportable reporting views',
      ],
    },
    {
      title: 'Alerts',
      description: 'Spot low stock and approaching expiry dates before they become urgent.',
      icon: Bell,
      color: 'from-orange-500 to-red-500',
      metricTitle: 'Needs attention',
      stats: [['Low-stock items', '12'], ['Expiry alerts', '08'], ['Open reminders', '05']],
      chart: [75, 58, 88, 46, 67, 54, 80],
      rows: [['Ibuprofen 200mg', 'Low stock', 'Review'], ['Batch #B-2408', 'Expires soon', 'Review']],
      details: [
        'Low-stock reminders',
        'Upcoming expiry visibility',
        'Order status updates',
      ],
    },
    {
      title: 'Security',
      description: 'Manage team access with clear roles and account-level permissions.',
      icon: Shield,
      color: 'from-purple-500 to-indigo-500',
      metricTitle: 'Access overview',
      stats: [['Team members', '06'], ['Access roles', '04'], ['Recent activity', '12']],
      chart: [52, 74, 60, 86, 66, 78, 58],
      rows: [['Pharmacy owner', 'Full access', 'Active'], ['Cashier', 'Sales access', 'Active']],
      details: [
        'Role-based access controls',
        'Separate staff accounts',
        'Visible account activity',
      ],
    },
  ];

  const additionalFeatures = [
    { icon: TrendingUp, title: 'Sales Insights', description: 'Review sales activity and trends in one place.' },
    { icon: Users, title: 'Customer Management', description: 'Keep customer and sales information organized.' },
    { icon: Clock, title: 'Support Team', description: 'Get help from the PharmaLinkr team when you need it.' },
    { icon: FileText, title: 'Prescription Workflows', description: 'Keep prescription-related work organized.' },
    { icon: Smartphone, title: 'Mobile Friendly', description: 'Use the web app on compatible mobile devices.' },
    { icon: Cloud, title: 'Centralized Workspace', description: 'Access your pharmacy workspace online.' },
  ];

  const activeFeature = mainFeatures[selectedFeature];
  const ActiveFeatureIcon = activeFeature.icon;

  return (
    <section id="features" className="py-14 sm:py-16 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <FadeUp className="text-center max-w-3xl mx-auto mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#2ba044]/10 border border-[#2ba044]/20 mb-4">
            <Zap className="w-4 h-4 text-[#2ba044]" />
            <span className="text-sm font-medium text-[#2ba044]">Powerful Features</span>
          </div>
          <h2 className="text-3xl sm:text-[40px] font-bold text-gray-900 mb-4">
            Everything You Need to Run Your Pharmacy
          </h2>
          <p className="text-base sm:text-lg text-gray-600">
            All the tools you need to streamline operations, reduce waste, and grow your pharmacy business.
          </p>
        </FadeUp>

        <div className="grid lg:grid-cols-2 gap-8 lg:gap-10 items-start mb-14">
          <div className="grid sm:grid-cols-2 lg:grid-cols-1 gap-4">
            {mainFeatures.map((feature, index) => {
              const Icon = feature.icon;
              const isActive = selectedFeature === index;
              return (
                <button
                  key={index}
                  id={index === 3 ? 'security' : undefined}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => setSelectedFeature(index)}
                  className={`w-full text-left rounded-2xl border p-5 shadow-sm transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2ba044] focus-visible:ring-offset-2 ${
                    isActive
                      ? 'border-[#2ba044] bg-white shadow-lg ring-1 ring-[#2ba044]/20'
                      : 'border-gray-200 bg-white hover:border-[#2ba044]/50 hover:shadow-md'
                  }`}
                >
                  <div className="flex items-start gap-4">
                    <div
                      className={`p-3 rounded-xl bg-gradient-to-r ${feature.color} flex-shrink-0`}
                    >
                      <Icon className="w-5 h-5 text-white" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-xl font-semibold text-gray-900 mb-1">{feature.title}</h3>
                      <p className="text-base leading-relaxed text-gray-600">{feature.description}</p>
                    </div>
                    <ChevronRight
                      className={`w-5 h-5 ml-auto flex-shrink-0 mt-1 ${isActive ? 'text-[#2ba044]' : 'text-gray-400'}`}
                      aria-hidden="true"
                    />
                  </div>
                </button>
              );
            })}
          </div>

          <div className="lg:sticky lg:top-24 overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-xl" aria-live="polite">
            <div className="flex items-center justify-between gap-3 border-b border-gray-100 px-5 py-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-50">
                  <ActiveFeatureIcon className="h-5 w-5 text-[#2ba044]" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-base font-semibold text-gray-900">PharmaLinkr Dashboard</p>
                  <p className="text-sm text-gray-600">{activeFeature.metricTitle}</p>
                </div>
              </div>
              <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-800">Preview data</span>
            </div>

            <div className="space-y-5 p-5 sm:p-6">
              <div className="grid grid-cols-3 gap-3">
                {activeFeature.stats.map(([label, value]) => (
                  <div key={label} className="min-w-0 rounded-xl border border-gray-100 bg-gray-50 p-3">
                    <p className="truncate text-xs text-gray-600">{label}</p>
                    <p className="mt-1 truncate text-base font-bold text-gray-900 sm:text-lg">{value}</p>
                  </div>
                ))}
              </div>

              <div className="grid gap-4 sm:grid-cols-[1.2fr_1fr]">
                <div className="rounded-xl border border-gray-100 p-4">
                  <div className="mb-4 flex items-center justify-between">
                    <h3 className="text-base font-semibold text-gray-900">{activeFeature.metricTitle}</h3>
                    <span className="text-xs text-gray-600">This week</span>
                  </div>
                  <div className="flex h-28 items-end gap-2" role="img" aria-label={`${activeFeature.title} activity chart`}>
                    {activeFeature.chart.map((height, index) => (
                      <span
                        key={`${height}-${index}`}
                        className="flex-1 rounded-t-md bg-[#2ba044]/70"
                        style={{ height: `${height}%` }}
                      />
                    ))}
                  </div>
                  <div className="mt-2 flex justify-between text-xs text-gray-600">
                    <span>Mon</span><span>Wed</span><span>Fri</span><span>Sun</span>
                  </div>
                </div>

                <div className="rounded-xl border border-gray-100 p-4">
                  <h3 className="mb-3 text-base font-semibold text-gray-900">Quick view</h3>
                  <div className="space-y-3">
                    {activeFeature.rows.map(([name, value, status]) => (
                      <div key={name} className="border-b border-gray-100 pb-3 last:border-0 last:pb-0">
                        <p className="truncate text-sm font-medium text-gray-800">{name}</p>
                        <div className="mt-1 flex items-center justify-between gap-2">
                          <span className="text-xs text-gray-600">{value}</span>
                          <span className="text-xs font-medium text-[#2ba044]">{status}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="grid gap-2 sm:grid-cols-3">
                {activeFeature.details.map((detail) => (
                  <div key={detail} className="flex items-start gap-2 text-sm text-gray-700">
                    <CheckCircle className="mt-0.5 h-4 w-4 flex-shrink-0 text-[#2ba044]" aria-hidden="true" />
                    <span>{detail}</span>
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
                <div className="h-full min-h-52 bg-white rounded-2xl p-7 shadow-sm border border-gray-100 hover:shadow-xl hover:border-[#2ba044]/30 transition-all duration-300 group hover:-translate-y-1">
                  <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-[#2ba044]/10 to-[#2B7A78]/10 flex items-center justify-center mb-4 group-hover:scale-110 group-hover:from-[#2ba044]/20 group-hover:to-[#2B7A78]/20 transition-all duration-300">
                    <Icon className="w-6 h-6 text-[#2ba044] group-hover:rotate-6 transition-transform duration-300" aria-hidden="true" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">{feature.title}</h3>
                  <p className="text-base leading-relaxed text-gray-600">{feature.description}</p>
                </div>
              </FadeUp>
            );
          })}
        </div>
      </div>
    </section>
  );
};

const HowItWorksSection = () => {
  const steps = [
    { title: 'Sign up', description: 'Create your pharmacy account and set up your team.', icon: Users },
    { title: 'Add inventory', description: 'Enter your medicines, batches, and opening stock.', icon: Package },
    { title: 'Start selling', description: 'Record sales and keep stock activity up to date.', icon: ShoppingCart },
  ];

  return (
    <section id="how-it-works" className="bg-white py-14 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <FadeUp className="mx-auto mb-10 max-w-3xl text-center">
          <p className="mb-3 text-base font-semibold text-[#2ba044]">How it works</p>
          <h2 className="text-3xl font-bold text-gray-900 sm:text-[40px]">Get started in three steps</h2>
        </FadeUp>
        <div className="grid gap-5 md:grid-cols-3">
          {steps.map(({ title, description, icon: Icon }, index) => (
            <FadeUp key={title} delay={index * 90}>
              <article className="h-full rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
                <div className="mb-5 flex items-center justify-between">
                  <span className="flex h-12 w-12 items-center justify-center rounded-full bg-green-50 text-lg font-bold text-[#237d36]">
                    {index + 1}
                  </span>
                  <Icon className="h-6 w-6 text-[#2ba044]" aria-hidden="true" />
                </div>
                <h3 className="mb-2 text-xl font-semibold text-gray-900">{title}</h3>
                <p className="text-base leading-relaxed text-gray-600">{description}</p>
              </article>
            </FadeUp>
          ))}
        </div>
      </div>
    </section>
  );
};

const PricingSection = () => {
  const plans = [
    {
      name: 'Free Trial',
      description: 'Explore the core pharmacy workflows.',
      action: 'Start free trial',
      href: '/register',
      features: ['Inventory and expiry tracking', 'Sales workflow preview', 'No credit card required'],
    },
    {
      name: 'Pro',
      description: 'For pharmacies ready to bring daily operations together.',
      action: 'Ask about Pro',
      href: 'mailto:hello@pharmalinkr.com?subject=PharmaLinkr%20Pro',
      featured: true,
      features: ['Pharmacy management tools', 'RWF-ready billing', 'Team access and reports'],
    },
    {
      name: 'Contact Us',
      description: 'Discuss a setup that fits your pharmacy.',
      action: 'Talk to our team',
      href: '/contacts',
      features: ['Plan and setup guidance', 'Questions about integrations', 'Support for your team'],
    },
  ];

  return (
    <section id="pricing" className="bg-gray-50 py-14 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <FadeUp className="mx-auto mb-10 max-w-3xl text-center">
          <p className="mb-3 text-base font-semibold text-[#2ba044]">Straightforward options</p>
          <h2 className="text-3xl font-bold text-gray-900 sm:text-[40px]">Choose how to get started</h2>
          <p className="mt-4 text-base text-gray-600">Talk with us for current plan details and pricing.</p>
        </FadeUp>
        <div className="grid items-stretch gap-5 md:grid-cols-3">
          {plans.map((plan, index) => (
            <FadeUp key={plan.name} delay={index * 90}>
              <article className={`relative flex h-full flex-col rounded-2xl border p-6 shadow-sm ${
                plan.featured
                  ? 'border-[#2ba044] bg-white shadow-xl ring-2 ring-[#2ba044]/20'
                  : 'border-gray-200 bg-white'
              }`}>
                {plan.featured && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-[#237d36] px-4 py-1 text-sm font-semibold text-white">
                    Recommended
                  </span>
                )}
                <h3 className="mb-2 text-xl font-semibold text-gray-900">{plan.name}</h3>
                <p className="mb-6 min-h-12 text-base leading-relaxed text-gray-600">{plan.description}</p>
                <ul className="mb-7 flex-1 space-y-3">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2 text-base text-gray-700">
                      <CheckCircle className="mt-0.5 h-5 w-5 flex-shrink-0 text-[#237d36]" aria-hidden="true" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
                <a
                  href={plan.href}
                  className={`inline-flex min-h-12 items-center justify-center rounded-xl px-5 py-3 text-base font-semibold shadow-sm transition hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2ba044] focus-visible:ring-offset-2 ${
                    plan.featured
                      ? 'bg-[#237d36] text-white hover:bg-[#1b672c]'
                      : 'border border-gray-300 bg-white text-gray-800 hover:border-[#2ba044] hover:text-[#237d36]'
                  }`}
                >
                  {plan.action}
                </a>
              </article>
            </FadeUp>
          ))}
        </div>
      </div>
    </section>
  );
};

const FAQSection = () => {
  const questions = [
    {
      question: 'Can I use PharmaLinkr when my internet connection is offline?',
      answer: 'PharmaLinkr syncs pharmacy activity through the internet. Offline availability depends on the workflow and current setup, so contact us to confirm what is supported for your pharmacy.',
    },
    {
      question: 'How is pharmacy data access managed?',
      answer: 'Team members can use separate accounts with role-based access. Ask our team for details about data handling and security practices before onboarding.',
    },
    {
      question: 'Does billing support RWF and mobile money?',
      answer: 'Billing is designed for RWF. Mobile-money payment availability depends on the payment provider enabled for your account.',
    },
    {
      question: 'How long does setup take?',
      answer: 'Most teams can begin setup in minutes. The time to add inventory depends on the amount of stock information you are importing.',
    },
    {
      question: 'How do I get support?',
      answer: 'Reach the PharmaLinkr team through the contact page or email hello@pharmalinkr.com.',
    },
  ];

  return (
    <section id="faq" className="bg-white py-14 sm:py-16">
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        <FadeUp className="mb-8 text-center">
          <p className="mb-3 text-base font-semibold text-[#2ba044]">Frequently asked questions</p>
          <h2 className="text-3xl font-bold text-gray-900 sm:text-[40px]">Good to know before you start</h2>
        </FadeUp>
        <div className="space-y-3">
          {questions.map(({ question, answer }, index) => (
            <FadeUp key={question} delay={index * 45}>
              <details className="group rounded-xl border border-gray-200 bg-white p-5 open:border-[#2ba044]/50 open:shadow-sm">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-base font-semibold text-gray-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2ba044]">
                  {question}
                  <ChevronRight className="h-5 w-5 flex-shrink-0 text-[#237d36] transition-transform group-open:rotate-90" aria-hidden="true" />
                </summary>
                <p className="mt-4 pr-8 text-base leading-relaxed text-gray-600">{answer}</p>
              </details>
            </FadeUp>
          ))}
        </div>
      </div>
    </section>
  );
};

const TestimonialsSection = () => (
  <section className="bg-green-50/60 py-12">
    <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">
      <FadeUp>
        <Star className="mx-auto mb-4 h-6 w-6 fill-amber-400 text-amber-500" aria-hidden="true" />
        <h2 className="mb-4 text-3xl font-bold text-gray-900 sm:text-[40px]">Stories from pharmacy teams</h2>
        <blockquote className="text-lg leading-relaxed text-gray-700">
          Customer stories will appear here once we have approval to publish them.
        </blockquote>
        <p className="mt-4 text-base font-semibold text-gray-900">[Pharmacy name]</p>
        <p className="text-base text-gray-600">Pharmacy owner · Kigali, Rwanda</p>
      </FadeUp>
    </div>
  </section>
);

const FinalCTASection = () => (
  <section id="final-cta" className="bg-[#1f7935] py-12 sm:py-14">
    <div className="mx-auto max-w-5xl px-4 text-center sm:px-6">
      <FadeUp>
        <h2 className="text-3xl font-bold text-white sm:text-[40px]">Ready to modernize your pharmacy?</h2>
        <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-green-50">
          Bring stock, sales, and expiry tracking into one place with PharmaLinkr.
        </p>
        <a
          href="/register"
          className="mt-7 inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-white px-6 py-3 text-base font-semibold text-[#1f7935] shadow-lg transition hover:-translate-y-0.5 hover:bg-green-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#1f7935]"
        >
          Start Free Trial
          <ChevronRight className="h-5 w-5" aria-hidden="true" />
        </a>
      </FadeUp>
    </div>
  </section>
);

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
    <div className="homepage-landing min-h-screen bg-white">
      <Navbar />

      <main>
      {/* ── Hero ── */}
      <section id="hero" className="relative scroll-mt-20 overflow-hidden bg-gradient-to-br from-white via-gray-50 to-blue-50/30 py-12 sm:py-16">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-20 right-20 w-96 h-96 bg-[#2ba044]/10 rounded-full blur-3xl" style={{ animation: 'glowPulse 6s ease-in-out infinite' }}></div>
          <div className="absolute bottom-20 left-20 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl" style={{ animation: 'glowPulse 6s ease-in-out infinite 3s' }}></div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Left: staggered text entrance */}
            <div className="space-y-7">
              <div style={heroTextStyle(0)}>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#2ba044]/10 border border-[#2ba044]/20 w-fit">
                  <Activity className="w-4 h-4 text-[#2ba044]" />
                  <span className="text-base font-medium text-[#237d36]">Healthcare Software Solution</span>
                </div>
              </div>

              <div style={heroTextStyle(120)} className="space-y-4">
                <h1 className="text-[40px] sm:text-[48px] lg:text-[56px] font-bold leading-tight tracking-tight">
                  <span className="bg-gradient-to-r from-slate-900 to-slate-700 bg-clip-text text-transparent">
                    Smart Pharmacy
                  </span>
                  <br />
                  <span className="bg-gradient-to-r from-[#2ba044] to-[#2B7A78] bg-clip-text text-transparent" style={{ animation: heroVisible ? 'shimmer 3s ease-in-out infinite 1s' : 'none' }}>
                    Management Platform
                  </span>
                </h1>
                <p className="text-base lg:text-lg text-gray-600 leading-relaxed">
                  Manage inventory, track expiries, monitor sales, and streamline pharmacy operations in one intelligent system.
                </p>
              </div>

              <div style={heroTextStyle(240)} className="space-y-4">
                <div className="flex flex-col sm:flex-row gap-3">
                <button
                  onClick={() => navigate('/register')}
                  className="group inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#237d36] px-6 py-3 font-semibold text-white shadow-md transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#1b672c] hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#237d36] focus-visible:ring-offset-2"
                >
                  Start Free Trial
                  <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/contacts')}
                  className="inline-flex min-h-12 items-center justify-center rounded-xl border-2 border-[#237d36] bg-white px-6 py-3 font-semibold text-[#1b672c] shadow-sm transition-all hover:-translate-y-0.5 hover:bg-green-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#237d36] focus-visible:ring-offset-2"
                >
                  Book a Demo
                </button>
                </div>
                <p className="text-base text-gray-700">No credit card required · Free trial · Set up in minutes</p>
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
      <HowItWorksSection />
      {/* <PricingSection /> */}
      {/* <TestimonialsSection /> */}
      <FAQSection />
      <FinalCTASection />
      </main>
      <Footer />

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
          .homepage-landing *, .homepage-landing *::before, .homepage-landing *::after {
            animation-duration: 0.01ms !important;
            transition-duration: 0.01ms !important;
          }
        }
      `}</style>
    </div>
  );
}

export default Homepage;