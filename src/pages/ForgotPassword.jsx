// src/pages/ForgotPassword.jsx
// Forgot Password page matching Login design
// White form background + "Hello, Friend!" welcome panel

import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Mail, Lock, CheckCircle2, ArrowLeft, Shield, Eye, EyeOff,
  Key, Pill, ChevronLeft, Clock, AlertCircle, CheckCircle, XCircle,
  ArrowRight, Building, Star, TrendingUp, CreditCard, Smartphone
} from 'lucide-react';
import { authService } from '../services/auth.service';

/* ─── Left Panel — Brand/Features (Dark Theme) ─────────────── */
function BrandPanel() {
  const stats = [
    { value: '500+', label: 'PHARMACIES', icon: Building },
    { value: '50k+', label: 'DAILY ORDERS', icon: TrendingUp },
    { value: '99.9%', label: 'UPTIME', icon: Clock },
  ];

  return (
    <div className="hidden lg:flex lg:w-[48%] relative bg-gradient-to-br from-[#0A120E] via-[#0C1A14] to-[#07120E] flex-col justify-between p-10 xl:p-14 overflow-y-auto">
      {/* Grid Pattern */}
      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{ backgroundImage: 'linear-gradient(rgba(110,231,183,1) 1px, transparent 1px), linear-gradient(90deg, rgba(110,231,183,1) 1px, transparent 1px)', backgroundSize: '40px 40px' }}
      />
      {/* Glow Orbs */}
      <div className="absolute -top-60 -right-60 w-[600px] h-[600px] rounded-full bg-emerald-500/15 blur-[100px] pointer-events-none" />
      <div className="absolute -bottom-40 -left-40 w-[500px] h-[500px] rounded-full bg-teal-500/10 blur-[100px] pointer-events-none" />

      <div className="relative z-10">
        {/* Logo */}
        <div className="flex items-center gap-3 mb-12">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-400 via-emerald-500 to-teal-500 flex items-center justify-center shadow-xl shadow-emerald-500/30">
            <Pill className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-white font-bold text-2xl tracking-tight leading-none">PharmaLinkr</h1>
            <p className="text-emerald-400/60 text-[10px] tracking-[0.2em] uppercase mt-1 font-semibold">PHARMACY ECOSYSTEM</p>
          </div>
        </div>

        {/* Hero */}
        <div className="mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 mb-5">
            <Star className="w-3 h-3 text-emerald-400 fill-emerald-400" />
            <span className="text-[10px] font-mono text-emerald-400 tracking-wider">SECURE RECOVERY</span>
          </div>
          <h2 className="text-4xl xl:text-5xl font-bold text-white leading-[1.1] tracking-tight mb-4">
            Reset Your<br />
            <span className="bg-gradient-to-r from-emerald-300 to-teal-200 bg-clip-text text-transparent">Password Securely</span>
          </h2>
          <p className="text-slate-300 text-sm leading-relaxed max-w-md">
            Multi-step verification ensures only you can reset your credentials. Every step is encrypted and time-limited.
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-10">
          {stats.map((stat) => (
            <div key={stat.label} className="bg-white/5 backdrop-blur-sm rounded-xl border border-white/10 p-3 text-center">
              <stat.icon className="w-4 h-4 text-emerald-400 mx-auto mb-1" />
              <p className="text-xl font-bold text-white">{stat.value}</p>
              <p className="text-[9px] text-slate-400 tracking-wider">{stat.label}</p>
            </div>
          ))}
        </div>

        {/* Security Badges */}
        <div className="flex flex-wrap gap-3 pt-4 border-t border-white/10">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10">
            <Shield className="w-3 h-3 text-emerald-400" />
            <span className="text-slate-300 text-[11px] font-medium">256-bit SSL</span>
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10">
            <CreditCard className="w-3 h-3 text-emerald-400" />
            <span className="text-slate-300 text-[11px] font-medium">PCI DSS</span>
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10">
            <Clock className="w-3 h-3 text-emerald-400" />
            <span className="text-slate-300 text-[11px] font-medium">24/7 Support</span>
          </div>
        </div>
      </div>

      {/* Bottom */}
      <div className="relative z-10 mt-8 pt-4 text-center">
        <p className="text-slate-500 text-xs">⭐ Trusted by 500+ pharmacies across Africa</p>
      </div>
    </div>
  );
}

function WelcomePanel() {
  return (
    <div className="hidden lg:flex lg:w-[52%] relative bg-gradient-to-br from-[#2ba044] to-[#2B7A78] flex-col justify-center items-center px-16 overflow-hidden">
     
      <div className="absolute top-0 right-0 w-[400px] h-[400px] rounded-full bg-white/5 -translate-y-1/2 translate-x-1/4" />
      <div className="absolute bottom-0 left-0 w-[300px] h-[300px] rounded-full bg-white/5 translate-y-1/2 -translate-x-1/4" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-white/[0.03]" />
      
      <div className="absolute top-0 right-0 w-0 h-0 border-l-[200px] border-l-transparent border-t-[200px] border-t-[#FF6B6B]/20" />
      <div className="absolute bottom-0 left-0 w-0 h-0 border-r-[150px] border-r-transparent border-b-[150px] border-b-[#FFE66D]/20" />

      <div className="relative z-10 text-center max-w-sm">
        <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-white/10 flex items-center justify-center">
          <Key className="w-8 h-8 text-white" />
        </div>
        <h2 className="text-3xl xl:text-4xl font-bold text-white mb-4 tracking-tight">
          SECURE RECOVERY,
        </h2>
             <h2 className="text-3xl xl:text-4xl font-bold text-white leading-[1.1] tracking-tight mb-4">
            Reset Your<br />
            <span className="text-2xl xl:text-3xl font-bold text-black mb-4 tracking-tight">Password Securely</span>
          </h2>
        <p className="text-white/80 text-base leading-relaxed mb-10">
            Multi-step verification ensures only you can reset your credentials. Every step is encrypted and time-limited.
        </p>
        
        <Link
          to="/register"
          className="inline-flex items-center justify-center px-10 py-3.5 rounded-full border-2 border-white text-white font-semibold text-sm hover:bg-white hover:text-[#2ba044] transition-all duration-300 group"
        >
          SIGN UP
          <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
        </Link>
      </div>

      {/* Floating decorative elements */}
      <div className="absolute top-20 left-20 w-3 h-3 rounded-full bg-white/20 animate-pulse" />
      <div className="absolute bottom-32 right-24 w-2 h-2 rounded-full bg-white/30 animate-pulse delay-300" />
      <div className="absolute top-40 right-16 w-4 h-4 rounded-full bg-white/10 animate-pulse delay-700" />
    </div>
  );
}

/* ─── Main Component ──────────────────────────────────────── */
const ForgotPassword = () => {
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [canResend, setCanResend] = useState(true);
  const [strength, setStrength] = useState(0);
  const [reqs, setReqs] = useState({ length: false, upper: false, lower: false, num: false, special: false });
  const navigate = useNavigate();

  const checkPassword = (val) => {
    const r = {
      length: val.length >= 8,
      upper: /[A-Z]/.test(val),
      lower: /[a-z]/.test(val),
      num: /\d/.test(val),
      special: /[!@#$%^&*(),.?":{}|<>]/.test(val),
    };
    setReqs(r);
    setStrength(Object.values(r).filter(Boolean).length * 20);
  };

  const strengthColor = strength <= 40 ? '#ef4444' : strength <= 60 ? '#f97316' : strength <= 80 ? '#eab308' : '#10b981';
  const strengthLabel = strength <= 40 ? 'Weak' : strength <= 60 ? 'Fair' : strength <= 80 ? 'Good' : 'Strong';

  const startCountdown = (s) => {
    setCountdown(s);
    setCanResend(false);
    const t = setInterval(() => {
      setCountdown(p => {
        if (p <= 1) {
          clearInterval(t);
          setCanResend(true);
          return 0;
        }
        return p - 1;
      });
    }, 1000);
  };

  const formatTime = (seconds) => {
    return `${Math.floor(seconds / 60).toString().padStart(2, '0')}:${(seconds % 60).toString().padStart(2, '0')}`;
  };

  const handleEmailSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);
    try {
      await authService.forgotPassword(email);
      setEmail('')
      setSuccess('Verification code sent to your email');
      setStep(2);
      startCountdown(30);
    } catch (err) {
      setError(err.message || 'Failed to send code');
    } finally {
      setLoading(false);
    }
  };

  const handleOtpSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const val = otp.join('');
      if (val.length !== 6) throw new Error('Enter the complete 6-digit code');
      await new Promise(resolve => setTimeout(resolve, 1500));
      setStep(3);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async (e) => {
    e.preventDefault();
    setError('');
    if (password !== confirmPassword) return setError('Passwords do not match');
    if (strength < 60) return setError('Please choose a stronger password');
    setLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1500));
      setStep(4);
    } catch (err) {
      setError(err.message || 'Reset failed');
    } finally {
      setLoading(false);
    }
  };

  const handleOtpChange = (i, v) => {
    if (v.length <= 1 && /^\d*$/.test(v)) {
      const next = [...otp];
      next[i] = v;
      setOtp(next);
      if (v && i < 5) document.getElementById(`otp-${i + 1}`)?.focus();
    }
  };

  const handleOtpKey = (e, i) => {
    if (e.key === 'Backspace' && !otp[i] && i > 0) {
      document.getElementById(`otp-${i - 1}`)?.focus();
    }
  };

  const resendOtp = async () => {
    if (!canResend) return;
    setLoading(true);
    setError('');
    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
      setSuccess('New code sent');
      startCountdown(30);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const reqList = [
    { key: 'length', text: 'At least 8 characters' },
    { key: 'upper', text: 'One uppercase letter (A–Z)' },
    { key: 'lower', text: 'One lowercase letter (a–z)' },
    { key: 'num', text: 'One number (0–9)' },
    { key: 'special', text: 'One special character (!@#$…)' },
  ];

  return (
    <div className="min-h-screen flex bg-white">

      <div className="flex-1 flex flex-col justify-center items-center px-6 py-12 lg:px-16 bg-white">
        <div className="w-full max-w-[420px]">
          {/* Logo - mobile only */}
          <div className="flex items-center justify-center gap-2.5 mb-8 lg:hidden">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center shadow-md">
              <Pill className="w-4 h-4 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-slate-800 leading-none tracking-tight">PharmaLinkr</h1>
              <p className="text-[10px] text-emerald-600 tracking-widest uppercase font-semibold mt-0.5">Management System</p>
            </div>
          </div>

          {/* Header */}
          <div className="text-center mb-8">
            <div className="w-14 h-14 rounded-xl bg-emerald-50 flex items-center justify-center mx-auto mb-4">
              {step === 1 && <Mail className="w-6 h-6 text-emerald-600" />}
              {step === 2 && <Key className="w-6 h-6 text-emerald-600" />}
              {step === 3 && <Lock className="w-6 h-6 text-emerald-600" />}
              {step === 4 && <CheckCircle2 className="w-6 h-6 text-emerald-600" />}
            </div>
            <h2 className="text-2xl font-bold text-slate-800 tracking-tight">
              {step === 1 && 'Reset Password'}
              {step === 2 && 'Verify Code'}
              {step === 3 && 'New Password'}
              {step === 4 && 'All done!'}
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              {step === 1 && 'Enter your registered email to receive a verification code'}
              {step === 2 && `Enter the 6-digit code sent to ${email}`}
              {step === 3 && 'Create a strong password for your account'}
              {step === 4 && 'Your password has been successfully updated'}
            </p>
          </div>

          {/* Progress Steps */}
          {step < 4 && (
            <div className="mb-8">
              <div className="flex items-center justify-between mb-2">
                {[
                  { num: 1, label: 'Email' },
                  { num: 2, label: 'Verify' },
                  { num: 3, label: 'Reset' },
                ].map((s) => (
                  <div key={s.num} className="flex flex-col items-center gap-1 flex-1">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold transition-all duration-300 ${
                      step > s.num
                        ? 'bg-emerald-600 text-white'
                        : step === s.num
                        ? 'bg-emerald-600 text-white ring-4 ring-emerald-100'
                        : 'bg-slate-100 text-slate-400'
                    }`}>
                      {step > s.num ? <CheckCircle2 className="w-4 h-4" /> : s.num}
                    </div>
                    <span className={`text-[10px] font-semibold ${
                      step >= s.num ? 'text-emerald-600' : 'text-slate-400'
                    }`}>
                      {s.label}
                    </span>
                  </div>
                ))}
              </div>
              <div className="relative h-1.5 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="absolute left-0 top-0 h-full bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full transition-all duration-500"
                  style={{ width: `${((step - 1) / 2) * 100}%` }}
                />
              </div>
            </div>
          )}

          {/* Error/Success Messages */}
          {error && (
            <div className="flex items-start gap-2.5 bg-red-50 border border-red-100 rounded-xl px-4 py-3 mb-5">
              <XCircle className="w-4 h-4 text-red-500 mt-0.5 flex-shrink-0" />
              <p className="text-xs text-red-700 leading-snug">{error}</p>
            </div>
          )}
          {success && (
            <div className="flex items-start gap-2.5 bg-emerald-50 border border-emerald-100 rounded-xl px-4 py-3 mb-5">
              <CheckCircle className="w-4 h-4 text-emerald-600 mt-0.5 flex-shrink-0" />
              <p className="text-xs text-emerald-700 leading-snug">{success}</p>
            </div>
          )}

          {/* Step 1 - Email */}
          {step === 1 && (
            <form onSubmit={handleEmailSubmit} className="space-y-5">
              <div>
                <label className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500 mb-1.5">
                  <Mail className="w-3 h-3 text-emerald-500" />
                  EMAIL ADDRESS
                </label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="name@pharmacy.com"
                    required
                    disabled={loading}
                    className="w-full h-12 pl-11 pr-4 rounded-xl border border-slate-200 bg-white text-slate-800 text-sm placeholder:text-slate-400 outline-none transition-all focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 disabled:opacity-50"
                  />
                </div>
                <p className="text-[11px] text-slate-400 mt-1.5">We'll send a one-time code to this address</p>
              </div>

              <button
                type="submit"
                disabled={loading || !email}
                className="w-full h-12 rounded-lg bg-[#2ba044] hover:bg-[#038d3c] text-white text-sm font-semibold shadow-lg shadow-emerald-500/25 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <div className="w-4 h-4 rounded-lg border-2 border-white/30 border-t-white animate-spin" />
                    Sending code...
                  </>
                ) : (
                  <>
                    Send Verification Code
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          )}

          {/* Step 2 - OTP */}
          {step === 2 && (
            <form onSubmit={handleOtpSubmit} className="space-y-5">
              <div>
                <label className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500 mb-3">
                  <Key className="w-3 h-3 text-emerald-500" />
                  VERIFICATION CODE
                </label>
                <div className="flex gap-2 justify-center">
                  {otp.map((digit, i) => (
                    <input
                      key={i}
                      id={`otp-${i}`}
                      type="text"
                      inputMode="numeric"
                      maxLength={1}
                      value={digit}
                      onChange={e => handleOtpChange(i, e.target.value)}
                      onKeyDown={e => handleOtpKey(e, i)}
                      autoFocus={i === 0}
                      disabled={loading}
                      className="w-12 h-14 text-center rounded-xl border border-slate-200 bg-white text-slate-800 text-xl font-semibold font-mono outline-none transition-all focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 disabled:opacity-50"
                    />
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-center gap-2">
                <span className="text-sm text-slate-500">
                  {canResend ? "Didn't get a code?" : <><Clock className="w-3.5 h-3.5 inline mr-1" />{formatTime(countdown)}</>}
                </span>
                <button
                  type="button"
                  onClick={resendOtp}
                  disabled={!canResend || loading}
                  className={`text-sm font-semibold transition-colors ${canResend && !loading ? 'text-emerald-600 hover:text-emerald-700' : 'text-slate-400 cursor-not-allowed'}`}
                >
                  Resend
                </button>
              </div>

              <button
                type="submit"
                disabled={loading || otp.join('').length < 6}
                className="w-full h-12 rounded-lg bg-[#2ba044] hover:bg-[#038d3c]  text-white text-sm font-semibold shadow-lg shadow-emerald-500/25 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <div className="w-4 h-4 rounded-lg border-2 border-white/30 border-t-white animate-spin" />
                    Verifying...
                  </>
                ) : (
                  <>
                    Verify Code
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          )}

          {/* Step 3 - New Password */}
          {step === 3 && (
            <form onSubmit={handleReset} className="space-y-4">
              <div>
                <label className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500 mb-1.5">
                  <Lock className="w-3 h-3 text-emerald-500" />
                  NEW PASSWORD
                </label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type={showPw ? 'text' : 'password'}
                    value={password}
                    onChange={e => { setPassword(e.target.value); checkPassword(e.target.value); }}
                    placeholder="Create a strong password"
                    required
                    disabled={loading}
                    className="w-full h-12 pl-11 pr-12 rounded-xl border border-slate-200 bg-white text-slate-800 text-sm placeholder:text-slate-400 outline-none transition-all focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 disabled:opacity-50"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw(!showPw)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {password && (
                  <div className="mt-2">
                    <div className="flex justify-between mb-1">
                      <span className="text-[10px] text-slate-500">Password strength</span>
                      <span className="text-[10px] font-semibold" style={{ color: strengthColor }}>{strengthLabel}</span>
                    </div>
                    <div className="h-1 bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full rounded-full transition-all duration-300" style={{ width: `${strength}%`, background: strengthColor }} />
                    </div>
                  </div>
                )}
              </div>

              <div>
                <label className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500 mb-1.5">
                  <Lock className="w-3 h-3 text-emerald-500" />
                  CONFIRM PASSWORD
                </label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type={showConfirm ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={e => setConfirmPassword(e.target.value)}
                    placeholder="Confirm your password"
                    required
                    disabled={loading}
                    className="w-full h-12 pl-11 pr-12 rounded-xl border border-slate-200 bg-white text-slate-800 text-sm placeholder:text-slate-400 outline-none transition-all focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 disabled:opacity-50"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm(!showConfirm)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {confirmPassword && password === confirmPassword && (
                  <div className="flex items-center gap-1 mt-1.5">
                    <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                    <span className="text-[10px] text-emerald-600 font-medium">Passwords match</span>
                  </div>
                )}
              </div>

              {/* Password Requirements */}
              <div className="bg-slate-50 rounded-xl p-3 border border-slate-200">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 mb-2">Password requirements</p>
                <div className="grid grid-cols-2 gap-x-3 gap-y-1.5">
                  {reqList.map(r => (
                    <div key={r.key} className="flex items-center gap-1.5">
                      <div className={`w-3.5 h-3.5 rounded-full flex items-center justify-center ${reqs[r.key] ? 'bg-emerald-500' : 'bg-slate-200'}`}>
                        {reqs[r.key] && <CheckCircle2 className="w-2.5 h-2.5 text-white" />}
                      </div>
                      <span className={`text-[10px] ${reqs[r.key] ? 'text-emerald-700' : 'text-slate-400'}`}>{r.text}</span>
                    </div>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                disabled={loading || !password || !confirmPassword || password !== confirmPassword}
                className="w-full h-12 rounded-lg bg-[#2ba044] hover:bg-[#038d3c] text-white text-sm font-semibold shadow-lg shadow-emerald-500/25 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <div className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                    Updating password...
                  </>
                ) : (
                  <>
                    Set New Password
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          )}

          {/* Step 4 - Success */}
          {step === 4 && (
            <div className="text-center py-4">
              <div className="relative w-20 h-20 mx-auto mb-5">
                <div className="absolute inset-0 rounded-full bg-emerald-500/20 animate-ping opacity-30" />
                <div className="relative w-20 h-20 rounded-full bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center shadow-xl shadow-emerald-500/30">
                  <CheckCircle2 className="w-9 h-9 text-white" />
                </div>
              </div>
              <h3 className="text-xl font-bold text-slate-800 mb-2">Password Updated!</h3>
              <p className="text-sm text-slate-500 leading-relaxed mb-6">
                Your password has been reset successfully. You can now sign in with your new credentials.
              </p>
              <button
                onClick={() => navigate('/login')}
                className="w-full h-12 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white text-sm font-semibold shadow-lg shadow-emerald-500/25 transition-all flex items-center justify-center gap-2"
              >
                Sign In Now
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Footer Links */}
          {step < 4 && (
            <div className="mt-6 pt-4 border-t border-slate-200/60 text-center">
              <Link to="/login" className="text-sm font-semibold text-emerald-600 hover:text-emerald-700 transition-colors inline-flex items-center gap-1">
                <ArrowLeft className="w-3.5 h-3.5" /> Back to Sign In
              </Link>
            </div>
          )}

          {/* Security Note */}
          {/* {step < 4 && (
            <div className="flex items-center justify-center gap-2 mt-4">
              <Shield className="w-3 h-3 text-slate-400" />
              <span className="text-[10px] text-slate-400">All data is encrypted with 256-bit TLS</span>
            </div>
          )} */}

          {/* Support Link */}
          {/* <div className="text-center mt-5">
            <p className="text-xs text-slate-400">
              Need help? <a href="/support" className="font-semibold text-emerald-600 hover:text-emerald-700 transition-colors">Contact Support</a>
            </p>
          </div> */}
        </div>
      </div>
      <WelcomePanel />
    </div>
  );
};

export default ForgotPassword;