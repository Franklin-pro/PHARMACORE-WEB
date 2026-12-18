import { Linkedin, Mail, MapPin, MessageCircle, Package, Phone, Twitter } from 'lucide-react';

const Footer = () => (
  <footer className="bg-gray-950 py-10 text-gray-200">
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <a href="/" className="mb-4 inline-flex items-center gap-2 text-white no-underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-400">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#2ba044]">
              <Package className="h-5 w-5 text-white" aria-hidden="true" />
            </span>
            <span className="text-lg font-bold">PharmaLinkr</span>
          </a>
          <p className="max-w-xs text-base leading-relaxed text-gray-300">
            Pharmacy management tools designed for Rwanda’s healthcare teams.
          </p>
        </div>

        <div>
          <h2 className="mb-4 text-base font-semibold text-white">Product</h2>
          <ul className="space-y-3 text-base text-gray-300">
            <li><a href="/#features" className="hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-400">Features</a></li>
            <li><a href="/contacts" className="hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-400">Demo</a></li>
           
          </ul>
        </div>

        <div>
          <h2 className="mb-4 text-base font-semibold text-white">Company</h2>
          <ul className="space-y-3 text-base text-gray-300">
            <li><a href="/abouts" className="hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-400">About</a></li>
            <li><a href="/contacts" className="hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-400">Contact</a></li>
            <li><a href="/solutions" className="hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-400">Solutions</a></li>
          </ul>
        </div>

        <div id="contact" className="scroll-mt-20">
          <h2 className="mb-4 text-base font-semibold text-white">Get in touch</h2>
          <ul className="space-y-3 text-base text-gray-300">
            <li className="flex items-start gap-2">
              <Mail className="mt-1 h-4 w-4 flex-shrink-0 text-green-300" aria-hidden="true" />
              <a href="mailto:hello@pharmalinkr.com" className="break-all hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-400">
                hello@pharmalinkr.com
              </a>
            </li>
            <li className="flex items-start gap-2">
              <Phone className="mt-1 h-4 w-4 flex-shrink-0 text-green-300" aria-hidden="true" />
              <a href="tel:+250790019543" className="hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-400">
                +250 790 019 543
              </a>
            </li>
            <li className="flex items-start gap-2">
              <MapPin className="mt-1 h-4 w-4 flex-shrink-0 text-green-300" aria-hidden="true" />
              <span>1st floor, KN 8 Ave Eden garden house, Kigali</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="mt-9 flex flex-col gap-5 border-t border-gray-700 pt-6 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-base text-gray-300">&copy; {new Date().getFullYear()} PharmaLinkr. All rights reserved.</p>
        <div className="flex flex-wrap items-center gap-5 text-base text-gray-300">
          <a href="mailto:hello@pharmalinkr.com?subject=Privacy%20Policy%20request" className="hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-400">
            Privacy Policy
          </a>
          <a href="mailto:hello@pharmalinkr.com?subject=Terms%20of%20Service%20request" className="hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-400">
            Terms
          </a>
          <a href="https://www.linkedin.com/" aria-label="LinkedIn" target="_blank" rel="noreferrer" className="hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-400">
            <Linkedin className="h-5 w-5" aria-hidden="true" />
          </a>
          <a href="https://x.com/" aria-label="X" target="_blank" rel="noreferrer" className="hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-400">
            <Twitter className="h-5 w-5" aria-hidden="true" />
          </a>
          <a href="https://wa.me/250790019543" aria-label="WhatsApp" target="_blank" rel="noreferrer" className="hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-400">
            <MessageCircle className="h-5 w-5" aria-hidden="true" />
          </a>
        </div>
      </div>
    </div>
  </footer>
);

export default Footer;
