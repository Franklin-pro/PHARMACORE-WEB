import { useState, useEffect, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { authService } from '../services/auth.service';
import { countryService } from '../services/country.service';
import useAuthStore from '../store/auth.store';
import { Input } from '../components/ui/input';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { CURRENCIES } from '../utils/currency';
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
  BadgeCheck,
  Loader2,
  Search,
  Store,
  Package
} from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { toast } from 'sonner';

export const Register = () => {
  const { setAuth } = useAuthStore();
  const [formData, setFormData] = useState({
    tenantName: '',
    tenantEmail: '',
    tenantPhone: '',
    countryCode: 'RW', // Default to Rwanda
    address: '',
    licenseNumber: '',
    currency: 'RWF',
    pharmacyType: 'RETAIL',
    ownerName: '',
    ownerEmail: '',
    password: '',
    confirmPassword: '',
  });

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const [countries, setCountries] = useState([]);
  const [loadingCountries, setLoadingCountries] = useState(true);
  const [detectingCountry, setDetectingCountry] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredCountries, setFilteredCountries] = useState([]);
  const navigate = useNavigate();
  const hasSetDefaultCountry = useRef(false);

  const BUSINESS_TYPES = [
    { value: 'RETAIL', label: 'Retail Pharmacy', icon: Store },
    { value: 'WHOLESALE', label: 'Wholesale Pharmacy', icon: Package },
  ];

  // Filter countries based on search
  useEffect(() => {
    if (!countries.length) return;
    
    if (!searchQuery.trim()) {
      setFilteredCountries(countries);
    } else {
      const query = searchQuery.toLowerCase();
      const filtered = countries.filter(country => 
        country.name.toLowerCase().includes(query) ||
        country.code.toLowerCase().includes(query) ||
        country.isoCode.toLowerCase().includes(query) ||
        country.nativeName.toLowerCase().includes(query)
      );
      setFilteredCountries(filtered);
    }
  }, [countries, searchQuery]);

  // Load countries on component mount
  useEffect(() => {
    let isMounted = true;
    
    const loadCountries = async () => {
      if (!isMounted) return;
      
      setLoadingCountries(true);
      setDetectingCountry(true);
      
      try {
        const countriesList = await countryService.getCountries();
        
        if (!isMounted) return;
        setCountries(countriesList);
        setFilteredCountries(countriesList);
        
        if (hasSetDefaultCountry.current) {
          setDetectingCountry(false);
          setLoadingCountries(false);
          return;
        }
        
        // Try to detect user's country
        try {
          const userCountryCode = await countryService.detectUserCountry();
          const userCountry = countryService.findCountryByIsoCode(userCountryCode, countriesList);
          
          if (userCountry && isMounted) {
            setFormData(prev => ({
              ...prev,
              countryCode: userCountry.isoCode,
              country: userCountry.name,
              currency: userCountry.currency
            }));
            toast.success(`Default country set to ${userCountry.name}`, {
              duration: 2000,
            });
          }
        } catch (detectionError) {
          console.error('Country detection error:', detectionError);
        }
      } catch (error) {
        console.error('Failed to load countries:', error);
        if (!isMounted) return;
        
        const defaultCountries = countryService.getDefaultCountries();
        setCountries(defaultCountries);
        setFilteredCountries(defaultCountries);
      } finally {
        if (isMounted) {
          setLoadingCountries(false);
          setDetectingCountry(false);
        }
      }
    };

    loadCountries();
    
    return () => {
      isMounted = false;
    };
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    if (name === 'tenantPhone') {
      const numericValue = value.replace(/\D/g, '');
      let formattedValue = numericValue;
      
      if (numericValue.length > 0) {
        if (numericValue.length <= 3) {
          formattedValue = numericValue;
        } else if (numericValue.length <= 6) {
          formattedValue = `${numericValue.slice(0, 3)} ${numericValue.slice(3)}`;
        } else {
          formattedValue = `${numericValue.slice(0, 3)} ${numericValue.slice(3, 6)} ${numericValue.slice(6, 10)}`;
        }
      }
      
      setFormData(prev => ({
        ...prev,
        [name]: formattedValue
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  const handleSelectChange = (name, value) => {
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    // Auto-set currency and country name when country changes
    if (name === 'countryCode') {
      const selectedCountry = countries.find(c => c.isoCode === value);
      if (selectedCountry) {
        setFormData(prev => ({
          ...prev,
          country: selectedCountry.name,
          currency: selectedCountry.currency
        }));
      }
    }
  };

  const validateForm = () => {
    const errors = [];
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    
    if (!emailRegex.test(formData.tenantEmail)) {
      errors.push('Please enter a valid pharmacy email address');
    }
    
    if (!emailRegex.test(formData.ownerEmail)) {
      errors.push('Please enter a valid owner email address');
    }

    if (formData.password.length < 8) {
      errors.push('Password must be at least 8 characters long');
    }

    if (formData.password !== formData.confirmPassword) {
      errors.push('Passwords do not match');
    }

    const phoneDigits = formData.tenantPhone.replace(/\D/g, '');
    if (phoneDigits.length < 7) {
      errors.push('Please enter a valid phone number (at least 7 digits)');
    }

    const requiredFields = [
      'tenantName', 'tenantEmail', 'tenantPhone', 'address', 
      'licenseNumber', 'ownerName', 'ownerEmail', 'password', 'confirmPassword'
    ];
    
    requiredFields.forEach(field => {
      if (!formData[field].trim()) {
        const fieldName = field.replace(/([A-Z])/g, ' $1').toLowerCase();
        errors.push(`${fieldName} is required`);
      }
    });

    return errors;
  };

  const handleNextStep = () => {
    if (currentStep === 1) {
      const step1Fields = ['tenantName', 'tenantEmail', 'tenantPhone', 'address', 'licenseNumber'];
      const emptyFields = step1Fields.filter(field => !formData[field].trim());
      
      if (emptyFields.length > 0) {
        setError('Please fill all pharmacy information fields');
        return;
      }
      
      if (!formData.tenantEmail.includes('@')) {
        setError('Please enter a valid pharmacy email');
        return;
      }

      const phoneDigits = formData.tenantPhone.replace(/\D/g, '');
      if (phoneDigits.length < 7) {
        setError('Please enter a valid phone number (at least 7 digits)');
        return;
      }
      
      setError('');
      setCurrentStep(2);
    }
  };

  const handlePrevStep = () => {
    setCurrentStep(currentStep - 1);
    setError('');
  };

  const getFullPhoneNumber = () => {
    const phoneDigits = formData.tenantPhone.replace(/\D/g, '');
    return phoneDigits;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess(false);

    const validationErrors = validateForm();
    if (validationErrors.length > 0) {
      setError(validationErrors.join(', '));
      return;
    }

    setLoading(true);

    try {
      // Prepare data matching backend expectations
      const registrationData = {
        tenantName: formData.tenantName,
        tenantEmail: formData.tenantEmail,
        tenantPhone: getFullPhoneNumber(),
        address: formData.address,
        country: formData.country,
        licenseNumber: formData.licenseNumber,
        currency: formData.currency,
        pharmacyType: formData.pharmacyType,
        ownerName: formData.ownerName,
        ownerEmail: formData.ownerEmail,
        password: formData.password,
        confirmPassword:formData.confirmPassword
      };

      console.log('Sending registration data:', registrationData);
      
      const response = await authService.register(registrationData);
      
      const responseData = response?.data || response;
      console.log('Registration response:', responseData);
      
      // Extract token and user from response
      let token, user;
      
      if (responseData.data?.token) {
        // Format: {message: "...", data: {token: {access, refresh}, user: {...}, tenant: {...}}}
        token = responseData.data.token.access || responseData.data.token;
        user = responseData.data.user;
        
        if (responseData.data.tenant) {
          localStorage.setItem('tenant', JSON.stringify(responseData.data.tenant));
        }
      } else if (responseData.token && responseData.user) {
        // Format: {token: "...", user: {...}}
        token = responseData.token.access || responseData.token;
        user = responseData.user;
        
        if (responseData.tenant) {
          localStorage.setItem('tenant', JSON.stringify(responseData.tenant));
        }
      }
      
      if (token && user) {
        setAuth(token, user);
      }

      setSuccess(true);
      setTimeout(() => {
        navigate('/dashboard');
      }, 2000);

    } catch (err) {
      console.error('Registration error:', err);
      setError(err.response?.data?.error || err.response?.data?.message || err.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const steps = [
    { number: 1, title: 'Pharmacy Details' },
    { number: 2, title: 'Owner Account' },
  ];

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-gradient-to-br from-blue-50 via-white to-indigo-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      {/* Left Panel - Brand & Features */}
      <div className="md:w-1/2 p-8 md:p-12 lg:p-16 flex flex-col justify-center">
        <div className="max-w-lg mx-auto w-full">
          <div className="flex items-center gap-3 mb-8">
            <div className="p-2 bg-primary/10 rounded-lg">
              <Pill className="w-8 h-8 text-primary" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">PharmaCare</h1>
              <p className="text-sm text-gray-600 dark:text-gray-400">Management System</p>
            </div>
          </div>

          <div className="mb-12">
            <h2 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
              Start Your Digital
              <span className="block text-primary">Pharmacy Journey</span>
            </h2>
            <p className="text-lg text-gray-600 dark:text-gray-300 mb-8">
              Join 500+ pharmacies already managing their operations efficiently with our platform.
            </p>
          </div>

          <div className="space-y-6">
            <div className="flex items-start gap-4">
              <div className="p-2 bg-green-100 dark:bg-green-900/30 rounded-lg">
                <CheckCircle2 className="w-6 h-6 text-green-600 dark:text-green-400" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 dark:text-white">Easy Setup</h3>
                <p className="text-gray-600 dark:text-gray-400">Get started in minutes with guided registration</p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                <Shield className="w-6 h-6 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 dark:text-white">Secure & Compliant</h3>
                <p className="text-gray-600 dark:text-gray-400">HIPAA compliant with end-to-end encryption</p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
                <BadgeCheck className="w-6 h-6 text-purple-600 dark:text-purple-400" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 dark:text-white">Free Trial</h3>
                <p className="text-gray-600 dark:text-gray-400">30-day free trial with all features included <a href="/pricing" rel="noopener noreferrer" className='text-sm text-green-700 underline'>View Pricing</a></p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Right Panel - Registration Form */}
      <div className="md:w-1/2 flex items-center justify-center p-4 md:p-8">
        <div className="w-full max-w-2xl">
          <Card className="border-0 shadow-xl rounded-2xl overflow-hidden backdrop-blur-sm bg-white/95 dark:bg-gray-800/95">
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-primary via-blue-500 to-indigo-500"></div>
            
            <CardHeader className="pb-6">
              <div className="text-center">
                <div className="inline-flex items-center justify-center w-12 h-12 bg-primary/10 rounded-xl mb-4">
                  <Building className="w-6 h-6 text-primary" />
                </div>
                <CardTitle className="text-2xl font-bold text-gray-900 dark:text-white">
                  Register Your Pharmacy
                </CardTitle>
                <CardDescription className="text-gray-600 dark:text-gray-400 mt-2">
                  Complete your registration in two simple steps
                </CardDescription>
              </div>

              {/* Progress Steps */}
              <div className="mt-8">
                <div className="flex items-center justify-between">
                  {steps.map((step, index) => (
                    <div key={step.number} className="flex flex-col items-center flex-1">
                      <div className={`flex items-center justify-center w-10 h-10 rounded-full border-2 ${
                        currentStep >= step.number 
                          ? 'bg-primary border-primary text-white' 
                          : 'border-gray-300 dark:border-gray-600 text-gray-400'
                      }`}>
                        {currentStep > step.number ? (
                          <CheckCircle2 className="w-5 h-5" />
                        ) : (
                          step.number
                        )}
                      </div>
                      <span className={`mt-2 text-sm font-medium ${
                        currentStep >= step.number 
                          ? 'text-primary' 
                          : 'text-gray-500 dark:text-gray-400'
                      }`}>
                        {step.title}
                      </span>
                      {index < steps.length - 1 && (
                        <div className={`w-full h-1 mt-4 ${
                          currentStep > step.number 
                            ? 'bg-primary' 
                            : 'bg-gray-200 dark:bg-gray-700'
                        }`}></div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </CardHeader>

            <CardContent className="pt-2">
              {success ? (
                <div className="text-center py-12">
                  <div className="inline-flex items-center justify-center w-20 h-20 bg-green-100 dark:bg-green-900/20 rounded-full mb-6">
                    <CheckCircle2 className="w-10 h-10 text-green-600 dark:text-green-400" />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">
                    Registration Successful!
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400 mb-8 max-w-md mx-auto">
                    Your pharmacy account has been created. You'll be redirected to your dashboard shortly.
                  </p>
                  <div className="inline-flex items-center justify-center gap-2">
                    <div className="w-3 h-3 bg-primary rounded-full animate-bounce"></div>
                    <div className="w-3 h-3 bg-primary rounded-full animate-bounce animation-delay-150"></div>
                    <div className="w-3 h-3 bg-primary rounded-full animate-bounce animation-delay-300"></div>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-6">
                  {error && (
                    <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
                      <div className="flex items-center gap-2">
                        <div className="flex-shrink-0">
                          <div className="w-5 h-5 bg-red-100 dark:bg-red-800 rounded-full flex items-center justify-center">
                            <span className="text-red-600 dark:text-red-300 text-sm">!</span>
                          </div>
                        </div>
                        <div className="flex-1">
                          <p className="text-sm font-medium text-red-800 dark:text-red-300">{error}</p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Step 1: Pharmacy Information */}
                  {currentStep === 1 && (
                    <div className="space-y-6">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                            <div className="flex items-center gap-2">
                              <Building className="w-4 h-4" />
                              Pharmacy Name *
                            </div>
                          </label>
                          <div className="relative">
                            <Input
                              name="tenantName"
                              value={formData.tenantName}
                              onChange={handleChange}
                              placeholder="e.g., City Pharmacy"
                              required
                              className="pl-10 h-12 rounded-lg border-gray-300 dark:border-gray-600"
                            />
                            <Building className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                          </div>
                        </div>

                        <div className="space-y-2">
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                            <div className="flex items-center gap-2">
                              <Mail className="w-4 h-4" />
                              Pharmacy Email *
                            </div>
                          </label>
                          <div className="relative">
                            <Input
                              type="email"
                              name="tenantEmail"
                              value={formData.tenantEmail}
                              onChange={handleChange}
                              placeholder="contact@pharmacy.com"
                              required
                              className="pl-10 h-12 rounded-lg border-gray-300 dark:border-gray-600"
                            />
                            <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                          </div>
                        </div>

                        <div className="space-y-2">
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                            <div className="flex items-center gap-2">
                              <Globe className="w-4 h-4" />
                              Country (Optional)
                            </div>
                          </label>
                          <Select 
                            value={formData.countryCode}
                            onValueChange={(value) => handleSelectChange('countryCode', value)}
                          >
                            <SelectTrigger className="h-12 rounded-lg border-gray-300 dark:border-gray-600">
                              <SelectValue>
                                {countries.find(c => c.isoCode === formData.countryCode)?.flag} {countries.find(c => c.isoCode === formData.countryCode)?.name || 'Select country'}
                              </SelectValue>
                            </SelectTrigger>
                            <SelectContent className="max-h-60">
                              {filteredCountries.map((country) => (
                                <SelectItem key={country.isoCode} value={country.isoCode}>
                                  <div className="flex items-center gap-2">
                                    <span>{country.flag}</span>
                                    <span>{country.name}</span>
                                    <span className="text-xs text-muted-foreground">{country.code}</span>
                                  </div>
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>

                        <div className="space-y-2">
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                            <div className="flex items-center gap-2">
                              <Phone className="w-4 h-4" />
                              Pharmacy Phone *
                            </div>
                          </label>
                          <div className="flex gap-2">
                            <div className="w-24">
                              <Input
                                value={`${countries.find(c => c.isoCode === formData.countryCode)?.code || '250'}`}
                                disabled
                                className="h-12 rounded-lg bg-gray-100 dark:bg-gray-700"
                              />
                            </div>
                            <div className="flex-1 relative">
                              <Input
                                name="tenantPhone"
                                value={formData.tenantPhone}
                                onChange={handleChange}
                                placeholder="788 123 456"
                                required
                                className="h-12 rounded-lg border-gray-300 dark:border-gray-600"
                              />
                            </div>
                          </div>
                          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                            Enter phone number without country code
                          </p>
                        </div>

                        <div className="space-y-2">
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                            <div className="flex items-center gap-2">
                              <Store className="w-4 h-4" />
                              Business Type *
                            </div>
                          </label>
                          <Select 
                            value={formData.pharmacyType}
                            onValueChange={(value) => handleSelectChange('pharmacyType', value)}
                          >
                            <SelectTrigger className="h-12 rounded-lg border-gray-300 dark:border-gray-600">
                              <div className="flex items-center gap-2">
                                {(() => {
                                  const Icon = BUSINESS_TYPES.find(b => b.value === formData.pharmacyType)?.icon || Building;
                                  return <Icon className="w-4 h-4" />;
                                })()}
                                <span>
                                  {BUSINESS_TYPES.find(b => b.value === formData.pharmacyType)?.label || 'Select type'}
                                </span>
                              </div>
                            </SelectTrigger>
                            <SelectContent>
                              {BUSINESS_TYPES.map((type) => {
                                const Icon = type.icon;
                                return (
                                  <SelectItem key={type.value} value={type.value}>
                                    <div className="flex items-center gap-2">
                                      <Icon className="w-4 h-4" />
                                      <span>{type.label}</span>
                                    </div>
                                  </SelectItem>
                                );
                              })}
                            </SelectContent>
                          </Select>
                        </div>

                        <div className="space-y-2 md:col-span-2">
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                            <div className="flex items-center gap-2">
                              <MapPin className="w-4 h-4" />
                              Address *
                            </div>
                          </label>
                          <div className="relative">
                            <Input
                              name="address"
                              value={formData.address}
                              onChange={handleChange}
                              placeholder="Kk 616 St, Kigali, Rwanda"
                              required
                              className="pl-10 h-12 rounded-lg border-gray-300 dark:border-gray-600"
                            />
                            <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                          </div>
                        </div>

                        <div className="space-y-2">
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                            <div className="flex items-center gap-2">
                              <FileText className="w-4 h-4" />
                              License Number *
                            </div>
                          </label>
                          <div className="relative">
                            <Input
                              name="licenseNumber"
                              value={formData.licenseNumber}
                              onChange={handleChange}
                              placeholder="Enter pharmacy license number"
                              required
                              className="pl-10 h-12 rounded-lg border-gray-300 dark:border-gray-600"
                            />
                            <FileText className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                          </div>
                        </div>

                        <div className="space-y-2">
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                            <div className="flex items-center gap-2">
                              <Globe className="w-4 h-4" />
                              Currency *
                            </div>
                          </label>
                          <div className="relative">
                            <Input
                              value={`${formData.currency} - ${formData.countryCode}`}
                              disabled
                              className="h-12 rounded-lg bg-gray-100 dark:bg-gray-700"
                            />
                            <Globe className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                          </div>
                          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                            Currency is set based on selected country
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Step 2: Owner Information */}
                  {currentStep === 2 && (
                    <div className="space-y-6">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                            <div className="flex items-center gap-2">
                              <User className="w-4 h-4" />
                              Owner Name *
                            </div>
                          </label>
                          <div className="relative">
                            <Input
                              name="ownerName"
                              value={formData.ownerName}
                              onChange={handleChange}
                              placeholder="Enter full name"
                              required
                              className="pl-10 h-12 rounded-lg border-gray-300 dark:border-gray-600"
                            />
                            <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                          </div>
                        </div>

                        <div className="space-y-2">
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                            <div className="flex items-center gap-2">
                              <Mail className="w-4 h-4" />
                              Owner Email *
                            </div>
                          </label>
                          <div className="relative">
                            <Input
                              type="email"
                              name="ownerEmail"
                              value={formData.ownerEmail}
                              onChange={handleChange}
                              placeholder="owner@email.com"
                              required
                              className="pl-10 h-12 rounded-lg border-gray-300 dark:border-gray-600"
                            />
                            <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                          </div>
                          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                            This will be your login email
                          </p>
                        </div>

                        <div className="space-y-2">
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                            <div className="flex items-center gap-2">
                              <Lock className="w-4 h-4" />
                              Password *
                            </div>
                          </label>
                          <div className="relative">
                            <Input
                              type={showPassword ? "text" : "password"}
                              name="password"
                              value={formData.password}
                              onChange={handleChange}
                              placeholder="Create strong password"
                              required
                              className="pl-10 pr-10 h-12 rounded-lg border-gray-300 dark:border-gray-600"
                            />
                            <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                            <button
                              type="button"
                              onClick={() => setShowPassword(!showPassword)}
                              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                            >
                              {showPassword ? (
                                <EyeOff className="w-5 h-5" />
                              ) : (
                                <Eye className="w-5 h-5" />
                              )}
                            </button>
                          </div>
                          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                            Must be at least 8 characters
                          </p>
                        </div>

                        <div className="space-y-2">
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                            <div className="flex items-center gap-2">
                              <Lock className="w-4 h-4" />
                              Confirm Password *
                            </div>
                          </label>
                          <div className="relative">
                            <Input
                              type={showConfirmPassword ? "text" : "password"}
                              name="confirmPassword"
                              value={formData.confirmPassword}
                              onChange={handleChange}
                              placeholder="Confirm your password"
                              required
                              className="pl-10 pr-10 h-12 rounded-lg border-gray-300 dark:border-gray-600"
                            />
                            <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                            <button
                              type="button"
                              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                            >
                              {showConfirmPassword ? (
                                <EyeOff className="w-5 h-5" />
                              ) : (
                                <Eye className="w-5 h-5" />
                              )}
                            </button>
                          </div>
                        </div>
                      </div>

                      <div className="space-y-4 pt-4">
                        <div className="flex items-start gap-3 p-4 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
                          <input
                            type="checkbox"
                            id="terms"
                            required
                            className="mt-1"
                          />
                          <label htmlFor="terms" className="text-sm text-gray-600 dark:text-gray-400">
                            I agree to the{' '}
                            <Link to="/terms" className="font-medium text-primary hover:underline">
                              Terms of Service
                            </Link>{' '}
                            and{' '}
                            <Link to="/privacy" className="font-medium text-primary hover:underline">
                              Privacy Policy
                            </Link>
                            . I understand that my pharmacy data will be handled securely and in compliance with healthcare regulations.
                          </label>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Navigation Buttons */}
                  <div className="flex gap-3 pt-4">
                    {currentStep > 1 && (
                      <Button
                        type="button"
                        variant="outline"
                        onClick={handlePrevStep}
                        className="flex-1 h-12 rounded-lg border-gray-300 dark:border-gray-600"
                        disabled={loading}
                      >
                        <ArrowLeft className="w-4 h-4 mr-2" />
                        Back
                      </Button>
                    )}
                    
                    {currentStep < steps.length ? (
                      <Button
                        type="button"
                        onClick={handleNextStep}
                        className="flex-1 h-12 rounded-lg bg-primary hover:bg-primary-dark"
                      >
                        Continue
                        <svg className="w-4 h-4 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                        </svg>
                      </Button>
                    ) : (
                      <Button
                        type="submit"
                        className="flex-1 h-12 text-lg font-semibold rounded-lg bg-primary hover:bg-primary-dark"
                        disabled={loading}
                      >
                        {loading ? (
                          <div className="flex items-center justify-center">
                            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                            Creating Account...
                          </div>
                        ) : (
                          'Complete Registration'
                        )}
                      </Button>
                    )}
                  </div>

                  <div className="pt-6 border-t border-gray-200 dark:border-gray-700">
                    <p className="text-center text-sm text-gray-600 dark:text-gray-400">
                      Already have an account?{' '}
                      <Link
                        to="/login"
                        className="font-semibold text-primary hover:text-primary-dark transition-colors"
                      >
                        Sign in here
                      </Link>
                    </p>
                  </div>
                </form>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};