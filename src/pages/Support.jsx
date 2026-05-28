import React, { useState } from 'react';

function Support() {
  const [activeTab, setActiveTab] = useState('login');

  // WhatsApp message with proper encoding
  const whatsappMessage = encodeURIComponent(
    "Hey! I'm a user of Pharmalinkr.\n\n" +
    "I have some questions/issues:\n" +
    "- [Please describe your problem here]\n\n" +
    "OR\n\n" +
    "I'm a new user and want to learn more about how Pharmalinkr works."
  );

  const whatsappNumber = "250783446449";
  const whatsappLink = `https://wa.me/${whatsappNumber}?text=${whatsappMessage}`;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-50">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center mb-4">
            <div className="h-12 w-12 bg-gradient-to-br from-slate-800 to-slate-700 rounded-xl flex items-center justify-center shadow-lg">
              <span className="text-white text-2xl font-bold">P</span>
            </div>
          </div>
          <h1 className="text-4xl sm:text-5xl font-bold bg-gradient-to-r from-slate-800 to-slate-600 bg-clip-text text-transparent mb-3">
            Support Center
          </h1>
          <p className="text-slate-500 text-lg max-w-2xl mx-auto">
            Get help with login, password recovery, or reach out to our support team
          </p>
        </div>
        <div className="flex justify-center mb-10">
          <div className="bg-slate-100 p-1 rounded-2xl inline-flex gap-1">
            <button
              className={`px-8 py-3 rounded-xl font-semibold transition-all duration-300 ${
                activeTab === 'login'
                  ? 'bg-white text-slate-800 shadow-md shadow-slate-200'
                  : 'text-slate-600 hover:text-slate-800 hover:bg-white/50'
              }`}
              onClick={() => setActiveTab('login')}
            >
              <span className="flex items-center gap-2">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
                </svg>
                Login
              </span>
            </button>
            <button
              className={`px-8 py-3 rounded-xl font-semibold transition-all duration-300 ${
                activeTab === 'forgot'
                  ? 'bg-white text-slate-800 shadow-md shadow-slate-200'
                  : 'text-slate-600 hover:text-slate-800 hover:bg-white/50'
              }`}
              onClick={() => setActiveTab('forgot')}
            >
              <span className="flex items-center gap-2">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
                </svg>
                Forgot Password
              </span>
            </button>
          </div>
        </div>

        <div className="bg-white rounded-3xl shadow-xl shadow-slate-200/50 overflow-hidden border border-slate-100">

          {activeTab === 'login' && (
            <div className="p-8 md:p-10">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-2 bg-emerald-100 rounded-lg">
                  <svg className="w-6 h-6 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                  </svg>
                </div>
                <h2 className="text-2xl md:text-3xl font-bold text-slate-800">Secure Login Guide</h2>
              </div>
              
              <div className="grid md:grid-cols-2 gap-8">
                <div>
                  <div className="bg-gradient-to-br from-slate-50 to-white rounded-2xl p-6 border border-slate-100">
                    <h3 className="text-lg font-semibold text-slate-800 mb-4 flex items-center gap-2">
                      <span className="w-6 h-6 bg-slate-800 text-white rounded-full flex items-center justify-center text-xs font-bold">1</span>
                      Step-by-Step Guide
                    </h3>
                    <ol className="space-y-3 text-slate-600">
                      <li className="flex items-start gap-2">
                        <span className="text-slate-400">→</span>
                        <span>Navigate to the pharmacy system login page</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-slate-400">→</span>
                        <span>Enter your registered <strong className="text-slate-800">email address</strong></span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-slate-400">→</span>
                        <span>Enter your <strong className="text-slate-800">password</strong></span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-slate-400">→</span>
                        <span>Click the <strong className="text-slate-800">"Login"</strong> button</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-slate-400">→</span>
                        <span>Access your dashboard (Admin, Owner, Pharmacist, Accountant, Storekeeper, Retail)</span>
                      </li>
                    </ol>
                  </div>
                </div>

                <div>
                  <div className="bg-gradient-to-br from-slate-50 to-white rounded-2xl p-6 border border-slate-100">
                    <h3 className="text-lg font-semibold text-slate-800 mb-4 flex items-center gap-2">
                      <svg className="w-5 h-5 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      Pro Tips
                    </h3>
                    <ul className="space-y-3 text-slate-600">
                      <li className="flex items-start gap-2">
                        <span className="text-emerald-600">✓</span>
                        <span>Passwords are case-sensitive</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-emerald-600">✓</span>
                        <span>Account locks after 5 failed attempts (15 min cooldown)</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-emerald-600">✓</span>
                        <span>Use secure, private devices for admin/pharmacist access</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-red-500">✗</span>
                        <span>Never share your credentials</span>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>

              <div className="mt-8 bg-slate-800 rounded-2xl overflow-hidden">
                <div className="bg-slate-900 px-4 py-2 border-b border-slate-700">
                  <div className="flex gap-2">
                    <div className="w-3 h-3 rounded-full bg-red-500"></div>
                    <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                    <div className="w-3 h-3 rounded-full bg-green-500"></div>
                    <span className="text-slate-400 text-xs ml-2">api/auth/login.js</span>
                  </div>
                </div>
                <pre className="p-5 text-slate-300 font-mono text-sm overflow-x-auto">
                  <code>{`fetch('/api/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ 
    email: "user@example.com", 
    password: "yourPassword123" 
  })
})
.then(res => res.json())
.then(data => {
  if (data.token) {
    localStorage.setItem('token', data.token);
    window.location.href = '/dashboard';
  }
});`}</code>
                </pre>
              </div>
            </div>
          )}
          {activeTab === 'forgot' && (
            <div className="p-8 md:p-10">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-2 bg-amber-100 rounded-lg">
                  <svg className="w-6 h-6 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
                  </svg>
                </div>
                <h2 className="text-2xl md:text-3xl font-bold text-slate-800">Password Recovery</h2>
              </div>
              
              <div className="grid md:grid-cols-2 gap-8">
                <div>
                  <div className="bg-gradient-to-br from-slate-50 to-white rounded-2xl p-6 border border-slate-100">
                    <h3 className="text-lg font-semibold text-slate-800 mb-4">Recovery Steps</h3>
                    <ol className="space-y-4">
                      {[
                        'Click "Forgot Password?" on the login page',
                        'Enter your registered email address',
                        'Click "Send Reset Link"',
                        'Check your email (link valid for 1 hour)',
                        'Enter new password twice to confirm',
                        'Click "Reset Password"',
                        'Login with your new password'
                      ].map((step, idx) => (
                        <li key={idx} className="flex items-start gap-3">
                          <span className="w-6 h-6 bg-slate-200 text-slate-700 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5">{idx + 1}</span>
                          <span className="text-slate-600">{step}</span>
                        </li>
                      ))}
                    </ol>
                  </div>
                </div>

                <div className="space-y-6">
                  <div className="bg-amber-50 rounded-2xl p-6 border border-amber-100">
                    <div className="flex items-start gap-3">
                      <svg className="w-6 h-6 text-amber-600 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                      </svg>
                      <div>
                        <p className="font-semibold text-amber-800 mb-1">Important Note</p>
                        <p className="text-amber-700 text-sm">The reset link expires after 1 hour. If you don't receive the email within 5 minutes, check your spam folder.</p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-slate-50 rounded-2xl p-6 border border-slate-100">
                    <h3 className="font-semibold text-slate-800 mb-3">Password Requirements</h3>
                    <div className="space-y-2">
                      {[
                        'Minimum 8 characters',
                        'At least one uppercase letter (A-Z)',
                        'At least one lowercase letter (a-z)',
                        'At least one number (0-9)',
                        'At least one special character (!@#$%^&*)'
                      ].map((req, idx) => (
                        <div key={idx} className="flex items-center gap-2 text-sm text-slate-600">
                          <svg className="w-4 h-4 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                          <span>{req}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-8 bg-emerald-50 rounded-2xl p-5 border border-emerald-100">
                <div className="flex items-start gap-3">
                  <svg className="w-6 h-6 text-emerald-600 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 5.636L9.172 14.828l-3.536-3.536" />
                  </svg>
                  <div>
                    <p className="font-semibold text-emerald-800 mb-1">Still having issues?</p>
                    <p className="text-emerald-700">Contact your pharmacy administrator or reach out to our support team using the information below.</p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        <footer className="mt-12 bg-white rounded-2xl shadow-lg shadow-slate-200/50 border border-slate-100 overflow-hidden">
          <div className="grid md:grid-cols-4 gap-6 p-8">
            <div className="text-center group">
              <div className="w-12 h-12 bg-slate-100 rounded-xl flex items-center justify-center mx-auto mb-3 group-hover:bg-slate-800 transition-colors">
                <svg className="w-6 h-6 text-slate-600 group-hover:text-white transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                </svg>
              </div>
              <a href="tel:0790019543" className="text-slate-700 font-medium hover:text-slate-900 transition-colors">
                +254 790 019 543
              </a>
              <p className="text-xs text-slate-400 mt-1">Phone Number</p>
            </div>

            <div className="text-center group">
              <div className="w-12 h-12 bg-slate-100 rounded-xl flex items-center justify-center mx-auto mb-3 group-hover:bg-green-600 transition-colors">
                <svg className="w-6 h-6 text-slate-600 group-hover:text-white transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
              </div>
              <a 
                href={whatsappLink}
                target="_blank"
                rel="noopener noreferrer"
                className="text-slate-700 font-medium hover:text-green-600 transition-colors"
              >
                WhatsApp Support
              </a>
              <p className="text-xs text-slate-400 mt-1">Live Chat</p>
            </div>

            <div className="text-center group">
              <div className="w-12 h-12 bg-slate-100 rounded-xl flex items-center justify-center mx-auto mb-3 group-hover:bg-red-600 transition-colors">
                <svg className="w-6 h-6 text-slate-600 group-hover:text-white transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
              </div>
              <a href="mailto:pharmalinkr@gmail.com" className="text-slate-700 font-medium hover:text-red-600 transition-colors">
                pharmalinkr@gmail.com
              </a>
              <p className="text-xs text-slate-400 mt-1">Email Us</p>
            </div>

            <div className="text-center group">
              <div className="w-12 h-12 bg-slate-100 rounded-xl flex items-center justify-center mx-auto mb-3 group-hover:bg-blue-600 transition-colors">
                <svg className="w-6 h-6 text-slate-600 group-hover:text-white transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </div>
              <a href="https://www.google.com/maps/place/Franklin+programmer/@-1.9825347,30.0910355,1129m/data=!3m2!1e3!4b1!4m6!3m5!1s0x19dca72eef097c9b:0x68f8ed50e4465099!8m2!3d-1.9825401!4d30.0936104!16s%2Fg%2F11ltsr__hs?entry=ttu&g_ep=EgoyMDI2MDUwNi4wIKXMDSoASAFQAw%3D%3D" className="text-slate-700 font-medium hover:text-blue-600 transition-colors">
                Kigali, Rwanda
              </a>
              <p className="text-xs text-slate-400 mt-1">Our Location</p>
            </div>
          </div>
          
          <div className="border-t border-slate-100 py-5 text-center">
            <p className="text-slate-500 text-sm">
              © {new Date().getFullYear()} Pharmalinkr. All rights reserved.
            </p>
          </div>
        </footer>
      </div>
    </div>
  );
}

export default Support;