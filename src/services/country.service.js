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

// Cache for countries data
let countriesCache = null;
let countriesCacheTimestamp = null;
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

export const countryService = {
  // Primary API - RestCountries API with caching
  async getCountries() {
    // Check cache first
    if (countriesCache && countriesCacheTimestamp && (Date.now() - countriesCacheTimestamp) < CACHE_DURATION) {
      return countriesCache;
    }

    // Try primary API
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000);
      
      const response = await fetch('https://restcountries.com/v3.1/all?fields=name,cca2,cca3,idd,flags', {
        signal: controller.signal
      });
      
      clearTimeout(timeoutId);
      
      if (!response.ok) {
        throw new Error(`API responded with status: ${response.status}`);
      }
      
      const countries = await response.json();
      
      if (!Array.isArray(countries) || countries.length === 0) {
        throw new Error('No countries data received');
      }
      
      // Transform the data into our format
      const formattedCountries = countries
        .filter(country => {
          // Only include countries with valid calling codes
          return country.cca2 && 
                 country.idd?.root && 
                 country.idd?.suffixes && 
                 country.idd.suffixes.length > 0;
        })
        .map(country => {
          // Get the primary calling code
          let callingCode = '';
          if (country.idd.suffixes.length === 1) {
            callingCode = `${country.idd.root}${country.idd.suffixes[0]}`;
          } else if (country.idd.suffixes.length > 0) {
            callingCode = `${country.idd.root}${country.idd.suffixes[0]}`;
          } else {
            callingCode = country.idd.root;
          }
          
          // Clean up calling code (remove any extra spaces)
          callingCode = callingCode.replace(/\s/g, '');
          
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
        .filter(country => country.code && country.code !== '+' && country.code.length > 1)
        .sort((a, b) => a.name.localeCompare(b.name));
      
      if (formattedCountries.length === 0) {
        throw new Error('No valid countries found from primary API');
      }
      
      // Cache the results
      countriesCache = formattedCountries;
      countriesCacheTimestamp = Date.now();
      
      return formattedCountries;
        
    } catch (error) {
      console.error('Failed to fetch countries from RestCountries:', error);
      
      // Try backup API
      try {
        const backupData = await this.getCountriesBackup();
        countriesCache = backupData;
        countriesCacheTimestamp = Date.now();
        return backupData;
      } catch (backupError) {
        console.error('Backup API also failed:', backupError);
        throw new Error('Unable to load countries. Please check your internet connection and refresh the page.');
      }
    }
  },
  
  // Backup API - CountriesNow
  async getCountriesBackup() {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000);
      
      const response = await fetch('https://countriesnow.space/api/v0.1/countries/codes', {
        signal: controller.signal
      });
      
      clearTimeout(timeoutId);
      
      if (!response.ok) {
        throw new Error(`Backup API failed with status: ${response.status}`);
      }
      
      const data = await response.json();
      

      let countriesArray = null;
      
      if (data.error === false && data.data && Array.isArray(data.data)) {
        countriesArray = data.data;
      } else if (data.data && Array.isArray(data.data)) {
        countriesArray = data.data;
      } else if (Array.isArray(data)) {
        countriesArray = data;
      } else if (data.countries && Array.isArray(data.countries)) {
        countriesArray = data.countries;
      }
      
      if (!countriesArray || countriesArray.length === 0) {
        throw new Error('No countries data in backup API response');
      }
      
      const formattedCountries = countriesArray
        .filter(item => {
          // Handle different property names
          const dialCode = item.dial_code || item.dialCode || item.code || item.callingCode;
          const countryName = item.name || item.countryName;
          const countryCode = item.iso2 || item.iso3 || item.code || item.countryCode;
          
          return dialCode && 
                 dialCode !== '+' && 
                 dialCode.trim() !== '' &&
                 countryName &&
                 countryCode;
        })
        .map(item => {
          const dialCode = item.dial_code || item.dialCode || item.code || item.callingCode;
          const countryName = item.name || item.countryName;
          const countryCode = item.iso2 || item.iso3 || item.code || item.countryCode;
          
          // Clean up dial code
          let cleanDialCode = dialCode.toString().replace(/\s/g, '');
          if (!cleanDialCode.startsWith('+')) {
            cleanDialCode = '+' + cleanDialCode;
          }
          
          return {
            code: cleanDialCode,
            name: countryName,
            isoCode: countryCode.length === 2 ? countryCode : (countryCode.substring(0, 2).toUpperCase()),
            flag: this.getFlagEmoji(countryCode),
            flagUrl: '',
            nativeName: countryName,
            currency: COUNTRY_CURRENCY_MAP[countryCode.substring(0, 2).toUpperCase()] || 'USD'
          };
        })
        .filter(country => country.code && country.code !== '+' && country.isoCode)
        .sort((a, b) => a.name.localeCompare(b.name));
      
      if (formattedCountries.length === 0) {
        throw new Error('No valid countries found from backup API');
      }
      
      return formattedCountries;
      
    } catch (error) {
      console.error('Backup API failed:', error);
      throw error;
    }
  },
  
  // Helper to get flag emoji from ISO code
  getFlagEmoji(countryCode) {
    if (!countryCode || countryCode.length < 2) return '🏳️';
    
    try {
      // Take first two characters if code is longer
      const code = countryCode.substring(0, 2).toUpperCase();
      const codePoints = code
        .split('')
        .map(char => 127397 + char.charCodeAt(0));
      
      return String.fromCodePoint(...codePoints);
    } catch (error) {
      console.warn('Could not generate flag emoji for:', countryCode);
      return '🏳️';
    }
  },
  
// src/services/country.service.js - Updated detectUserCountry method

// Detect user's country based on IP (client-side only)
async detectUserCountry() {
  // Check if we're in a browser environment
  if (typeof window === 'undefined') {
    return null;
  }
  
  // Try to get from localStorage first
  const cachedCountry = localStorage.getItem('detectedCountry');
  const cacheTime = localStorage.getItem('detectedCountryTime');
  
  // Cache for 24 hours
  if (cachedCountry && cacheTime && (Date.now() - parseInt(cacheTime)) < 24 * 60 * 60 * 1000) {
    return cachedCountry;
  }
  
  // Try multiple client-side IP detection services
  const services = [
    {
      url: 'https://ipapi.co/json/',
      parser: (data) => data.country_code
    },
    {
      url: 'https://ipinfo.io/json',
      parser: (data) => data.country
    },
    {
      url: 'https://api.country.is/',
      parser: (data) => data.country
    }
  ];
  
  for (const service of services) {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);
      
      const response = await fetch(service.url, {
        signal: controller.signal,
        mode: 'cors',
        cache: 'no-cache'
      });
      
      clearTimeout(timeoutId);
      
      if (response.ok) {
        const data = await response.json();
        const countryCode = service.parser(data);
        
        if (countryCode && countryCode.length === 2) {
          // Cache the result
          localStorage.setItem('detectedCountry', countryCode);
          localStorage.setItem('detectedCountryTime', Date.now().toString());
          return countryCode;
        }
      }
    } catch (error) {
      console.log(`IP detection failed for ${service.url}:`, error);
      continue;
    }
  }
  
  // Browser-based fallback detection
  return this.getBrowserFallbackCountry();
},

// Browser-based fallback when IP detection fails
getBrowserFallbackCountry() {
  try {
    // Method 1: Browser language
    const browserLang = navigator.language || navigator.userLanguage;
    if (browserLang) {
      const parts = browserLang.split('-');
      if (parts.length > 1 && parts[1] && parts[1].length === 2) {
        return parts[1].toUpperCase();
      }
    }
    
    // Method 2: Timezone
    const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (timezone) {
      const timezoneCountryMap = {
        'Africa/Kigali': 'RW',
        'Africa/Nairobi': 'KE',
        'Africa/Dar_es_Salaam': 'TZ',
        'Africa/Kampala': 'UG',
        'Africa/Addis_Ababa': 'ET',
        'Africa/Johannesburg': 'ZA',
        'Africa/Lagos': 'NG',
        'America/New_York': 'US',
        'America/Los_Angeles': 'US',
        'America/Chicago': 'US',
        'America/Toronto': 'CA',
        'Europe/London': 'GB',
        'Europe/Paris': 'FR',
        'Europe/Berlin': 'DE',
        'Asia/Tokyo': 'JP',
        'Asia/Shanghai': 'CN',
        'Asia/Kolkata': 'IN',
        'Australia/Sydney': 'AU',
        'Australia/Melbourne': 'AU'
      };
      
      if (timezoneCountryMap[timezone]) {
        return timezoneCountryMap[timezone];
      }
      
      // Extract region from timezone
      const region = timezone.split('/')[0];
      const regionMap = {
        'Africa': 'RW',
        'America': 'US',
        'Asia': 'CN',
        'Europe': 'GB',
        'Australia': 'AU'
      };
      
      if (regionMap[region]) {
        return regionMap[region];
      }
    }
    
    // Method 3: Accept-Language header (simulated in browser)
    if (navigator.languages && navigator.languages.length > 0) {
      for (const lang of navigator.languages) {
        const parts = lang.split('-');
        if (parts.length > 1 && parts[1] && parts[1].length === 2) {
          return parts[1].toUpperCase();
        }
      }
    }
  } catch (error) {
    console.log('Browser fallback detection failed:', error);
  }
  
  return null; // Return null instead of default
},
  // Find country by ISO code
  findCountryByIsoCode(isoCode, countries) {
    if (!isoCode || !countries || !Array.isArray(countries) || countries.length === 0) {
      return null;
    }
    
    const upperCode = isoCode.toUpperCase();
    const country = countries.find(c => c.isoCode === upperCode);
    
    return country || null;
  },
  
  // Get country by code
  getCountryByCode(code, countries) {
    if (!code || !countries || !Array.isArray(countries) || countries.length === 0) {
      return null;
    }
    
    const cleanCode = code.startsWith('+') ? code : `+${code}`;
    return countries.find(c => c.code === cleanCode) || null;
  },
  
  // Clear cache (useful for testing)
  clearCache() {
    countriesCache = null;
    countriesCacheTimestamp = null;
    sessionStorage.removeItem('detectedCountry');
  }
};