import React, { useState, useEffect, useRef } from 'react';
import Navbar from './Navbar';
import {
  Building2, Store, Heart, TrendingUp, Shield, Users, Clock, FileText,
  Smartphone, Cloud, Zap, CheckCircle, ArrowRight, BarChart3, Package,
  Bell, Target, Award, Globe, ChevronRight, Play, Star, Mail, Phone,
  MapPin, Activity, Building, ShoppingCart, Calculator, AlertTriangle,
  Calendar, DollarSign, ThumbsUp, Truck, Microscope, Pill, AlertCircle,
  XCircle, Database, RefreshCw, Wifi, TrendingDown, Filter, Eye,
  Download, Upload, Server
} from 'lucide-react';
import Footer from './Footer';

/* ── Reusable intersection hook ── */
function useInView(opts = {}) {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setInView(true); io.unobserve(el); }
    }, { threshold: 0.12, ...opts });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return [ref, inView];
}

/* ── Fade-up wrapper ── */
function FadeUp({ children, delay = 0, className = '' }) {
  const [ref, inView] = useInView();
  return (
    <div ref={ref} className={className} style={{
      opacity: inView ? 1 : 0,
      transform: inView ? 'translateY(0)' : 'translateY(28px)',
      transition: `opacity 0.6s ease ${delay}ms, transform 0.6s ease ${delay}ms`,
    }}>
      {children}
    </div>
  );
}

/* ── Animated counter ── */
function Counter({ target, duration = 1400 }) {
  const [val, setVal] = useState(0);
  const [ref, inView] = useInView();
  const num = parseFloat(target.replace(/[^0-9.]/g, ''));
  const hasPlus = target.includes('+');
  const hasPct = target.includes('%');

  useEffect(() => {
    if (!inView) return;
    let cur = 0;
    const step = num / (duration / 16);
    const t = setInterval(() => {
      cur += step;
      if (cur >= num) { setVal(num); clearInterval(t); }
      else setVal(Math.floor(cur * 10) / 10);
    }, 16);
    return () => clearInterval(t);
  }, [inView, num, duration]);

  const disp = Number.isInteger(num) ? Math.floor(val) : val.toFixed(1);
  return <span ref={ref}>{disp}{hasPlus ? '+' : ''}{hasPct ? '%' : ''}</span>;
}

/* ── Progress bar ── */
function Bar({ pct, delay = 0 }) {
  const [ref, inView] = useInView();
  return (
    <div ref={ref} style={{ background: 'rgba(43,160,68,0.12)', borderRadius: 999, overflow: 'hidden', height: 6 }}>
      <div style={{
        height: '100%', borderRadius: 999,
        background: 'linear-gradient(90deg, #2ba044, #2B7A78)',
        width: inView ? `${pct}%` : '0%',
        transition: `width 1s ease ${delay}ms`,
      }} />
    </div>
  );
}

/* ─────────────────── DATA ─────────────────── */
const challenges = [
  { icon: Package,      title: "Manual inventory tracking",     description: "Time-consuming stock counts that drain staff hours and introduce errors", impact: "40+ hours wasted monthly" },
  { icon: AlertTriangle,title: "Expired medicine losses",        description: "Undetected expiring stock causing significant financial damage",           impact: "Up to 15% annual revenue lost" },
  { icon: BarChart3,    title: "No real-time visibility",        description: "Delayed, paper-based reports that can't inform timely decisions",          impact: "Reactive, not proactive management" },
  { icon: Clock,        title: "Inefficient workflows",          description: "Disconnected processes slowing staff and frustrating customers",           impact: "30% drop in operational efficiency" },
  { icon: AlertCircle,  title: "Frequent stock-outs",            description: "Poor demand forecasting leads to empty shelves on critical medicines",      impact: "Lost sales & patient dissatisfaction" },
  { icon: RefreshCw,    title: "Slow procurement cycles",        description: "Manual ordering taking days to complete end-to-end",                       impact: "4–5 day average cycle time" },
  { icon: MapPin,       title: "Wasted wholesaler trips",        description: "Traveling only to find medicines unavailable on arrival",                  impact: "RWF 50,000+ monthly transport cost" },
  { icon: Database,     title: "Data loss risk",                 description: "Local-only storage vulnerable to hardware failures and crashes",            impact: "Years of data at risk" },
  { icon: Upload,       title: "Painful data migration",         description: "Complex, error-prone process when switching or upgrading computers",        impact: "Days of downtime" },
];

const solutions = [
  { icon: Package,   title: "Real-time stock tracking",        description: "Every sale and purchase instantly updates your inventory — zero manual input", features: ["Live stock counts", "Barcode scanning", "Low-stock alerts", "Multi-location sync"] },
  { icon: Calendar,  title: "Automated expiry monitoring",     description: "Intelligent 30/60/90-day warnings with first-expiry-first-out optimization",   features: ["Daily expiry checks", "Batch tracking", "30/60/90 day alerts", "FEFO optimization"] },
  { icon: BarChart3, title: "Instant reports & analytics",     description: "Live dashboard with profit, sales, and inventory insights at a glance",         features: ["Sales analytics", "Profit reports", "Inventory turnover", "Custom exports"] },
  { icon: Activity,  title: "Streamlined operations",          description: "POS, prescriptions, and customer management in one integrated flow",            features: ["POS integration", "Prescription mgmt", "Customer profiles", "Loyalty programs"] },
  { icon: Truck,     title: "Live wholesaler connectivity",    description: "Check stock availability and prices across suppliers before leaving",            features: ["Supplier catalog", "Price comparison", "Live stock check", "Distance-based search"] },
  { icon: ShoppingCart, title: "Online ordering platform",     description: "Order directly from connected wholesalers with real-time delivery tracking",    features: ["One-click ordering", "Bulk orders", "Order tracking", "Digital invoices"] },
  { icon: Cloud,     title: "Secure cloud storage",            description: "256-bit encryption, daily backups, and 99.9% uptime guarantee",                 features: ["256-bit encryption", "Daily backups", "Disaster recovery", "99.9% uptime"] },
  { icon: Smartphone,"title": "Mobile app access",             description: "Full pharmacy management from any device — phone, tablet, or desktop",           features: ["Desktop access", "Mobile app", "Tablet support", "Offline mode"] },
];

const beforeAfter = [
  { before: "Manual stock counting taking hours", after: "Automatic real-time inventory updates" },
  { before: "Expired medicines causing losses", after: "Automated expiry alerts preventing waste" },
  { before: "Weekly paper reports", after: "Live dashboard with real-time analytics" },
  { before: "Traveling blind to wholesalers", after: "Check availability before you leave" },
  { before: "Data loss risk on local computers", after: "Secure cloud backup, any device" },
  { before: "5-day procurement process", after: "48-hour online ordering and delivery" },
];

const metrics = [
  { label: "Cost reduction",       value: "40%",      icon: DollarSign,  suffix: "operational costs" },
  { label: "Time saved",           value: "60+",      icon: Clock,       suffix: "hours per month" },
  { label: "Fewer stock-outs",     value: "75%",      icon: Package,     suffix: "reduction" },
  { label: "Less expired stock",   value: "85%",      icon: Calendar,    suffix: "reduction" },
  { label: "Procurement time",     value: "2",        icon: RefreshCw,   suffix: "days (was 5)" },
  { label: "System uptime",        value: "99.9%",    icon: Shield,      suffix: "guaranteed" },
];

/* ─────────────────── COMPONENT ─────────────────── */
export default function Solutions() {
  const [tab, setTab] = useState('challenges');
  const [entered, setEntered] = useState(false);

  useEffect(() => { const t = setTimeout(() => setEntered(true), 60); return () => clearTimeout(t); }, []);

  const fadeIn = (delay) => ({
    opacity: entered ? 1 : 0,
    transform: entered ? 'translateY(0)' : 'translateY(20px)',
    transition: `opacity 0.65s ease ${delay}ms, transform 0.65s ease ${delay}ms`,
  });

  return (
    <div className="min-h-screen bg-white">
      <Navbar />

      {/* ── Hero ── */}
      <section className="relative overflow-hidden pt-24 pb-24" style={{ background: 'linear-gradient(135deg, #f0fdf4 0%, #ffffff 50%, #eff6ff 100%)' }}>
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-16 right-10 w-80 h-80 rounded-full blur-3xl" style={{ background: 'rgba(43,160,68,0.08)', animation: 'pulse 6s ease-in-out infinite' }} />
          <div className="absolute bottom-10 left-10 w-80 h-80 rounded-full blur-3xl" style={{ background: 'rgba(59,130,246,0.06)', animation: 'pulse 6s ease-in-out infinite 3s' }} />
        </div>

        <div className="max-w-4xl mx-auto px-6 text-center relative">
          <div style={{ ...fadeIn(0), background: 'rgba(43,160,68,0.08)', borderColor: 'rgba(43,160,68,0.25)', color: '#2ba044' }} className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border mb-6 text-sm font-medium">
            <Building2 className="w-4 h-4" />
            Solutions that work
          </div>

          <h1 style={fadeIn(120)} className="text-4xl lg:text-5xl font-bold tracking-tight text-gray-900 mb-5 leading-tight">
            Solving real pharmacy challenges
            <br />
            <span style={{ background: 'linear-gradient(90deg, #2ba044, #2B7A78)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              with smart technology
            </span>
          </h1>

          <p style={fadeIn(220)} className="text-xl text-gray-500 leading-relaxed max-w-2xl mx-auto">
            From manual inventory to full automation — see exactly how PharmaLinkr transforms day-to-day operations.
          </p>

          {/* Hero stat strip */}
          <div style={{ ...fadeIn(340), display: 'flex', justifyContent: 'center', gap: 40, marginTop: 48, flexWrap: 'wrap' }}>
            {[['2+', 'Pharmacies'], ['98%', 'Less expired stock'], ['60hrs', 'Saved monthly']].map(([v, l]) => (
              <div key={l} style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 28, fontWeight: 700, color: '#2ba044' }}>{v}</div>
                <div style={{ fontSize: 13, color: '#6b7280' }}>{l}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Tab switcher ── */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          {/* Toggle */}
          <FadeUp className="flex justify-center mb-12">
            <div style={{ display: 'inline-flex', background: '#f3f4f6', borderRadius: 14, padding: 4, gap: 4 }}>
              {[
                { key: 'challenges', label: '9 common challenges', Icon: AlertCircle, activeColor: '#dc2626', activeBg: '#fff' },
                { key: 'solutions',  label: '8 smart solutions',   Icon: CheckCircle, activeColor: '#2ba044', activeBg: '#fff' },
              ].map(({ key, label, Icon, activeColor, activeBg }) => (
                <button key={key} onClick={() => setTab(key)} style={{
                  display: 'flex', alignItems: 'center', gap: 8,
                  padding: '10px 20px', borderRadius: 10, border: 'none', cursor: 'pointer',
                  fontWeight: 600, fontSize: 14, transition: 'all 0.2s',
                  background: tab === key ? activeBg : 'transparent',
                  color: tab === key ? activeColor : '#6b7280',
                  boxShadow: tab === key ? '0 1px 4px rgba(0,0,0,0.1)' : 'none',
                }}>
                  <Icon style={{ width: 16, height: 16 }} />
                  {label}
                </button>
              ))}
            </div>
          </FadeUp>

          {/* Challenges */}
          {tab === 'challenges' && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 16 }}>
              {challenges.map((c, i) => {
                const Icon = c.icon;
                return (
                  <FadeUp key={i} delay={i * 50}>
                    <div style={{
                      background: '#fff', borderRadius: 14, padding: '20px 20px',
                      border: '0.5px solid #fecaca',
                      borderLeft: '3px solid #ef4444',
                      transition: 'box-shadow 0.2s, transform 0.2s',
                      cursor: 'default',
                    }}
                      onMouseEnter={e => { e.currentTarget.style.boxShadow = '0 8px 24px rgba(239,68,68,0.1)'; e.currentTarget.style.transform = 'translateY(-2px)'; }}
                      onMouseLeave={e => { e.currentTarget.style.boxShadow = 'none'; e.currentTarget.style.transform = 'none'; }}
                    >
                      <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
                        <div style={{ width: 40, height: 40, borderRadius: 10, background: '#fef2f2', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                          <Icon style={{ width: 18, height: 18, color: '#dc2626' }} />
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ fontWeight: 600, color: '#111827', fontSize: 14, marginBottom: 4 }}>{c.title}</div>
                          <div style={{ fontSize: 13, color: '#6b7280', lineHeight: 1.5, marginBottom: 10 }}>{c.description}</div>
                          <div style={{
                            display: 'inline-flex', alignItems: 'center', gap: 5,
                            fontSize: 11, fontWeight: 600, color: '#b91c1c',
                            background: '#fef2f2', padding: '3px 10px', borderRadius: 999,
                          }}>
                            <TrendingDown style={{ width: 10, height: 10 }} />
                            {c.impact}
                          </div>
                        </div>
                      </div>
                    </div>
                  </FadeUp>
                );
              })}
            </div>
          )}

          {/* Solutions */}
          {tab === 'solutions' && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 16 }}>
              {solutions.map((s, i) => {
                const Icon = s.icon;
                return (
                  <FadeUp key={i} delay={i * 50}>
                    <div style={{
                      background: '#fff', borderRadius: 14, padding: '20px 20px',
                      border: '0.5px solid #bbf7d0',
                      borderLeft: '3px solid #2ba044',
                      transition: 'box-shadow 0.2s, transform 0.2s', cursor: 'default',
                    }}
                      onMouseEnter={e => { e.currentTarget.style.boxShadow = '0 8px 24px rgba(43,160,68,0.1)'; e.currentTarget.style.transform = 'translateY(-2px)'; }}
                      onMouseLeave={e => { e.currentTarget.style.boxShadow = 'none'; e.currentTarget.style.transform = 'none'; }}
                    >
                      <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
                        <div style={{ width: 40, height: 40, borderRadius: 10, background: '#f0fdf4', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                          <Icon style={{ width: 18, height: 18, color: '#2ba044' }} />
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ fontWeight: 600, color: '#111827', fontSize: 14, marginBottom: 4 }}>{s.title}</div>
                          <div style={{ fontSize: 13, color: '#6b7280', lineHeight: 1.5, marginBottom: 10 }}>{s.description}</div>
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                            {s.features.slice(0, 3).map((f, idx) => (
                              <span key={idx} style={{
                                fontSize: 11, color: '#166534', background: '#dcfce7',
                                padding: '2px 8px', borderRadius: 999, fontWeight: 500,
                              }}>{f}</span>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  </FadeUp>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* ── Before / After ── */}
      <section style={{ padding: '80px 0', background: '#f9fafb' }}>
        <div className="max-w-5xl mx-auto px-6">
          <FadeUp className="text-center mb-12">
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '4px 14px', borderRadius: 999, background: 'rgba(43,160,68,0.08)', border: '1px solid rgba(43,160,68,0.2)', fontSize: 12, fontWeight: 600, color: '#2ba044', marginBottom: 14 }}>
              The transformation
            </div>
            <h2 style={{ fontSize: 30, fontWeight: 700, color: '#111827', margin: 0 }}>Before vs after PharmaLinkr</h2>
            <p style={{ color: '#6b7280', marginTop: 10, fontSize: 16 }}>See the operational shift clearly</p>
          </FadeUp>

          {/* Column headers */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 0, marginBottom: 8, padding: '0 0 0 0' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 16px', borderRadius: '12px 0 0 0' }}>
              <XCircle style={{ width: 16, height: 16, color: '#dc2626' }} />
              <span style={{ fontSize: 13, fontWeight: 700, color: '#dc2626', letterSpacing: '0.04em' }}>BEFORE</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 16px', borderRadius: '0 12px 0 0' }}>
              <CheckCircle style={{ width: 16, height: 16, color: '#2ba044' }} />
              <span style={{ fontSize: 13, fontWeight: 700, color: '#2ba044', letterSpacing: '0.04em' }}>AFTER</span>
            </div>
          </div>

          <div style={{ borderRadius: 16, overflow: 'hidden', border: '0.5px solid #e5e7eb' }}>
            {beforeAfter.map((item, i) => (
              <FadeUp key={i} delay={i * 60}>
                <div style={{
                  display: 'grid', gridTemplateColumns: '1fr 1fr',
                  borderBottom: i < beforeAfter.length - 1 ? '0.5px solid #e5e7eb' : 'none',
                }}>
                  <div style={{ padding: '16px 20px', background: i % 2 === 0 ? '#fff5f5' : '#fef9f9', display: 'flex', alignItems: 'center', gap: 10, borderRight: '0.5px solid #e5e7eb' }}>
                    <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#fca5a5', flexShrink: 0 }} />
                    <span style={{ fontSize: 14, color: '#374151', lineHeight: 1.4 }}>{item.before}</span>
                  </div>
                  <div style={{ padding: '16px 20px', background: i % 2 === 0 ? '#f0fdf4' : '#f7fef9', display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#86efac', flexShrink: 0 }} />
                    <span style={{ fontSize: 14, color: '#166534', lineHeight: 1.4, fontWeight: 500 }}>{item.after}</span>
                  </div>
                </div>
              </FadeUp>
            ))}
          </div>
        </div>
      </section>

      {/* ── Impact Metrics ── */}
      <section style={{ padding: '80px 0', background: 'linear-gradient(135deg, #1a4a2b 0%, #0f3d4a 100%)' }}>
        <div className="max-w-7xl mx-auto px-6">
          <FadeUp className="text-center mb-12">
            <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: 12, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 10 }}>Measurable results</p>
            <h2 style={{ fontSize: 32, fontWeight: 700, color: '#fff', margin: 0 }}>Real impact, real numbers</h2>
            <p style={{ color: 'rgba(255,255,255,0.6)', marginTop: 10, fontSize: 16 }}>What pharmacies achieve after switching to PharmaLinkr</p>
          </FadeUp>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 20 }}>
            {metrics.map((m, i) => {
              const Icon = m.icon;
              return (
                <FadeUp key={i} delay={i * 80}>
                  <div style={{
                    textAlign: 'center', padding: '28px 16px',
                    background: 'rgba(255,255,255,0.06)',
                    border: '0.5px solid rgba(255,255,255,0.12)',
                    borderRadius: 16,
                    transition: 'background 0.2s, transform 0.2s',
                    cursor: 'default',
                  }}
                    onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.1)'; e.currentTarget.style.transform = 'translateY(-3px)'; }}
                    onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.06)'; e.currentTarget.style.transform = 'none'; }}
                  >
                    <div style={{ width: 40, height: 40, borderRadius: '50%', background: 'rgba(43,160,68,0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px' }}>
                      <Icon style={{ width: 18, height: 18, color: '#4ade80' }} />
                    </div>
                    <div style={{ fontSize: 32, fontWeight: 700, color: '#fff', lineHeight: 1 }}>
                      <Counter target={m.value} />
                    </div>
                    <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.75)', marginTop: 6 }}>{m.label}</div>
                    <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)', marginTop: 3 }}>{m.suffix}</div>
                  </div>
                </FadeUp>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── Feature pillars ── */}
      <section style={{ padding: '80px 0', background: '#fff' }}>
        <div className="max-w-5xl mx-auto px-6">
          <FadeUp className="text-center mb-12">
            <h2 style={{ fontSize: 30, fontWeight: 700, color: '#111827', margin: 0 }}>Complete pharmacy management</h2>
            <p style={{ color: '#6b7280', marginTop: 10 }}>Everything in one place, accessible from anywhere</p>
          </FadeUp>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16 }}>
            {[
              { Icon: Package,  title: 'Manage sales',    desc: 'POS, invoices, customer history' },
              { Icon: Database, title: 'Track stock',     desc: 'Real-time inventory, expiry alerts' },
              { Icon: BarChart3,title: 'View reports',    desc: 'Profit analytics, trends, exports' },
              { Icon: Bell,     title: 'Get notified',   desc: 'Low stock, expiry, order updates' },
            ].map(({ Icon, title, desc }, i) => (
              <FadeUp key={i} delay={i * 70}>
                <div style={{
                  padding: '24px 20px', borderRadius: 14,
                  border: '0.5px solid #e5e7eb', background: '#fafafa',
                  transition: 'box-shadow 0.2s, transform 0.2s, background 0.2s',
                  cursor: 'default', textAlign: 'center',
                }}
                  onMouseEnter={e => { e.currentTarget.style.boxShadow = '0 8px 24px rgba(43,160,68,0.1)'; e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.background = '#fff'; }}
                  onMouseLeave={e => { e.currentTarget.style.boxShadow = 'none'; e.currentTarget.style.transform = 'none'; e.currentTarget.style.background = '#fafafa'; }}
                >
                  <div style={{ width: 48, height: 48, borderRadius: 12, background: '#f0fdf4', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 14px' }}>
                    <Icon style={{ width: 22, height: 22, color: '#2ba044' }} />
                  </div>
                  <div style={{ fontWeight: 600, color: '#111827', fontSize: 15, marginBottom: 6 }}>{title}</div>
                  <div style={{ fontSize: 13, color: '#9ca3af', lineHeight: 1.4 }}>{desc}</div>
                </div>
              </FadeUp>
            ))}
          </div>

          <FadeUp delay={300}>
            <div style={{ marginTop: 24, textAlign: 'center' }}>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 16, background: '#f3f4f6', padding: '10px 24px', borderRadius: 999, fontSize: 13, color: '#374151' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Smartphone style={{ width: 15, height: 15, color: '#2ba044' }} /> Works on any device</span>
                <span style={{ color: '#d1d5db' }}>·</span>
                <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Cloud style={{ width: 15, height: 15, color: '#2ba044' }} /> Secure cloud storage</span>
                <span style={{ color: '#d1d5db' }}>·</span>
                <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Wifi style={{ width: 15, height: 15, color: '#2ba044' }} /> Offline mode available</span>
              </div>
            </div>
          </FadeUp>
        </div>
      </section>

      {/* ── Savings calculator ── */}
      <section style={{ padding: '80px 0', background: '#f9fafb' }}>
        <div className="max-w-5xl mx-auto px-6">
          <FadeUp>
            <div style={{ borderRadius: 20, overflow: 'hidden', border: '0.5px solid #e5e7eb', background: '#fff' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr' }}>
                {/* Left: dark panel */}
                <div style={{ padding: '40px 36px', background: 'linear-gradient(145deg, #1a1a2e 0%, #16213e 100%)' }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: 'rgba(255,255,255,0.4)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 16 }}>
                    Typical monthly losses
                  </div>
                  <h3 style={{ fontSize: 24, fontWeight: 700, color: '#fff', margin: '0 0 24px' }}>Your potential savings</h3>

                  {[
                    ['Expired stock losses', 'RWF 500,000'],
                    ['Transportation costs', 'RWF 150,000'],
                    ['Manual task overhead', '60 hours staff time'],
                  ].map(([label, val], i) => (
                    <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0', borderBottom: '0.5px solid rgba(255,255,255,0.08)' }}>
                      <span style={{ fontSize: 13, color: 'rgba(255,255,255,0.6)' }}>{label}</span>
                      <span style={{ fontSize: 13, fontWeight: 600, color: '#fff' }}>{val}</span>
                    </div>
                  ))}

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 20, padding: '14px 16px', background: 'rgba(43,160,68,0.15)', borderRadius: 10, border: '0.5px solid rgba(43,160,68,0.3)' }}>
                    <span style={{ fontSize: 14, fontWeight: 600, color: '#4ade80' }}>Monthly savings potential</span>
                    <span style={{ fontSize: 22, fontWeight: 700, color: '#4ade80' }}>RWF 650K+</span>
                  </div>
                </div>

                {/* Right: savings breakdown */}
                <div style={{ padding: '40px 36px' }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: '#9ca3af', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 16 }}>
                    Annual breakdown
                  </div>
                  <h3 style={{ fontSize: 20, fontWeight: 700, color: '#111827', margin: '0 0 24px' }}>Where you save most</h3>

                  {[
                    ['Expired stock waste', 85, 0],
                    ['Transportation costs', 70, 150],
                    ['Staff time efficiency', 60, 300],
                  ].map(([label, pct, delay], i) => (
                    <div key={i} style={{ marginBottom: 20 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                        <span style={{ fontSize: 13, color: '#374151' }}>{label}</span>
                        <span style={{ fontSize: 13, fontWeight: 600, color: '#2ba044' }}>{pct}% reduction</span>
                      </div>
                      <Bar pct={pct} delay={delay} />
                    </div>
                  ))}

                  <div style={{ marginTop: 28, padding: '20px', background: '#f0fdf4', borderRadius: 12, textAlign: 'center', border: '0.5px solid #bbf7d0' }}>
                    <div style={{ fontSize: 12, color: '#6b7280', marginBottom: 4 }}>Average first-year ROI</div>
                    <div style={{ fontSize: 36, fontWeight: 700, color: '#2ba044' }}>300%</div>
                    <div style={{ fontSize: 12, color: '#9ca3af' }}>based on customer data</div>
                  </div>
                </div>
              </div>
            </div>
          </FadeUp>
        </div>
      </section>

      {/* ── CTA ── */}
      <section style={{ padding: '80px 0', background: 'linear-gradient(135deg, #2ba044 0%, #2B7A78 100%)' }}>
        <FadeUp className="max-w-3xl mx-auto px-6 text-center">
          <h2 style={{ fontSize: 34, fontWeight: 700, color: '#fff', margin: '0 0 12px' }}>
            Ready to solve these challenges?
          </h2>
          <p style={{ fontSize: 17, color: 'rgba(255,255,255,0.8)', margin: '0 0 36px', lineHeight: 1.6 }}>
            Join pharmacies across East Africa already using PharmaLinkr to cut waste, save time, and grow confidently.
          </p>
          <div style={{ display: 'flex', gap: 14, justifyContent: 'center', flexWrap: 'wrap' }}>
            <button style={{
              display: 'flex', alignItems: 'center', gap: 8,
              padding: '13px 28px', borderRadius: 12, border: 'none', cursor: 'pointer',
              background: '#fff', color: '#2ba044', fontWeight: 700, fontSize: 15,
              transition: 'transform 0.15s, box-shadow 0.15s',
            }}
              onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,0,0,0.15)'; }}
              onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = 'none'; }}
            >
              Start free trial
              <ArrowRight style={{ width: 16, height: 16 }} />
            </button>
            <button style={{
              padding: '13px 28px', borderRadius: 12, cursor: 'pointer',
              background: 'transparent', color: '#fff', fontWeight: 600, fontSize: 15,
              border: '2px solid rgba(255,255,255,0.5)',
              transition: 'background 0.15s, border-color 0.15s',
            }}
              onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.1)'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.8)'; }}
              onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.5)'; }}
            >
              Schedule a demo
            </button>
          </div>
          <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: 13, marginTop: 16 }}>
            No credit card required · Free 14-day trial
          </p>
        </FadeUp>
      </section>

      <Footer />

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 0.6; transform: scale(1); }
          50% { opacity: 1; transform: scale(1.06); }
        }
        @media (max-width: 640px) {
          .split-grid { grid-template-columns: 1fr !important; }
        }
        @media (prefers-reduced-motion: reduce) {
          *, *::before, *::after { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; }
        }
      `}</style>
    </div>
  );
}