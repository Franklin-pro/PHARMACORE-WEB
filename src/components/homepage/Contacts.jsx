import React, { useState } from 'react';
import {
  Mail, Phone, MapPin, Clock, Send, MessageSquare,
  Building2, ChevronRight, CheckCircle, AlertCircle, Loader2,
  HeadphonesIcon, ShieldCheck, Zap
} from 'lucide-react';
import Navbar from './navbar';
import Footer from './Footer';

const SUPPORT_CHANNELS = [
  {
    icon: HeadphonesIcon,
    label: 'Technical Support',
    desc: 'Issues with the platform, bugs, or data errors.',
    email: 'franklinprogrammer@gmail.com',
    response: 'Within 4 hours',
    color: 'text-[#2ba044]',
    bg: 'bg-green-50',
    border: 'border-green-100',
  },
  {
    icon: ShieldCheck,
    label: 'Request a Free Demo',
    desc: 'Schedule a personalized walkthrough of the platform.',
    email: 'muganzasidolphe@gmail.com',
    response: 'Within 1 business day',
    color: 'text-blue-600',
    bg: 'bg-blue-50',
    border: 'border-blue-100',
  },
  {
    icon: Zap,
    label: 'Approval Accounts & Sales',
    desc: 'New accounts, pricing, or partnership inquiries.',
    email: 'muganzasidolphe@gmail.com',
    response: 'Within 2 hours',
    color: 'text-violet-600',
    bg: 'bg-violet-50',
    border: 'border-violet-100',
  },
];

const OFFICES = [
  {
    city: 'Kigali',
    country: 'Rwanda',
    address: 'KK 616 Ave, Gatenga,Kicukiro',
    phone: '+250 790 019 543',
    hours: 'Mon–Fri · 8 AM – 6 PM CAT',
    flag: '🇷🇼',
    primary: true,
  },
  {
    city: 'Kigali',
    country: 'Rwanda',
    address: 'KN 8 Ave, Eden garden house, 1th Floor',
    phone: '+250 783 569 136',
    hours: 'Mon–Fri · 8 AM – 6 PM CAT',
    flag: '🇷🇼',
  },
];

const TOPICS = [
  'Technical Support',
  'Billing & Payments',
  'Request a Demo',
  'Partnership',
  'Other',
];

export default function Contacts() {
  const [form, setForm] = useState({ name: '', email: '', topic: '', message: '' });
  const [status, setStatus] = useState('idle'); // idle | loading | success | error
  const [touched, setTouched] = useState({});

  const handleChange = (e) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  };

  const handleBlur = (e) => {
    setTouched((t) => ({ ...t, [e.target.name]: true }));
  };

  const errors = {
    name: !form.name.trim() ? 'Name is required.' : '',
    email: !form.email.trim()
      ? 'Email is required.'
      : !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)
      ? 'Enter a valid email.'
      : '',
    topic: !form.topic ? 'Please select a topic.' : '',
    message: form.message.trim().length < 10 ? 'Message must be at least 10 characters.' : '',
  };

  const isValid = Object.values(errors).every((e) => !e);

  const handleSubmit = (e) => {
    e.preventDefault();
    setTouched({ name: true, email: true, topic: true, message: true });
    if (!isValid) return;
    setStatus('loading');
    setTimeout(() => setStatus('success'), 1800);
  };

  return (
    <>
    <Navbar />
    <div className="min-h-screen bg-gray-50">

      {/* ── Hero ── */}
      <section className="bg-white border-b border-gray-100">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-14 md:py-20">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-widest uppercase text-[#2ba044] mb-4">
              <MessageSquare className="w-3.5 h-3.5" /> Get in touch
            </span>
            <h1 className="text-3xl sm:text-4xl font-semibold text-slate-900 leading-tight tracking-tight mb-4">
              We're here whenever<br />you need us.
            </h1>
            <p className="text-[15px] text-gray-500 leading-relaxed max-w-xl">
              Reach out to the right team directly — whether it's a platform issue, a compliance
              question, or you're exploring PharmaLinkr for the first time.
            </p>
          </div>
        </div>
      </section>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">

        {/* ── Support Channels ── */}
        <section>
          <h2 className="text-[11px] font-semibold tracking-widest uppercase text-gray-400 mb-4">
            Support channels
          </h2>
          <div className="grid sm:grid-cols-3 gap-3">
            {SUPPORT_CHANNELS.map(({ icon: Icon, label, desc, email, response, color, bg, border }) => (
              <div
                key={label}
                className={`rounded-xl border ${border} ${bg} p-5 flex flex-col gap-3 hover:shadow-sm transition-shadow`}
              >
                <div className={`w-9 h-9 rounded-lg bg-white border ${border} flex items-center justify-center`}>
                  <Icon className={`w-[18px] h-[18px] ${color}`} />
                </div>
                <div>
                  <p className="text-[13.5px] font-semibold text-slate-800 mb-0.5">{label}</p>
                  <p className="text-[12.5px] text-gray-500 leading-snug">{desc}</p>
                </div>
                <a
                  href={`mailto:${email}`}
                  className={`text-[12.5px] font-medium ${color} no-underline hover:underline`}
                >
                  {email}
                </a>
                <div className="flex items-center gap-1.5 mt-auto">
                  <Clock className="w-3 h-3 text-gray-400" />
                  <span className="text-[11.5px] text-gray-400">{response}</span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ── Main Row: Form + Info ── */}
        <div className="grid md:grid-cols-[1fr_300px] gap-8 items-start">

          {/* Contact Form */}
          <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-7 sm:p-8">
            <h2 className="text-[17px] font-semibold text-slate-900 mb-1">Send us a message</h2>
            <p className="text-[13px] text-gray-400 mb-6">We'll get back to you at the address you provide.</p>

            {status === 'success' ? (
              <div className="flex flex-col items-center justify-center gap-4 py-14 text-center">
                <div className="w-14 h-14 rounded-full bg-green-50 flex items-center justify-center">
                  <CheckCircle className="w-7 h-7 text-[#2ba044]" />
                </div>
                <div>
                  <p className="text-[16px] font-semibold text-slate-800 mb-1">Message sent</p>
                  <p className="text-[13px] text-gray-400">We'll be in touch within one business day.</p>
                </div>
                <button
                  onClick={() => { setForm({ name: '', email: '', topic: '', message: '' }); setTouched({}); setStatus('idle'); }}
                  className="mt-2 text-[13px] font-medium text-[#2ba044] hover:underline"
                >
                  Send another message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-5">
                {/* Name + Email */}
                <div className="grid sm:grid-cols-2 gap-4">
                  <Field
                    label="Full name"
                    name="name"
                    type="text"
                    placeholder="Amina Uwase"
                    value={form.name}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    error={touched.name && errors.name}
                  />
                  <Field
                    label="Work email"
                    name="email"
                    type="email"
                    placeholder="amina@pharmacy.rw"
                    value={form.email}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    error={touched.email && errors.email}
                  />
                </div>

                {/* Topic */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-[12.5px] font-medium text-gray-600">Topic</label>
                  <div className="relative">
                    <select
                      name="topic"
                      value={form.topic}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      className={`
                        w-full appearance-none rounded-lg border px-3.5 py-2.5 text-[13.5px]
                        text-gray-800 bg-white focus:outline-none focus:ring-2 focus:ring-[#2ba044]/20
                        focus:border-[#2ba044] transition pr-8
                        ${touched.topic && errors.topic ? 'border-red-300' : 'border-gray-200'}
                      `}
                    >
                      <option value="">Select a topic…</option>
                      {TOPICS.map((t) => <option key={t}>{t}</option>)}
                    </select>
                    <ChevronRight className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 rotate-90" />
                  </div>
                  {touched.topic && errors.topic && (
                    <p className="text-[11.5px] text-red-500 flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" />{errors.topic}
                    </p>
                  )}
                </div>

                {/* Message */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-[12.5px] font-medium text-gray-600">Message</label>
                  <textarea
                    name="message"
                    rows={5}
                    value={form.message}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    placeholder="Describe what you need help with…"
                    className={`
                      w-full rounded-lg border px-3.5 py-2.5 text-[13.5px] text-gray-800
                      resize-none focus:outline-none focus:ring-2 focus:ring-[#2ba044]/20
                      focus:border-[#2ba044] transition leading-relaxed
                      ${touched.message && errors.message ? 'border-red-300' : 'border-gray-200'}
                    `}
                  />
                  <div className="flex items-center justify-between">
                    {touched.message && errors.message ? (
                      <p className="text-[11.5px] text-red-500 flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" />{errors.message}
                      </p>
                    ) : <span />}
                    <span className="text-[11px] text-gray-300 ml-auto">{form.message.length} chars</span>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={status === 'loading'}
                  className="w-full flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg
                    bg-[#2ba044] text-white text-[13.5px] font-semibold hover:bg-[#249138]
                    disabled:opacity-60 transition-colors"
                >
                  {status === 'loading'
                    ? <><Loader2 className="w-4 h-4 animate-spin" /> Sending…</>
                    : <><Send className="w-4 h-4" /> Send message</>
                  }
                </button>
              </form>
            )}
          </section>

          {/* Side Info */}
          <aside className="space-y-4">

            {/* Offices */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
              <h3 className="text-[11px] font-semibold tracking-widest uppercase text-gray-400 mb-4">
                Our offices
              </h3>
              <div className="space-y-5">
                {OFFICES.map(({ city, country, address, phone, hours, flag, primary }) => (
                  <div key={city} className="flex gap-3">
                    <span className="text-xl leading-none mt-0.5">{flag}</span>
                    <div>
                      <div className="flex items-center gap-1.5 mb-0.5">
                        <p className="text-[13.5px] font-semibold text-slate-800">{city}</p>
                        {primary && (
                          <span className="text-[9.5px] font-semibold uppercase tracking-widest text-[#2ba044] bg-green-50 border border-green-100 px-1.5 py-0.5 rounded-full">
                            HQ
                          </span>
                        )}
                      </div>
                      <p className="text-[12px] text-gray-400">{country}</p>
                      <div className="mt-2 space-y-1">
                        <div className="flex items-start gap-1.5">
                          <MapPin className="w-3 h-3 text-gray-300 mt-0.5 flex-shrink-0" />
                          <span className="text-[12px] text-gray-500">{address}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Phone className="w-3 h-3 text-gray-300 flex-shrink-0" />
                          <a href={`tel:${phone}`} className="text-[12px] text-gray-500 no-underline hover:text-[#2ba044] transition-colors">{phone}</a>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Clock className="w-3 h-3 text-gray-300 flex-shrink-0" />
                          <span className="text-[12px] text-gray-500">{hours}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </aside>
        </div>
      </div>
    </div>
    <Footer/>
    </>
  );
}

/* ── Reusable field ── */
function Field({ label, name, type, placeholder, value, onChange, onBlur, error }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-[12.5px] font-medium text-gray-600">{label}</label>
      <input
        type={type}
        name={name}
        value={value}
        placeholder={placeholder}
        onChange={onChange}
        onBlur={onBlur}
        className={`
          w-full rounded-lg border px-3.5 py-2.5 text-[13.5px] text-gray-800
          placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-[#2ba044]/20
          focus:border-[#2ba044] transition
          ${error ? 'border-red-300' : 'border-gray-200'}
        `}
      />
      {error && (
        <p className="text-[11.5px] text-red-500 flex items-center gap-1">
          <AlertCircle className="w-3 h-3" />{error}
        </p>
      )}
    </div>
  );
}