// src/services/country.service.js
import { toast } from 'sonner';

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
      return countries
        .filter(country => country.idd?.root && country.idd?.suffixes)
        .map(country => {
          // Get the primary calling code
          let callingCode = '';
          if (country.idd.suffixes.length === 1) {
            callingCode = `${country.idd.root}${country.idd.suffixes[0]}`;
          } else if (country.idd.suffixes.length > 0) {
            // Take the first suffix as primary
            callingCode = `${country.idd.root}${country.idd.suffixes[0]}`;
          }
          
          return {
            code: callingCode,
            name: country.name.common,
            isoCode: country.cca2,
            flag: country.flags?.svg || country.flags?.png || '',
            nativeName: country.name.official
          };
        })
        .filter(country => country.code) // Remove countries without calling codes
        .sort((a, b) => a.name.localeCompare(b.name));
        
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
        return data.data
          .map(country => ({
            code: country.dial_code,
            name: country.name,
            isoCode: country.iso3,
            flag: this.getFlagEmoji(country.iso2),
            nativeName: country.name
          }))
          .filter(country => country.code)
          .sort((a, b) => a.name.localeCompare(b.name));
      }
      return this.getDefaultCountries();
    } catch (error) {
      console.error('Backup API failed:', error);
      throw error;
    }
  },
  
  // Fallback to a curated list of common countries
  getDefaultCountries() {
    return [
      { code: '+250', name: 'Rwanda', isoCode: 'RW', flag: '🇷🇼', nativeName: 'Rwanda' },
      { code: '+256', name: 'Uganda', isoCode: 'UG', flag: '🇺🇬', nativeName: 'Uganda' },
      { code: '+255', name: 'Tanzania', isoCode: 'TZ', flag: '🇹🇿', nativeName: 'Tanzania' },
      { code: '+254', name: 'Kenya', isoCode: 'KE', flag: '🇰🇪', nativeName: 'Kenya' },
      { code: '+1', name: 'United States', isoCode: 'US', flag: '🇺🇸', nativeName: 'United States' },
      { code: '+44', name: 'United Kingdom', isoCode: 'GB', flag: '🇬🇧', nativeName: 'United Kingdom' },
      { code: '+91', name: 'India', isoCode: 'IN', flag: '🇮🇳', nativeName: 'India' },
      { code: '+27', name: 'South Africa', isoCode: 'ZA', flag: '🇿🇦', nativeName: 'South Africa' },
      { code: '+234', name: 'Nigeria', isoCode: 'NG', flag: '🇳🇬', nativeName: 'Nigeria' },
      { code: '+237', name: 'Cameroon', isoCode: 'CM', flag: '🇨🇲', nativeName: 'Cameroon' },
      { code: '+243', name: 'DR Congo', isoCode: 'CD', flag: '🇨🇩', nativeName: 'Democratic Republic of the Congo' },
      { code: '+33', name: 'France', isoCode: 'FR', flag: '🇫🇷', nativeName: 'France' },
      { code: '+49', name: 'Germany', isoCode: 'DE', flag: '🇩🇪', nativeName: 'Germany' },
      { code: '+86', name: 'China', isoCode: 'CN', flag: '🇨🇳', nativeName: 'China' },
      { code: '+81', name: 'Japan', isoCode: 'JP', flag: '🇯🇵', nativeName: 'Japan' },
      { code: '+61', name: 'Australia', isoCode: 'AU', flag: '🇦🇺', nativeName: 'Australia' },
      { code: '+55', name: 'Brazil', isoCode: 'BR', flag: '🇧🇷', nativeName: 'Brazil' },
      { code: '+52', name: 'Mexico', isoCode: 'MX', flag: '🇲🇽', nativeName: 'Mexico' },
      { code: '+90', name: 'Turkey', isoCode: 'TR', flag: '🇹🇷', nativeName: 'Turkey' },
      { code: '+966', name: 'Saudi Arabia', isoCode: 'SA', flag: '🇸🇦', nativeName: 'Saudi Arabia' },
    ];
  },
  
  // Helper to get flag emoji from ISO code
  getFlagEmoji(countryCode) {
    if (!countryCode) return '🏳️';
    
    const codePoints = countryCode
      .toUpperCase()
      .split('')
      .map(char => 127397 + char.charCodeAt());
    
    return String.fromCodePoint(...codePoints);
  },
  
  // Detect user's country based on IP (for default selection)
  async detectUserCountry() {
    try {
      const response = await fetch('https://ipapi.co/json/');
      if (!response.ok) throw new Error('IP detection failed');
      
      const data = await response.json();
      return data.country_code; // Returns ISO code like 'RW', 'US', etc.
    } catch (error) {
      return 'RW'; // Default to Rwanda if detection fails
    }
  },
  
  // Find country by ISO code
  findCountryByIsoCode(isoCode, countries) {
    return countries.find(country => 
      country.isoCode === isoCode.toUpperCase() || 
      country.name.toLowerCase().includes(isoCode.toLowerCase())
    );
  }
};