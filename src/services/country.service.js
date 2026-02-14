// src/services/country.service.js
import { toast } from 'sonner';

// Currency mapping by country ISO code
const COUNTRY_CURRENCY_MAP = {
  'RW': 'RWF', 'UG': 'UGX', 'TZ': 'TZS', 'KE': 'KES', 'ET': 'ETB',
  'US': 'USD', 'GB': 'GBP', 'IN': 'INR', 'ZA': 'ZAR', 'NG': 'NGN',
  'CM': 'XAF', 'CD': 'CDF', 'FR': 'EUR', 'DE': 'EUR', 'CN': 'CNY',
  'JP': 'JPY', 'AU': 'AUD', 'BR': 'BRL', 'MX': 'MXN', 'TR': 'TRY',
  'SA': 'SAR', 'AE': 'AED', 'EG': 'EGP', 'GH': 'GHS', 'ZM': 'ZMW',
  'CA': 'CAD', 'IT': 'EUR', 'ES': 'EUR', 'NL': 'EUR', 'BE': 'EUR',
  'CH': 'CHF', 'SE': 'SEK', 'NO': 'NOK', 'DK': 'DKK', 'PL': 'PLN',
  'RU': 'RUB', 'KR': 'KRW', 'SG': 'SGD', 'MY': 'MYR', 'TH': 'THB',
  'ID': 'IDR', 'PH': 'PHP', 'VN': 'VND', 'PK': 'PKR', 'BD': 'BDT',
  'QA': 'QAR', 'KW': 'KWD', 'OM': 'OMR', 'BH': 'BHD', 'JO': 'JOD',
  'LB': 'LBP', 'IL': 'ILS', 'IQ': 'IQD', 'IR': 'IRR', 'AF': 'AFN'
};

export const countryService = {
  // Primary API - RestCountries API (more reliable for our use case)
  async getCountries() {
    try {
      const response = await fetch('https://restcountries.com/v3.1/all?fields=name,cca2,cca3,idd,flags');
      
      if (!response.ok) {
        throw new Error(`API responded with status: ${response.status}`);
      }
      
      const countries = await response.json();
      
      // Transform the data into our format
      const formattedCountries = countries
        .filter(country => country.idd?.root && country.idd?.suffixes)
        .map(country => {
          // Get the primary calling code
          let callingCode = '';
          if (country.idd.suffixes.length === 1) {
            callingCode = `${country.idd.root}${country.idd.suffixes[0]}`;
          } else if (country.idd.suffixes.length > 0) {
            // Take the first suffix as primary
            callingCode = `${country.idd.root}${country.idd.suffixes[0]}`;
          } else {
            callingCode = country.idd.root;
          }
          
          // Get flag emoji
          const flagEmoji = this.getFlagEmoji(country.cca2);
          
          return {
            code: callingCode,
            name: country.name.common,
            isoCode: country.cca2,
            flag: flagEmoji,
            flagUrl: country.flags?.svg || country.flags?.png || '',
            nativeName: country.name.official,
            currency: COUNTRY_CURRENCY_MAP[country.cca2] || 'USD'
          };
        })
        .filter(country => country.code) // Remove countries without calling codes
        .sort((a, b) => a.name.localeCompare(b.name));
      
      return formattedCountries;
        
    } catch (error) {
      console.error('Failed to fetch countries from RestCountries:', error);
      
      // Try backup API
      try {
        return await this.getCountriesBackup();
      } catch (backupError) {
        console.error('Backup API also failed:', backupError);
        toast.error('Unable to load country list. Using default list.');
        return this.getDefaultCountries();
      }
    }
  },
  
  // Backup API - CountriesNow
  async getCountriesBackup() {
    try {
      const response = await fetch('https://countriesnow.space/api/v0.1/countries/codes');
      
      if (!response.ok) {
        throw new Error(`Backup API failed with status: ${response.status}`);
      }
      
      const data = await response.json();
      
      if (data.error === false && data.data) {
        const formattedCountries = data.data
          .map(country => ({
            code: country.dial_code,
            name: country.name,
            isoCode: country.iso3,
            flag: this.getFlagEmoji(country.iso2),
            flagUrl: '',
            nativeName: country.name,
            currency: COUNTRY_CURRENCY_MAP[country.iso2] || 'USD'
          }))
          .filter(country => country.code)
          .sort((a, b) => a.name.localeCompare(b.name));
        
        return formattedCountries;
      }
      return this.getDefaultCountries();
    } catch (error) {
      console.error('Backup API failed:', error);
      throw error;
    }
  },
  
  // Fallback to a curated list of common countries
  getDefaultCountries() {
    const defaultCountries = [
      { code: '+250', name: 'Rwanda', isoCode: 'RW', flag: '🇷🇼', flagUrl: '', nativeName: 'Rwanda', currency: 'RWF' },
      { code: '+256', name: 'Uganda', isoCode: 'UG', flag: '🇺🇬', flagUrl: '', nativeName: 'Uganda', currency: 'UGX' },
      { code: '+255', name: 'Tanzania', isoCode: 'TZ', flag: '🇹🇿', flagUrl: '', nativeName: 'Tanzania', currency: 'TZS' },
      { code: '+254', name: 'Kenya', isoCode: 'KE', flag: '🇰🇪', flagUrl: '', nativeName: 'Kenya', currency: 'KES' },
      { code: '+1', name: 'United States', isoCode: 'US', flag: '🇺🇸', flagUrl: '', nativeName: 'United States', currency: 'USD' },
      { code: '+44', name: 'United Kingdom', isoCode: 'GB', flag: '🇬🇧', flagUrl: '', nativeName: 'United Kingdom', currency: 'GBP' },
      { code: '+91', name: 'India', isoCode: 'IN', flag: '🇮🇳', flagUrl: '', nativeName: 'India', currency: 'INR' },
      { code: '+27', name: 'South Africa', isoCode: 'ZA', flag: '🇿🇦', flagUrl: '', nativeName: 'South Africa', currency: 'ZAR' },
      { code: '+234', name: 'Nigeria', isoCode: 'NG', flag: '🇳🇬', flagUrl: '', nativeName: 'Nigeria', currency: 'NGN' },
      { code: '+237', name: 'Cameroon', isoCode: 'CM', flag: '🇨🇲', flagUrl: '', nativeName: 'Cameroon', currency: 'XAF' },
      { code: '+243', name: 'DR Congo', isoCode: 'CD', flag: '🇨🇩', flagUrl: '', nativeName: 'Democratic Republic of the Congo', currency: 'CDF' },
      { code: '+33', name: 'France', isoCode: 'FR', flag: '🇫🇷', flagUrl: '', nativeName: 'France', currency: 'EUR' },
      { code: '+49', name: 'Germany', isoCode: 'DE', flag: '🇩🇪', flagUrl: '', nativeName: 'Germany', currency: 'EUR' },
      { code: '+86', name: 'China', isoCode: 'CN', flag: '🇨🇳', flagUrl: '', nativeName: 'China', currency: 'CNY' },
      { code: '+81', name: 'Japan', isoCode: 'JP', flag: '🇯🇵', flagUrl: '', nativeName: 'Japan', currency: 'JPY' },
      { code: '+61', name: 'Australia', isoCode: 'AU', flag: '🇦🇺', flagUrl: '', nativeName: 'Australia', currency: 'AUD' },
      { code: '+55', name: 'Brazil', isoCode: 'BR', flag: '🇧🇷', flagUrl: '', nativeName: 'Brazil', currency: 'BRL' },
      { code: '+52', name: 'Mexico', isoCode: 'MX', flag: '🇲🇽', flagUrl: '', nativeName: 'Mexico', currency: 'MXN' },
      { code: '+90', name: 'Turkey', isoCode: 'TR', flag: '🇹🇷', flagUrl: '', nativeName: 'Turkey', currency: 'TRY' },
      { code: '+966', name: 'Saudi Arabia', isoCode: 'SA', flag: '🇸🇦', flagUrl: '', nativeName: 'Saudi Arabia', currency: 'SAR' },
    ];
    
    return defaultCountries;
  },
  
  // Helper to get flag emoji from ISO code
  getFlagEmoji(countryCode) {
    if (!countryCode || countryCode.length !== 2) return '🏳️';
    
    try {
      const codePoints = countryCode
        .toUpperCase()
        .split('')
        .map(char => 127397 + char.charCodeAt(0));
      
      return String.fromCodePoint(...codePoints);
    } catch (error) {
      console.warn('Could not generate flag emoji for:', countryCode);
      return '🏳️';
    }
  },
  
  // Detect user's country based on IP (for default selection)
  async detectUserCountry() {
    
    try {
      // Create abort controller for timeout
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 8000);
      
      // First try ipapi.co (most reliable)
      const response = await fetch('https://ipapi.co/json/', {
        signal: controller.signal,
        headers: {
          'Accept': 'application/json'
        }
      }).finally(() => clearTimeout(timeoutId));
      
      if (!response.ok) {
        throw new Error(`IP detection failed: ${response.status}`);
      }
      
      const data = await response.json();
      return data.country_code;
      
    } catch (error) {
      
      try {
        // Fallback to ipinfo.io
        const controller2 = new AbortController();
        const timeoutId2 = setTimeout(() => controller2.abort(), 5000);
        
        const fallbackResponse = await fetch('https://ipinfo.io/json?token=test', {
          signal: controller2.signal
        }).finally(() => clearTimeout(timeoutId2));
        
        if (!fallbackResponse.ok) throw new Error('Fallback failed');
        
        const fallbackData = await fallbackResponse.json();
        return fallbackData.country || 'RW';
        
      } catch (fallbackError) {
        
        // Try to get from browser language or timezone
        try {
          // Method 1: Browser language
          const browserLanguage = navigator.language || navigator.userLanguage || '';
          if (browserLanguage) {
            const langCode = browserLanguage.split('-')[1];
            if (langCode) {
              return langCode.toUpperCase();
            }
          }
          
          // Method 2: Timezone
          const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
          if (timezone) {
            // Extract country from timezone (e.g., "America/New_York" -> "US")
            const tzParts = timezone.split('/');
            if (tzParts.length > 0) {
              const region = tzParts[0];
              const countryMap = {
                'America': 'US',
                'Europe': 'DE',
                'Asia': 'CN',
                'Africa': 'NG',
                'Australia': 'AU',
                'Pacific': 'NZ'
              };
              if (countryMap[region]) {
                return countryMap[region];
              }
            }
          }

          return 'RW';
          
        } catch (finalError) {

          return 'RW';
        }
      }
    }
  },
  
  // Find country by ISO code
  findCountryByIsoCode(isoCode, countries) {
    if (!isoCode || !countries || !Array.isArray(countries)) {
      return null;
    }
    
    const upperCode = isoCode.toUpperCase();
    
    // First try exact match
    let country = countries.find(c => c.isoCode === upperCode);
    
    if (!country) {
      // Try partial match in name
      country = countries.find(c => 
        c.name.toLowerCase().includes(upperCode.toLowerCase()) ||
        c.isoCode.toLowerCase().includes(upperCode.toLowerCase())
      );
    }
    
    return country || null;
  },
  
  // Get country by code
  getCountryByCode(code, countries) {
    if (!code || !countries) return null;
    
    // Remove + sign if present
    const cleanCode = code.startsWith('+') ? code : `+${code}`;
    
    return countries.find(c => c.code === cleanCode) || null;
  }
};