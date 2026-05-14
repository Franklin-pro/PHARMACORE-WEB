import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Mail, Lock, CheckCircle2, ArrowLeft, Shield, Eye, EyeOff,
  Key, Pill, ChevronLeft, Clock, AlertCircle, CheckCircle, XCircle
} from 'lucide-react';

/* ─── CSS with consistent styling ──────────────────────────────────────────────── */
const css = `
  @import url('https://fonts.googleapis.com/css2?family=Sora:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap');

  * { box-sizing: border-box; margin: 0; padding: 0; }

  .fp-root {
    font-family: 'Sora', sans-serif;
    min-height: 100vh;
    display: flex;
  }

  /* ── Left panel (dark theme) ── */
  .fp-left {
    width: 44%;
    background: #0B1612;
    padding: 56px 48px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    position: relative;
    overflow: hidden;
  }
  .fp-left::before {
    content: '';
    position: absolute;
    inset: 0;
    background: radial-gradient(ellipse 60% 50% at 20% 20%, rgba(5,150,105,.18) 0%, transparent 70%),
                radial-gradient(ellipse 40% 60% at 80% 80%, rgba(16,185,129,.10) 0%, transparent 70%);
  }
  .fp-left-grid {
    position: absolute;
    inset: 0;
    opacity: .04;
    background-image: linear-gradient(rgba(110,231,183,.6) 1px, transparent 1px),
                      linear-gradient(90deg, rgba(110,231,183,.6) 1px, transparent 1px);
    background-size: 48px 48px;
  }
  .fp-brand {
    display: flex;
    align-items: center;
    gap: 12px;
    position: relative;
    z-index: 1;
  }
  .fp-brand-icon {
    width: 44px;
    height: 44px;
    background: rgba(5,150,105,.25);
    border: 1px solid rgba(5,150,105,.4);
    border-radius: 12px;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .fp-brand-name {
    font-size: 18px;
    font-weight: 700;
    color: #fff;
    letter-spacing: -.3px;
  }
  .fp-brand-sub {
    font-size: 11px;
    color: rgba(255,255,255,.4);
    letter-spacing: .8px;
    text-transform: uppercase;
    margin-top: 1px;
  }

  .fp-hero {
    position: relative;
    z-index: 1;
    margin-top: auto;
    margin-bottom: auto;
  }
  .fp-step-label {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-family: 'JetBrains Mono', monospace;
    font-size: 11px;
    color: #34d399;
    letter-spacing: .05em;
    margin-bottom: 20px;
    background: rgba(52,211,153,.1);
    border: 1px solid rgba(52,211,153,.2);
    padding: 5px 12px;
    border-radius: 20px;
  }
  .fp-step-dot {
    width: 6px;
    height: 6px;
    background: #34d399;
    border-radius: 50%;
    animation: blink 1.6s ease-in-out infinite;
  }
  @keyframes blink {
    0%,100% { opacity: 1; }
    50% { opacity: .3; }
  }

  .fp-headline {
    font-size: clamp(28px, 3.5vw, 38px);
    font-weight: 700;
    color: #fff;
    line-height: 1.15;
    letter-spacing: -.5px;
    margin-bottom: 16px;
  }
  .fp-headline em {
    color: #34d399;
    font-style: normal;
  }
  .fp-sub {
    font-size: 14px;
    color: rgba(255,255,255,.5);
    line-height: 1.7;
    max-width: 340px;
  }

  .fp-features {
    position: relative;
    z-index: 1;
    display: flex;
    flex-direction: column;
    gap: 20px;
    margin-top: 40px;
  }
  .fp-feat {
    display: flex;
    align-items: flex-start;
    gap: 14px;
    padding: 16px 18px;
    border-radius: 14px;
    background: rgba(255,255,255,.04);
    border: 1px solid rgba(255,255,255,.07);
    transition: background .2s;
  }
  .fp-feat:hover {
    background: rgba(255,255,255,.07);
  }
  .fp-feat-icon {
    width: 36px;
    height: 36px;
    border-radius: 10px;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }
  .fp-feat-title {
    font-size: 13px;
    font-weight: 600;
    color: #fff;
    margin-bottom: 3px;
  }
  .fp-feat-desc {
    font-size: 12px;
    color: rgba(255,255,255,.4);
    line-height: 1.5;
  }

  /* ── Right panel with background image ── */
  .fp-right {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 40px 32px;
    position: relative;
    background-image: url('https://img.freepik.com/free-vector/hexagon-shapes-green-background_53876-99559.jpg?semt=ais_hybrid&w=740&q=80');
    background-size: cover;
    background-position: center;
    background-repeat: no-repeat;
  }
  .fp-right-overlay {
    position: absolute;
    inset: 0;
    background: rgba(0, 0, 0, 0.4);
    backdrop-filter: blur(2px);
  }
  .fp-right-glow {
    position: absolute;
    top: 0;
    right: 0;
    width: 24rem;
    height: 24rem;
    background: rgba(5,150,105,.2);
    border-radius: 50%;
    filter: blur(64px);
    pointer-events: none;
  }
  .fp-right-glow-bottom {
    position: absolute;
    bottom: 0;
    left: 0;
    width: 24rem;
    height: 24rem;
    background: rgba(16,185,129,.2);
    border-radius: 50%;
    filter: blur(64px);
    pointer-events: none;
  }

  .fp-card {
    width: 100%;
    max-width: 420px;
    background: rgba(255, 255, 255, 0.95);
    backdrop-filter: blur(12px);
    border: 1px solid rgba(255, 255, 255, 0.5);
    border-radius: 24px;
    box-shadow: 0 20px 40px -12px rgba(0, 0, 0, 0.2);
    overflow: hidden;
    position: relative;
    z-index: 10;
    animation: rise .5s cubic-bezier(.22,1,.36,1) both;
  }
  @keyframes rise {
    from {
      opacity: 0;
      transform: translateY(16px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  .fp-card-accent {
    height: 3px;
    background: linear-gradient(90deg, #059669, #34d399, #6ee7b7);
  }

  .fp-card-head {
    padding: 28px 32px 0;
  }
  .fp-back-btn {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-size: 12px;
    font-weight: 500;
    color: #64748b;
    background: none;
    border: none;
    cursor: pointer;
    padding: 6px 0;
    margin-bottom: 20px;
    transition: color .15s;
  }
  .fp-back-btn:hover {
    color: #0f172a;
  }

  .fp-icon-wrap {
    width: 52px;
    height: 52px;
    border-radius: 14px;
    background: linear-gradient(135deg, #d1fae5, #ecfdf5);
    border: 1px solid rgba(5,150,105,.15);
    display: flex;
    align-items: center;
    justify-content: center;
    margin-bottom: 14px;
  }
  .fp-card-title {
    font-size: 22px;
    font-weight: 700;
    color: #0f172a;
    letter-spacing: -.4px;
    margin-bottom: 4px;
  }
  .fp-card-desc {
    font-size: 13px;
    color: #64748b;
    line-height: 1.6;
  }

  /* Progress bar */
  .fp-progress {
    padding: 20px 32px 0;
  }
  .fp-prog-labels {
    display: flex;
    justify-content: space-between;
    margin-bottom: 10px;
  }
  .fp-prog-step {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;
    flex: 1;
  }
  .fp-prog-circle {
    width: 28px;
    height: 28px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 11px;
    font-weight: 600;
    font-family: 'JetBrains Mono', monospace;
    transition: all .3s;
  }
  .fp-prog-circle.done {
    background: #059669;
    color: #fff;
  }
  .fp-prog-circle.active {
    background: #059669;
    color: #fff;
    box-shadow: 0 0 0 4px rgba(5,150,105,.15);
  }
  .fp-prog-circle.pending {
    background: #f1f5f9;
    color: #94a3b8;
  }
  .fp-prog-label {
    font-size: 10px;
    color: #64748b;
    letter-spacing: .04em;
  }
  .fp-prog-bar {
    height: 3px;
    background: #f1f5f9;
    border-radius: 4px;
    overflow: hidden;
  }
  .fp-prog-fill {
    height: 100%;
    background: linear-gradient(90deg, #059669, #34d399);
    border-radius: 4px;
    transition: width .5s cubic-bezier(.22,1,.36,1);
  }

  /* Form body */
  .fp-body {
    padding: 20px 32px 28px;
  }

  /* Alerts */
  .fp-alert {
    display: flex;
    align-items: flex-start;
    gap: 10px;
    padding: 12px 14px;
    border-radius: 10px;
    font-size: 13px;
    margin-bottom: 18px;
    animation: rise .25s ease both;
  }
  .fp-alert.error {
    background: #fef2f2;
    border: 1px solid #fecaca;
    color: #b91c1c;
  }
  .fp-alert.success {
    background: #ecfdf5;
    border: 1px solid #a7f3d0;
    color: #065f46;
  }

  /* Field */
  .fp-field {
    margin-bottom: 18px;
  }
  .fp-label {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 12px;
    font-weight: 600;
    color: #1e293b;
    letter-spacing: .02em;
    margin-bottom: 7px;
    text-transform: uppercase;
  }
  .fp-input-wrap {
    position: relative;
  }
  .fp-input-icon {
    position: absolute;
    left: 14px;
    top: 50%;
    transform: translateY(-50%);
    color: #94a3b8;
    pointer-events: none;
  }
  .fp-input {
    width: 100%;
    height: 48px;
    padding: 0 44px 0 42px;
    border: 1.5px solid #e2e8f0;
    border-radius: 10px;
    font-family: 'Sora', sans-serif;
    font-size: 14px;
    color: #0f172a;
    background: rgba(255, 255, 255, 0.8);
    backdrop-filter: blur(4px);
    outline: none;
    transition: border .2s, box-shadow .2s;
  }
  .fp-input::placeholder {
    color: #cbd5e1;
  }
  .fp-input:focus {
    border-color: #059669;
    box-shadow: 0 0 0 3px rgba(5,150,105,.1);
  }
  .fp-input:disabled {
    background: #f8fafc;
    color: #94a3b8;
    cursor: not-allowed;
  }
  .fp-toggle {
    position: absolute;
    right: 12px;
    top: 50%;
    transform: translateY(-50%);
    background: none;
    border: none;
    cursor: pointer;
    color: #94a3b8;
    padding: 4px;
    transition: color .15s;
  }
  .fp-toggle:hover {
    color: #1e293b;
  }

  /* OTP grid */
  .fp-otp-grid {
    display: flex;
    gap: 8px;
    justify-content: center;
    margin: 8px 0 16px;
  }
  .fp-otp-cell {
    width: 52px;
    height: 56px;
    border: 1.5px solid #e2e8f0;
    border-radius: 10px;
    text-align: center;
    font-family: 'JetBrains Mono', monospace;
    font-size: 20px;
    font-weight: 500;
    color: #0f172a;
    outline: none;
    background: rgba(255, 255, 255, 0.8);
    backdrop-filter: blur(4px);
    transition: border .2s, box-shadow .2s;
  }
  .fp-otp-cell:focus {
    border-color: #059669;
    box-shadow: 0 0 0 3px rgba(5,150,105,.1);
  }
  .fp-otp-cell:disabled {
    background: #f8fafc;
  }

  /* Resend row */
  .fp-resend {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    margin-bottom: 20px;
  }
  .fp-resend-txt {
    font-size: 12px;
    color: #64748b;
    display: flex;
    align-items: center;
    gap: 4px;
  }
  .fp-resend-btn {
    font-size: 12px;
    font-weight: 600;
    background: none;
    border: none;
    cursor: pointer;
    transition: color .15s;
    padding: 0;
  }
  .fp-resend-btn.active {
    color: #059669;
  }
  .fp-resend-btn.active:hover {
    color: #047857;
  }
  .fp-resend-btn.inactive {
    color: #94a3b8;
    cursor: not-allowed;
  }

  /* Strength bar */
  .fp-strength {
    margin-top: 8px;
  }
  .fp-strength-row {
    display: flex;
    justify-content: space-between;
    margin-bottom: 5px;
  }
  .fp-strength-label {
    font-size: 11px;
    color: #64748b;
  }
  .fp-strength-val {
    font-size: 11px;
    font-weight: 600;
    font-family: 'JetBrains Mono', monospace;
  }
  .fp-strength-bar {
    height: 4px;
    background: #f1f5f9;
    border-radius: 4px;
    overflow: hidden;
  }
  .fp-strength-fill {
    height: 100%;
    border-radius: 4px;
    transition: width .35s ease, background .35s ease;
  }

  /* Hint */
  .fp-hint {
    font-size: 11px;
    color: #64748b;
    margin-top: 5px;
    line-height: 1.5;
  }
  .fp-match {
    display: flex;
    align-items: center;
    gap: 5px;
    font-size: 11px;
    color: #059669;
    margin-top: 5px;
    font-weight: 500;
  }

  /* Requirements */
  .fp-reqs {
    background: rgba(248, 250, 252, 0.8);
    backdrop-filter: blur(4px);
    border: 1px solid #e2e8f0;
    border-radius: 10px;
    padding: 14px 16px;
    margin-bottom: 20px;
  }
  .fp-reqs-title {
    font-size: 11px;
    font-weight: 700;
    color: #1e293b;
    letter-spacing: .06em;
    text-transform: uppercase;
    margin-bottom: 10px;
  }
  .fp-req {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 6px;
  }
  .fp-req:last-child {
    margin-bottom: 0;
  }
  .fp-req-dot {
    width: 16px;
    height: 16px;
    border-radius: 50%;
    flex-shrink: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: background .2s;
  }
  .fp-req-dot.met {
    background: #059669;
  }
  .fp-req-dot.unmet {
    background: #e2e8f0;
  }
  .fp-req-text {
    font-size: 12px;
    transition: color .2s;
  }
  .fp-req-text.met {
    color: #047857;
  }
  .fp-req-text.unmet {
    color: #94a3b8;
  }

  /* CTA button */
  .fp-btn {
    width: 100%;
    height: 48px;
    border: none;
    border-radius: 10px;
    font-family: 'Sora', sans-serif;
    font-size: 14px;
    font-weight: 600;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    transition: all .2s;
  }
  .fp-btn.primary {
    background: linear-gradient(135deg, #059669, #0d9488);
    color: #fff;
  }
  .fp-btn.primary:hover:not(:disabled) {
    background: linear-gradient(135deg, #047857, #0f766e);
    transform: translateY(-1px);
    box-shadow: 0 4px 20px rgba(5,150,105,.35);
  }
  .fp-btn.primary:active:not(:disabled) {
    transform: translateY(0);
  }
  .fp-btn:disabled {
    opacity: .55;
    cursor: not-allowed;
  }
  .fp-btn-spinner {
    width: 18px;
    height: 18px;
    border: 2px solid rgba(255,255,255,.4);
    border-top-color: #fff;
    border-radius: 50%;
    animation: spin .7s linear infinite;
  }
  @keyframes spin {
    to { transform: rotate(360deg); }
  }

  .fp-link {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    font-size: 12px;
    font-weight: 600;
    color: #059669;
    text-decoration: none;
    transition: color .15s;
  }
  .fp-link:hover {
    color: #047857;
  }

  .fp-footer-row {
    display: flex;
    justify-content: center;
    margin-top: 16px;
  }
  .fp-security-note {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    font-size: 11px;
    color: #94a3b8;
    margin-top: 20px;
    padding-top: 16px;
    border-top: 1px solid #e2e8f0;
  }

  /* Success step */
  .fp-success {
    text-align: center;
    padding: 16px 0;
  }
  .fp-success-ring {
    width: 80px;
    height: 80px;
    margin: 0 auto 20px;
    border-radius: 50%;
    background: linear-gradient(135deg, #d1fae5, #ecfdf5);
    border: 2px solid rgba(5,150,105,.2);
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .fp-success-title {
    font-size: 20px;
    font-weight: 700;
    color: #0f172a;
    margin-bottom: 8px;
    letter-spacing: -.3px;
  }
  .fp-success-desc {
    font-size: 13px;
    color: #64748b;
    line-height: 1.7;
    margin-bottom: 24px;
  }

  /* Support footer */
  .fp-support {
    text-align: center;
    margin-top: 18px;
    font-size: 12px;
    color: rgba(255, 255, 255, 0.7);
    position: relative;
    z-index: 10;
  }
  .fp-support a {
    color: #34d399;
    font-weight: 600;
    text-decoration: none;
  }
  .fp-support a:hover {
    color: #6ee7b7;
  }

  @media (max-width: 768px) {
    .fp-left {
      display: none;
    }
    .fp-right {
      padding: 24px 16px;
    }
    .fp-card {
      max-width: 100%;
    }
  }
`;

/* ─── Component ──────────────────────────────────────────────────── */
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
      length:  val.length >= 8,
      upper:   /[A-Z]/.test(val),
      lower:   /[a-z]/.test(val),
      num:     /\d/.test(val),
      special: /[!@#$%^&*(),.?":{}|<>]/.test(val),
    };
    setReqs(r);
    setStrength(Object.values(r).filter(Boolean).length * 20);
  };

  const strengthColor = strength <= 40 ? '#ef4444' : strength <= 60 ? '#f97316' : strength <= 80 ? '#eab308' : '#059669';
  const strengthLabel = strength <= 40 ? 'Weak' : strength <= 60 ? 'Fair' : strength <= 80 ? 'Good' : 'Strong';

  const startCountdown = (s) => {
    setCountdown(s); setCanResend(false);
    const t = setInterval(() => {
      setCountdown(p => { if (p <= 1) { clearInterval(t); setCanResend(true); return 0; } return p - 1; });
    }, 1000);
  };
  const fmt = (s) => `${Math.floor(s/60).toString().padStart(2,'0')}:${(s%60).toString().padStart(2,'0')}`;

  const handleEmailSubmit = async (e) => {
    e.preventDefault(); setError(''); setSuccess(''); setLoading(true);
    try {
      const res = await fetch('https://api.pharmalinkr.com/api/forgot-password/', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email }),
      });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error || 'Failed to send code');
      setSuccess('Verification code sent to your email'); setStep(2); startCountdown(30);
    } catch (err) { setError(err.message); } finally { setLoading(false); }
  };

  const handleOtpSubmit = async (e) => {
    e.preventDefault(); setError(''); setLoading(true);
    try {
      const val = otp.join('');
      if (val.length !== 6) throw new Error('Enter the complete 6-digit code');
      const res = await fetch('https://api.pharmalinkr.com/api/auth/verify-otp/', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, otp: val }),
      });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error || 'Invalid code');
      localStorage.setItem('resetToken', d.resetToken); setStep(3);
    } catch (err) { setError(err.message); } finally { setLoading(false); }
  };

  const handleReset = async (e) => {
    e.preventDefault(); setError('');
    if (password !== confirmPassword) return setError('Passwords do not match');
    if (strength < 60) return setError('Please choose a stronger password');
    setLoading(true);
    try {
      const token = localStorage.getItem('resetToken');
      if (!token) throw new Error('Session expired. Please start over.');
      const res = await fetch('https://api.pharmalinkr.com/api/auth/reset-password/', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ resetToken: token, newPassword: password }),
      });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error || 'Reset failed');
      localStorage.removeItem('resetToken'); setStep(4);
    } catch (err) { setError(err.message); } finally { setLoading(false); }
  };

  const handleOtpChange = (i, v) => {
    if (v.length <= 1 && /^\d*$/.test(v)) {
      const next = [...otp]; next[i] = v; setOtp(next);
      if (v && i < 5) document.getElementById(`otp-${i+1}`)?.focus();
    }
  };
  const handleOtpKey = (e, i) => {
    if (e.key === 'Backspace' && !otp[i] && i > 0) document.getElementById(`otp-${i-1}`)?.focus();
  };

  const resendOtp = async () => {
    if (!canResend) return; setLoading(true); setError('');
    try {
      const res = await fetch('https://api.pharmalinkr.com/api/forgot-password/', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email }),
      });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error);
      setSuccess('New code sent'); startCountdown(30);
    } catch (err) { setError(err.message); } finally { setLoading(false); }
  };

  const stepMeta = [
    { label: 'Email',  icon: <Mail size={22} color="#059669" /> },
    { label: 'Verify', icon: <Key  size={22} color="#059669" /> },
    { label: 'Reset',  icon: <Lock size={22} color="#059669" /> },
  ];

  const reqList = [
    { key: 'length',  text: 'At least 8 characters' },
    { key: 'upper',   text: 'One uppercase letter (A–Z)' },
    { key: 'lower',   text: 'One lowercase letter (a–z)' },
    { key: 'num',     text: 'One number (0–9)' },
    { key: 'special', text: 'One special character (!@#$…)' },
  ];

  return (
    <>
      <style>{css}</style>
      <div className="fp-root">
        {/* ── Left Panel (Dark Theme) ── */}
        <div className="fp-left">
          <div className="fp-left-grid" />
          <div className="fp-brand">
            <div className="fp-brand-icon"><Pill size={20} color="#34d399" /></div>
            <div>
              <div className="fp-brand-name">PharmaLinkr</div>
              <div className="fp-brand-sub">Management System</div>
            </div>
          </div>

          <div className="fp-hero">
            <div className="fp-step-label"><span className="fp-step-dot" />Password Recovery</div>
            <h2 className="fp-headline">Secure your<br /><em>account access</em></h2>
            <p className="fp-sub">Multi-step verification ensures only you can reset your credentials. Every step is encrypted and time-limited.</p>
          </div>

          <div className="fp-features">
            {[
              { bg:'rgba(5,150,105,.15)', color:'#34d399', Icon: Shield, title:'Multi-Step Verification', desc:'Three-layer identity confirmation' },
              { bg:'rgba(59,130,246,.15)', color:'#60a5fa', Icon: Clock,  title:'Time-Limited Codes', desc:'OTP codes expire in minutes' },
              { bg:'rgba(168,85,247,.15)', color:'#c084fc', Icon: CheckCircle2, title:'Instant Confirmation', desc:'Real-time feedback at every step' },
            ].map(({ bg, color, Icon, title, desc }) => (
              <div className="fp-feat" key={title}>
                <div className="fp-feat-icon" style={{ background: bg }}><Icon size={18} color={color} /></div>
                <div><div className="fp-feat-title">{title}</div><div className="fp-feat-desc">{desc}</div></div>
              </div>
            ))}
          </div>
        </div>

        {/* ── Right Panel with Background Image ── */}
        <div className="fp-right">
          <div className="fp-right-overlay" />
          <div className="fp-right-glow" />
          <div className="fp-right-glow-bottom" />
          
          <div>
            <div className="fp-card">
              <div className="fp-card-accent" />

              {/* Header */}
              <div className="fp-card-head">
                {step > 1 && step < 4 && (
                  <button className="fp-back-btn" onClick={() => { setStep(s => s - 1); setError(''); setSuccess(''); }} disabled={loading}>
                    <ChevronLeft size={14} /> Back
                  </button>
                )}
                <div className="fp-icon-wrap">{step < 4 ? stepMeta[step-1].icon : <CheckCircle2 size={22} color="#059669" />}</div>
                <div className="fp-card-title">
                  {step === 1 && 'Reset Password'}
                  {step === 2 && 'Verify Code'}
                  {step === 3 && 'New Password'}
                  {step === 4 && 'All done!'}
                </div>
                <div className="fp-card-desc">
                  {step === 1 && 'Enter your registered email to receive a verification code'}
                  {step === 2 && `Enter the 6-digit code sent to ${email}`}
                  {step === 3 && 'Create a strong password for your account'}
                  {step === 4 && 'Your password has been successfully updated'}
                </div>
              </div>

              {/* Progress */}
              {step < 4 && (
                <div className="fp-progress">
                  <div className="fp-prog-labels">
                    {[1,2,3].map(n => (
                      <div className="fp-prog-step" key={n}>
                        <div className={`fp-prog-circle ${step > n ? 'done' : step === n ? 'active' : 'pending'}`}>
                          {step > n ? <CheckCircle size={12} color="#fff" /> : n}
                        </div>
                        <span className="fp-prog-label">{['Email','Verify','Reset'][n-1]}</span>
                      </div>
                    ))}
                  </div>
                  <div className="fp-prog-bar">
                    <div className="fp-prog-fill" style={{ width: `${((step-1)/2)*100}%` }} />
                  </div>
                </div>
              )}

              {/* Body */}
              <div className="fp-body">
                {error && (
                  <div className="fp-alert error">
                    <XCircle size={16} style={{ flexShrink: 0, marginTop: 1 }} />
                    <span>{error}</span>
                  </div>
                )}
                {success && (
                  <div className="fp-alert success">
                    <CheckCircle size={16} style={{ flexShrink: 0, marginTop: 1 }} />
                    <span>{success}</span>
                  </div>
                )}

                {/* Step 1 */}
                {step === 1 && (
                  <form onSubmit={handleEmailSubmit}>
                    <div className="fp-field">
                      <label className="fp-label"><Mail size={12} />Email Address</label>
                      <div className="fp-input-wrap">
                        <Mail size={16} className="fp-input-icon" />
                        <input className="fp-input" type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="name@pharmacy.com" required disabled={loading} autoComplete="email" />
                      </div>
                      <div className="fp-hint">We'll send a one-time code to this address</div>
                    </div>
                    <button className="fp-btn primary" type="submit" disabled={loading || !email}>
                      {loading ? <><span className="fp-btn-spinner" /> Sending…</> : 'Send Verification Code'}
                    </button>
                    <div className="fp-footer-row" style={{ marginTop: 16 }}>
                      <Link to="/login" className="fp-link"><ArrowLeft size={13} /> Back to login</Link>
                    </div>
                  </form>
                )}

                {/* Step 2 */}
                {step === 2 && (
                  <form onSubmit={handleOtpSubmit}>
                    <div className="fp-otp-grid">
                      {otp.map((d, i) => (
                        <input
                          key={i} id={`otp-${i}`} className="fp-otp-cell"
                          type="text" inputMode="numeric" maxLength={1} value={d}
                          onChange={e => handleOtpChange(i, e.target.value)}
                          onKeyDown={e => handleOtpKey(e, i)}
                          autoFocus={i === 0} disabled={loading}
                        />
                      ))}
                    </div>
                    <div className="fp-resend">
                      <span className="fp-resend-txt">
                        {canResend ? 'Didn\'t get a code?' : <><Clock size={12} />{fmt(countdown)}</>}
                      </span>
                      <button type="button" className={`fp-resend-btn ${canResend && !loading ? 'active' : 'inactive'}`} onClick={resendOtp} disabled={!canResend || loading}>
                        Resend
                      </button>
                    </div>
                    <button className="fp-btn primary" type="submit" disabled={loading || otp.join('').length < 6}>
                      {loading ? <><span className="fp-btn-spinner" /> Verifying…</> : 'Verify Code'}
                    </button>
                  </form>
                )}

                {/* Step 3 */}
                {step === 3 && (
                  <form onSubmit={handleReset}>
                    <div className="fp-field">
                      <label className="fp-label"><Lock size={12} />New Password</label>
                      <div className="fp-input-wrap">
                        <Lock size={16} className="fp-input-icon" />
                        <input className="fp-input" type={showPw ? 'text' : 'password'} value={password}
                          onChange={e => { setPassword(e.target.value); checkPassword(e.target.value); }}
                          placeholder="Create a strong password" required disabled={loading} autoComplete="new-password" />
                        <button type="button" className="fp-toggle" onClick={() => setShowPw(p => !p)} disabled={loading}>
                          {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                        </button>
                      </div>
                      {password && (
                        <div className="fp-strength">
                          <div className="fp-strength-row">
                            <span className="fp-strength-label">Strength</span>
                            <span className="fp-strength-val" style={{ color: strengthColor }}>{strengthLabel}</span>
                          </div>
                          <div className="fp-strength-bar">
                            <div className="fp-strength-fill" style={{ width: `${strength}%`, background: strengthColor }} />
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="fp-field">
                      <label className="fp-label"><Lock size={12} />Confirm Password</label>
                      <div className="fp-input-wrap">
                        <Lock size={16} className="fp-input-icon" />
                        <input className="fp-input" type={showConfirm ? 'text' : 'password'} value={confirmPassword}
                          onChange={e => setConfirmPassword(e.target.value)}
                          placeholder="Confirm your password" required disabled={loading} autoComplete="new-password" />
                        <button type="button" className="fp-toggle" onClick={() => setShowConfirm(p => !p)} disabled={loading}>
                          {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
                        </button>
                      </div>
                      {confirmPassword && password === confirmPassword && (
                        <div className="fp-match"><CheckCircle size={12} /> Passwords match</div>
                      )}
                    </div>

                    <div className="fp-reqs">
                      <div className="fp-reqs-title">Requirements</div>
                      {reqList.map(r => (
                        <div className="fp-req" key={r.key}>
                          <div className={`fp-req-dot ${reqs[r.key] ? 'met' : 'unmet'}`}>
                            {reqs[r.key] && <CheckCircle size={10} color="#fff" />}
                          </div>
                          <span className={`fp-req-text ${reqs[r.key] ? 'met' : 'unmet'}`}>{r.text}</span>
                        </div>
                      ))}
                    </div>

                    <button className="fp-btn primary" type="submit" disabled={loading || !password || !confirmPassword || password !== confirmPassword}>
                      {loading ? <><span className="fp-btn-spinner" /> Updating…</> : 'Set New Password'}
                    </button>
                  </form>
                )}

                {/* Step 4 */}
                {step === 4 && (
                  <div className="fp-success">
                    <div className="fp-success-ring"><CheckCircle2 size={36} color="#059669" /></div>
                    <div className="fp-success-title">Password Updated!</div>
                    <div className="fp-success-desc">Your password has been reset successfully. You can now sign in with your new credentials.</div>
                    <button className="fp-btn primary" onClick={() => navigate('/login')}>Sign In Now</button>
                    <div className="fp-footer-row" style={{ marginTop: 14 }}>
                      <Link to="/" className="fp-link"><ArrowLeft size={13} /> Back to home</Link>
                    </div>
                  </div>
                )}

                {step < 4 && (
                  <div className="fp-security-note">
                    <Shield size={13} color="#94a3b8" />
                    <span>All data is encrypted with 256-bit TLS</span>
                  </div>
                )}
              </div>
            </div>

            <div className="fp-support">
              Need help? <a href="/support">Contact Support</a>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default ForgotPassword;