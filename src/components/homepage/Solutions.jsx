import React, { useState } from 'react';
import Navbar from './Navbar';
import {
  Building2,
  Store,
  Heart,
  TrendingUp,
  Shield,
  Users,
  Clock,
  FileText,
  Smartphone,
  Cloud,
  Zap,
  CheckCircle,
  ArrowRight,
  BarChart3,
  Package,
  Bell,
  Target,
  Award,
  Globe,
  ChevronRight,
  Play,
  Star,
  Mail,
  Phone,
  MapPin,
  Activity,
  Building,
  ShoppingCart,
  Calculator,
  AlertTriangle,
  Calendar,
  DollarSign,
  ThumbsUp,
  Truck,
  Microscope,
  Pill,
  AlertCircle,
  XCircle,
  Database,
  RefreshCw,
  MapPin as MapPinIcon,
  Wifi,
  Shield as ShieldIcon,
  TrendingDown,
  Clock as ClockIcon,
  Filter,
  Eye,
  Download,
  Upload,
  Server
} from 'lucide-react';

function Solutions() {
  const [activeTab, setActiveTab] = useState('challenges');

  const challenges = [
    {
      icon: Package,
      title: "Manual Inventory Management",
      description: "Time-consuming manual stock tracking leads to errors and inefficiencies",
      impact: "40+ hours wasted monthly on manual counting"
    },
    {
      icon: AlertTriangle,
      title: "Stock Losses from Expired Medicines",
      description: "Significant financial losses due to undetected expiring medicines",
      impact: "Up to 15% annual revenue loss from expired stock"
    },
    {
      icon: BarChart3,
      title: "Delayed Reports & Poor Visibility",
      description: "No real-time business insights for informed decision making",
      impact: "Missed opportunities and reactive management"
    },
    {
      icon: Clock,
      title: "Inefficient Pharmacy Workflows",
      description: "Disconnected processes causing delays and staff frustration",
      impact: "30% reduction in operational efficiency"
    },
    {
      icon: AlertCircle,
      title: "Frequent Stock-outs & Shortages",
      description: "Running out of critical medicines due to poor forecasting",
      impact: "Lost sales and patient dissatisfaction"
    },
    {
      icon: RefreshCw,
      title: "Time-consuming Procurement",
      description: "Manual ordering process taking days to complete",
      impact: "4-5 days average procurement cycle"
    },
    {
      icon: MapPinIcon,
      title: "Wasted Travel to Wholesalers",
      description: "Traveling to wholesalers only to find medicines unavailable",
      impact: "RWF 50,000+ monthly transportation costs"
    },
    {
      icon: Database,
      title: "Data Loss Risk",
      description: "Vulnerable local data storage at risk of computer crashes",
      impact: "Potential loss of years of pharmacy data"
    },
    {
      icon: Upload,
      title: "Difficult Data Migration",
      description: "Risk and complexity when changing computers",
      impact: "Days of downtime during migration"
    }
  ];

  const solutions = [
    {
      icon: Package,
      title: "Real-time Inventory & Stock Tracking",
      description: "Automatic updates of stock levels with every sale and purchase",
      features: ["Live stock counts", "Barcode scanning", "Low stock alerts", "Multi-location sync"]
    },
    {
      icon: Calendar,
      title: "Automated Expiry Monitoring",
      description: "Intelligent system that tracks and alerts on medicine expiries",
      features: ["Daily expiry checks", "30/60/90 day warnings", "Batch tracking", "First-expiry-first-out optimization"]
    },
    {
      icon: BarChart3,
      title: "Instant Reports & Analytics",
      description: "Real-time business dashboard with actionable insights",
      features: ["Sales analytics", "Profit reports", "Inventory turnover", "Custom reports"]
    },
    {
      icon: Activity,
      title: "Streamlined Pharmacy Operations",
      description: "Integrated workflow management for all pharmacy activities",
      features: ["POS integration", "Prescription management", "Customer profiles", "Loyalty programs"]
    },
    {
      icon: Truck,
      title: "Real-time Wholesaler Connectivity",
      description: "Live medicine availability check from multiple wholesalers",
      features: ["Supplier catalog access", "Price comparison", "Stock availability", "Distance-based search"]
    },
    {
      icon: ShoppingCart,
      title: "Online Ordering Platform",
      description: "Direct ordering from connected wholesalers with delivery tracking",
      features: ["One-click ordering", "Bulk ordering", "Order tracking", "Digital invoices"]
    },
    {
      icon: TrendingUp,
      title: "Faster Procurement & Cost Reduction",
      description: "Reduced costs and improved medicine accessibility",
      features: ["48-hour procurement", "Bulk discounts", "Delivery scheduling", "Payment integration"]
    },
    {
      icon: MapPinIcon,
      title: "Pre-travel Availability Check",
      description: "Check medicine availability before traveling to wholesalers",
      features: ["Live stock check", "Location-based search", "Reservation option", "Route planning"]
    },
    {
      icon: Cloud,
      title: "Secure Cloud Data Storage",
      description: "Enterprise-grade cloud infrastructure with automatic backups",
      features: ["256-bit encryption", "Daily backups", "Disaster recovery", "99.9% uptime"]
    },
    {
      icon: Smartphone,
      title: "Multi-device Access",
      description: "Access pharmacy data from any device, anywhere",
      features: ["Desktop access", "Mobile app", "Tablet support", "Offline mode"]
    },
    {
      icon: Wifi,
      title: "Mobile Application",
      description: "Full pharmacy management from your smartphone",
      features: ["Inventory management", "Sales tracking", "Report viewing", "Notification alerts"]
    },
    {
      icon: Shield,
      title: "Reduced Operational Risks",
      description: "Minimized business risks with automated systems",
      features: ["No data loss", "Reduced waste", "Better compliance", "Audit trails"]
    }
  ];

  const impactMetrics = [
    { label: "Operational Cost Reduction", value: "40%", icon: DollarSign },
    { label: "Time Saved Monthly", value: "60+ hours", icon: Clock },
    { label: "Stock-out Reduction", value: "75%", icon: Package },
    { label: "Expired Stock Reduction", value: "85%", icon: Calendar },
    { label: "Procurement Time", value: "2 days", icon: RefreshCw, suffix: "from 5 days" },
    { label: "Data Security", value: "99.9%", icon: Shield, suffix: "uptime" }
  ];

  const beforeAfter = [
    {
      before: "Manual stock counting taking hours",
      after: "Real-time automatic inventory updates"
    },
    {
      before: "Expired medicines causing financial losses",
      after: "Automated expiry alerts preventing waste"
    },
    {
      before: "Weekly paper reports with outdated data",
      after: "Live dashboard with real-time analytics"
    },
    {
      before: "Traveling to wholesalers without stock confirmation",
      after: "Check availability before leaving pharmacy"
    },
    {
      before: "Data loss risk with local computers",
      after: "Secure cloud backup with any device access"
    },
    {
      before: "5-day procurement process",
      after: "48-hour online ordering and delivery"
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-white via-gray-50 to-white">
      <Navbar />

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#2ba044]/5 via-white to-blue-500/5 pt-20 pb-20">
        <div className="absolute inset-0">
          <div className="absolute top-20 right-20 w-96 h-96 bg-[#2ba044]/10 rounded-full blur-3xl"></div>
          <div className="absolute bottom-20 left-20 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl"></div>
        </div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="text-center max-w-4xl mx-auto">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#2ba044]/10 border border-[#2ba044]/20 mb-6">
              <Building2 className="w-4 h-4 text-[#2ba044]" />
              <span className="text-sm font-medium text-[#2ba044]">Solutions That Work</span>
            </div>
            <h1 className="text-4xl lg:text-5xl font-bold tracking-tight mb-6">
              Solving Real Pharmacy Challenges
              <span className="bg-gradient-to-r from-[#2ba044] to-[#2B7A78] bg-clip-text text-transparent"> with Smart Technology</span>
            </h1>
            <p className="text-xl text-gray-600 leading-relaxed">
              From manual inventory to smart automation - see how PharmaLinkr transforms pharmacy operations
            </p>
          </div>
        </div>
      </section>

      {/* Problem-Solution Tabs */}
      <section className="py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-center gap-4 mb-12">
            <button
              onClick={() => setActiveTab('challenges')}
              className={`px-6 py-3 rounded-xl font-semibold transition-all flex items-center gap-2 ${
                activeTab === 'challenges'
                  ? 'bg-red-600 text-white shadow-lg'
                  : 'bg-white text-gray-700 hover:shadow-md border border-gray-200'
              }`}
            >
              <AlertCircle className="w-5 h-5" />
              Key Challenges
            </button>
            <button
              onClick={() => setActiveTab('solutions')}
              className={`px-6 py-3 rounded-xl font-semibold transition-all flex items-center gap-2 ${
                activeTab === 'solutions'
                  ? 'bg-[#2ba044] text-white shadow-lg'
                  : 'bg-white text-gray-700 hover:shadow-md border border-gray-200'
              }`}
            >
              <CheckCircle className="w-5 h-5" />
              Our Solutions
            </button>
          </div>

          {/* Challenges Grid */}
          {activeTab === 'challenges' && (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {challenges.map((challenge, index) => {
                const Icon = challenge.icon;
                return (
                  <div key={index} className="bg-white rounded-xl p-6 shadow-md border-l-4 border-red-500 hover:shadow-xl transition-all">
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 rounded-lg bg-red-50 flex items-center justify-center flex-shrink-0">
                        <Icon className="w-6 h-6 text-red-600" />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-900 mb-2">{challenge.title}</h3>
                        <p className="text-sm text-gray-600 mb-3">{challenge.description}</p>
                        <div className="flex items-center gap-2 text-xs text-red-600 bg-red-50 px-2 py-1 rounded-full inline-flex">
                          <TrendingDown className="w-3 h-3" />
                          <span>{challenge.impact}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Solutions Grid */}
          {activeTab === 'solutions' && (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {solutions.map((solution, index) => {
                const Icon = solution.icon;
                return (
                  <div key={index} className="bg-white rounded-xl p-6 shadow-md border-l-4 border-[#2ba044] hover:shadow-xl transition-all group">
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 rounded-lg bg-[#2ba044]/10 flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform">
                        <Icon className="w-6 h-6 text-[#2ba044]" />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-900 mb-2">{solution.title}</h3>
                        <p className="text-sm text-gray-600 mb-3">{solution.description}</p>
                        <div className="flex flex-wrap gap-1">
                          {solution.features.slice(0, 3).map((feature, idx) => (
                            <span key={idx} className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-full">
                              {feature}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Impact Metrics */}
      <section className="py-20 bg-gradient-to-r from-[#2ba044] to-[#2B7A78]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center text-white mb-12">
            <h2 className="text-3xl lg:text-4xl font-bold mb-4">Measurable Impact</h2>
            <p className="text-lg text-white/90">Real results pharmacies achieve with PharmaLinkr</p>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-8">
            {impactMetrics.map((metric, index) => {
              const Icon = metric.icon;
              return (
                <div key={index} className="text-center text-white">
                  <div className="inline-flex p-3 rounded-full bg-white/20 mb-4">
                    <Icon className="w-6 h-6" />
                  </div>
                  <div className="text-3xl lg:text-4xl font-bold mb-1">{metric.value}</div>
                  <div className="text-sm text-white/80">{metric.label}</div>
                  {metric.suffix && <div className="text-xs text-white/60 mt-1">{metric.suffix}</div>}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Before vs After Comparison */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
              Before vs After
            </h2>
            <p className="text-lg text-gray-600">
              See the transformation PharmaLinkr brings to pharmacy operations
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 gap-8">
            {beforeAfter.map((item, index) => (
              <div key={index} className="bg-white rounded-xl shadow-lg overflow-hidden">
                <div className="grid grid-cols-2 divide-x divide-gray-200">
                  <div className="p-6 bg-red-50">
                    <div className="flex items-center gap-2 mb-3">
                      <XCircle className="w-5 h-5 text-red-600" />
                      <span className="text-sm font-semibold text-red-600">Before</span>
                    </div>
                    <p className="text-gray-700">{item.before}</p>
                  </div>
                  <div className="p-6 bg-green-50">
                    <div className="flex items-center gap-2 mb-3">
                      <CheckCircle className="w-5 h-5 text-[#2ba044]" />
                      <span className="text-sm font-semibold text-[#2ba044]">After</span>
                    </div>
                    <p className="text-gray-700">{item.after}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Feature Highlights */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
              Complete Pharmacy Management
            </h2>
            <p className="text-lg text-gray-600">
              Everything you need to run your pharmacy efficiently from anywhere
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white rounded-xl p-6 shadow-md hover:shadow-lg transition-all">
              <Package className="w-8 h-8 text-[#2ba044] mb-4" />
              <h3 className="font-semibold text-gray-900 mb-2">Manage Sales</h3>
              <p className="text-sm text-gray-600">POS integration, invoices, customer history</p>
            </div>
            <div className="bg-white rounded-xl p-6 shadow-md hover:shadow-lg transition-all">
              <Database className="w-8 h-8 text-[#2ba044] mb-4" />
              <h3 className="font-semibold text-gray-900 mb-2">Manage Stocks</h3>
              <p className="text-sm text-gray-600">Real-time inventory, expiry tracking, reorder alerts</p>
            </div>
            <div className="bg-white rounded-xl p-6 shadow-md hover:shadow-lg transition-all">
              <BarChart3 className="w-8 h-8 text-[#2ba044] mb-4" />
              <h3 className="font-semibold text-gray-900 mb-2">Manage Reports</h3>
              <p className="text-sm text-gray-600">Instant analytics, profit reports, trends</p>
            </div>
            <div className="bg-white rounded-xl p-6 shadow-md hover:shadow-lg transition-all">
              <Bell className="w-8 h-8 text-[#2ba044] mb-4" />
              <h3 className="font-semibold text-gray-900 mb-2">Notifications</h3>
              <p className="text-sm text-gray-600">Low stock alerts, expiry warnings, order updates</p>
            </div>
          </div>
          
          <div className="mt-8 text-center">
            <div className="inline-flex items-center gap-2 bg-white rounded-full px-4 py-2 shadow-md">
              <Smartphone className="w-5 h-5 text-[#2ba044]" />
              <span className="text-gray-700">Manage everything from your mobile phone</span>
              <Cloud className="w-5 h-5 text-[#2ba044] ml-2" />
              <span className="text-gray-700">Secure cloud storage</span>
            </div>
          </div>
        </div>
      </section>

      {/* Cost Savings Calculator */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-2xl p-8 lg:p-12">
            <div className="grid lg:grid-cols-2 gap-12 items-center">
              <div>
                <h2 className="text-3xl font-bold text-white mb-4">
                  Calculate Your Potential Savings
                </h2>
                <p className="text-gray-300 mb-6">
                  See how much you can save by switching to PharmaLinkr
                </p>
                <div className="space-y-4">
                  <div className="flex items-center justify-between text-white border-b border-gray-700 pb-2">
                    <span>Current monthly expired stock loss</span>
                    <span className="font-semibold">RWF 500,000</span>
                  </div>
                  <div className="flex items-center justify-between text-white border-b border-gray-700 pb-2">
                    <span>Monthly transportation costs</span>
                    <span className="font-semibold">RWF 150,000</span>
                  </div>
                  <div className="flex items-center justify-between text-white border-b border-gray-700 pb-2">
                    <span>Staff hours spent on manual tasks</span>
                    <span className="font-semibold">60 hours</span>
                  </div>
                  <div className="flex items-center justify-between text-[#2ba044] font-bold pt-4">
                    <span>Monthly Savings Potential</span>
                    <span className="text-2xl">RWF 650,000+</span>
                  </div>
                </div>
              </div>
              <div className="bg-white rounded-xl p-6">
                <h3 className="text-xl font-bold text-gray-900 mb-4">Annual Savings Breakdown</h3>
                <div className="space-y-3">
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span>Reduced expired stock waste</span>
                      <span className="text-[#2ba044] font-semibold">85% reduction</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div className="bg-[#2ba044] h-2 rounded-full" style={{ width: '85%' }}></div>
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span>Transportation cost reduction</span>
                      <span className="text-[#2ba044] font-semibold">70% reduction</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div className="bg-[#2ba044] h-2 rounded-full" style={{ width: '70%' }}></div>
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span>Staff efficiency increase</span>
                      <span className="text-[#2ba044] font-semibold">60% increase</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div className="bg-[#2ba044] h-2 rounded-full" style={{ width: '60%' }}></div>
                    </div>
                  </div>
                </div>
                <div className="mt-6 p-4 bg-green-50 rounded-lg text-center">
                  <p className="text-sm text-gray-600">Average ROI</p>
                  <p className="text-2xl font-bold text-[#2ba044]">300%</p>
                  <p className="text-xs text-gray-500">in first year</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-20 bg-gradient-to-r from-[#2ba044] to-[#2B7A78]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl lg:text-4xl font-bold text-white mb-4">
            Ready to Solve These Challenges?
          </h2>
          <p className="text-lg text-white/90 mb-8 max-w-2xl mx-auto">
            Join more pharmacies already using PharmaLinkr to streamline operations and save costs
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button className="bg-white text-[#2ba044] px-8 py-3 rounded-xl font-semibold hover:shadow-lg transition-all flex items-center justify-center gap-2 group">
              Start Free Trial
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
            <button className="border-2 border-white text-white px-8 py-3 rounded-xl font-semibold hover:bg-white/10 transition-all">
              Schedule Consultation
            </button>
          </div>
          <p className="text-white/70 text-sm mt-4">No credit card required • Free 14-day trial</p>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#2ba044] to-[#2B7A78] flex items-center justify-center">
                  <Package className="w-4 h-4 text-white" />
                </div>
                <span className="font-bold text-lg">PharmaLinkr</span>
              </div>
              <p className="text-gray-400 text-sm">Smart pharmacy management platform for modern healthcare.</p>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Solutions</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><a href="#" className="hover:text-white transition">Inventory Management</a></li>
                <li><a href="#" className="hover:text-white transition">Expiry Tracking</a></li>
                <li><a href="#" className="hover:text-white transition">Supplier Integration</a></li>
                <li><a href="#" className="hover:text-white transition">Mobile App</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Resources</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><a href="#" className="hover:text-white transition">Case Studies</a></li>
                <li><a href="#" className="hover:text-white transition">ROI Calculator</a></li>
                <li><a href="#" className="hover:text-white transition">Documentation</a></li>
                <li><a href="#" className="hover:text-white transition">API Reference</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Contact</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li className="flex items-center gap-2"><Mail className="w-4 h-4" /> hello@pharmalinkr.com</li>
                <li className="flex items-center gap-2"><Phone className="w-4 h-4" /> +250 788 123 456</li>
                <li className="flex items-center gap-2"><MapPin className="w-4 h-4" /> Kigali, Rwanda</li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-sm text-gray-400">
            © 2024 PharmaLinkr. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}

export default Solutions;