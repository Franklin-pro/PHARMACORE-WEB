
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, Eye, EyeOff, Shield, CheckCircle, ArrowRight, KeyRound, Sparkles, Pill, AlertCircle } from 'lucide-react';
import { authService } from '../services/auth.service';
import { toast } from 'sonner';
function BrandPanel() {
  const features = [
    { bg: 'rgba(59,130,246,.15)', color: '#60a5fa', Icon: Shield, title: '256-bit Encryption', desc: 'HIPAA-compliant data protection' },
    { bg: 'rgba(5,150,105,.15)', color: '#34d399', Icon: KeyRound, title: 'Secure Credentials', desc: 'Industry-standard password hashing' },
    { bg: 'rgba(168,85,247,.15)', color: '#c084fc', Icon: CheckCircle, title: 'Compliance Ready', desc: 'Meets healthcare data standards' },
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
            <p className="text-emerald-400/60 text-[10px] tracking-[0.2em] uppercase mt-1 font-semibold">SECURITY CENTER</p>
          </div>
        </div>

        {/* Hero */}
        <div className="mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 mb-5">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-[10px] font-mono text-emerald-400 tracking-wider">REQUIRED ACTION</span>
          </div>
          <h2 className="text-4xl xl:text-5xl font-bold text-white leading-[1.1] tracking-tight mb-4">
            Strengthen your<br />
            <span className="bg-gradient-to-r from-emerald-300 to-teal-200 bg-clip-text text-transparent">credentials now</span>
          </h2>
          <p className="text-slate-300 text-sm leading-relaxed max-w-md">
            Your account requires a password update to meet our current security standards. This keeps patient data safe.
          </p>
        </div>

        {/* Features */}
        <div className="space-y-3.5 mb-10">
          {features.map((f, idx) => (
            <div key={idx} className="flex items-center gap-4 px-4 py-3.5 rounded-lg bg-white/[0.04] border border-white/[0.07] hover:bg-white/[0.07] transition-colors">
              <div className="w-9 h-9 rounded-lg bg-emerald-500/10 flex items-center justify-center flex-shrink-0">
                <f.Icon className="w-4 h-4 text-emerald-400" />
              </div>
              <div>
                <p className="text-white text-sm font-semibold leading-tight">{f.title}</p>
                <p className="text-slate-400 text-xs mt-0.5">{f.desc}</p>
              </div>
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
            <KeyRound className="w-3 h-3 text-emerald-400" />
            <span className="text-slate-300 text-[11px] font-medium">Argon2 Hashing</span>
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10">
            <CheckCircle className="w-3 h-3 text-emerald-400" />
            <span className="text-slate-300 text-[11px] font-medium">HIPAA Compliant</span>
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
      {/* Decorative circles */}
      <div className="absolute top-0 right-0 w-[400px] h-[400px] rounded-full bg-white/5 -translate-y-1/2 translate-x-1/4" />
      <div className="absolute bottom-0 left-0 w-[300px] h-[300px] rounded-full bg-white/5 translate-y-1/2 -translate-x-1/4" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-white/[0.03]" />
      
      {/* Geometric accent */}
      <div className="absolute top-0 right-0 w-0 h-0 border-l-[200px] border-l-transparent border-t-[200px] border-t-[#FF6B6B]/20" />
      <div className="absolute bottom-0 left-0 w-0 h-0 border-r-[150px] border-r-transparent border-b-[150px] border-b-[#FFE66D]/20" />

      <div className="relative z-10 text-center max-w-sm">
        <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-white/10 flex items-center justify-center">
          <Lock className="w-8 h-8 text-white" />
        </div>
        <h2 className="text-4xl xl:text-5xl font-bold text-white mb-4 tracking-tight">
          Secure Your Account
        </h2>
        <p className="text-white/80 text-base leading-relaxed mb-10">
          Create a strong password to keep your pharmacy data protected
        </p>
        
        <div className="inline-flex items-center justify-center px-10 py-3.5 rounded-full border-2 border-white text-white font-semibold text-sm">
          <Shield className="w-4 h-4 mr-2" />
          ENCRYPTED CONNECTION
        </div>
      </div>

      {/* Floating decorative elements */}
      <div className="absolute top-20 left-20 w-3 h-3 rounded-full bg-white/20 animate-pulse" />
      <div className="absolute bottom-32 right-24 w-2 h-2 rounded-full bg-white/30 animate-pulse delay-300" />
      <div className="absolute top-40 right-16 w-4 h-4 rounded-full bg-white/10 animate-pulse delay-700" />
    </div>
  );
}

/* ─── Main Component ──────────────────────────────────────── */
export const ChangePassword = () => {
  const [form, setForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [show, setShow] = useState({ current: false, new: false, confirm: false });
  const [loading, setLoading] = useState(false);
  const [strength, setStrength] = useState(0);
  const [reqs, setReqs] = useState({ length: false, upper: false, lower: false, num: false, special: false });
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(p => ({ ...p, [name]: value }));
    if (name === 'newPassword') {
      const r = {
        length: value.length >= 8,
        upper: /[A-Z]/.test(value),
        lower: /[a-z]/.test(value),
        num: /\d/.test(value),
        special: /[!@#$%^&*(),.?":{}|<>]/.test(value),
      };
      setReqs(r);
      setStrength(Object.values(r).filter(Boolean).length * 20);
    }
  };

  const strengthLabel = strength <= 40 ? 'Weak' : strength <= 60 ? 'Fair' : strength <= 80 ? 'Good' : 'Strong';
  const strengthColor = strength <= 40 ? '#ef4444' : strength <= 60 ? '#f97316' : strength <= 80 ? '#eab308' : '#10b981';

  const getStrengthSegments = () => {
    const segments = [];
    const count = Math.floor(strength / 20);
    const activeColor = strengthColor;
    for (let i = 0; i < 5; i++) {
      segments.push(i < count ? activeColor : '#e2e8f0');
    }
    return segments;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.newPassword !== form.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    if (!Object.values(reqs).every(Boolean)) {
      toast.error('Please meet all password requirements');
      return;
    }
    setLoading(true);
    try {
      const user = JSON.parse(localStorage.getItem('passwordChangeUser') || '{}');
      await authService.changePassword({
        email: user.email,
        old_password: form.currentPassword,
        new_password: form.newPassword,
        confirm_password: form.confirmPassword,
      });
      toast.success('Password updated successfully!');
      setTimeout(() => {
        localStorage.clear();
        navigate('/login', { replace: true });
      }, 1500);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Incorrect current password');
    } finally {
      setLoading(false);
    }
  };

  const reqList = [
    { key: 'length', text: 'At least 8 characters' },
    { key: 'upper', text: 'Uppercase letter (A–Z)' },
    { key: 'lower', text: 'Lowercase letter (a–z)' },
    { key: 'num', text: 'Number (0–9)' },
    { key: 'special', text: 'Special character (!@#$%)' },
  ];

  return (
    <div className="min-h-screen flex bg-white">
    
      <div className="flex-1 flex flex-col justify-center items-center px-6 py-12 lg:px-16 bg-white">
        <div className="w-full max-w-[460px]">
          {/* Logo - mobile only */}
          <div className="flex items-center justify-center gap-2.5 mb-8 lg:hidden">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center shadow-md">
              <Pill className="w-4 h-4 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-slate-800 leading-none tracking-tight">PharmaLinkr</h1>
              <p className="text-[10px] text-emerald-600 tracking-widest uppercase font-semibold mt-0.5">Security Center</p>
            </div>
          </div>

        
          <div >

            <div className="p-8 sm:p-10">
      
              <div className="text-center mb-6">
                <div className="w-14 h-14 rounded-xl bg-emerald-50 flex items-center justify-center mx-auto mb-4">
                  <Lock className="w-6 h-6 text-emerald-600" />
                </div>
                <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Update Password</h2>
                <p className="text-sm text-slate-500 mt-1">Secure your account with a strong new password</p>
              </div>

              <div className="h-px bg-slate-200/50 mb-6" />

              <form onSubmit={handleSubmit} className="space-y-5">
           
                <div>
                  <label className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500 mb-1.5">
                    <KeyRound className="w-3 h-3 text-emerald-500" />
                    CURRENT PASSWORD
                  </label>
                  <div className="relative">
                    <KeyRound className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                      name="currentPassword"
                      type={show.current ? 'text' : 'password'}
                      value={form.currentPassword}
                      onChange={handleChange}
                      placeholder="Enter your current password"
                      required
                      disabled={loading}
                      className="w-full h-12 pl-11 pr-12 rounded-xl border border-slate-200 bg-white text-slate-800 text-sm placeholder:text-slate-400 outline-none transition-all focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 disabled:opacity-50"
                    />
                    <button
                      type="button"
                      onClick={() => setShow(p => ({ ...p, current: !p.current }))}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                    >
                      {show.current ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
                <div>
                  <label className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500 mb-1.5">
                    <Lock className="w-3 h-3 text-emerald-500" />
                    NEW PASSWORD
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                      name="newPassword"
                      type={show.new ? 'text' : 'password'}
                      value={form.newPassword}
                      onChange={handleChange}
                      placeholder="Create a strong password"
                      required
                      disabled={loading}
                      className="w-full h-12 pl-11 pr-12 rounded-xl border border-slate-200 bg-white text-slate-800 text-sm placeholder:text-slate-400 outline-none transition-all focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 disabled:opacity-50"
                    />
                    <button
                      type="button"
                      onClick={() => setShow(p => ({ ...p, new: !p.new }))}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                    >
                      {show.new ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>

                  {form.newPassword && (
                    <div className="mt-2">
                      <div className="flex justify-between mb-1">
                        <span className="text-[10px] text-slate-500">Password strength</span>
                        <span className="text-[10px] font-semibold" style={{ color: strengthColor }}>{strengthLabel}</span>
                      </div>
                      <div className="flex gap-1.5">
                        {getStrengthSegments().map((color, i) => (
                          <div key={i} className="flex-1 h-1 rounded-full transition-all duration-300" style={{ backgroundColor: color }} />
                        ))}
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
                      name="confirmPassword"
                      type={show.confirm ? 'text' : 'password'}
                      value={form.confirmPassword}
                      onChange={handleChange}
                      placeholder="Repeat your new password"
                      required
                      disabled={loading}
                      className="w-full h-12 pl-11 pr-12 rounded-xl border border-slate-200 bg-white text-slate-800 text-sm placeholder:text-slate-400 outline-none transition-all focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 disabled:opacity-50"
                    />
                    <button
                      type="button"
                      onClick={() => setShow(p => ({ ...p, confirm: !p.confirm }))}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                    >
                      {show.confirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  {form.confirmPassword && form.newPassword === form.confirmPassword && (
                    <div className="flex items-center gap-1 mt-1.5">
                      <CheckCircle className="w-3 h-3 text-emerald-600" />
                      <span className="text-[10px] text-emerald-600 font-medium">Passwords match</span>
                    </div>
                  )}
                </div>

                <div className="bg-slate-50 rounded-xl p-3 border border-slate-200">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 mb-2">Password requirements</p>
                  <div className="grid grid-cols-2 gap-x-3 gap-y-1.5">
                    {reqList.map(r => (
                      <div key={r.key} className="flex items-center gap-1.5">
                        <div className={`w-3.5 h-3.5 rounded-full flex items-center justify-center ${reqs[r.key] ? 'bg-emerald-500' : 'bg-slate-200'}`}>
                          {reqs[r.key] && <CheckCircle className="w-2.5 h-2.5 text-white" />}
                        </div>
                        <span className={`text-[10px] ${reqs[r.key] ? 'text-emerald-700' : 'text-slate-400'}`}>{r.text}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading || strength < 80 || form.newPassword !== form.confirmPassword}
                  className="w-full h-12 rounded-lg bg-[#2ba044] hover:bg-[#038d3c] text-white text-sm font-semibold shadow-lg shadow-emerald-500/25 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 mt-4"
                >
                  {loading ? (
                    <>
                      <div className="w-4 h-4 rounded-lg border-2 border-white/30 border-t-white animate-spin" />
                      Updating password...
                    </>
                  ) : (
                    <>
                      Update Password
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>

                <p className="text-[11px] text-slate-400 text-center leading-relaxed">
                  You'll be signed out after updating your password and need to sign in again with the new credentials.
                </p>
              </form>
            </div>
          </div>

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