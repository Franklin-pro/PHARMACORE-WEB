// src/pages/Login.jsx
// Improved UI — React + Tailwind CSS
// Drop-in replacement: all logic preserved, only presentation improved.

import { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { authService } from '../services/auth.service';
import { useAuth } from '../hooks/useAuth';
import {
  Building, Lock, Mail, Shield, Eye, EyeOff, Pill,
  ChevronLeft, CheckCircle2, User, LogOut, Key,
  Home, BarChart3, Receipt, Package, FlaskConical, Settings,
  ArrowRight, Sparkles, Smartphone, Monitor, Download
} from 'lucide-react';
import { decodeJwt } from '../utils/decodeJwt';
import { UpgradeModal } from '../components/ui/UpgradeModal';
import bgImage from '../../src/assets/third_screen.png';

/* ─── tiny helpers ────────────────────────────────────────── */
const generateAvatarColor = (email) => {
  const palette = [
    'from-emerald-400 to-teal-500',
    'from-blue-400 to-indigo-500',
    'from-violet-400 to-purple-500',
    'from-rose-400 to-pink-500',
    'from-amber-400 to-orange-500',
    'from-cyan-400 to-sky-500',
  ];
  const hash = email.split('').reduce((a, c) => a + c.charCodeAt(0), 0);
  return palette[hash % palette.length];
};

const ROLE_META = {
  SUPER_ADMIN:  { icon: Settings,    label: 'Super Admin',  color: 'text-slate-500'   },
  OWNER:        { icon: Home,        label: 'Owner',        color: 'text-emerald-600' },
  ACCOUNTANT:   { icon: BarChart3,   label: 'Accountant',   color: 'text-blue-600'    },
  CASHIER:      { icon: Receipt,     label: 'Cashier',      color: 'text-amber-600'   },
  STORE_KEEPER: { icon: Package,     label: 'Store Keeper', color: 'text-violet-600'  },
  PHARMACIST:   { icon: FlaskConical,label: 'Pharmacist',   color: 'text-teal-600'    },
   RETAIL:   { icon: FlaskConical,label: 'Retail',   color: 'text-teal-600'    },
};

const getRoleMeta = (role) => ROLE_META[role?.toUpperCase()] ?? { icon: User, label: role ?? 'User', color: 'text-gray-500' };

const normalizeAuthUser = (user = {}, fallback = {}) => {
  const normalizedUser = { ...fallback, ...user };
  const businessType = (
    normalizedUser.business_type ||
    normalizedUser.pharmacyType ||
    normalizedUser.pharmacy_type ||
    fallback.business_type ||
    fallback.pharmacyType ||
    fallback.pharmacy_type ||
    ''
  ).toString().toUpperCase();
  const department = (
    normalizedUser.department ||
    normalizedUser.department_type ||
    normalizedUser.departmentType ||
    fallback.department ||
    fallback.department_type ||
    fallback.departmentType ||
    ''
  ).toString().toUpperCase();

  if (businessType) {
    normalizedUser.business_type = businessType;
  }

  if (department) {
    normalizedUser.department = department;
    normalizedUser.department_type = normalizedUser.department_type || department;
    normalizedUser.departmentType = normalizedUser.departmentType || department;
  }

  return normalizedUser;
};

const applyCollaborativeRetailFlag = (user = {}, responseData = {}) => ({
  ...user,
  isCollaborativeRetail:
    responseData?.isCollaborativeRetail ??
    responseData?.is_collaborative_retail ??
    responseData?.data?.isCollaborativeRetail ??
    responseData?.data?.is_collaborative_retail ??
    user?.isCollaborativeRetail ??
    user?.is_collaborative_retail ??
    true
});

/* ─── sub-components ──────────────────────────────────────── */

function RoleBadge({ role, className = '' }) {
  const { icon: Icon, label, color } = getRoleMeta(role);
  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-100 ${className}`}>
      <Icon className={`w-3 h-3 ${color}`} />
      {label}
    </span>
  );
}

function FormInput({ icon: Icon, label, rightEl, ...props }) {
  return (
    <div className="space-y-1.5">
      <label className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500">
        <Icon className="w-3.5 h-3.5 text-emerald-500" />
        {label}
      </label>
      <div className="relative">
        <Icon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300 pointer-events-none" />
        <input
          {...props}
          className="w-full h-12 pl-10 pr-10 rounded-lg border border-slate-200 bg-white/80 backdrop-blur-sm text-slate-800 text-sm placeholder:text-slate-400 outline-none transition-all focus:bg-white focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100 disabled:opacity-50 disabled:cursor-not-allowed"
        />
        {rightEl}
      </div>
    </div>
  );
}

function ErrorBanner({ message }) {
  if (!message) return null;
  return (
    <div className="flex items-start gap-3 bg-red-50/90 backdrop-blur-sm border border-red-100 rounded-lg p-3.5 animate-in fade-in duration-200">
      <div className="mt-0.5 w-5 h-5 rounded-full bg-red-100 flex items-center justify-center flex-shrink-0">
        <span className="text-red-500 text-xs font-bold">!</span>
      </div>
      <p className="text-sm text-red-700 leading-snug">{message}</p>
    </div>
  );
}

/* ─── left brand panel ────────────────────────────────────── */
function BrandPanel() {
  const features = [
    { icon: '📦', title: 'Real-time Inventory', desc: 'Track stock & expiry dates instantly', bg: 'bg-emerald-50', border: 'border-emerald-100' },
    { icon: '🔒', title: 'HIPAA Compliant',     desc: 'Enterprise-grade patient data security', bg: 'bg-blue-50',    border: 'border-blue-100'    },
    { icon: '🏢', title: 'Multi-Branch',        desc: 'Manage all locations seamlessly',        bg: 'bg-violet-50',  border: 'border-violet-100'  },
  ];

  return (
    <div className="hidden lg:flex lg:w-[52%] relative bg-[#0B1612] flex-col justify-between px-14 xl:px-20 py-16 overflow-hidden">
      {/* grid texture */}
      <div
        className="absolute inset-0 opacity-[0.04]"
        style={{ backgroundImage: ' linear-gradient(rgba(110,231,183,1) 1px, transparent 1px), linear-gradient(90deg, rgba(110,231,183,1) 1px, transparent 1px)', backgroundSize: '48px 48px' }}
      />
      {/* glow blobs */}
      <div className="absolute -top-40 -right-40 w-[500px] h-[500px] rounded-full bg-emerald-500/10 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-20 -left-20 w-[380px] h-[380px] rounded-full bg-teal-500/8 blur-3xl pointer-events-none" />

      <div className="relative z-10">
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
            Pharmacy ops,<br />
            <span className="bg-gradient-to-r from-emerald-400 to-teal-300 bg-clip-text text-transparent">made effortless.</span>
          </h2>
          <p className="text-slate-400 text-base leading-relaxed max-w-sm">
            A unified platform for inventory, prescriptions, staff, and multi-branch operations — built for modern pharmacies.
          </p>
        </div>

        {/* Features */}
        <div className="space-y-3 mb-12">
          {features.map((f) => (
            <div key={f.title} className="flex items-center gap-4 px-4 py-3.5 rounded-lg bg-white/[0.04] border border-white/[0.07] hover:bg-white/[0.07] transition-colors">
              <div className="text-xl w-9 h-9 rounded-lg bg-white/[0.06] flex items-center justify-center flex-shrink-0">{f.icon}</div>
              <div>
                <p className="text-white text-sm font-semibold leading-tight">{f.title}</p>
                <p className="text-slate-400 text-xs mt-0.5">{f.desc}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Role badges */}
        <div>
          <p className="text-xs text-slate-500 uppercase tracking-widest mb-3">Role-based dashboards</p>
          <div className="flex flex-wrap gap-2">
            {Object.values(ROLE_META).filter(r => r.label !== 'Super Admin').map((r) => (
              <span key={r.label} className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/[0.06] border border-white/[0.10] text-slate-300 text-xs font-medium">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400/80" />
                {r.label}
              </span>
            ))}
          </div>
        </div>

        {/* Trust bar */}
        <div className="mt-14 pt-6 border-t border-white/[0.07] flex items-center gap-6">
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

/* ─── main component ──────────────────────────────────────── */
export const Login = () => {
  const [formData, setFormData] = useState({ email: '', password: '', pharmacyId: '', rememberMe: false });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [pharmacies, setPharmacies] = useState([]);
  const [showPharmacySelection, setShowPharmacySelection] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [savedProfiles, setSavedProfiles] = useState([]);
  const [showProfiles, setShowProfiles] = useState(false);
  const [selectedProfile, setSelectedProfile] = useState(null);
  const [upgradeModal, setUpgradeModal] = useState({ isOpen: false, tenantName: '', tenantId: '' });
  const [showTenantSelection, setShowTenantSelection] = useState(false);
  const [tenantSelectionData, setTenantSelectionData] = useState(null);
  const [selectedTenant, setSelectedTenant] = useState(null);

  const authCheckExecuted = useRef(false);
  const navigationInProgress = useRef(false);
  const navigate = useNavigate();
  const { setAuth, logout } = useAuth();

  const redirectBasedOnRole = useCallback((user) => {
    if (navigationInProgress.current) return;
    if (!user?.role) { setIsCheckingAuth(false); sessionStorage.removeItem('auth-data'); return; }
    navigationInProgress.current = true;
    let basePath = '';
    let queryParams = user.tenant_id ? `?tenant=${user.tenant_id}` : '';
    const businessType = (user.business_type || user.pharmacyType || user.pharmacy_type || '').toString().toUpperCase();
    const department = (user.department || user.department_type || user.departmentType || '').toString().toUpperCase();
    switch (user.role.toUpperCase()) {
      case 'SUPER_ADMIN': basePath = '/dashboard/admin'; queryParams = ''; break;
      case 'OWNER': basePath = '/dashboard/owner'; break;
      case 'ACCOUNTANT': basePath = '/dashboard/accountant'; break;
      case 'CASHIER': basePath = '/dashboard/cashier'; break;
      case 'STORE_KEEPER': basePath = '/dashboard/storekeeper'; break;
      case 'PHARMACIST':
        basePath = department === 'RETAIL' && (businessType === 'RETAIL' || businessType === 'WHOLESALE')
          ? '/dashboard/retail'
          : '/dashboard/pharmacist';
        break;
      default: basePath = '/dashboard';
    }
    if (user.must_change_password) {
      navigate(`/change-password${queryParams}`, { replace: true });
      setIsCheckingAuth(false); navigationInProgress.current = false; return;
    }
    setTimeout(() => { navigate(`${basePath}${queryParams}`, { replace: true }); setIsCheckingAuth(false); navigationInProgress.current = false; }, 300);
  }, [navigate]);

  useEffect(() => {
    const init = async () => {
      if (authCheckExecuted.current) return;
      authCheckExecuted.current = true;
      setIsCheckingAuth(true);
      try {
        const profiles = JSON.parse(localStorage.getItem('savedProfiles') || '[]');
        setSavedProfiles(profiles);
        const token = localStorage.getItem('token') || sessionStorage.getItem('token');
        const user = JSON.parse(localStorage.getItem('user') || 'null');
        if (token && user && token.split('.').length === 3) {
          setTimeout(() => redirectBasedOnRole(user), 0); return;
        }
        logout(); localStorage.removeItem('token'); sessionStorage.removeItem('token'); localStorage.removeItem('user');
        setShowProfiles(profiles.length > 0);
        setIsCheckingAuth(false);
      } catch { logout(); setIsCheckingAuth(false); }
    };
    init();
    return () => { authCheckExecuted.current = false; navigationInProgress.current = false; };
  }, [redirectBasedOnRole, logout]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(p => ({ ...p, [name]: type === 'checkbox' ? checked : value }));
    if (error) setError('');
  };

  const handleProfileSelect = (profile) => {
    setSelectedProfile(profile);
    setFormData({ email: profile.email, password: '', pharmacyId: '', rememberMe: true });
    setShowProfiles(false); setError('');
  };

  const handleBackToProfiles = () => {
    setSelectedProfile(null);
    setFormData({ email: '', password: '', pharmacyId: '', rememberMe: false });
    setError(''); setShowProfiles(true);
  };

  const handleRemoveProfile = (email, e) => {
    e.stopPropagation();
    const updated = savedProfiles.filter(p => p.email !== email);
    setSavedProfiles(updated); localStorage.setItem('savedProfiles', JSON.stringify(updated));
    if (!updated.length) setShowProfiles(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;
    setError(''); setLoading(true);
    try {
      logout();
      const loginData = { email: formData.email, password: formData.password, remember_me: formData.rememberMe };
      if (showPharmacySelection && formData.pharmacyId) loginData.pharmacyId = formData.pharmacyId;
      const response = await authService.login(loginData);
      const rd = response?.data || response;
      if (rd.tenants && !rd.status) { setPharmacies(rd.tenants); setShowPharmacySelection(true); setLoading(false); return; }
      if (rd.requiresPharmacySelection) { setPharmacies(rd.pharmacies); setShowPharmacySelection(true); setLoading(false); return; }
      if (rd.status === 'MUST_CHANGE_PASSWORD') { localStorage.setItem('passwordChangeUser', JSON.stringify({ userId: rd.userId, email: rd.email, mustChangePassword: true })); navigate('/change-password', { replace: true }); setLoading(false); return; }
      if (rd.status === 'CHOOSE_TENANT' && Array.isArray(rd.tenants)) { setTenantSelectionData({ email: formData.email, password: formData.password, tempToken: rd.tempToken, tenants: rd.tenants }); setShowTenantSelection(true); setLoading(false); return; }
      let token, user;
      let decodedToken = null;
      if (rd.token && rd.tenant) {
        token = rd.token.access || rd.token;
        decodedToken = decodeJwt(token);
        user = normalizeAuthUser(
          { id: rd.tenant.id, name: rd.tenant.name, email: formData.email, role: rd.role, tenant_id: rd.tenant.id, tenant_name: rd.tenant.name, pharmacyType: rd.tenant.pharmacyType },
          { ...decodedToken, ...rd.tenant, ...rd.user }
        );
      }
      else if (rd.data?.token) {
        token = rd.data.token.access || rd.data.token;
        decodedToken = decodeJwt(token);
        user = normalizeAuthUser(
          { id: rd.data.tenant?.id, name: rd.data.tenant?.name, email: formData.email, role: rd.data.role, tenant_id: rd.data.tenant?.id, tenant_name: rd.data.tenant?.name, pharmacyType: rd.data.tenant?.pharmacyType },
          { ...decodedToken, ...rd.data?.tenant, ...rd.data?.user, ...rd.user }
        );
      }
      else if (rd.user && rd.token) {
        token = rd.token.access || rd.token;
        decodedToken = decodeJwt(token);
        user = normalizeAuthUser(rd.user, { ...decodedToken, ...rd });
      }
      else if (rd.token && rd.role) {
        const decoded = decodeJwt(typeof rd.token === 'string' ? rd.token : (rd.token.access || rd.token));
        user = normalizeAuthUser(
          { id: decoded?.user_id || decoded?.id, email: decoded?.email, role: rd.role, is_super_admin: decoded?.is_super_admin, must_change_password: decoded?.must_change_password },
          decoded
        );
        token = rd.token.access || rd.token;
      }
      else throw new Error('Invalid response structure');
      if (!user || !token) throw new Error('Authentication data incomplete');
      if (user.role?.toUpperCase() !== 'SUPER_ADMIN' && user.is_active === false) { setError('Your account is inactive. Please contact administrator.'); setLoading(false); return; }
      if (formData.rememberMe && !savedProfiles.some(p => p.email === user.email)) {
        const updated = [...savedProfiles, { id: user.id, name: user.name, email: user.email, role: user.role, avatar_color: generateAvatarColor(user.email), last_login: new Date().toISOString() }];
        setSavedProfiles(updated); localStorage.setItem('savedProfiles', JSON.stringify(updated));
      } else if (!formData.rememberMe) {
        const updated = savedProfiles.filter(p => p.email !== user.email);
        setSavedProfiles(updated); localStorage.setItem('savedProfiles', JSON.stringify(updated));
      }
      user = normalizeAuthUser(user, { ...decodedToken, ...rd?.tenant, ...rd?.data?.tenant, ...rd?.user, ...rd?.data?.user });
      user = applyCollaborativeRetailFlag(user, rd);
      await setAuth(token, user);
      if (formData.rememberMe) { localStorage.setItem('token', token); localStorage.setItem('remember_me', 'true'); } else { sessionStorage.setItem('token', token); localStorage.removeItem('remember_me'); }
      localStorage.setItem('user', JSON.stringify(user));
      if (user.tenant_id) localStorage.setItem('tenant_id', user.tenant_id);
      navigationInProgress.current = false;
      redirectBasedOnRole(user);
    } catch (err) {
      let msg = 'Login failed. Please check your credentials and try again.';
      if (err.response) {
        const rd = err.response.data;
        if (rd?.can_upgrade && rd?.is_active === false) { setUpgradeModal({ isOpen: true, tenantName: rd.tenant_name || 'Your Pharmacy', tenantId: rd.tenant_id || '' }); setLoading(false); return; }
        if (err.response.status === 401) msg = 'Invalid email or password. Please try again.';
        else if (err.response.status === 403) msg = rd?.error || 'Your account is inactive. Please contact administrator.';
        else msg = rd?.message || rd?.error || `Server error (${err.response.status})`;
      } else if (err.request) { msg = 'No response from server. Please check your internet connection.'; }
      else if (err.message?.includes('Network Error')) { msg = 'Network error. Please check your connection.'; }
      else if (err.message) { msg = err.message; }
      setError(msg);
      logout(); localStorage.removeItem('token'); sessionStorage.removeItem('token'); localStorage.removeItem('user');
    } finally { setLoading(false); }
  };

  const handleTenantSelect = async (tenant) => {
    if (loading) return;
    if (!selectedTenant || selectedTenant.id !== tenant.id) { setSelectedTenant(tenant); return; }
    setLoading(true); setError('');
    try {
      const tempToken = tenantSelectionData.tempToken?.access;
      if (!tempToken) throw new Error('No temporary token available. Please log in again.');
      const response = await authService.confirmTenantSelection(tenantSelectionData.email, tenant.id, tempToken);
      const rd = response?.data || response;
      if (rd.status === 'CHOOSE_TENANT') throw new Error('Tenant selection failed. Please try logging in again.');
      let token, user;
      let decodedToken = null;
      if (rd.data?.token && rd.data?.tenant) {
        token = rd.data.token.access || rd.data.token;
        decodedToken = decodeJwt(token);
        user = normalizeAuthUser(
          { id: rd.data.tenant.id, name: rd.data.tenant.name, email: tenantSelectionData.email, role: rd.data.role, tenant_id: rd.data.tenant.id, tenant_name: rd.data.tenant.name, pharmacyType: rd.data.tenant.pharmacyType },
          { ...decodedToken, ...rd.data?.tenant, ...rd.data?.user, ...tenant }
        );
      }
      else if (rd.token && rd.tenant) {
        token = rd.token.access || rd.token;
        decodedToken = decodeJwt(token);
        user = normalizeAuthUser(
          { id: rd.tenant.id, name: rd.tenant.name, email: tenantSelectionData.email, role: rd.role, tenant_id: rd.tenant.id, tenant_name: rd.tenant.name, pharmacyType: rd.tenant.pharmacyType },
          { ...decodedToken, ...rd.tenant, ...rd.user, ...tenant }
        );
      }
      else if (rd.token && rd.user) {
        token = rd.token.access || rd.token;
        decodedToken = decodeJwt(token);
        user = normalizeAuthUser(rd.user, { ...decodedToken, ...tenant });
      }
      else if (rd.token && rd.role) {
        token = rd.token.access || rd.token;
        const decoded = decodeJwt(token);
        decodedToken = decoded;
        user = normalizeAuthUser(
          { id: tenant.id, name: tenant.name, email: tenantSelectionData.email, role: rd.role || tenant.role, tenant_id: tenant.id, tenant_name: tenant.name, pharmacyType: tenant.pharmacyType },
          { ...tenant, ...decoded }
        );
      }
      else throw new Error('Invalid response from server.');
      if (!user || !token) throw new Error('Failed to extract user or token from response');
      if (formData.rememberMe && !savedProfiles.some(p => p.email === user.email)) {
        const updated = [...savedProfiles, { id: user.id, name: user.name, email: user.email, role: user.role, avatar_color: generateAvatarColor(user.email), last_login: new Date().toISOString() }];
        setSavedProfiles(updated); localStorage.setItem('savedProfiles', JSON.stringify(updated));
      }
      user = normalizeAuthUser(user, { ...decodedToken, ...tenant, ...rd?.tenant, ...rd?.data?.tenant, ...rd?.user, ...rd?.data?.user });
      user = applyCollaborativeRetailFlag(user, rd);
      await setAuth(token, user);
      if (formData.rememberMe) { localStorage.setItem('token', token); localStorage.setItem('user', JSON.stringify(user)); localStorage.setItem('remember_me', 'true'); } else { sessionStorage.setItem('token', token); localStorage.setItem('user', JSON.stringify(user)); localStorage.removeItem('remember_me'); }
      if (user.tenant_id) localStorage.setItem('tenant_id', user.tenant_id);
      setShowTenantSelection(false); setTenantSelectionData(null); setSelectedTenant(null);
      navigationInProgress.current = false;
      redirectBasedOnRole(user);
    } catch (err) {
      let msg = 'Failed to select tenant. Please try again.';
      if (err.response?.data?.message) msg = err.response.data.message;
      else if (err.response?.data?.error) msg = err.response.data.error;
      else if (err.message) msg = err.message;
      setError(msg);
      setShowTenantSelection(false); setTenantSelectionData(null); setSelectedTenant(null);
    } finally { setLoading(false); }
  };

  /* ── loading screen ───────────────────── */
  if (isCheckingAuth) return (
    <div className="min-h-screen flex items-center justify-center bg-[#0B1612]">
      <div className="text-center space-y-5">
        <div className="relative w-16 h-16 mx-auto">
          <div className="absolute inset-0 rounded-full border-4 border-emerald-500/20 border-t-emerald-400 animate-spin" />
          <div className="absolute inset-0 flex items-center justify-center">
            <Pill className="w-6 h-6 text-emerald-400" />
          </div>
        </div>
        <div>
          <p className="text-white font-semibold text-base">Checking session…</p>
          <p className="text-slate-500 text-sm mt-1">Please wait a moment</p>
        </div>
      </div>
    </div>
  );

  /* ── view helpers ─────────────────────── */
  const isProfileView   = showProfiles && !selectedProfile;
  const isTenantView    = showTenantSelection && !!tenantSelectionData;
  const isPharmacyView  = showPharmacySelection;

  const cardTitle = isTenantView ? 'Select Pharmacy'
    : isPharmacyView ? 'Select Location'
    : isProfileView  ? 'Welcome back'
    : selectedProfile ? `Hi, ${selectedProfile.name.split(' ')[0]}`
    : 'Welcome back';

  const cardDesc = isTenantView ? 'Choose a pharmacy to access your dashboard'
    : isPharmacyView ? 'You have access to multiple locations'
    : isProfileView  ? 'Select a saved profile or use a different account'
    : selectedProfile ? 'Enter your password to continue'
    : 'Sign in to access your dashboard';

  const showBack = isPharmacyView || isTenantView || !!selectedProfile || isProfileView;
  const onBack   = isTenantView   ? () => { setShowTenantSelection(false); setTenantSelectionData(null); setSelectedTenant(null); }
    : selectedProfile ? handleBackToProfiles
    : isProfileView   ? () => setShowProfiles(false)
    : () => { setShowPharmacySelection(false); setPharmacies([]); setFormData(p => ({ ...p, pharmacyId: '' })); };

  const handleUpgradeModalClose = () => {
    setUpgradeModal({ isOpen: false, tenantName: '', tenantId: '' });

    try {
      const sessionAuth = sessionStorage.getItem('auth-data');
      const storedUser = sessionAuth
        ? JSON.parse(sessionAuth)?.user
        : JSON.parse(localStorage.getItem('user') || 'null');

      if (storedUser?.role) {
        redirectBasedOnRole(storedUser);
        return;
      }
    } catch (closeError) {
      console.error('Failed to resolve dashboard redirect after closing upgrade modal:', closeError);
    }

    navigate('/login', { replace: true });
  };

  /* ── render ───────────────────────────── */
  return (
    <>
      <UpgradeModal
        isOpen={upgradeModal.isOpen}
        onClose={handleUpgradeModalClose}
        tenantName={upgradeModal.tenantName}
        tenantId={upgradeModal.tenantId}
        closeText="Go to Dashboard"
      />

      <div className="min-h-screen flex">
        <BrandPanel />

        {/* ── Right panel with background image ────────────────── */}
        <div className="flex-1 flex items-center justify-center px-5 py-12 relative overflow-hidden"
          style={{
            backgroundImage: `url(https://img.freepik.com/free-vector/hexagon-shapes-green-background_53876-99559.jpg?semt=ais_hybrid&w=740&q=80`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat'
          }}
        >
          {/* Dark overlay for better contrast */}
          <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px]" />
          
          {/* subtle glow effect */}
          <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/20 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-96 h-96 bg-teal-500/20 rounded-full blur-3xl pointer-events-none" />

          <div className="w-full max-w-[420px] relative z-10">
            {/* Card with glassmorphism effect */}
            <div className="bg-white/95 backdrop-blur-md rounded-3xl shadow-2xl overflow-hidden ring-1 ring-white/50">
              {/* gradient stripe */}
              <div className="h-1 bg-gradient-to-r from-emerald-400 via-teal-400 to-emerald-300" />

              <div className="p-8 sm:p-9">
                {/* Header row */}
                <div className="flex items-center gap-3 mb-7">
                  {showBack && (
                    <button
                      onClick={onBack}
                      disabled={loading}
                      className="w-9 h-9 rounded-lg flex items-center justify-center bg-white/80 hover:bg-white transition-colors disabled:opacity-40 flex-shrink-0 shadow-sm"
                    >
                      <ChevronLeft className="w-4 h-4 text-slate-600" />
                    </button>
                  )}
                  <div className={showBack ? '' : 'w-full'}>
                    <div className="flex items-center gap-2">
                      {/* mobile logo */}
                      <div className="lg:hidden w-7 h-7 rounded-lg bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center flex-shrink-0 shadow-md">
                        <Pill className="w-3.5 h-3.5 text-white" />
                      </div>
                      <h2 className="text-xl font-bold text-slate-800 tracking-tight">{cardTitle}</h2>
                    </div>
                    <p className="text-sm text-slate-500 mt-0.5">{cardDesc}</p>
                  </div>
                </div>

                <div className="h-px bg-slate-200/50 mb-7" />

                <ErrorBanner message={error} />
                {error && <div className="mb-5" />}

                {/* ── Profile selection ────── */}
                {isProfileView && (
                  <div className="space-y-3">
                    {savedProfiles.map((profile) => (
                      <button
                        key={profile.email}
                        onClick={() => !loading && handleProfileSelect(profile)}
                        disabled={loading}
                        className="w-full flex items-center gap-3.5 p-4 rounded-lg border border-slate-200 bg-white/80 backdrop-blur-sm hover:border-emerald-300 hover:bg-emerald-50/80 transition-all group disabled:opacity-50 text-left"
                      >
                        <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${profile.avatar_color} flex items-center justify-center text-white text-sm font-bold flex-shrink-0`}>
                          {profile.name.charAt(0).toUpperCase()}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-slate-800 text-sm">{profile.name}</span>
                            <RoleBadge role={profile.role} />
                          </div>
                          <p className="text-xs text-slate-500 truncate mt-0.5">{profile.email}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={(e) => !loading && handleRemoveProfile(profile.email, e)}
                            disabled={loading}
                            className="opacity-0 group-hover:opacity-100 transition-opacity w-7 h-7 rounded-lg bg-slate-100 hover:bg-red-50 hover:text-red-500 flex items-center justify-center text-slate-400 flex-shrink-0"
                          >
                            <LogOut className="w-3.5 h-3.5" />
                          </button>
                          <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-emerald-400 transition-colors flex-shrink-0" />
                        </div>
                      </button>
                    ))}
                    <button
                      onClick={() => !loading && setShowProfiles(false)}
                      disabled={loading}
                      className="w-full flex items-center justify-center gap-2 h-12 rounded-lg border-2 border-dashed border-slate-300 text-slate-500 hover:border-emerald-400 hover:text-emerald-600 hover:bg-emerald-50/80 text-sm font-medium transition-all disabled:opacity-40 bg-white/50 backdrop-blur-sm"
                    >
                      <Key className="w-3.5 h-3.5" />
                      Sign in with a different account
                    </button>
                  </div>
                )}

                {/* ── Login form ───────────── */}
                {!isProfileView && !isTenantView && (
                  <form onSubmit={handleSubmit} className="space-y-5">
                    {!isPharmacyView ? (
                      <>
                        {selectedProfile ? (
                          /* Selected profile banner */
                          <div className="flex items-center gap-3.5 p-4 rounded-lg bg-emerald-50/90 backdrop-blur-sm border border-emerald-100">
                            <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${selectedProfile.avatar_color} flex items-center justify-center text-white text-sm font-bold flex-shrink-0`}>
                              {selectedProfile.name.charAt(0).toUpperCase()}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="font-semibold text-slate-800 text-sm leading-tight">{selectedProfile.name}</p>
                              <p className="text-xs text-slate-500 truncate">{selectedProfile.email}</p>
                            </div>
                            <RoleBadge role={selectedProfile.role} />
                          </div>
                        ) : (
                          <FormInput
                            icon={Mail}
                            label="Email Address"
                            type="email"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            placeholder="name@pharmacy.com"
                            required
                            disabled={loading}
                            autoComplete="email"
                          />
                        )}

                        {/* Password field */}
                        <div className="space-y-1.5">
                          <label className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-600">
                            <Lock className="w-3.5 h-3.5 text-emerald-500" />
                            Password
                          </label>
                          <div className="relative">
                            <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-emerald-500 pointer-events-none" />
                            <input
                              type={showPassword ? 'text' : 'password'}
                              name="password"
                              value={formData.password}
                              onChange={handleChange}
                              placeholder="••••••••"
                              required
                              disabled={loading}
                              autoComplete="current-password"
                              className="w-full h-12 pl-10 pr-12 rounded-lg border border-slate-200 bg-white/80 backdrop-blur-sm text-slate-800 text-sm placeholder:text-slate-400 outline-none transition-all focus:bg-white focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100 disabled:opacity-50 disabled:cursor-not-allowed"
                            />
                            <button
                              type="button"
                              onClick={() => !loading && setShowPassword(!showPassword)}
                              disabled={loading}
                              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors disabled:opacity-40"
                            >
                              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                            </button>
                          </div>
                        </div>

                        {/* Remember + forgot */}
                        <div className="flex items-center justify-between">
                          <label className={`flex items-center gap-2.5 cursor-pointer ${loading || selectedProfile ? 'opacity-40 pointer-events-none' : ''}`}>
                            <div className="relative">
                              <input
                                type="checkbox"
                                name="rememberMe"
                                checked={formData.rememberMe}
                                onChange={handleChange}
                                disabled={loading || !!selectedProfile}
                                className="sr-only"
                              />
                              <div className={`w-5 h-5 rounded-md border-2 flex items-center justify-center transition-all ${formData.rememberMe ? 'bg-emerald-500 border-emerald-500' : 'bg-white border-slate-300'}`}>
                                {formData.rememberMe && (
                                  <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                                  </svg>
                                )}
                              </div>
                            </div>
                            <span className="text-sm text-slate-600 select-none">Remember me</span>
                          </label>
                          <Link
                            to="/forgot-password"
                            onClick={(e) => loading && e.preventDefault()}
                            className={`text-sm font-semibold text-emerald-600 hover:text-emerald-700 transition-colors ${loading ? 'pointer-events-none opacity-40' : ''}`}
                          >
                            Forgot password?
                          </Link>
                        </div>

                        {selectedProfile && (
                          <button
                            type="button"
                            onClick={handleBackToProfiles}
                            disabled={loading}
                            className="w-full text-sm text-slate-500 hover:text-slate-700 transition-colors py-1 disabled:opacity-40"
                          >
                            ← Use a different account
                          </button>
                        )}
                      </>
                    ) : (
                      /* Pharmacy selector */
                      <div className="space-y-3">
                        <p className="text-sm text-slate-600 text-center mb-4">
                          You have access to multiple pharmacies. Select one to continue.
                        </p>
                        {pharmacies.map((pharmacy) => (
                          <button
                            key={pharmacy.id}
                            type="button"
                            onClick={() => setFormData(p => ({ ...p, pharmacyId: pharmacy.id }))}
                            className={`w-full flex items-center gap-3.5 p-4 rounded-lg border-2 transition-all text-left ${
                              formData.pharmacyId === pharmacy.id
                                ? 'border-emerald-400 bg-emerald-50/90 backdrop-blur-sm ring-2 ring-emerald-100'
                                : 'border-slate-200 bg-white/80 backdrop-blur-sm hover:border-emerald-200 hover:bg-emerald-50/70'
                            }`}
                          >
                            <div className="w-9 h-9 rounded-lg bg-emerald-100 flex items-center justify-center flex-shrink-0">
                              <Building className="w-4 h-4 text-emerald-600" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="font-semibold text-slate-800 text-sm leading-tight">{pharmacy.name}</p>
                              {pharmacy.address && <p className="text-xs text-slate-500 truncate mt-0.5">{pharmacy.address}</p>}
                            </div>
                            <div className="flex items-center gap-2 flex-shrink-0">
                              <RoleBadge role={pharmacy.role} />
                              {formData.pharmacyId === pharmacy.id && <CheckCircle2 className="w-5 h-5 text-emerald-500" />}
                            </div>
                          </button>
                        ))}
                      </div>
                    )}

                    {/* Submit */}
                    <button
                      type="submit"
                      disabled={loading || (isPharmacyView && !formData.pharmacyId)}
                      className="w-full h-12 rounded-lg bg-emerald-500 hover:bg-emerald-700 text-white text-sm font-semibold shadow-sm shadow-emerald-500/30 hover:shadow-emerald-500/40 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 group mt-1"
                    >
                      {loading ? (
                        <>
                          <div className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                          {isPharmacyView ? 'Accessing…' : 'Signing in…'}
                        </>
                      ) : (
                        <>
                          {isPharmacyView ? 'Continue to Dashboard' : 'Sign In'}
                          <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                        </>
                      )}
                    </button>

                    {/* Register link */}
                    {!isPharmacyView && !selectedProfile && (
                      <div className="pt-4 border-t border-slate-200/50 text-center">
                        <p className="text-sm text-slate-500">
                          Don't have an account?{' '}
                          <Link to="/register" className="font-semibold text-emerald-600 hover:text-emerald-700 transition-colors">
                            Get started
                          </Link>
                        </p>
                      </div>
                    )}
                  </form>
                )}

                {/* ── Tenant selection ─────── */}
                {isTenantView && (
                  <div className="space-y-3">
                    <ErrorBanner message={error} />
                    {tenantSelectionData.tenants.map((tenant) => {
                      const isSelected = selectedTenant?.id === tenant.id;
                      return (
                        <button
                          key={tenant.id}
                          onClick={() => handleTenantSelect(tenant)}
                          disabled={loading}
                          className={`w-full flex items-center gap-3.5 p-4 rounded-lg border-2 transition-all text-left disabled:opacity-50 ${
                            isSelected
                              ? 'border-emerald-400 bg-emerald-50/90 backdrop-blur-sm ring-2 ring-emerald-100'
                              : 'border-slate-200 bg-white/80 backdrop-blur-sm hover:border-emerald-200 hover:bg-emerald-50/70'
                          }`}
                        >
                          <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${isSelected ? 'bg-emerald-500' : 'bg-emerald-100'}`}>
                            <Building className={`w-5 h-5 ${isSelected ? 'text-white' : 'text-emerald-600'}`} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-semibold text-slate-800 text-sm leading-tight">{tenant.name}</p>
                            <p className="text-xs text-slate-500 mt-0.5">
                              Role: <span className="font-medium text-emerald-600">{getRoleMeta(tenant.role).label}</span>
                            </p>
                          </div>
                          {isSelected && <CheckCircle2 className="w-5 h-5 text-emerald-500 flex-shrink-0" />}
                        </button>
                      );
                    })}

                    {selectedTenant && (
                      <button
                        type="button"
                        onClick={() => handleTenantSelect(selectedTenant)}
                        disabled={loading}
                        className="w-full h-12 rounded-lg bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white text-sm font-semibold shadow-lg shadow-emerald-500/30 transition-all disabled:opacity-50 flex items-center justify-center gap-2 group mt-2"
                      >
                        {loading ? (
                          <><div className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />Accessing Dashboard…</>
                        ) : (
                          <>Continue to Dashboard <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" /></>
                        )}
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Trust bar below card */}
            {!isProfileView && !isTenantView && !isPharmacyView && !selectedProfile && (
              <div className="mt-6 flex items-center justify-center gap-4 bg-black/20 backdrop-blur-sm rounded-full py-2 px-4">
                {['HIPAA', 'GDPR Ready', '256-bit SSL'].map((t, i) => (
                  <div key={t} className="flex items-center gap-1.5">
                    {i > 0 && <span className="w-px h-3 bg-white/30 mr-2" />}
                    <Shield className="w-3 h-3 text-emerald-300" />
                    <span className="text-xs text-white/80">{t}</span>
                  </div>
                ))}
              </div>
            )}

            {/* Mobile & Desktop App Download Section */}
            {/* <div className="mt-6">
              <div className="bg-white/90 backdrop-blur-sm rounded-xl p-4 shadow-lg border border-white/50">
                <div className="flex items-center gap-2 mb-3">
                  <Download className="w-4 h-4 text-emerald-600" />
                  <span className="text-xs font-semibold text-slate-700 uppercase tracking-wider">Get the App</span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <a
                    href="https://apps.apple.com/app/your-pharmalinkr-app-id"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 transition-colors group"
                  >
                    <Smartphone className="w-4 h-4 text-white/80 group-hover:text-white" />
                    <span className="text-xs font-medium text-white/90">iOS App</span>
                  </a>
                  <a
                    href="https://play.google.com/store/apps/details?id=com.pharmalinkr.app"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 transition-colors group"
                  >
                    <Smartphone className="w-4 h-4 text-white/80 group-hover:text-white" />
                    <span className="text-xs font-medium text-white/90">Android</span>
                  </a>
                  <a
                    href="https://downloads.pharmalinkr.com/desktop/setup.exe"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 transition-colors group col-span-2"
                  >
                    <Monitor className="w-4 h-4 text-white/80 group-hover:text-white" />
                    <span className="text-xs font-medium text-white/90">Download for Windows</span>
                  </a>
                </div>
                <p className="text-xs text-slate-500 text-center mt-3">
                  Available on iOS, Android, and Windows
                </p>
              </div>
            </div> */}

            <p className="text-center text-xs text-white/70 mt-5">
              Trusted by <span className="font-semibold text-white">500+</span> pharmacies across Africa
            </p>
          </div>
        </div>
      </div>
    </>
  );
};