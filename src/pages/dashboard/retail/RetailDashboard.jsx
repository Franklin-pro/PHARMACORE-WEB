import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card';
import { retailsService } from '../../../services/retails.service';
import {
  Package,
  DollarSign,
  AlertTriangle,
  TrendingUp,
  CreditCard,
  Calendar,
  Store,
  CircleDollarSign,
  BarChart3,
  PieChart as PieChartIcon,
  RefreshCw,
  AlertCircle,
  CheckCircle,
  ShoppingCart,
  Award,
  Activity,
  Zap,
  Pill,
  ArrowUpRight,
  ArrowDownRight,
  Minus,
  Download
} from 'lucide-react';
import useAuthStore from '../../../store/auth.store';
import { Navigate } from 'react-router-dom';
import { RetailDashboardLayout } from '../../../components/layout/RetailDashboardLayout';
import { formatCurrency, formatCompactNumber } from '../../../utils/currency';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ComposedChart
} from 'recharts';

// ─── Design Tokens ────────────────────────────────────────────────────────────
const PALETTE = {
  blue:   { bg: '#EFF6FF', border: '#BFDBFE', text: '#1D4ED8', icon: '#3B82F6' },
  green:  { bg: '#F0FDF4', border: '#BBF7D0', text: '#15803D', icon: '#22C55E' },
  amber:  { bg: '#FFFBEB', border: '#FDE68A', text: '#B45309', icon: '#F59E0B' },
  red:    { bg: '#FEF2F2', border: '#FECACA', text: '#B91C1C', icon: '#EF4444' },
  purple: { bg: '#F5F3FF', border: '#DDD6FE', text: '#6D28D9', icon: '#8B5CF6' },
  slate:  { bg: '#F8FAFC', border: '#E2E8F0', text: '#475569', icon: '#64748B' },
};

const CHART_COLORS = {
  revenue: '#3B82F6',
  profit: '#22C55E',
  sales: '#A78BFA',
  cash: '#10B981',
  insurance: '#3B82F6',
  pending: '#F59E0B',
};

// ─── Tooltip ──────────────────────────────────────────────────────────────────
const ChartTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: '#fff',
      border: '1px solid #E2E8F0',
      borderRadius: 10,
      padding: '10px 14px',
      boxShadow: '0 4px 16px rgba(0,0,0,0.08)',
      minWidth: 160,
    }}>
      <p style={{ fontSize: 11, fontWeight: 600, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 6 }}>{label}</p>
      {payload.map((entry, i) => (
        <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, marginBottom: 3 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ width: 8, height: 8, borderRadius: '50%', background: entry.color, display: 'inline-block' }} />
            <span style={{ fontSize: 12, color: '#64748B' }}>{entry.name}</span>
          </div>
          <span style={{ fontSize: 12, fontWeight: 600, color: '#0F172A' }}>{formatCompactNumber(entry.value)}</span>
        </div>
      ))}
    </div>
  );
};

// ─── KPI Card ─────────────────────────────────────────────────────────────────
const KpiCard = ({ title, value, subtitle, icon: Icon, palette, trend, trendValue }) => {
  const p = PALETTE[palette] || PALETTE.blue;
  const trendColor = trend === 'up' ? '#15803D' : trend === 'down' ? '#B91C1C' : '#64748B';
  const trendBg   = trend === 'up' ? '#F0FDF4'  : trend === 'down' ? '#FEF2F2'  : '#F8FAFC';
  const TrendIcon = trend === 'up' ? ArrowUpRight : trend === 'down' ? ArrowDownRight : Minus;

  return (
    <div style={{
      background: '#fff',
      border: '1px solid #F1F5F9',
      borderRadius: 14,
      padding: '20px 22px',
      display: 'flex',
      flexDirection: 'column',
      gap: 14,
      transition: 'box-shadow .2s',
    }}
      onMouseEnter={e => e.currentTarget.style.boxShadow = '0 4px 20px rgba(0,0,0,0.07)'}
      onMouseLeave={e => e.currentTarget.style.boxShadow = 'none'}
    >
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <span style={{ fontSize: 11, fontWeight: 600, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.07em' }}>{title}</span>
          {trendValue && (
            <span style={{
              display: 'inline-flex', alignItems: 'center', gap: 2,
              fontSize: 11, fontWeight: 600, color: trendColor,
              background: trendBg, borderRadius: 99, padding: '2px 7px', alignSelf: 'flex-start'
            }}>
              <TrendIcon size={11} />
              {trendValue}
            </span>
          )}
        </div>
        <div style={{
          width: 40, height: 40, borderRadius: 10,
          background: p.bg, border: `1px solid ${p.border}`,
          display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
        }}>
          <Icon size={18} color={p.icon} />
        </div>
      </div>
      <div>
        <p style={{ fontSize: 24, fontWeight: 700, color: '#0F172A', letterSpacing: '-0.02em', margin: 0 }}>{value}</p>
        {subtitle && <p style={{ fontSize: 12, color: '#94A3B8', marginTop: 4, margin: 0 }}>{subtitle}</p>}
      </div>
    </div>
  );
};

// ─── Section Card ─────────────────────────────────────────────────────────────
const SectionCard = ({ title, icon: Icon, palette = 'blue', badge, children, style = {} }) => {
  const p = PALETTE[palette] || PALETTE.blue;
  return (
    <div style={{
      background: '#fff',
      border: '1px solid #F1F5F9',
      borderRadius: 14,
      overflow: 'hidden',
      ...style,
    }}>
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '16px 20px', borderBottom: '1px solid #F8FAFC',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 32, height: 32, borderRadius: 8,
            background: p.bg, border: `1px solid ${p.border}`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <Icon size={15} color={p.icon} />
          </div>
          <span style={{ fontSize: 14, fontWeight: 600, color: '#0F172A' }}>{title}</span>
        </div>
        {badge && (
          <span style={{
            fontSize: 11, fontWeight: 600, color: p.text,
            background: p.bg, border: `1px solid ${p.border}`,
            borderRadius: 99, padding: '3px 10px'
          }}>{badge}</span>
        )}
      </div>
      <div style={{ padding: '18px 20px' }}>{children}</div>
    </div>
  );
};

// ─── Progress Bar ─────────────────────────────────────────────────────────────
const ProgressBar = ({ value, max, color = '#3B82F6' }) => {
  const pct = max > 0 ? Math.min(100, (value / max) * 100) : 0;
  return (
    <div style={{ height: 4, background: '#F1F5F9', borderRadius: 99, overflow: 'hidden' }}>
      <div style={{ height: '100%', width: `${pct}%`, background: color, borderRadius: 99, transition: 'width 1s ease' }} />
    </div>
  );
};

// ─── Pill Badge ───────────────────────────────────────────────────────────────
const UrgencyBadge = ({ days }) => {
  const isRed    = days <= 7;
  const isOrange = days <= 30 && days > 7;
  const p = isRed ? PALETTE.red : isOrange ? PALETTE.amber : PALETTE.blue;
  return (
    <span style={{
      fontSize: 11, fontWeight: 700, color: p.text,
      background: p.bg, border: `1px solid ${p.border}`,
      borderRadius: 99, padding: '3px 10px', whiteSpace: 'nowrap',
    }}>
      {days}d left
    </span>
  );
};

// ─── Main Component ───────────────────────────────────────────────────────────
const RetailDashboard = () => {
  const { user, role } = useAuthStore();
  const businessType = (user?.business_type || user?.pharmacyType || user?.pharmacy_type || '').toString().toUpperCase();
  const department   = (user?.department || user?.department_type || user?.departmentType || '').toString().toUpperCase();
  const canAccess    = role === 'PHARMACIST' && department === 'RETAIL' && (businessType === 'RETAIL' || businessType === 'WHOLESALE');

  if (!user || !canAccess) return <Navigate to="/login" replace />;

  const [data, setData] = useState({
    today: null, week: null, month: null,
    stock: null, expiring: null,
    top_medicines: [], payment_methods: null,
    daily_trend: [], currency: 'RWF'
  });
  const [loading,    setLoading]    = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [period,     setPeriod]     = useState('month');

  useEffect(() => { load(); }, []);

  const load = async () => {
    try {
      setLoading(true);
      const res = await retailsService.getDashboard();
      if (res?.success && res.data) {
        setData({
          today:           res.data.today           || { revenue: 0, profit: 0, sales_count: 0 },
          week:            res.data.week            || { revenue: 0, profit: 0, sales_count: 0 },
          month:           res.data.month           || { revenue: 0, profit: 0, sales_count: 0 },
          stock:           res.data.stock           || { total_stock_value: 0, total_medicines: 0, low_stock: 0 },
          expiring:        res.data.expiring        || { count: 0, batches: [] },
          top_medicines:   Array.isArray(res.data.top_medicines)  ? res.data.top_medicines  : [],
          payment_methods: res.data.payment_methods || { cash_sales: 0, insurance_sales: 0, pending_insurance: 0 },
          daily_trend:     Array.isArray(res.data.daily_trend)    ? res.data.daily_trend    : [],
          currency:        res.currency || 'RWF',
        });
      }
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const refresh = async () => { setRefreshing(true); await load(); setRefreshing(false); };

  // ── Download PDF ─────────────────────────────────────────────────────────────
  const downloadPDFReport = async () => {
    try {
      setDownloading(true);
      const today = new Date();
      const startDate = new Date(today);
      startDate.setDate(today.getDate() - 30);
      
      const startStr = startDate.toISOString().split('T')[0];
      const endStr = today.toISOString().split('T')[0];
      
      // Call the download API
      const blob = await retailsService.downloadReport('pdf', startStr, endStr);
      
      // Create a URL for the blob
      const url = window.URL.createObjectURL(blob);
      
      // Create a link element and trigger download
      const link = document.createElement('a');
      link.href = url;
      link.download = `financial-report-${startStr}-to-${endStr}.pdf`;
      document.body.appendChild(link);
      link.click();
      
      // Clean up
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error downloading PDF:', error);
      alert('Failed to download PDF report. Please try again.');
    } finally {
      setDownloading(false);
    }
  };

  // ── Derived values ─────────────────────────────────────────────────────────
  const periodData   = period === 'today' ? data.today : period === 'week' ? data.week : data.month;
  const revenue      = periodData?.revenue      || 0;
  const profit       = periodData?.profit       || 0;
  const txCount      = periodData?.sales_count  || 0;
  const margin       = revenue > 0 ? (profit / revenue) * 100 : 0;

  const paySlices = [
    { name: 'Cash',      value: data.payment_methods?.cash_sales        || 0, color: CHART_COLORS.cash      },
    { name: 'Insurance', value: data.payment_methods?.insurance_sales    || 0, color: CHART_COLORS.insurance },
    { name: 'Pending',   value: data.payment_methods?.pending_insurance  || 0, color: CHART_COLORS.pending   },
  ].filter(s => s.value > 0);

  const payTotal = paySlices.reduce((a, b) => a + b.value, 0);

  const comparisonData = [
    { period: 'This week',  revenue: data.week?.revenue  || 0, profit: data.week?.profit  || 0 },
    { period: 'This month', revenue: data.month?.revenue || 0, profit: data.month?.profit || 0 },
  ];

  // ── Loading ────────────────────────────────────────────────────────────────
  if (loading) {
    return (
      <RetailDashboardLayout>
        <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#F8FAFC' }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ width: 48, height: 48, border: '3px solid #E2E8F0', borderTopColor: '#3B82F6', borderRadius: '50%', animation: 'spin 0.8s linear infinite', margin: '0 auto 16px' }} />
            <p style={{ color: '#475569', fontWeight: 500 }}>Loading dashboard…</p>
          </div>
        </div>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </RetailDashboardLayout>
    );
  }

  return (
    <RetailDashboardLayout>
      <div style={{ minHeight: '100vh', background: '#F8FAFC', fontFamily: 'inherit' }}>

        {/* ── Top Header ─────────────────────────────────────────────────── */}
        <div style={{ background: '#fff', borderBottom: '1px solid #F1F5F9', padding: '0 32px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: 20, paddingBottom: 20 }}>
            {/* Left: identity */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <div style={{
                width: 44, height: 44, borderRadius: 12,
                background: '#EFF6FF', border: '1px solid #BFDBFE',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <Store size={20} color="#3B82F6" />
              </div>
              <div>
                <h1 style={{ margin: 0, fontSize: 18, fontWeight: 700, color: '#0F172A', letterSpacing: '-0.01em' }}>
                  Pharmacy Dashboard
                </h1>
                <p style={{ margin: 0, fontSize: 13, color: '#94A3B8' }}>
                  {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
                </p>
              </div>
            </div>

            {/* Right: actions */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              {/* Currency chip */}
              <div style={{
                display: 'flex', alignItems: 'center', gap: 6,
                background: '#F8FAFC', border: '1px solid #E2E8F0',
                borderRadius: 8, padding: '7px 12px',
              }}>
                <CircleDollarSign size={15} color="#64748B" />
                <span style={{ fontSize: 13, fontWeight: 600, color: '#475569' }}>{data.currency}</span>
              </div>

              {/* Refresh */}
              <button
                onClick={refresh}
                style={{
                  display: 'flex', alignItems: 'center', gap: 6,
                  background: '#F8FAFC', border: '1px solid #E2E8F0',
                  borderRadius: 8, padding: '7px 14px', cursor: 'pointer',
                  fontSize: 13, fontWeight: 500, color: '#475569',
                }}
              >
                <RefreshCw size={14} style={{ animation: refreshing ? 'spin .8s linear infinite' : 'none' }} />
                Refresh
              </button>

              {/* Export - Fixed PDF Download */}
              <button
                onClick={downloadPDFReport}
                disabled={downloading}
                style={{
                  display: 'flex', alignItems: 'center', gap: 6,
                  background: '#0F172A', border: 'none',
                  borderRadius: 8, padding: '8px 16px', cursor: downloading ? 'not-allowed' : 'pointer',
                  fontSize: 13, fontWeight: 600, color: '#fff',
                  opacity: downloading ? 0.7 : 1,
                }}
              >
                {downloading ? (
                  <>
                    <span style={{ width: 14, height: 14, border: '2px solid #fff', borderTopColor: 'transparent', borderRadius: '50%', display: 'inline-block', animation: 'spin 0.8s linear infinite' }} />
                    Generating...
                  </>
                ) : (
                  <>
                    <Download size={14} />
                    Export PDF
                  </>
                )}
              </button>
            </div>
          </div>

          {/* ── Inline status bar ───────────────────────────────────────── */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 24, paddingBottom: 16, overflowX: 'auto' }}>
            {[
              { label: 'Status',         value: 'Active',                          dot: '#22C55E' },
              { label: 'Inventory items',value: data.stock?.total_medicines || 0                  },
              { label: 'Low stock',      value: data.stock?.low_stock_count  || 0, warn: true     },
              { label: 'Expiring soon',  value: data.expiring?.count         || 0, warn: true     },
              { label: 'Today\'s sales', value: data.today?.sales_count      || 0                 },
            ].map((s, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, whiteSpace: 'nowrap' }}>
                {s.dot && <span style={{ width: 7, height: 7, borderRadius: '50%', background: s.dot, display: 'inline-block' }} />}
                <span style={{ fontSize: 12, color: '#94A3B8' }}>{s.label}</span>
                <span style={{
                  fontSize: 13, fontWeight: 600,
                  color: s.warn && s.value > 0 ? '#B45309' : '#0F172A',
                }}>{s.value}</span>
                {i < 4 && <span style={{ color: '#E2E8F0', marginLeft: 8 }}>|</span>}
              </div>
            ))}
          </div>
        </div>

        {/* ── Page Body ──────────────────────────────────────────────────── */}
        <div style={{ padding: '28px 32px', display: 'flex', flexDirection: 'column', gap: 28 }}>

          {/* Period Tabs */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 4, background: '#fff', border: '1px solid #F1F5F9', borderRadius: 10, padding: 4, width: 'fit-content' }}>
            {['today', 'week', 'month'].map(p => (
              <button
                key={p}
                onClick={() => setPeriod(p)}
                style={{
                  padding: '6px 18px', borderRadius: 7, border: 'none', cursor: 'pointer',
                  fontSize: 13, fontWeight: 600, transition: 'all .15s',
                  background: period === p ? '#0F172A' : 'transparent',
                  color:      period === p ? '#fff'    : '#64748B',
                }}
              >
                {p.charAt(0).toUpperCase() + p.slice(1)}
              </button>
            ))}
          </div>

          {/* ── KPI Row ──────────────────────────────────────────────────── */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
            <KpiCard
              title="Revenue"
              value={formatCurrency(revenue)}
              subtitle={`${txCount} transactions`}
              icon={DollarSign}
              palette="blue"
              trend="up"
              trendValue="12.5%"
            />
            <KpiCard
              title="Net profit"
              value={formatCurrency(profit)}
              subtitle={`${margin.toFixed(1)}% margin`}
              icon={TrendingUp}
              palette="green"
              trend="up"
              trendValue="8.3%"
            />
            <KpiCard
              title="Inventory value"
              value={formatCurrency(data.stock?.total_stock_value || 0)}
              subtitle={`${data.stock?.total_medicines || 0} unique items`}
              icon={Package}
              palette="purple"
              trend="stable"
              trendValue="0%"
            />
            <KpiCard
              title="Today's revenue"
              value={formatCurrency(data.today?.revenue || 0)}
              subtitle={`${data.today?.sales_count || 0} sales today`}
              icon={Zap}
              palette="amber"
              trend={data.today?.revenue > 0 ? 'up' : 'down'}
            />
          </div>

          {/* ── Charts Row ───────────────────────────────────────────────── */}
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 16 }}>
            {/* Revenue trend */}
            <SectionCard title="Revenue trend" icon={BarChart3} palette="blue">
              {data.daily_trend.length > 0 ? (
                <ResponsiveContainer width="100%" height={280}>
                  <ComposedChart data={data.daily_trend} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%"  stopColor={CHART_COLORS.revenue} stopOpacity={0.15} />
                        <stop offset="95%" stopColor={CHART_COLORS.revenue} stopOpacity={0.01} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
                    <XAxis
                      dataKey="date"
                      tickFormatter={d => { try { return new Date(d).toLocaleDateString('en-US', { weekday: 'short' }); } catch { return d; } }}
                      axisLine={false} tickLine={false}
                      tick={{ fill: '#94A3B8', fontSize: 11 }} dy={8}
                    />
                    <YAxis
                      yAxisId="left" axisLine={false} tickLine={false}
                      tick={{ fill: '#94A3B8', fontSize: 11 }}
                      tickFormatter={formatCompactNumber} dx={-4}
                    />
                    <YAxis
                      yAxisId="right" orientation="right" axisLine={false} tickLine={false}
                      tick={{ fill: '#94A3B8', fontSize: 11 }} dx={4}
                    />
                    <Tooltip content={<ChartTooltip />} />
                    <Legend
                      verticalAlign="top" height={32} iconType="circle" iconSize={7}
                      wrapperStyle={{ fontSize: 12, color: '#64748B' }}
                    />
                    <Area
                      yAxisId="left" type="monotone" dataKey="revenue"
                      stroke={CHART_COLORS.revenue} strokeWidth={2}
                      fill="url(#revGrad)" name="Revenue"
                      dot={false} activeDot={{ r: 5, fill: CHART_COLORS.revenue, stroke: '#fff', strokeWidth: 2 }}
                    />
                    <Bar
                      yAxisId="right" dataKey="sales_count"
                      fill={CHART_COLORS.sales} radius={[4, 4, 0, 0]}
                      name="Sales" barSize={18} opacity={0.7}
                    />
                  </ComposedChart>
                </ResponsiveContainer>
              ) : (
                <EmptyState icon={BarChart3} label="No trend data yet" />
              )}
            </SectionCard>

            {/* Payment Methods */}
            <SectionCard title="Payment split" icon={PieChartIcon} palette="purple">
              {paySlices.length > 0 ? (
                <div>
                  <ResponsiveContainer width="100%" height={180}>
                    <PieChart>
                      <Pie
                        data={paySlices} cx="50%" cy="50%"
                        innerRadius={48} outerRadius={72}
                        paddingAngle={3} dataKey="value"
                        stroke="none"
                      >
                        {paySlices.map((s, i) => <Cell key={i} fill={s.color} />)}
                      </Pie>
                      <Tooltip content={<ChartTooltip />} />
                    </PieChart>
                  </ResponsiveContainer>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 4 }}>
                    {paySlices.map((s, i) => (
                      <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <span style={{ width: 10, height: 10, borderRadius: '50%', background: s.color, flexShrink: 0 }} />
                          <span style={{ fontSize: 13, color: '#475569' }}>{s.name}</span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <span style={{ fontSize: 13, fontWeight: 600, color: '#0F172A' }}>
                            {payTotal > 0 ? `${((s.value / payTotal) * 100).toFixed(0)}%` : '—'}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <EmptyState icon={PieChartIcon} label="No payment data" />
              )}
            </SectionCard>
          </div>

          {/* ── Second Row ───────────────────────────────────────────────── */}
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 16 }}>
            {/* Period comparison */}
            <SectionCard title="Period comparison" icon={Activity} palette="green">
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={comparisonData} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
                  <XAxis dataKey="period" axisLine={false} tickLine={false} tick={{ fill: '#94A3B8', fontSize: 12 }} />
                  <YAxis axisLine={false} tickLine={false} tickFormatter={formatCompactNumber} tick={{ fill: '#94A3B8', fontSize: 11 }} />
                  <Tooltip content={<ChartTooltip />} />
                  <Legend verticalAlign="top" height={32} iconType="circle" iconSize={7} wrapperStyle={{ fontSize: 12 }} />
                  <Bar dataKey="revenue" fill={CHART_COLORS.revenue} name="Revenue" radius={[4, 4, 0, 0]} barSize={40} />
                  <Bar dataKey="profit"  fill={CHART_COLORS.profit}  name="Profit"  radius={[4, 4, 0, 0]} barSize={40} />
                </BarChart>
              </ResponsiveContainer>
            </SectionCard>

            {/* Inventory snapshot */}
            <SectionCard title="Inventory" icon={Package} palette="purple">
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {[
                  { label: 'Total items',  value: data.stock?.total_medicines || 0,    suffix: 'medicines', icon: Pill,          p: 'purple' },
                  { label: 'Stock value',  value: formatCurrency(data.stock?.total_stock_value || 0), icon: DollarSign,   p: 'green'  },
                  { label: 'Low stock',    value: data.stock?.low_stock_count  || 0,    suffix: 'items',     icon: AlertTriangle, p: 'amber'  },
                ].map((row, i) => {
                  const pal = PALETTE[row.p];
                  return (
                    <div key={i} style={{
                      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                      background: pal.bg, border: `1px solid ${pal.border}`,
                      borderRadius: 10, padding: '12px 14px',
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <row.icon size={16} color={pal.icon} />
                        <span style={{ fontSize: 13, color: '#475569' }}>{row.label}</span>
                      </div>
                      <span style={{ fontSize: 15, fontWeight: 700, color: pal.text }}>
                        {row.value}{row.suffix ? ` ${row.suffix}` : ''}
                      </span>
                    </div>
                  );
                })}
              </div>
            </SectionCard>
          </div>

          {/* ── Bottom Row ───────────────────────────────────────────────── */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            {/* Top medicines */}
            <SectionCard
              title="Top medicines"
              icon={Award}
              palette="amber"
              badge={data.top_medicines.length > 0 ? `${data.top_medicines.length} items` : undefined}
            >
              {data.top_medicines.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {data.top_medicines.slice(0, 5).map((med, i) => {
                    const maxQty = data.top_medicines[0]?.quantity || 1;
                    const rankColors = ['#F59E0B', '#94A3B8', '#D97706', '#3B82F6', '#8B5CF6'];
                    return (
                      <div key={i} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            <span style={{
                              width: 22, height: 22, borderRadius: 6,
                              background: `${rankColors[i]}20`,
                              color: rankColors[i],
                              display: 'flex', alignItems: 'center', justifyContent: 'center',
                              fontSize: 11, fontWeight: 700, flexShrink: 0,
                            }}>{i + 1}</span>
                            <div>
                              <p style={{ margin: 0, fontSize: 13, fontWeight: 600, color: '#0F172A' }}>{med.name}</p>
                              <p style={{ margin: 0, fontSize: 11, color: '#94A3B8' }}>{med.quantity || 0} units</p>
                            </div>
                          </div>
                          <span style={{ fontSize: 13, fontWeight: 700, color: '#0F172A' }}>{med.quantity || 0}</span>
                        </div>
                        <ProgressBar value={med.quantity || 0} max={maxQty} color={rankColors[i]} />
                      </div>
                    );
                  })}
                </div>
              ) : (
                <EmptyState icon={ShoppingCart} label="No sales data yet" />
              )}
            </SectionCard>

            {/* Expiring soon */}
            <SectionCard
              title="Expiring soon"
              icon={AlertCircle}
              palette="red"
              badge={data.expiring?.count > 0 ? `${data.expiring.count} batches` : undefined}
            >
              {data.expiring?.data?.length > 0 ? (
                <div style={{ maxHeight: 320, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {data.expiring.data.map((batch, i) => {
                    const expiry = new Date(batch.expiry_date);
                    const days   = Math.ceil((expiry - new Date()) / 86400000);
                    const p      = days <= 7 ? PALETTE.red : days <= 30 ? PALETTE.amber : PALETTE.blue;
                    return (
                      <div key={i} style={{
                        background: p.bg, border: `1px solid ${p.border}`,
                        borderRadius: 10, padding: '12px 14px',
                      }}>
                        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 8 }}>
                          <div>
                            <p style={{ margin: 0, fontSize: 13, fontWeight: 600, color: '#0F172A' }}>{batch.Medicine?.name}</p>
                            <p style={{ margin: 0, fontSize: 11, color: '#94A3B8', fontFamily: 'monospace' }}>Batch {batch.batch_number}</p>
                          </div>
                          <UrgencyBadge days={days} />
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 12, color: '#64748B' }}>
                          <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                            <Package size={12} />{batch.quantity} units
                          </span>
                          <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                            <Calendar size={12} />
                            {expiry.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div style={{ textAlign: 'center', padding: '32px 0' }}>
                  <div style={{
                    width: 48, height: 48, borderRadius: 12,
                    background: '#F0FDF4', border: '1px solid #BBF7D0',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    margin: '0 auto 12px',
                  }}>
                    <CheckCircle size={22} color="#22C55E" />
                  </div>
                  <p style={{ fontSize: 13, fontWeight: 600, color: '#0F172A', margin: '0 0 4px' }}>All clear</p>
                  <p style={{ fontSize: 12, color: '#94A3B8', margin: 0 }}>No medicines expiring soon</p>
                </div>
              )}
            </SectionCard>
          </div>

        </div>
      </div>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        * { box-sizing: border-box; }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: #E2E8F0; border-radius: 99px; }
      `}</style>
    </RetailDashboardLayout>
  );
};

// ─── Shared empty state ───────────────────────────────────────────────────────
const EmptyState = ({ icon: Icon, label }) => (
  <div style={{ textAlign: 'center', padding: '40px 0', color: '#CBD5E1' }}>
    <Icon size={36} style={{ margin: '0 auto 10px', display: 'block', opacity: 0.4 }} />
    <p style={{ fontSize: 13, color: '#94A3B8', margin: 0 }}>{label}</p>
  </div>
);

export default RetailDashboard;