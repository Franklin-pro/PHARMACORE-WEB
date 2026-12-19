// src/pages/Register.jsx
// Redesigned to match Login page "Hello, Friend!" style
// Same layout, colors, and UI consistency

import { useState, useEffect, useRef } from "react";
import { useNavigate, Link } from "react-router-dom";
import { authService } from "../services/auth.service";
import { countryService } from "../services/country.service";
import useAuthStore from "../store/auth.store";
import {
  Building,
  User,
  Mail,
  Phone,
  MapPin,
  Shield,
  FileText,
  Lock,
  Eye,
  EyeOff,
  CheckCircle2,
  Pill,
  Globe,
  ArrowLeft,
  ArrowRight,
  Loader2,
  Store,
  Package,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  AlertCircle,
  Facebook,
  Chrome,
  Linkedin,
} from "lucide-react";
import { toast } from "sonner";

/* ─── constants ──────────────────────────────────────────── */
const BUSINESS_TYPES = [
  {
    value: "RETAIL",
    label: "Retail pharmacy",
    icon: Store,
    desc: "Serves walk-in patients directly",
  },
  {
    value: "WHOLESALE",
    label: "Wholesale pharmacy",
    icon: Package,
    desc: "Distributes to other pharmacies",
  },
];

const STEPS = [
  { number: 1, title: "Pharmacy" },
  { number: 2, title: "Owner" },
  { number: 3, title: "Security" },
];

/* ─── Social Login Buttons ────────────────────────────────── */
function SocialButton({ icon: Icon, label, onClick, color }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-10 h-10 rounded-full border border-slate-200 flex items-center justify-center text-slate-600 hover:border-${color}-400 hover:text-${color}-500 hover:bg-${color}-50 transition-all duration-200 group`}
      title={label}
    >
      <Icon className="w-4 h-4 group-hover:scale-110 transition-transform" />
    </button>
  );
}

/* ─── step progress bar ──────────────────────────────────── */
function StepBar({ current }) {
  return (
    <div className="flex items-center mb-6">
      {STEPS.map((step, i) => {
        const done = current > step.number;
        const active = current === step.number;
        return (
          <div
            key={step.number}
            className="flex items-center flex-1 last:flex-none"
          >
            <div className="flex flex-col items-center gap-1">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold border-2 transition-all duration-300 ${
                  done
                    ? "bg-[#2ba044] border-[#2ba044] text-white shadow-sm"
                    : active
                      ? "bg-white border-[#2ba044] text-[#2ba044] shadow-md ring-4 ring-[#2ba044]/10"
                      : "bg-white border-slate-200 text-slate-400"
                }`}
              >
                {done ? <CheckCircle2 className="w-3.5 h-3.5" /> : step.number}
              </div>
              <span
                className={`text-[10px] font-semibold ${
                  active
                    ? "text-[#2ba044]"
                    : done
                      ? "text-[#2ba044]"
                      : "text-slate-400"
                }`}
              >
                {step.title}
              </span>
            </div>
            {i < STEPS.length - 1 && (
              <div
                className={`flex-1 h-0.5 mx-2 mb-5 rounded-full transition-all duration-300 ${
                  done ? "bg-[#2ba044]" : "bg-slate-200"
                }`}
              />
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
  const score = checks.filter(Boolean).length;
  const colors = ["bg-red-400", "bg-amber-400", "bg-blue-400", "bg-[#2ba044]"];
  const texts = ["Weak", "Fair", "Good", "Strong"];
  return (
    <div className="mt-2 space-y-1">
      <div className="flex gap-1">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className={`h-1 flex-1 rounded-full transition-all duration-300 ${i < score ? colors[score - 1] : "bg-slate-200"}`}
          />
        ))}
      </div>
      <p
        className={`text-[10px] font-medium ${score > 0 ? `text-${colors[score - 1].replace("bg-", "")}` : "text-slate-400"}`}
      >
        {score > 0 ? texts[score - 1] : ""}
      </p>
    </div>
  );
}

function ErrorBanner({ message }) {
  if (!message) return null;
  return (
    <div className="flex items-start gap-2.5 bg-red-50 border border-red-100 rounded-xl px-4 py-3 mb-5 animate-in fade-in duration-150">
      <AlertCircle className="w-4 h-4 text-red-500 mt-0.5 flex-shrink-0" />
      <p className="text-xs text-red-700 leading-snug">{message}</p>
    </div>
  );
}

function WelcomePanel() {
  return (
    <div className="hidden lg:flex lg:w-[48%] xl:w-[45%] relative bg-gradient-to-br from-[#2ba044] to-[#2B7A78] flex-col justify-center items-center px-16 overflow-hidden">
      <div className="absolute top-0 right-0 w-[400px] h-[400px] rounded-full bg-white/5 -translate-y-1/2 translate-x-1/4" />
      <div className="absolute bottom-0 left-0 w-[300px] h-[300px] rounded-full bg-white/5 translate-y-1/2 -translate-x-1/4" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-white/[0.03]" />

      <div className="absolute top-0 right-0 w-0 h-0 border-l-[200px] border-l-transparent border-t-[200px] border-t-[#FF6B6B]/20" />
      <div className="absolute bottom-0 left-0 w-0 h-0 border-r-[150px] border-r-transparent border-b-[150px] border-b-[#FFE66D]/20" />

      <div className="relative z-10 text-center max-w-sm">
        <h2 className="text-4xl xl:text-4xl font-bold text-white mb-4 tracking-tight">
          Start your digital ,
        </h2>
        <h2 className="text-2xl xl:text-3xl font-bold text-black mb-4 tracking-tight">
          {" "}
          pharmacy journey today.
        </h2>
        <p className="text-white/80 text-base leading-relaxed mb-10">
          Streamline your pharmacy operations with a modern platform built for
          efficiency, growth, and reliability. Get started in minutes.
        </p>

        <Link
          to="/login"
          className="inline-flex items-center justify-center px-10 py-3.5 rounded-full border-2 border-white text-white font-semibold text-sm hover:bg-white hover:text-[#2ba044] transition-all duration-300 group"
        >
          SIGN IN
          <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
        </Link>
      </div>

      <div className="absolute top-20 left-20 w-3 h-3 rounded-full bg-white/20 animate-pulse" />
      <div className="absolute bottom-32 right-24 w-2 h-2 rounded-full bg-white/30 animate-pulse delay-300" />
      <div className="absolute top-40 right-16 w-4 h-4 rounded-full bg-white/10 animate-pulse delay-700" />
    </div>
  );
}

function SuccessScreen() {
  return (
    <div className="text-center py-10 px-4">
      <div className="relative w-16 h-16 mx-auto mb-5">
        <div className="absolute inset-0 rounded-full bg-[#2ba044]/20 animate-ping opacity-30" />
        <div className="relative w-16 h-16 rounded-full bg-gradient-to-br from-[#2ba044] to-[#2B7A78] flex items-center justify-center shadow-lg shadow-[#2ba044]/30">
          <CheckCircle2 className="w-7 h-7 text-white" />
        </div>
      </div>
      <h3 className="text-xl font-bold text-slate-800 tracking-tight mb-2">
        You're all set!
      </h3>
      <p className="text-sm text-slate-500 leading-relaxed max-w-xs mx-auto mb-6">
        Your pharmacy account has been created. Redirecting you to your
        dashboard…
      </p>
      <div className="flex items-center justify-center gap-1.5">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="w-2 h-2 rounded-full bg-[#2ba044]"
            style={{
              animation: `bounce 0.9s ease-in-out ${i * 0.15}s infinite`,
            }}
          />
        ))}
      </div>
      <style>{`@keyframes bounce { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-6px)} }`}</style>
    </div>
  );
}
export const Register = () => {
  const { setAuth } = useAuthStore();
  const navigate = useNavigate();

  const [currentStep, setCurrentStep] = useState(1);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  /* countries */
  const [countries, setCountries] = useState([]);
  const [filteredCountries, setFilteredCountries] = useState([]);
  const [loadingCountries, setLoadingCountries] = useState(true);
  const [countrySearch, setCountrySearch] = useState("");
  const [countryOpen, setCountryOpen] = useState(false);
  const [typeOpen, setTypeOpen] = useState(false);

  const countryRef = useRef(null);
  const typeRef = useRef(null);
  const hasSetDefaultCountry = useRef(false);

  const [formData, setFormData] = useState({
    /* step 1 */
    tenantName: "",
    tenantEmail: "",
    countryCode: "RW",
    country: "",
    tenantPhone: "",
    pharmacyType: "RETAIL",
    /* step 2 */
    address: "",
    licenseNumber: "",
    currency: "RWF",
    ownerName: "",
    ownerEmail: "",
    /* step 3 */
    password: "",
    confirmPassword: "",
  });

  /* ── close dropdowns on outside click ── */
  useEffect(() => {
    const handler = (e) => {
      if (countryRef.current && !countryRef.current.contains(e.target))
        setCountryOpen(false);
      if (typeRef.current && !typeRef.current.contains(e.target))
        setTypeOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  /* ── filter countries ── */
  useEffect(() => {
    if (!countries.length) return;
    if (!countrySearch.trim()) {
      setFilteredCountries(countries);
      return;
    }
    const q = countrySearch.toLowerCase();
    setFilteredCountries(
      countries.filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.code.toLowerCase().includes(q) ||
          c.isoCode.toLowerCase().includes(q),
      ),
    );
  }, [countries, countrySearch]);

  // Update the countries loading useEffect in Register.jsx:

  /* ── load countries ── */
  useEffect(() => {
    let mounted = true;
    let retryCount = 0;
    const maxRetries = 2;

    const loadCountries = async () => {
      setLoadingCountries(true);
      try {
        const list = await countryService.getCountries();
        if (!mounted) return;

        if (list && list.length > 0) {
          setCountries(list);

          // Try to detect and set default country
          if (!hasSetDefaultCountry.current) {
            try {
              const detectedCode = await countryService.detectUserCountry();
              const country = countryService.findCountryByIsoCode(
                detectedCode,
                list,
              );
              if (country && mounted) {
                setFormData((p) => ({
                  ...p,
                  countryCode: country.isoCode,
                  country: country.name,
                  currency: country.currency,
                }));
                toast.success(`Country set to ${country.name}`, {
                  duration: 2000,
                });
                hasSetDefaultCountry.current = true;
              } else if (mounted && list.length > 0) {
                // If detected country not found, just use first country as default
                const firstCountry = list[0];
                setFormData((p) => ({
                  ...p,
                  countryCode: firstCountry.isoCode,
                  country: firstCountry.name,
                  currency: firstCountry.currency,
                }));
                toast.info(`Please select your country`, { duration: 2000 });
                hasSetDefaultCountry.current = true;
              }
            } catch (detectError) {
              console.warn("Country detection failed:", detectError);
              if (mounted && list.length > 0) {
                // Use first country as fallback instead of default static data
                const firstCountry = list[0];
                setFormData((p) => ({
                  ...p,
                  countryCode: firstCountry.isoCode,
                  country: firstCountry.name,
                  currency: firstCountry.currency,
                }));
                toast.info(`Please select your country`, { duration: 2000 });
                hasSetDefaultCountry.current = true;
              }
            }
          }
        } else {
          throw new Error("No countries received from API");
        }
      } catch (err) {
        console.error("Failed to load countries:", err);

        if (!mounted) return;

        if (retryCount < maxRetries) {
          retryCount++;
          toast.error(
            `Failed to load countries. Retrying... (${retryCount}/${maxRetries})`,
          );
          setTimeout(loadCountries, 2000);
        } else {
          toast.error(
            "Unable to load countries. Please check your internet connection and refresh the page.",
          );
          setError(
            "Failed to load country data. Please check your connection and try again.",
          );
        }
      } finally {
        if (mounted) setLoadingCountries(false);
      }
    };

    loadCountries();

    return () => {
      mounted = false;
    };
  }, []);

  const activeCountry = countries.find(
    (c) => c.isoCode === formData.countryCode,
  );
  const activeType = BUSINESS_TYPES.find(
    (b) => b.value === formData.pharmacyType,
  );

  /* ── field change ── */
  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === "tenantPhone") {
      const n = value.replace(/\D/g, "");
      let fmt = n;
      if (n.length > 6)
        fmt = `${n.slice(0, 3)} ${n.slice(3, 6)} ${n.slice(6, 10)}`;
      else if (n.length > 3) fmt = `${n.slice(0, 3)} ${n.slice(3)}`;
      setFormData((p) => ({ ...p, tenantPhone: fmt }));
    } else {
      setFormData((p) => ({ ...p, [name]: value }));
    }
    if (error) setError("");
  };

  const selectCountry = (country) => {
    setFormData((p) => ({
      ...p,
      countryCode: country.isoCode,
      country: country.name,
      currency: country.currency,
    }));
    setCountryOpen(false);
    setCountrySearch("");
  };

  const selectType = (type) => {
    setFormData((p) => ({ ...p, pharmacyType: type.value }));
    setTypeOpen(false);
  };

  /* ── step validators ── */
  const validateStep1 = () => {
    if (!formData.tenantName.trim()) {
      setError("Please enter the pharmacy name.");
      return false;
    }
    if (!formData.tenantEmail.includes("@")) {
      setError("Please enter a valid pharmacy email.");
      return false;
    }
    if (!formData.countryCode) {
      setError("Please select a country.");
      return false;
    }
    if (formData.tenantPhone.replace(/\D/g, "").length < 7) {
      setError("Please enter a valid phone number (at least 7 digits).");
      return false;
    }
    return true;
  };

  const validateStep2 = () => {
    const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.ownerName.trim()) {
      setError("Please enter the owner name.");
      return false;
    }
    if (!emailRe.test(formData.ownerEmail)) {
      setError("Please enter a valid owner email.");
      return false;
    }
    if (!formData.address.trim()) {
      setError("Please enter the pharmacy address.");
      return false;
    }
    if (!formData.licenseNumber.trim()) {
      setError("Please enter the license number.");
      return false;
    }
    return true;
  };

  const handleNextStep = () => {
    if (currentStep === 1 && !validateStep1()) return;
    if (currentStep === 2 && !validateStep2()) return;
    setError("");
    setCurrentStep((s) => s + 1);
  };

  const handleBack = () => {
    setError("");
    setCurrentStep((s) => s - 1);
  };

  /* ── submit ── */
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (formData.password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      const payload = {
        tenantName: formData.tenantName,
        tenantEmail: formData.tenantEmail,
        tenantPhone: formData.tenantPhone.replace(/\D/g, ""),
        address: formData.address,
        country: formData.country,
        licenseNumber: formData.licenseNumber,
        currency: formData.currency,
        pharmacyType: formData.pharmacyType,
        ownerName: formData.ownerName,
        ownerEmail: formData.ownerEmail,
        password: formData.password,
        confirmPassword: formData.confirmPassword,
      };
      const response = await authService.register(payload);
      const rd = response?.data || response;
      let token, user;
      if (rd.data?.token) {
        token = rd.data.token.access || rd.data.token;
        user = rd.data.user;
        if (rd.data.tenant)
          localStorage.setItem("tenant", JSON.stringify(rd.data.tenant));
      } else if (rd.token && rd.user) {
        token = rd.token.access || rd.token;
        user = rd.user;
        if (rd.tenant)
          localStorage.setItem("tenant", JSON.stringify(rd.tenant));
      }
      if (token && user) setAuth(token, user);
      setSuccess(true);
      setTimeout(() => navigate("/dashboard"), 2000);
    } catch (err) {
      setError(
        err.response?.data?.error ||
          err.response?.data?.message ||
          err.message ||
          "Registration failed. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  const currentStepTitle =
    currentStep === 1
      ? "Pharmacy details"
      : currentStep === 2
        ? "Owner & location"
        : "Secure your account";

  const currentStepSubtitle =
    currentStep === 1
      ? "Step 1 of 3"
      : currentStep === 2
        ? "Step 2 of 3"
        : "Step 3 of 3";

  return (
    <div className="min-h-screen flex bg-[#F7F8FA]">
      {/* Left Panel — Form (matching Login layout) */}
      <div className="flex-1 flex flex-col justify-center items-center px-6 py-12 lg:px-16">
        <div className="w-full max-w-[460px]">
          {/* Logo */}
          <div
            onClick={() => navigate("/", { replace: true })}
            className="flex cursor-pointer items-center gap-2.5 mb-8"
          >
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-[#2ba044] to-[#2B7A78] flex items-center justify-center shadow-md">
              <Pill className="w-4 h-4 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-slate-800 leading-none tracking-tight">
                PharmaLinkr
              </h1>
              <p className="text-[10px] text-[#2ba044] tracking-widest uppercase font-semibold mt-0.5">
                Management System
              </p>
            </div>
          </div>

          {/* Card — glassmorphism style matching Login */}
          <div className="">
            <div className="py-7 sm:py-9">
              {success ? (
                <SuccessScreen />
              ) : (
                <>
                  {/* Header */}
                  <div className="text-center mb-6">
                    <h2 className="text-2xl font-bold text-slate-800 tracking-tight">
                      Create Account
                    </h2>
                    <p className="text-sm text-slate-500 mt-1">
                      {currentStepSubtitle} — {currentStepTitle}
                    </p>
                  </div>

                  <StepBar current={currentStep} />
                  <div className="h-px bg-slate-200/50 mb-6" />

                  {/* Social Login Buttons (only on step 1) */}
                  {/* {currentStep === 1 && (
                    <div className="flex items-center justify-center gap-4 mb-6">
                      <SocialButton icon={Facebook} label="Facebook" color="blue" onClick={() => {}} />
                      <SocialButton icon={Chrome} label="Google" color="red" onClick={() => {}} />
                      <SocialButton icon={Linkedin} label="LinkedIn" color="blue" onClick={() => {}} />
                    </div>
                  )} */}

                  {currentStep === 1 && (
                    <div className="relative flex items-center justify-center mb-6">
                      <div className="h-px flex-1 bg-slate-200" />
                      <span className="px-3 text-xs text-slate-400">
                        or use your email account
                      </span>
                      <div className="h-px flex-1 bg-slate-200" />
                    </div>
                  )}

                  <ErrorBanner message={error} />

                  <form onSubmit={handleSubmit}>
                    {/* STEP 1 — Pharmacy details */}
                    {currentStep === 1 && (
                      <div className="space-y-4">
                        {/* Pharmacy name */}
                        <div>
                          <label className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500 mb-1.5">
                            <Building className="w-3 h-3 text-[#2ba044]" />
                            Pharmacy name{" "}
                            <span className="text-[#2ba044]">*</span>
                          </label>
                          <div className="relative">
                            <Building className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                            <input
                              name="tenantName"
                              value={formData.tenantName}
                              onChange={handleChange}
                              placeholder="e.g. City Pharmacy"
                              className="w-full h-12 pl-11 pr-4 rounded-xl border border-slate-200 bg-white text-slate-800 text-sm placeholder:text-slate-400 outline-none transition-all focus:border-[#2ba044] focus:ring-2 focus:ring-[#2ba044]/10"
                            />
                          </div>
                        </div>

                        {/* Pharmacy email */}
                        <div>
                          <label className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500 mb-1.5">
                            <Mail className="w-3 h-3 text-[#2ba044]" />
                            Pharmacy email{" "}
                            <span className="text-[#2ba044]">*</span>
                          </label>
                          <div className="relative">
                            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                            <input
                              type="email"
                              name="tenantEmail"
                              value={formData.tenantEmail}
                              onChange={handleChange}
                              placeholder="contact@pharmacy.com"
                              className="w-full h-12 pl-11 pr-4 rounded-xl border border-slate-200 bg-white text-slate-800 text-sm placeholder:text-slate-400 outline-none transition-all focus:border-[#2ba044] focus:ring-2 focus:ring-[#2ba044]/10"
                            />
                          </div>
                        </div>

                        {/* Country and phone input group */}
                        <div>
                          <label
                            htmlFor="tenant-phone"
                            className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500"
                          >
                            <Phone className="h-3 w-3 text-[#2ba044]" />
                            Country &amp; phone number{" "}
                            <span className="text-[#2ba044]">*</span>
                          </label>
                          <div
                            ref={countryRef}
                            className="relative flex h-12 w-full rounded-xl border border-slate-200 bg-white transition-all focus-within:border-[#2ba044] focus-within:ring-2 focus-within:ring-[#2ba044]/10"
                          >
                            <button
                              type="button"
                              onClick={() => setCountryOpen((o) => !o)}
                              aria-label={
                                activeCountry
                                  ? `Select country and calling code. Current: ${activeCountry.name} ${activeCountry.code}`
                                  : "Select country and calling code"
                              }
                              aria-expanded={countryOpen}
                              aria-controls={countryOpen ? "country-options" : undefined}
                              className="flex h-full w-28 shrink-0 items-center gap-2 rounded-l-xl border-r border-slate-200 px-3 text-sm text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#2ba044]"
                            >
                              {loadingCountries ? (
                                <span className="flex items-center gap-2 text-xs text-slate-400">
                                  <Loader2 className="h-3 w-3 animate-spin" />
                                  Loading
                                </span>
                              ) : activeCountry ? (
                                <>
                                  <span className="text-base">{activeCountry.flag}</span>
                                  <span className="flex-1 truncate text-left">
                                    {activeCountry.code}
                                  </span>
                                </>
                              ) : (
                                <span className="text-slate-400">Select</span>
                              )}
                              <svg
                                className={`ml-auto h-3 w-3 shrink-0 text-slate-400 transition-transform ${countryOpen ? "rotate-180" : ""}`}
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                                aria-hidden="true"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M19 9l-7 7-7-7"
                                />
                              </svg>
                            </button>
                            <input
                              id="tenant-phone"
                              type="tel"
                              name="tenantPhone"
                              value={formData.tenantPhone}
                              onChange={handleChange}
                              autoComplete="tel-national"
                              inputMode="tel"
                              placeholder="788 123 456"
                              className="h-full min-w-0 flex-1 rounded-r-xl border-0 bg-transparent px-3 text-sm text-slate-800 outline-none placeholder:text-slate-400 focus:ring-0"
                            />
                            {countryOpen && (
                              <div
                                id="country-options"
                                className="absolute left-0 top-full z-50 mt-1 w-full overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl"
                              >
                                <div className="border-b border-slate-100 p-2">
                                  <input
                                    autoFocus
                                    value={countrySearch}
                                    onChange={(e) => setCountrySearch(e.target.value)}
                                    placeholder="Search countries..."
                                    aria-label="Search countries"
                                    className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs outline-none focus:border-[#2ba044]"
                                  />
                                </div>
                                <div className="max-h-48 overflow-y-auto">
                                  {filteredCountries.map((c) => (
                                    <button
                                      key={c.isoCode}
                                      type="button"
                                      onClick={() => selectCountry(c)}
                                      className={`flex w-full items-center gap-2 px-3 py-2 text-left text-xs transition-colors hover:bg-[#2ba044]/[0.06] ${
                                        formData.countryCode === c.isoCode
                                          ? "bg-[#2ba044]/[0.06] font-medium text-[#2ba044]"
                                          : "text-slate-700"
                                      }`}
                                    >
                                      <span>{c.flag}</span>
                                      <span className="flex-1 truncate">{c.name}</span>
                                      <span className="text-[10px] text-slate-400">{c.code}</span>
                                    </button>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Business type */}
                        <div>
                          <label className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500 mb-2">
                            <Store className="w-3 h-3 text-[#2ba044]" />
                            Business type{" "}
                            <span className="text-[#2ba044]">*</span>
                          </label>
                          <div className="grid grid-cols-2 gap-3">
                            {BUSINESS_TYPES.map((t) => {
                              const Icon = t.icon;
                              const selected =
                                formData.pharmacyType === t.value;
                              return (
                                <button
                                  key={t.value}
                                  type="button"
                                  onClick={() => selectType(t)}
                                  className={`relative flex flex-col items-start gap-1 p-3 rounded-xl border-2 text-left transition-all ${
                                    selected
                                      ? "border-[#2ba044] bg-[#2ba044]/[0.06]"
                                      : "border-slate-200 bg-white hover:border-[#2ba044]/30"
                                  }`}
                                >
                                  <Icon
                                    className={`w-4 h-4 ${selected ? "text-[#2ba044]" : "text-slate-400"}`}
                                  />
                                  <span
                                    className={`text-xs font-semibold ${selected ? "text-[#2B7A78]" : "text-slate-700"}`}
                                  >
                                    {t.label}
                                  </span>
                                  <span className="text-[10px] text-slate-500">
                                    {t.desc}
                                  </span>
                                  {selected && (
                                    <CheckCircle2 className="absolute top-2 right-2 w-3.5 h-3.5 text-[#2ba044]" />
                                  )}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={handleNextStep}
                          className="w-full h-12 rounded-lg bg-[#2ba044] hover:bg-[#038d3c] text-white text-sm font-semibold shadow-lg shadow-[#2ba044]/25 transition-all flex items-center justify-center gap-2 group mt-4"
                        >
                          Continue{" "}
                          <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                        </button>
                      </div>
                    )}

                    {/* STEP 2 — Owner & location */}
                    {currentStep === 2 && (
                      <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500 mb-1.5">
                              <User className="w-3 h-3 text-[#2ba044]" />
                              Owner name{" "}
                              <span className="text-[#2ba044]">*</span>
                            </label>
                            <div className="relative">
                              <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                              <input
                                name="ownerName"
                                value={formData.ownerName}
                                onChange={handleChange}
                                placeholder="Full name"
                                className="w-full h-12 pl-11 pr-4 rounded-xl border border-slate-200 bg-white text-slate-800 text-sm placeholder:text-slate-400 outline-none transition-all focus:border-[#2ba044] focus:ring-2 focus:ring-[#2ba044]/10"
                              />
                            </div>
                          </div>

                          <div>
                            <label className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500 mb-1.5">
                              <Mail className="w-3 h-3 text-[#2ba044]" />
                              Owner email{" "}
                              <span className="text-[#2ba044]">*</span>
                            </label>
                            <div className="relative">
                              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                              <input
                                type="email"
                                name="ownerEmail"
                                value={formData.ownerEmail}
                                onChange={handleChange}
                                placeholder="owner@email.com"
                                className="w-full h-12 pl-11 pr-4 rounded-xl border border-slate-200 bg-white text-slate-800 text-sm placeholder:text-slate-400 outline-none transition-all focus:border-[#2ba044] focus:ring-2 focus:ring-[#2ba044]/10"
                              />
                            </div>
                            <p className="text-[10px] text-slate-400 mt-1">
                              This will be your login email
                            </p>
                          </div>
                        </div>

                        <div>
                          <label className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500 mb-1.5">
                            <MapPin className="w-3 h-3 text-[#2ba044]" />
                            Address <span className="text-[#2ba044]">*</span>
                          </label>
                          <div className="relative">
                            <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                            <input
                              name="address"
                              value={formData.address}
                              onChange={handleChange}
                              placeholder="Street, City, Country"
                              className="w-full h-12 pl-11 pr-4 rounded-xl border border-slate-200 bg-white text-slate-800 text-sm placeholder:text-slate-400 outline-none transition-all focus:border-[#2ba044] focus:ring-2 focus:ring-[#2ba044]/10"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500 mb-1.5">
                              <FileText className="w-3 h-3 text-[#2ba044]" />
                              License number{" "}
                              <span className="text-[#2ba044]">*</span>
                            </label>
                            <div className="relative">
                              <FileText className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                              <input
                                name="licenseNumber"
                                value={formData.licenseNumber}
                                onChange={handleChange}
                                placeholder="License #"
                                className="w-full h-12 pl-11 pr-4 rounded-xl border border-slate-200 bg-white text-slate-800 text-sm placeholder:text-slate-400 outline-none transition-all focus:border-[#2ba044] focus:ring-2 focus:ring-[#2ba044]/10"
                              />
                            </div>
                          </div>

                          <div>
                            <label className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500 mb-1.5">
                              <Globe className="w-3 h-3 text-[#2ba044]" />
                              Currency
                            </label>
                            <div className="relative">
                              <Globe className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                              <input
                                value={
                                  activeCountry
                                    ? `${formData.currency} — ${activeCountry.name}`
                                    : formData.currency
                                }
                                disabled
                                className="w-full h-12 pl-11 pr-4 rounded-xl border border-slate-200 bg-slate-100 text-sm text-slate-500 cursor-default"
                              />
                            </div>
                          </div>
                        </div>

                        <div className="flex gap-3 pt-2">
                          <button
                            type="button"
                            onClick={handleBack}
                            className="h-12 px-6 rounded-lg border border-slate-200 bg-white text-slate-600 text-sm font-semibold hover:bg-slate-50 transition-all flex items-center gap-2"
                          >
                            <ArrowLeft className="w-4 h-4" /> Back
                          </button>
                          <button
                            type="button"
                            onClick={handleNextStep}
                            className="flex-1 h-12 rounded-lg bg-[#2ba044] hover:bg-[#038d3c] text-white text-sm font-semibold shadow-lg shadow-[#2ba044]/25 transition-all flex items-center justify-center gap-2 group"
                          >
                            Continue{" "}
                            <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                          </button>
                        </div>
                      </div>
                    )}

                    {/* STEP 3 — Security */}
                    {currentStep === 3 && (
                      <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500 mb-1.5">
                              <Lock className="w-3 h-3 text-[#2ba044]" />
                              Password <span className="text-[#2ba044]">*</span>
                            </label>
                            <div className="relative">
                              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                              <input
                                type={showPassword ? "text" : "password"}
                                name="password"
                                value={formData.password}
                                onChange={handleChange}
                                placeholder="Create a strong password"
                                className="w-full h-12 pl-11 pr-12 rounded-xl border border-slate-200 bg-white text-slate-800 text-sm placeholder:text-slate-400 outline-none transition-all focus:border-[#2ba044] focus:ring-2 focus:ring-[#2ba044]/10"
                              />
                              <button
                                type="button"
                                onClick={() => setShowPassword((s) => !s)}
                                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                              >
                                {showPassword ? (
                                  <EyeOff className="w-4 h-4" />
                                ) : (
                                  <Eye className="w-4 h-4" />
                                )}
                              </button>
                            </div>
                            <PasswordStrength password={formData.password} />
                          </div>

                          <div>
                            <label className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500 mb-1.5">
                              <Lock className="w-3 h-3 text-[#2ba044]" />
                              Confirm <span className="text-[#2ba044]">*</span>
                            </label>
                            <div className="relative">
                              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                              <input
                                type={showConfirm ? "text" : "password"}
                                name="confirmPassword"
                                value={formData.confirmPassword}
                                onChange={handleChange}
                                placeholder="Repeat password"
                                className={`w-full h-12 pl-11 pr-12 rounded-xl border bg-white text-slate-800 text-sm placeholder:text-slate-400 outline-none transition-all focus:ring-2 ${
                                  formData.confirmPassword &&
                                  formData.confirmPassword !== formData.password
                                    ? "border-red-300 focus:border-red-400 focus:ring-red-100"
                                    : formData.confirmPassword &&
                                        formData.confirmPassword ===
                                          formData.password
                                      ? "border-[#2ba044] focus:border-[#2ba044] focus:ring-[#2ba044]/10"
                                      : "border-slate-200 focus:border-[#2ba044] focus:ring-[#2ba044]/10"
                                }`}
                              />
                              <button
                                type="button"
                                onClick={() => setShowConfirm((s) => !s)}
                                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                              >
                                {showConfirm ? (
                                  <EyeOff className="w-4 h-4" />
                                ) : (
                                  <Eye className="w-4 h-4" />
                                )}
                              </button>
                              {formData.confirmPassword &&
                                formData.confirmPassword ===
                                  formData.password && (
                                  <CheckCircle2 className="absolute right-11 top-1/2 -translate-y-1/2 w-4 h-4 text-[#2ba044]" />
                                )}
                            </div>
                          </div>
                        </div>

                        {/* Terms */}
                        <div className="flex items-start gap-3 p-3 bg-slate-50 rounded-xl border border-slate-200">
                          <input
                            type="checkbox"
                            id="terms"
                            required
                            className="w-4 h-4 mt-0.5 rounded border-slate-300 text-[#2ba044] accent-[#2ba044] cursor-pointer flex-shrink-0"
                          />
                          <label
                            htmlFor="terms"
                            className="text-[11px] text-slate-600 leading-relaxed cursor-pointer"
                          >
                            I agree to the{" "}
                            <Link
                              to="/terms"
                              className="text-[#2ba044] font-semibold hover:underline"
                            >
                              Terms of Service
                            </Link>{" "}
                            and{" "}
                            <Link
                              to="/privacy"
                              className="text-[#2ba044] font-semibold hover:underline"
                            >
                              Privacy Policy
                            </Link>
                            .
                          </label>
                        </div>

                        <div className="flex gap-3 pt-2">
                          <button
                            type="button"
                            onClick={handleBack}
                            disabled={loading}
                            className="h-12 px-6 rounded-lg border border-slate-200 bg-white text-slate-600 text-sm font-semibold hover:bg-slate-50 transition-all flex items-center gap-2 disabled:opacity-40"
                          >
                            <ArrowLeft className="w-4 h-4" /> Back
                          </button>
                          <button
                            type="submit"
                            disabled={loading}
                            className="flex-1 h-12 rounded-lg bg-[#2ba044] hover:bg-[#038d3c] text-white text-sm font-semibold shadow-lg shadow-[#2ba044]/25 transition-all disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2 group"
                          >
                            {loading ? (
                              <>
                                <div className="w-4 h-4 rounded-lg border-2 border-white/30 border-t-white animate-spin" />
                                Creating account...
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

                  <div className="pt-5">
                    if you already have an account,{" "}
                    <Link
                      to="/login"
                      className="text-[#2ba044] hover:underline"
                    >
                      Sign In
                    </Link>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      <WelcomePanel />
    </div>
  );
};
