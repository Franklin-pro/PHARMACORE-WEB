import { Mail, MapPin, Package, Phone } from 'lucide-react'
import React from 'react'

function Footer() {
  return (
    <div>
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
              <h4 className="font-semibold mb-4">Product</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><a href="/features" className="hover:text-white transition-colors duration-200">Features</a></li>
                {/* <li><a href="/pricing" className="hover:text-white transition-colors duration-200">Pricing</a></li> */}
                {/* <li><a href="/demo" className="hover:text-white transition-colors duration-200">Demo</a></li> */}
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Company</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><a href="/abouts" className="hover:text-white transition-colors duration-200">Abouts</a></li>
                <li><a href="/contacts" className="hover:text-white transition-colors duration-200">Contact Us</a></li>
                <li><a href="/solutions"  className="hover:text-white transition-colors duration-200">Solutions</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Contact</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li className="flex items-center gap-2"><Mail className="w-4 h-4" /> franklinprogrammer@gmail.com</li>
                <li className="flex items-center gap-2"><Phone className="w-4 h-4" /> +250 790 019 543</li>
                <li className="flex items-center gap-2"><MapPin className="w-4 h-4" /> Gatenga,Kigali, Rwanda</li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-sm text-gray-400">
            &copy; {new Date().getFullYear()} PharmaLinkr. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  )
}

export default Footer