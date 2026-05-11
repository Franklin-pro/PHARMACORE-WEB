// src/pages/Register.jsx
// 3-Step Registration — React + Tailwind CSS
// Step 1: Pharmacy Details | Step 2: Owner & Location | Step 3: Security

import { useState, useEffect, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { authService } from '../services/auth.service';
import { countryService } from '../services/country.service';
import useAuthStore from '../store/auth.store';
import {
  Building, User, Mail, Phone, MapPin, Shield, FileText,
  Lock, Eye, EyeOff, CheckCircle2, Pill, Globe,
  ArrowLeft, ArrowRight, Loader2, Store, Package,
} from 'lucide-react';
import { toast } from 'sonner';

/* ─── constants ──────────────────────────────────────────── */
const BUSINESS_TYPES = [
  {
    value: 'RETAIL',
    label: 'Retail pharmacy',
    icon: Store,
    desc: 'Serves walk-in patients directly',
  },
  {
    value: 'WHOLESALE',
    label: 'Wholesale pharmacy',
    icon: Package,
    desc: 'Distributes to other pharmacies',
  },
];

const STEPS = [
  { number: 1, title: 'Pharmacy'  },
  { number: 2, title: 'Owner'     },
  { number: 3, title: 'Security'  },
];

/* ─── tiny shared UI helpers ─────────────────────────────── */
function FieldLabel({ icon: Icon, children, required }) {
  return (
    <label className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500 mb-1.5">
      {Icon && <Icon className="w-3 h-3 text-emerald-500" />}
      {children}
      {required && <span className="text-emerald-500 normal-case tracking-normal font-normal">*</span>}
    </label>
  );
}

function TextInput({ icon: Icon, rightEl, hint, className = '', ...props }) {
  return (
    <div>
      <div className="relative">
        {Icon && (
          <Icon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
        )}
        <input
          {...props}
          className={`w-full h-10 ${Icon ? 'pl-10' : 'pl-3.5'} ${rightEl ? 'pr-10' : 'pr-3.5'} rounded-lg border border-slate-200 bg-white text-slate-800 text-sm placeholder:text-slate-400 outline-none transition-all focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100 disabled:opacity-50 disabled:cursor-not-allowed ${className}`}
        />
        {rightEl}
      </div>
      {hint && <p className="text-[11px] text-slate-400 mt-1.5">{hint}</p>}
    </div>
  );
}

function ErrorBanner({ message }) {
  if (!message) return null;
  return (
    <div className="flex items-start gap-2.5 bg-red-50 border border-red-100 rounded-lg px-3.5 py-3 mb-5 animate-in fade-in duration-150">
      <div className="mt-0.5 w-4 h-4 rounded-full bg-red-100 flex items-center justify-center flex-shrink-0">
        <span className="text-red-500 text-[10px] font-bold">!</span>
      </div>
      <p className="text-xs text-red-700 leading-snug">{message}</p>
    </div>
  );
}

/* ─── step progress bar ──────────────────────────────────── */
function StepBar({ current }) {
  return (
    <div className="flex items-center mb-8">
      {STEPS.map((step, i) => {
        const done   = current > step.number;
        const active = current === step.number;
        return (
          <div key={step.number} className="flex items-center flex-1 last:flex-none">
            <div className="flex flex-col items-center gap-1.5">
              <div className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-semibold border-2 transition-all duration-300 ${
                done
                  ? 'bg-emerald-500 border-emerald-500 text-white shadow-sm shadow-emerald-500/30'
                  : active
                  ? 'bg-white border-emerald-400 text-emerald-600 shadow-md shadow-emerald-500/20 ring-4 ring-emerald-100'
                  : 'bg-white border-slate-200 text-slate-400'
              }`}>
                {done ? <CheckCircle2 className="w-4 h-4" /> : step.number}
              </div>
              <span className={`text-[11px] font-semibold ${
                active ? 'text-emerald-600' : done ? 'text-emerald-500' : 'text-slate-400'
              }`}>
                {step.title}
              </span>
            </div>
            {i < STEPS.length - 1 && (
              <div className={`flex-1 h-0.5 mx-3 mb-5 rounded-full transition-all duration-300 ${
                done ? 'bg-emerald-400' : 'bg-slate-200'
              }`} />
            )}
          </div>
        );
      })}
    </div>
  );
}

/* ─── password strength ──────────────────────────────────── */
function PasswordStrength({ password }) {
  if (!password) return null;
  const checks = [
    password.length >= 8,
    /[A-Z]/.test(password),
    /[0-9]/.test(password),
    /[^A-Za-z0-9]/.test(password),
  ];
  const score  = checks.filter(Boolean).length;
  const labels = ['Weak', 'Fair', 'Good', 'Strong'];
  const colors = ['bg-red-400', 'bg-amber-400', 'bg-blue-400', 'bg-emerald-500'];
  const tc     = ['text-red-500', 'text-amber-500', 'text-blue-500', 'text-emerald-600'];
  return (
    <div className="mt-2 space-y-1.5">
      <div className="flex gap-1">
        {[0, 1, 2, 3].map(i => (
          <div key={i} className={`h-1 flex-1 rounded-full transition-all duration-300 ${i < score ? colors[score - 1] : 'bg-slate-200'}`} />
        ))}
      </div>
      <p className={`text-[11px] font-medium ${tc[score - 1] || 'text-slate-400'}`}>
        {score > 0 ? labels[score - 1] : ''}
      </p>
    </div>
  );
}

/* ─── left brand panel ───────────────────────────────────── */
function BrandPanel() {
  const perks = [
    { icon: '⚡', title: 'Easy setup',           desc: 'Get started in minutes with guided registration' },
    { icon: '🔒', title: 'Secure & compliant',   desc: 'HIPAA compliant with end-to-end encryption'      },
    { icon: '🎁', title: '30-day free trial',     desc: 'All features included, no credit card required'  },
  ];
  return (
    <div className="hidden lg:flex lg:w-[52%] relative bg-[#0B1612] flex-col justify-center px-14 xl:px-20 py-16 overflow-hidden">
      {/* grid bg */}
      <div className="absolute inset-0 opacity-[0.04]"
        style={{ backgroundImage: 'linear-gradient(rgba(110,231,183,1) 1px,transparent 1px),linear-gradient(90deg,rgba(110,231,183,1) 1px,transparent 1px)', backgroundSize: '48px 48px' }} />
      <div className="absolute -top-40 -right-40 w-[500px] h-[500px] rounded-full bg-emerald-500/10 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-20 -left-20 w-[380px] h-[380px] rounded-full bg-teal-500/8 blur-3xl pointer-events-none" />

      <div className="relative z-10 max-w-md">
        {/* Logo */}
        <div className="flex items-center gap-3 mb-14">
          <div className="w-11 h-11 rounded-lg bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center shadow-lg shadow-emerald-500/30">
            <Pill className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-white font-bold text-xl tracking-tight leading-none">PharmaLinkr</h1>
            <p className="text-emerald-400/60 text-xs tracking-widest uppercase mt-0.5">Management System</p>
          </div>
        </div>

        {/* Headline */}
        <div className="mb-12">
          <h2 className="text-4xl xl:text-[2.75rem] font-bold text-white leading-[1.1] tracking-tight mb-4">
            Start your digital<br />
            <span className="bg-gradient-to-r from-emerald-400 to-teal-300 bg-clip-text text-transparent italic">
              pharmacy journey.
            </span>
          </h2>
          <p className="text-slate-400 text-base leading-relaxed max-w-sm">
            Join 500+ pharmacies already managing operations efficiently. Set up in minutes, scale as you grow.
          </p>
        </div>

        {/* Perks */}
        <div className="space-y-3 mb-12">
          {perks.map(p => (
            <div key={p.title} className="flex items-center gap-4 px-4 py-3.5 rounded-lg bg-white/[0.04] border border-white/[0.07] hover:bg-white/[0.07] transition-colors">
              <div className="text-xl w-9 h-9 rounded-lg bg-white/[0.06] flex items-center justify-center flex-shrink-0">{p.icon}</div>
              <div>
                <p className="text-white text-sm font-semibold leading-tight">{p.title}</p>
                <p className="text-slate-400 text-xs mt-0.5">{p.desc}</p>
              </div>
            </div>
          ))}
        </div>

        <a href="/pricing" className="inline-flex items-center gap-2 text-emerald-400 text-sm font-semibold hover:text-emerald-300 transition-colors group">
          View pricing & plans
          <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
        </a>

        {/* Trust bar */}
        <div className="mt-12 pt-6 border-t border-white/[0.07] flex items-center gap-6">
          {['HIPAA', 'GDPR Ready', '256-bit SSL'].map((t, i) => (
            <div key={t} className="flex items-center gap-1.5">
              {i > 0 && <span className="w-px h-3 bg-white/10 mr-4" />}
              <Shield className="w-3.5 h-3.5 text-emerald-400/70" />
              <span className="text-slate-400 text-xs">{t}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ─── success screen ─────────────────────────────────────── */
function SuccessScreen() {
  return (
    <div className="text-center py-14 px-6">
      <div className="relative w-20 h-20 mx-auto mb-6">
        <div className="absolute inset-0 rounded-full bg-emerald-100 animate-ping opacity-30" />
        <div className="relative w-20 h-20 rounded-full bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center shadow-xl shadow-emerald-500/30">
          <CheckCircle2 className="w-9 h-9 text-white" />
        </div>
      </div>
      <h3 className="text-2xl font-bold text-slate-800 tracking-tight mb-2">You're all set!</h3>
      <p className="text-slate-500 text-sm leading-relaxed max-w-xs mx-auto mb-8">
        Your pharmacy account has been created. Redirecting you to your dashboard…
      </p>
      <div className="flex items-center justify-center gap-1.5">
        {[0, 1, 2].map(i => (
          <div
            key={i}
            className="w-2 h-2 rounded-full bg-emerald-400"
            style={{ animation: `bounce 0.9s ease-in-out ${i * 0.15}s infinite` }}
          />
        ))}
      </div>
      <style>{`@keyframes bounce { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-6px)} }`}</style>
    </div>
  );
}

/* ─── main component ─────────────────────────────────────── */
export const Register = () => {
  const { setAuth } = useAuthStore();
  const navigate    = useNavigate();

  const [currentStep, setCurrentStep] = useState(1);
  const [error, setError]             = useState('');
  const [loading, setLoading]         = useState(false);
  const [success, setSuccess]         = useState(false);
  const [showPassword, setShowPassword]   = useState(false);
  const [showConfirm,  setShowConfirm]    = useState(false);

  /* countries */
  const [countries,          setCountries]          = useState([]);
  const [filteredCountries,  setFilteredCountries]  = useState([]);
  const [loadingCountries,   setLoadingCountries]   = useState(true);
  const [countrySearch,      setCountrySearch]      = useState('');
  const [countryOpen,        setCountryOpen]        = useState(false);
  const [typeOpen,           setTypeOpen]           = useState(false);

  const countryRef            = useRef(null);
  const typeRef               = useRef(null);
  const hasSetDefaultCountry  = useRef(false);

  const [formData, setFormData] = useState({
    /* step 1 */
    tenantName:    '',
    tenantEmail:   '',
    countryCode:   'RW',
    country:       '',
    tenantPhone:   '',
    pharmacyType:  'RETAIL',
    /* step 2 */
    address:       '',
    licenseNumber: '',
    currency:      'RWF',
    ownerName:     '',
    ownerEmail:    '',
    /* step 3 */
    password:        '',
    confirmPassword: '',
  });

  /* ── close dropdowns on outside click ── */
  useEffect(() => {
    const handler = e => {
      if (countryRef.current && !countryRef.current.contains(e.target)) setCountryOpen(false);
      if (typeRef.current    && !typeRef.current.contains(e.target))    setTypeOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  /* ── filter countries ── */
  useEffect(() => {
    if (!countries.length) return;
    if (!countrySearch.trim()) { setFilteredCountries(countries); return; }
    const q = countrySearch.toLowerCase();
    setFilteredCountries(countries.filter(c =>
      c.name.toLowerCase().includes(q) ||
      c.code.toLowerCase().includes(q) ||
      c.isoCode.toLowerCase().includes(q)
    ));
  }, [countries, countrySearch]);

  /* ── load countries ── */
  useEffect(() => {
    let mounted = true;
    (async () => {
      setLoadingCountries(true);
      try {
        const list = await countryService.getCountries();
        if (!mounted) return;
        setCountries(list);
        setFilteredCountries(list);
        if (!hasSetDefaultCountry.current) {
          try {
            const code    = await countryService.detectUserCountry();
            const country = countryService.findCountryByIsoCode(code, list);
            if (country && mounted) {
              setFormData(p => ({ ...p, countryCode: country.isoCode, country: country.name, currency: country.currency }));
              toast.success(`Default country set to ${country.name}`, { duration: 2000 });
              hasSetDefaultCountry.current = true;
            }
          } catch (_) { /* silent */ }
        }
      } catch (_) {
        const def = countryService.getDefaultCountries();
        if (mounted) { setCountries(def); setFilteredCountries(def); }
      } finally {
        if (mounted) setLoadingCountries(false);
      }
    })();
    return () => { mounted = false; };
  }, []);

  const activeCountry = countries.find(c => c.isoCode === formData.countryCode);
  const activeType    = BUSINESS_TYPES.find(b => b.value === formData.pharmacyType);

  /* ── field change ── */
  const handleChange = e => {
    const { name, value } = e.target;
    if (name === 'tenantPhone') {
      const n   = value.replace(/\D/g, '');
      let   fmt = n;
      if      (n.length > 6) fmt = `${n.slice(0,3)} ${n.slice(3,6)} ${n.slice(6,10)}`;
      else if (n.length > 3) fmt = `${n.slice(0,3)} ${n.slice(3)}`;
      setFormData(p => ({ ...p, tenantPhone: fmt }));
    } else {
      setFormData(p => ({ ...p, [name]: value }));
    }
    if (error) setError('');
  };

  const selectCountry = country => {
    setFormData(p => ({ ...p, countryCode: country.isoCode, country: country.name, currency: country.currency }));
    setCountryOpen(false);
    setCountrySearch('');
  };

  const selectType = type => {
    setFormData(p => ({ ...p, pharmacyType: type.value }));
    setTypeOpen(false);
  };

  /* ── step validators ── */
  const validateStep1 = () => {
    if (!formData.tenantName.trim())  { setError('Please enter the pharmacy name.');      return false; }
    if (!formData.tenantEmail.includes('@')) { setError('Please enter a valid pharmacy email.'); return false; }
    if (!formData.countryCode)        { setError('Please select a country.');             return false; }
    if (formData.tenantPhone.replace(/\D/g,'').length < 7) { setError('Please enter a valid phone number (at least 7 digits).'); return false; }
    return true;
  };

  const validateStep2 = () => {
    const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.ownerName.trim())         { setError('Please enter the owner name.');           return false; }
    if (!emailRe.test(formData.ownerEmail)) { setError('Please enter a valid owner email.');      return false; }
    if (!formData.address.trim())           { setError('Please enter the pharmacy address.');     return false; }
    if (!formData.licenseNumber.trim())     { setError('Please enter the license number.');       return false; }
    return true;
  };

  const handleNextStep = () => {
    if (currentStep === 1 && !validateStep1()) return;
    if (currentStep === 2 && !validateStep2()) return;
    setError('');
    setCurrentStep(s => s + 1);
  };

  const handleBack = () => {
    setError('');
    setCurrentStep(s => s - 1);
  };

  /* ── submit ── */
  const handleSubmit = async e => {
    e.preventDefault();
    setError('');
    if (formData.password.length < 8)                      { setError('Password must be at least 8 characters.'); return; }
    if (formData.password !== formData.confirmPassword)    { setError('Passwords do not match.'); return; }

    setLoading(true);
    try {
      const payload = {
        tenantName:      formData.tenantName,
        tenantEmail:     formData.tenantEmail,
        tenantPhone:     formData.tenantPhone.replace(/\D/g, ''),
        address:         formData.address,
        country:         formData.country,
        licenseNumber:   formData.licenseNumber,
        currency:        formData.currency,
        pharmacyType:    formData.pharmacyType,
        ownerName:       formData.ownerName,
        ownerEmail:      formData.ownerEmail,
        password:        formData.password,
        confirmPassword: formData.confirmPassword,
      };
      const response = await authService.register(payload);
      const rd = response?.data || response;
      let token, user;
      if (rd.data?.token) {
        token = rd.data.token.access || rd.data.token;
        user  = rd.data.user;
        if (rd.data.tenant) localStorage.setItem('tenant', JSON.stringify(rd.data.tenant));
      } else if (rd.token && rd.user) {
        token = rd.token.access || rd.token;
        user  = rd.user;
        if (rd.tenant) localStorage.setItem('tenant', JSON.stringify(rd.tenant));
      }
      if (token && user) setAuth(token, user);
      setSuccess(true);
      setTimeout(() => navigate('/dashboard'), 2000);
    } catch (err) {
      setError(
        err.response?.data?.error ||
        err.response?.data?.message ||
        err.message ||
        'Registration failed. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  /* ─────────────────────────────────────────────────────── */
  return (
    <div className="min-h-screen flex">
      <BrandPanel />

      {/* Right panel */}
      <div
        className="flex-1 flex items-start justify-center px-5 py-10 relative overflow-y-auto"
        style={{
          backgroundImage: 'url("https://img.freepik.com/free-vector/hexagon-shapes-green-background_53876-99559.jpg?semt=ais_hybrid&w=740&q=80")',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      >
        <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px]" />
        <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-teal-500/20 rounded-full blur-3xl pointer-events-none" />

        <div className="w-full max-w-[560px] relative z-10">
          {/* Card */}
          <div className="bg-white/95 backdrop-blur-md rounded-3xl shadow-2xl overflow-hidden ring-1 ring-white/50">
            <div className="h-1 bg-gradient-to-r from-emerald-400 via-teal-400 to-emerald-300" />

            <div className="p-7 sm:p-9">
              {success ? (
                <SuccessScreen />
              ) : (
                <>
                  {/* Card header */}
                  <div className="flex items-center gap-3 mb-7">
                    <div className="lg:hidden w-9 h-9 rounded-lg bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center flex-shrink-0 shadow-md">
                      <Pill className="w-4 h-4 text-white" />
                    </div>
                    <div>
                      <h2 className="text-xl font-bold text-slate-800 tracking-tight leading-tight">
                        Register your pharmacy
                      </h2>
                      <p className="text-sm text-slate-500 mt-0.5">
                        {currentStep === 1 && 'Step 1 of 3 — Pharmacy details'}
                        {currentStep === 2 && 'Step 2 of 3 — Owner & location'}
                        {currentStep === 3 && 'Step 3 of 3 — Secure your account'}
                      </p>
                    </div>
                  </div>

                  <StepBar current={currentStep} />
                  <div className="h-px bg-slate-200/50 mb-7" />

                  <ErrorBanner message={error} />

                  <form onSubmit={handleSubmit}>

                    {/* ══════════════════════════════════════
                        STEP 1 — Pharmacy details
                    ══════════════════════════════════════ */}
                    {currentStep === 1 && (
                      <div className="space-y-5">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">

                          {/* Pharmacy name */}
                          <div>
                            <FieldLabel icon={Building} required>Pharmacy name</FieldLabel>
                            <TextInput
                              icon={Building}
                              name="tenantName"
                              value={formData.tenantName}
                              onChange={handleChange}
                              placeholder="e.g. City Pharmacy"
                              required
                            />
                          </div>

                          {/* Pharmacy email */}
                          <div>
                            <FieldLabel icon={Mail} required>Pharmacy email</FieldLabel>
                            <TextInput
                              icon={Mail}
                              type="email"
                              name="tenantEmail"
                              value={formData.tenantEmail}
                              onChange={handleChange}
                              placeholder="contact@pharmacy.com"
                              required
                            />
                          </div>

                          {/* Country */}
                          <div ref={countryRef} className="relative">
                            <FieldLabel icon={Globe}>Country</FieldLabel>
                            <button
                              type="button"
                              onClick={() => setCountryOpen(o => !o)}
                              className="w-full h-10 px-3.5 flex items-center gap-2.5 rounded-lg border border-slate-200 bg-white text-sm text-slate-700 hover:border-emerald-300 focus:outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100 transition-all"
                            >
                              {loadingCountries ? (
                                <span className="flex items-center gap-2 text-slate-400">
                                  <Loader2 className="w-3.5 h-3.5 animate-spin" /> Detecting…
                                </span>
                              ) : activeCountry ? (
                                <>
                                  <span className="text-base">{activeCountry.flag}</span>
                                  <span className="flex-1 text-left truncate">{activeCountry.name}</span>
                                  <span className="text-xs text-slate-400">{activeCountry.code}</span>
                                </>
                              ) : (
                                <span className="text-slate-400">Select country</span>
                              )}
                              <svg className={`w-4 h-4 text-slate-400 ml-auto flex-shrink-0 transition-transform ${countryOpen ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                              </svg>
                            </button>
                            {countryOpen && (
                              <div className="absolute z-50 mt-1.5 w-full bg-white border border-slate-200 rounded-lg shadow-xl overflow-hidden">
                                <div className="p-2 border-b border-slate-100">
                                  <input
                                    autoFocus
                                    value={countrySearch}
                                    onChange={e => setCountrySearch(e.target.value)}
                                    placeholder="Search countries…"
                                    className="w-full h-9 px-3 text-sm rounded-lg border border-slate-200 bg-slate-50 outline-none focus:border-emerald-400 focus:ring-1 focus:ring-emerald-100"
                                  />
                                </div>
                                <div className="max-h-52 overflow-y-auto">
                                  {filteredCountries.length === 0 ? (
                                    <p className="px-3 py-6 text-sm text-center text-slate-400">No countries found</p>
                                  ) : (
                                    filteredCountries.map(c => (
                                      <button
                                        key={c.isoCode}
                                        type="button"
                                        onClick={() => selectCountry(c)}
                                        className={`w-full flex items-center gap-2.5 px-3 py-2.5 text-sm hover:bg-emerald-50 transition-colors text-left ${
                                          formData.countryCode === c.isoCode ? 'bg-emerald-50 text-emerald-700 font-medium' : 'text-slate-700'
                                        }`}
                                      >
                                        <span className="text-base flex-shrink-0">{c.flag}</span>
                                        <span className="flex-1 truncate">{c.name}</span>
                                        <span className="text-xs text-slate-400 flex-shrink-0">{c.code}</span>
                                      </button>
                                    ))
                                  )}
                                </div>
                              </div>
                            )}
                          </div>

                          {/* Phone */}
                          <div>
                            <FieldLabel icon={Phone} required>Phone number</FieldLabel>
                            <div className="flex gap-2">
                              <div className="flex items-center h-10 px-3 rounded-lg border border-slate-200 bg-slate-100 text-sm text-slate-600 font-medium flex-shrink-0 gap-1.5">
                                <span>{activeCountry?.flag}</span>
                                <span>{activeCountry?.code || '+250'}</span>
                              </div>
                              <TextInput
                                name="tenantPhone"
                                value={formData.tenantPhone}
                                onChange={handleChange}
                                placeholder="788 123 456"
                                required
                                className="flex-1"
                              />
                            </div>
                            <p className="text-[11px] text-slate-400 mt-1.5">Without country code</p>
                          </div>

                          {/* Business type */}
                          <div className="sm:col-span-2">
                            <FieldLabel icon={Store} required>Business type</FieldLabel>
                            <div className="grid grid-cols-2 gap-3">
                              {BUSINESS_TYPES.map(t => {
                                const Icon     = t.icon;
                                const selected = formData.pharmacyType === t.value;
                                return (
                                  <button
                                    key={t.value}
                                    type="button"
                                    onClick={() => selectType(t)}
                                    className={`relative flex flex-col items-start gap-1.5 p-4 rounded-xl border-2 text-left transition-all ${
                                      selected
                                        ? 'border-emerald-400 bg-emerald-50/60'
                                        : 'border-slate-200 bg-white hover:border-emerald-200 hover:bg-emerald-50/30'
                                    }`}
                                  >
                                    <Icon className={`w-5 h-5 ${selected ? 'text-emerald-600' : 'text-slate-400'}`} />
                                    <span className={`text-sm font-semibold ${selected ? 'text-emerald-700' : 'text-slate-700'}`}>{t.label}</span>
                                    <span className="text-xs text-slate-500">{t.desc}</span>
                                    {selected && (
                                      <CheckCircle2 className="absolute top-3 right-3 w-4 h-4 text-emerald-500" />
                                    )}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        </div>

                        {/* Next */}
                        <div className="pt-1">
                          <button
                            type="button"
                            onClick={handleNextStep}
                            className="w-full h-11 rounded-lg bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white text-sm font-semibold shadow-lg shadow-emerald-500/30 transition-all flex items-center justify-center gap-2 group"
                          >
                            Continue to owner details
                            <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                          </button>
                        </div>
                      </div>
                    )}

                    {/* ══════════════════════════════════════
                        STEP 2 — Owner & location
                    ══════════════════════════════════════ */}
                    {currentStep === 2 && (
                      <div className="space-y-5">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">

                          {/* Owner name */}
                          <div>
                            <FieldLabel icon={User} required>Owner full name</FieldLabel>
                            <TextInput
                              icon={User}
                              name="ownerName"
                              value={formData.ownerName}
                              onChange={handleChange}
                              placeholder="Full name"
                              required
                            />
                          </div>

                          {/* Owner email */}
                          <div>
                            <FieldLabel icon={Mail} required>Owner email</FieldLabel>
                            <TextInput
                              icon={Mail}
                              type="email"
                              name="ownerEmail"
                              value={formData.ownerEmail}
                              onChange={handleChange}
                              placeholder="owner@email.com"
                              required
                              hint="This will be your login email"
                            />
                          </div>

                          {/* Address */}
                          <div className="sm:col-span-2">
                            <FieldLabel icon={MapPin} required>Address</FieldLabel>
                            <TextInput
                              icon={MapPin}
                              name="address"
                              value={formData.address}
                              onChange={handleChange}
                              placeholder="Street, City, Country"
                              required
                            />
                          </div>

                          {/* License number */}
                          <div>
                            <FieldLabel icon={FileText} required>License number</FieldLabel>
                            <TextInput
                              icon={FileText}
                              name="licenseNumber"
                              value={formData.licenseNumber}
                              onChange={handleChange}
                              placeholder="Pharmacy license #"
                              required
                            />
                          </div>

                          {/* Currency (read-only) */}
                          <div>
                            <FieldLabel icon={Globe}>Currency</FieldLabel>
                            <div className="relative">
                              <Globe className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                              <input
                                value={activeCountry ? `${formData.currency} — ${activeCountry.name}` : formData.currency}
                                disabled
                                className="w-full h-10 pl-10 pr-3.5 rounded-lg border border-slate-200 bg-slate-100 text-sm text-slate-500 cursor-default"
                              />
                            </div>
                            <p className="text-[11px] text-slate-400 mt-1.5">Auto-set from selected country</p>
                          </div>
                        </div>

                        {/* Buttons */}
                        <div className="flex gap-3 pt-1">
                          <button
                            type="button"
                            onClick={handleBack}
                            className="h-11 px-5 rounded-lg border border-slate-200 bg-white text-slate-600 text-sm font-semibold hover:bg-slate-50 transition-all flex items-center gap-2"
                          >
                            <ArrowLeft className="w-4 h-4" /> Back
                          </button>
                          <button
                            type="button"
                            onClick={handleNextStep}
                            className="flex-1 h-11 rounded-lg bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white text-sm font-semibold shadow-lg shadow-emerald-500/30 transition-all flex items-center justify-center gap-2 group"
                          >
                            Continue to security
                            <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                          </button>
                        </div>
                      </div>
                    )}

                    {/* ══════════════════════════════════════
                        STEP 3 — Security
                    ══════════════════════════════════════ */}
                    {currentStep === 3 && (
                      <div className="space-y-5">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">

                          {/* Password */}
                          <div>
                            <FieldLabel icon={Lock} required>Password</FieldLabel>
                            <div className="relative">
                              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                              <input
                                type={showPassword ? 'text' : 'password'}
                                name="password"
                                value={formData.password}
                                onChange={handleChange}
                                placeholder="Create a strong password"
                                required
                                className="w-full h-10 pl-10 pr-10 rounded-lg border border-slate-200 bg-white text-slate-800 text-sm placeholder:text-slate-400 outline-none transition-all focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100"
                              />
                              <button
                                type="button"
                                onClick={() => setShowPassword(s => !s)}
                                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                              >
                                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                              </button>
                            </div>
                            <PasswordStrength password={formData.password} />
                          </div>

                          {/* Confirm password */}
                          <div>
                            <FieldLabel icon={Lock} required>Confirm password</FieldLabel>
                            <div className="relative">
                              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                              <input
                                type={showConfirm ? 'text' : 'password'}
                                name="confirmPassword"
                                value={formData.confirmPassword}
                                onChange={handleChange}
                                placeholder="Repeat your password"
                                required
                                className={`w-full h-10 pl-10 pr-10 rounded-lg border bg-white text-slate-800 text-sm placeholder:text-slate-400 outline-none transition-all focus:ring-2 ${
                                  formData.confirmPassword && formData.confirmPassword !== formData.password
                                    ? 'border-red-300 focus:border-red-400 focus:ring-red-100'
                                    : formData.confirmPassword && formData.confirmPassword === formData.password
                                    ? 'border-emerald-300 focus:border-emerald-400 focus:ring-emerald-100'
                                    : 'border-slate-200 focus:border-emerald-400 focus:ring-emerald-100'
                                }`}
                              />
                              <button
                                type="button"
                                onClick={() => setShowConfirm(s => !s)}
                                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                              >
                                {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                              </button>
                              {formData.confirmPassword && formData.confirmPassword === formData.password && (
                                <CheckCircle2 className="absolute right-10 top-1/2 -translate-y-1/2 w-4 h-4 text-emerald-500" />
                              )}
                            </div>
                            {formData.confirmPassword && formData.confirmPassword !== formData.password && (
                              <p className="text-[11px] text-red-500 mt-1.5">Passwords don't match</p>
                            )}
                          </div>
                        </div>

                        {/* Terms */}
                        <div className="flex items-start gap-3 p-4 bg-slate-50 rounded-xl border border-slate-200">
                          <input
                            type="checkbox"
                            id="terms"
                            required
                            className="w-4 h-4 mt-0.5 rounded border-slate-300 text-emerald-500 accent-emerald-500 cursor-pointer flex-shrink-0"
                          />
                          <label htmlFor="terms" className="text-xs text-slate-600 leading-relaxed cursor-pointer">
                            I agree to the{' '}
                            <Link to="/terms" className="text-emerald-600 font-semibold hover:underline">Terms of Service</Link>
                            {' '}and{' '}
                            <Link to="/privacy" className="text-emerald-600 font-semibold hover:underline">Privacy Policy</Link>.
                            {' '}My pharmacy data will be handled securely and in compliance with healthcare regulations.
                          </label>
                        </div>

                        {/* Buttons */}
                        <div className="flex gap-3 pt-1">
                          <button
                            type="button"
                            onClick={handleBack}
                            disabled={loading}
                            className="h-11 px-5 rounded-lg border border-slate-200 bg-white text-slate-600 text-sm font-semibold hover:bg-slate-50 transition-all flex items-center gap-2 disabled:opacity-40"
                          >
                            <ArrowLeft className="w-4 h-4" /> Back
                          </button>
                          <button
                            type="submit"
                            disabled={loading}
                            className="flex-1 h-11 rounded-lg bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white text-sm font-semibold shadow-lg shadow-emerald-500/30 transition-all disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2 group"
                          >
                            {loading ? (
                              <>
                                <div className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                                Creating account…
                              </>
                            ) : (
                              <>
                                Complete registration
                                <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    )}
                  </form>

                  {/* Footer */}
                  <div className="mt-6 pt-5 border-t border-slate-200/60 text-center">
                    <p className="text-sm text-slate-500">
                      Already have an account?{' '}
                      <Link to="/login" className="font-semibold text-emerald-600 hover:text-emerald-700 transition-colors">
                        Sign in here
                      </Link>
                    </p>
                  </div>
                </>
              )}
            </div>
          </div>

          <p className="text-center text-xs text-white/70 mt-5">
            Trusted by <span className="font-semibold text-white">500+</span> pharmacies across Africa
          </p>
        </div>
      </div>
    </div>
  );
};