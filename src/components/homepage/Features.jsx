import React from 'react';
import { 
  Package, 
  ShoppingCart, 
  FileText, 
  BarChart3, 
  Users, 
  Shield, 
  Truck, 
  CreditCard,
  Activity
} from 'lucide-react';
import Navbar from './Navbar';
import Footer from './Footer';

function Features() {
  const features = [
    {
      title: "Inventory Management",
      description: "Track medicine stock in real-time, manage expiries, and prevent stock-outs automatically.",
      icon: Package
    },
    {
      title: "Point of Sale (POS)",
      description: "Fast and reliable checkout system for pharmacy sales with barcode support.",
      icon: ShoppingCart
    },
    {
      title: "Electronic Prescriptions",
      description: "Digitize prescriptions for faster and safer medication dispensing.",
      icon: FileText
    },
    {
      title: "Advanced Reports",
      description: "Generate sales, profit/loss, stock movement, and pharmacy performance reports.",
      icon: BarChart3
    },
    {
      title: "Multi-User Access",
      description: "Allow pharmacists, cashiers, and managers to work with role-based permissions.",
      icon: Users
    },
    {
      title: "Secure Data System",
      description: "Protect patient and pharmacy data with encrypted and secure cloud storage.",
      icon: Shield
    },
    {
      title: "Supplier & Restock Tracking",
      description: "Manage suppliers and automate restocking workflows efficiently.",
      icon: Truck
    },
    {
      title: "Insurance & Billing",
      description: "Handle insurance claims, invoices, and payment tracking in one system.",
      icon: CreditCard
    },
    {
      title: "Real-Time Analytics",
      description: "Monitor pharmacy performance and make data-driven decisions instantly.",
      icon: Activity
    }
  ];

  return (
    <>
    <Navbar />
    <div className="min-h-screen bg-gray-50 py-16 px-4">
      <div className="max-w-7xl mx-auto">

        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Pharmacy System Features
          </h1>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Everything you need to run a modern pharmacy efficiently, from inventory to reporting and billing.
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <div 
                key={index} 
                className="bg-white p-6 rounded-xl shadow hover:shadow-lg transition"
              >
                <div className="w-12 h-12 flex items-center justify-center rounded-lg bg-green-50 mb-4">
                  <Icon className="text-green-600 w-6 h-6" />
                </div>

                <h3 className="text-xl font-semibold mb-2 text-gray-900">
                  {feature.title}
                </h3>

                <p className="text-gray-600 text-sm leading-relaxed">
                  {feature.description}
                </p>
              </div>
            );
          })}
        </div>

      </div>
    </div>
    <Footer />
    </>
  );
}

export default Features;