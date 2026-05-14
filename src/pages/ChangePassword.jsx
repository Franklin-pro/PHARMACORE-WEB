import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, Eye, EyeOff, Shield, CheckCircle, ArrowRight, KeyRound, Sparkles, Pill } from 'lucide-react';
import { authService } from '../services/auth.service';
import { toast } from 'sonner';

/* ─── Design tokens with consistent styling ─────────────────── */
const css = `
  @import url('https://fonts.googleapis.com/css2?family=Sora:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap');

  * { box-sizing: border-box; margin: 0; padding: 0; }

  .cp-root {
    font-family: 'Sora', sans-serif;
    min-height: 100vh;
    display: flex;
  }

  /* ── Left panel (dark theme) ── */
  .cp-left {
    width: 44%;
    background: #0B1612;
    padding: 56px 48px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    position: relative;
    overflow: hidden;
  }
  .cp-left::before {
    content: '';
    position: absolute;
    inset: 0;
    background: radial-gradient(ellipse 60% 50% at 15% 15%, rgba(5,150,105,.2) 0%, transparent 70%),
                radial-gradient(ellipse 50% 60% at 85% 75%, rgba(59,130,246,.12) 0%, transparent 70%);
  }
  .cp-left-grid {
    position: absolute;
    inset: 0;
    opacity: .04;
    background-image: linear-gradient(rgba(110,231,183,.6) 1px, transparent 1px),
                      linear-gradient(90deg, rgba(110,231,183,.6) 1px, transparent 1px);
    background-size: 48px 48px;
  }
  .cp-brand {
    display: flex;
    align-items: center;
    gap: 12px;
    position: relative;
    z-index: 1;
  }
  .cp-brand-icon {
    width: 44px;
    height: 44px;
    background: rgba(5,150,105,.25);
    border: 1px solid rgba(5,150,105,.4);
    border-radius: 12px;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .cp-brand-name {
    font-size: 18px;
    font-weight: 700;
    color: #fff;
    letter-spacing: -.3px;
  }
  .cp-brand-sub {
    font-size: 11px;
    color: rgba(255,255,255,.4);
    letter-spacing: .8px;
    text-transform: uppercase;
    margin-top: 1px;
  }

  .cp-hero {
    position: relative;
    z-index: 1;
    margin-top: auto;
    margin-bottom: auto;
  }
  .cp-badge {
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
  .cp-badge-dot {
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

  .cp-headline {
    font-size: clamp(28px, 3.5vw, 38px);
    font-weight: 700;
    color: #fff;
    line-height: 1.15;
    letter-spacing: -.5px;
    margin-bottom: 16px;
  }
  .cp-headline em {
    color: #34d399;
    font-style: normal;
  }
  .cp-sub {
    font-size: 14px;
    color: rgba(255,255,255,.5);
    line-height: 1.7;
    max-width: 340px;
  }

  .cp-features {
    position: relative;
    z-index: 1;
    display: flex;
    flex-direction: column;
    gap: 16px;
    margin-top: 40px;
  }
  .cp-feat {
    display: flex;
    align-items: flex-start;
    gap: 14px;
    padding: 16px 18px;
    border-radius: 14px;
    background: rgba(255,255,255,.04);
    border: 1px solid rgba(255,255,255,.07);
    transition: background .2s;
  }
  .cp-feat:hover {
    background: rgba(255,255,255,.07);
  }
  .cp-feat-icon {
    width: 36px;
    height: 36px;
    border-radius: 10px;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }
  .cp-feat-title {
    font-size: 13px;
    font-weight: 600;
    color: #fff;
    margin-bottom: 3px;
  }
  .cp-feat-desc {
    font-size: 12px;
    color: rgba(255,255,255,.4);
    line-height: 1.5;
  }

  /* ── Right panel with background image ── */
  .cp-right {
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
  .cp-right-overlay {
    position: absolute;
    inset: 0;
    background: rgba(0, 0, 0, 0.4);
    backdrop-filter: blur(2px);
  }
  .cp-right-glow {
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
  .cp-right-glow-bottom {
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

  .cp-card {
    width: 100%;
    max-width: 440px;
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

  .cp-card-accent {
    height: 3px;
    background: linear-gradient(90deg, #059669, #34d399, #6ee7b7);
  }
  .cp-card-head {
    padding: 28px 32px 0;
    text-align: center;
  }
  .cp-icon-wrap {
    width: 52px;
    height: 52px;
    border-radius: 14px;
    background: linear-gradient(135deg, #d1fae5, #ecfdf5);
    border: 1px solid rgba(5,150,105,.15);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    margin-bottom: 14px;
  }
  .cp-card-title {
    font-size: 22px;
    font-weight: 700;
    color: #0f172a;
    letter-spacing: -.4px;
    margin-bottom: 4px;
  }
  .cp-card-desc {
    font-size: 13px;
    color: #64748b;
    line-height: 1.6;
  }

  .cp-body {
    padding: 24px 32px 28px;
  }

  /* Field */
  .cp-field {
    margin-bottom: 18px;
  }
  .cp-label {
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
  .cp-input-wrap {
    position: relative;
  }
  .cp-input-icon {
    position: absolute;
    left: 14px;
    top: 50%;
    transform: translateY(-50%);
    color: #94a3b8;
    pointer-events: none;
  }
  .cp-input {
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
  .cp-input::placeholder {
    color: #cbd5e1;
  }
  .cp-input:focus {
    border-color: #059669;
    box-shadow: 0 0 0 3px rgba(5,150,105,.1);
  }
  .cp-input:disabled {
    background: #f8fafc;
    color: #94a3b8;
    cursor: not-allowed;
  }
  .cp-toggle {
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
  .cp-toggle:hover {
    color: #1e293b;
  }

  /* Strength */
  .cp-strength {
    margin-top: 8px;
  }
  .cp-strength-row {
    display: flex;
    justify-content: space-between;
    margin-bottom: 5px;
  }
  .cp-strength-label {
    font-size: 11px;
    color: #64748b;
  }
  .cp-strength-val {
    font-size: 11px;
    font-weight: 600;
    font-family: 'JetBrains Mono', monospace;
  }
  .cp-strength-segments {
    display: flex;
    gap: 4px;
  }
  .cp-seg {
    flex: 1;
    height: 4px;
    border-radius: 4px;
    background: #f1f5f9;
    transition: background .3s;
  }

  /* Requirements grid */
  .cp-reqs {
    background: rgba(248, 250, 252, 0.8);
    backdrop-filter: blur(4px);
    border: 1px solid #e2e8f0;
    border-radius: 10px;
    padding: 14px 16px;
    margin-bottom: 20px;
  }
  .cp-reqs-title {
    font-size: 11px;
    font-weight: 700;
    color: #1e293b;
    letter-spacing: .06em;
    text-transform: uppercase;
    margin-bottom: 10px;
  }
  .cp-reqs-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 6px 12px;
  }
  .cp-req {
    display: flex;
    align-items: center;
    gap: 7px;
  }
  .cp-req-dot {
    width: 16px;
    height: 16px;
    border-radius: 50%;
    flex-shrink: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: background .2s;
  }
  .cp-req-dot.met {
    background: #059669;
  }
  .cp-req-dot.unmet {
    background: #e2e8f0;
  }
  .cp-req-text {
    font-size: 11.5px;
    transition: color .2s;
    line-height: 1.4;
  }
  .cp-req-text.met {
    color: #047857;
    font-weight: 500;
  }
  .cp-req-text.unmet {
    color: #94a3b8;
  }

  /* Confirm match */
  .cp-match {
    display: flex;
    align-items: center;
    gap: 5px;
    font-size: 11px;
    color: #059669;
    margin-top: 5px;
    font-weight: 500;
  }

  /* CTA */
  .cp-btn {
    width: 100%;
    height: 50px;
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
  .cp-btn.primary {
    background: linear-gradient(135deg, #059669, #0d9488);
    color: #fff;
  }
  .cp-btn.primary:hover:not(:disabled) {
    background: linear-gradient(135deg, #047857, #0f766e);
    transform: translateY(-1px);
    box-shadow: 0 4px 20px rgba(5,150,105,.35);
  }
  .cp-btn.primary:active:not(:disabled) {
    transform: translateY(0);
  }
  .cp-btn:disabled {
    opacity: .55;
    cursor: not-allowed;
  }
  .cp-btn-spinner {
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

  .cp-note {
    font-size: 11px;
    color: #94a3b8;
    text-align: center;
    margin-top: 14px;
    line-height: 1.6;
  }
  .cp-security-note {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    font-size: 11px;
    color: #94a3b8;
    margin-top: 16px;
    padding-top: 14px;
    border-top: 1px solid #e2e8f0;
  }

  @media (max-width: 768px) {
    .cp-left {
      display: none;
    }
    .cp-right {
      padding: 24px 16px;
    }
    .cp-reqs-grid {
      grid-template-columns: 1fr;
    }
    .cp-card {
      max-width: 100%;
    }
  }
`;

const getSegColors = (strength) => {
  const colors = ['#f1f5f9','#f1f5f9','#f1f5f9','#f1f5f9','#f1f5f9'];
  const active = strength <= 40 ? '#ef4444' : strength <= 60 ? '#f97316' : strength <= 80 ? '#eab308' : '#059669';
  const count = strength / 20;
  for (let i = 0; i < count; i++) colors[i] = active;
  return colors;
};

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
        length:  value.length >= 8,
        upper:   /[A-Z]/.test(value),
        lower:   /[a-z]/.test(value),
        num:     /\d/.test(value),
        special: /[!@#$%^&*(),.?":{}|<>]/.test(value),
      };
      setReqs(r);
      setStrength(Object.values(r).filter(Boolean).length * 20);
    }
  };

  const strengthLabel = strength <= 40 ? 'Weak' : strength <= 60 ? 'Fair' : strength <= 80 ? 'Good' : 'Strong';
  const strengthColor = strength <= 40 ? '#ef4444' : strength <= 60 ? '#f97316' : strength <= 80 ? '#eab308' : '#059669';
  const segColors = getSegColors(strength);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.newPassword !== form.confirmPassword) return toast.error('Passwords do not match');
    if (!Object.values(reqs).every(Boolean)) return toast.error('Please meet all password requirements');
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
      setTimeout(() => { localStorage.clear(); navigate('/login', { replace: true }); }, 1500);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Incorrect current password');
    } finally { setLoading(false); }
  };

  const reqList = [
    { key:'length',  text:'8+ characters' },
    { key:'upper',   text:'Uppercase (A–Z)' },
    { key:'lower',   text:'Lowercase (a–z)' },
    { key:'num',     text:'Number (0–9)' },
    { key:'special', text:'Special character' },
  ];

  return (
    <>
      <style>{css}</style>
      <div className="cp-root">
        {/* Left Panel (Dark Theme) */}
        <div className="cp-left">
          <div className="cp-left-grid" />
          <div className="cp-brand">
            <div className="cp-brand-icon"><Pill size={20} color="#34d399" /></div>
            <div>
              <div className="cp-brand-name">PharmaLinkr</div>
              <div className="cp-brand-sub">Security Center</div>
            </div>
          </div>

          <div className="cp-hero">
            <div className="cp-badge"><span className="cp-badge-dot" />Required Action</div>
            <h2 className="cp-headline">Strengthen your<br /><em>credentials now</em></h2>
            <p className="cp-sub">Your account requires a password update to meet our current security standards. This keeps patient data safe.</p>
          </div>

          <div className="cp-features">
            {[
              { bg:'rgba(59,130,246,.15)', color:'#60a5fa', Icon: Shield,     title:'256-bit Encryption',    desc:'HIPAA-compliant data protection' },
              { bg:'rgba(5,150,105,.15)',  color:'#34d399', Icon: KeyRound,   title:'Secure Credentials',    desc:'Industry-standard password hashing' },
              { bg:'rgba(168,85,247,.15)', color:'#c084fc', Icon: CheckCircle,title:'Compliance Ready',      desc:'Meets healthcare data standards' },
            ].map(({ bg, color, Icon, title, desc }) => (
              <div className="cp-feat" key={title}>
                <div className="cp-feat-icon" style={{ background: bg }}><Icon size={18} color={color} /></div>
                <div><div className="cp-feat-title">{title}</div><div className="cp-feat-desc">{desc}</div></div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Panel with Background Image */}
        <div className="cp-right">
          <div className="cp-right-overlay" />
          <div className="cp-right-glow" />
          <div className="cp-right-glow-bottom" />
          
          <div style={{ width: '100%', maxWidth: 440, position: 'relative', zIndex: 10 }}>
            <div className="cp-card">
              <div className="cp-card-accent" />
              <div className="cp-card-head">
                <div className="cp-icon-wrap"><Lock size={22} color="#059669" /></div>
                <div className="cp-card-title">Update Password</div>
                <div className="cp-card-desc">Secure your account with a strong new password</div>
              </div>

              <div className="cp-body">
                <form onSubmit={handleSubmit}>
                  {/* Current */}
                  <div className="cp-field">
                    <label className="cp-label"><KeyRound size={12} />Current Password</label>
                    <div className="cp-input-wrap">
                      <KeyRound size={16} className="cp-input-icon" />
                      <input className="cp-input" name="currentPassword" type={show.current ? 'text' : 'password'}
                        value={form.currentPassword} onChange={handleChange}
                        placeholder="Enter current password" required disabled={loading} />
                      <button type="button" className="cp-toggle" onClick={() => setShow(p => ({ ...p, current: !p.current }))} disabled={loading}>
                        {show.current ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                  </div>

                  {/* New */}
                  <div className="cp-field">
                    <label className="cp-label"><Lock size={12} />New Password</label>
                    <div className="cp-input-wrap">
                      <Lock size={16} className="cp-input-icon" />
                      <input className="cp-input" name="newPassword" type={show.new ? 'text' : 'password'}
                        value={form.newPassword} onChange={handleChange}
                        placeholder="Create a strong password" required disabled={loading} />
                      <button type="button" className="cp-toggle" onClick={() => setShow(p => ({ ...p, new: !p.new }))} disabled={loading}>
                        {show.new ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                    {form.newPassword && (
                      <div className="cp-strength">
                        <div className="cp-strength-row">
                          <span className="cp-strength-label">Password strength</span>
                          <span className="cp-strength-val" style={{ color: strengthColor }}>{strengthLabel}</span>
                        </div>
                        <div className="cp-strength-segments">
                          {segColors.map((c, i) => <div key={i} className="cp-seg" style={{ background: c }} />)}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Confirm */}
                  <div className="cp-field">
                    <label className="cp-label"><Lock size={12} />Confirm Password</label>
                    <div className="cp-input-wrap">
                      <Lock size={16} className="cp-input-icon" />
                      <input className="cp-input" name="confirmPassword" type={show.confirm ? 'text' : 'password'}
                        value={form.confirmPassword} onChange={handleChange}
                        placeholder="Repeat your password" required disabled={loading} />
                      <button type="button" className="cp-toggle" onClick={() => setShow(p => ({ ...p, confirm: !p.confirm }))} disabled={loading}>
                        {show.confirm ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                    {form.confirmPassword && form.newPassword === form.confirmPassword && (
                      <div className="cp-match"><CheckCircle size={12} /> Passwords match</div>
                    )}
                  </div>

                  {/* Requirements */}
                  <div className="cp-reqs">
                    <div className="cp-reqs-title">Requirements</div>
                    <div className="cp-reqs-grid">
                      {reqList.map(r => (
                        <div className="cp-req" key={r.key}>
                          <div className={`cp-req-dot ${reqs[r.key] ? 'met' : 'unmet'}`}>
                            {reqs[r.key] && <CheckCircle size={10} color="#fff" />}
                          </div>
                          <span className={`cp-req-text ${reqs[r.key] ? 'met' : 'unmet'}`}>{r.text}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <button className="cp-btn primary" type="submit" disabled={loading || strength < 80 || form.newPassword !== form.confirmPassword}>
                    {loading
                      ? <><span className="cp-btn-spinner" /> Updating…</>
                      : <>Update Password <ArrowRight size={16} /></>
                    }
                  </button>

                  <p className="cp-note">You'll be signed out after updating your password and need to sign in again with the new credentials.</p>

                  <div className="cp-security-note">
                    <Shield size={13} color="#94a3b8" />
                    <span>All data is encrypted with 256-bit TLS</span>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};