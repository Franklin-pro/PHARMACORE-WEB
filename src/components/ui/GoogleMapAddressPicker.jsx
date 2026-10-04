import { useState, useRef, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { MapPin, Search } from 'lucide-react';


export const GoogleMapAddressPicker = ({ onAddressSelect, initialAddress = '', initialLat = -1.9441, initialLng = 30.0619 }) => {
  const [address, setAddress] = useState(initialAddress);
  const [coordinates, setCoordinates] = useState({ lat: initialLat, lng: initialLng });
  const [map, setMap] = useState(null);
  const [marker, setMarker] = useState(null);
  const [autocomplete, setAutocomplete] = useState(null);
  const mapRef = useRef(null);
  const searchInputRef = useRef(null);

  useEffect(() => {
    if (window.google) {
      initializeMap();
    } else {
      loadGoogleMapsScript();
    }
  }, []);

  const loadGoogleMapsScript = () => {
    if (document.querySelector('script[src*="maps.googleapis.com"]')) return;
    
    const script = document.createElement('script');
    // script.src = `https://maps.googleapis.com/maps/api/js?key=${import.meta.env.VITE_GOOGLE_MAPS_API_KEY}&libraries=places&callback=initMap`;
    script.async = true;
    script.defer = true;
    window.initMap = initializeMap;
    document.head.appendChild(script);
  };

  const initializeMap = () => {
    const mapInstance = new window.google.maps.Map(mapRef.current, {
      center: coordinates,
      zoom: 13,
      mapTypeControl: false,
      streetViewControl: false,
      fullscreenControl: false,
    });

    const markerInstance = new window.google.maps.Marker({
      position: coordinates,
      map: mapInstance,
      draggable: true,
      title: 'Pharmacy Location'
    });

    const autocompleteInstance = new window.google.maps.places.Autocomplete(searchInputRef.current, {
      types: ['address'],
      componentRestrictions: { country: ['rw', 'ke', 'ug', 'tz'] } // East African countries
    });

    // Handle marker drag
    markerInstance.addListener('dragend', (event) => {
      const newCoords = {
        lat: event.latLng.lat(),
        lng: event.latLng.lng()
      };
      setCoordinates(newCoords);
      reverseGeocode(newCoords);
    });

    // Handle map click
    mapInstance.addListener('click', (event) => {
      const newCoords = {
        lat: event.latLng.lat(),
        lng: event.latLng.lng()
      };
      setCoordinates(newCoords);
      markerInstance.setPosition(newCoords);
      reverseGeocode(newCoords);
    });

    // Handle autocomplete selection
    autocompleteInstance.addListener('place_changed', () => {
      const place = autocompleteInstance.getPlace();
      if (place.geometry) {
        const newCoords = {
          lat: place.geometry.location.lat(),
          lng: place.geometry.location.lng()
        };
        const formattedAddress = formatAddressComponents(place.address_components);
        setCoordinates(newCoords);
        setAddress(formattedAddress);
        mapInstance.setCenter(newCoords);
        markerInstance.setPosition(newCoords);
      }
    });

    setMap(mapInstance);
    setMarker(markerInstance);
    setAutocomplete(autocompleteInstance);
  };

  const reverseGeocode = (coords) => {
    const geocoder = new window.google.maps.Geocoder();
    geocoder.geocode({ location: coords }, (results, status) => {
      if (status === 'OK' && results[0]) {
        const addressComponents = results[0].address_components;
        const formattedAddress = formatAddressComponents(addressComponents);
        setAddress(formattedAddress);
      }
    });
  };

  const formatAddressComponents = (components) => {
    let street = '', district = '', city = '', country = '';
    
    components.forEach(component => {
      const types = component.types;
      if (types.includes('street_number') || types.includes('route')) {
        street += component.long_name + ' ';
      } else if (types.includes('sublocality') || types.includes('administrative_area_level_2')) {
        district = component.long_name;
      } else if (types.includes('locality') || types.includes('administrative_area_level_1')) {
        city = component.long_name;
      } else if (types.includes('country')) {
        country = component.long_name;
      }
    });
    
    return `${street.trim()}, ${district}, ${city}, ${country}`.replace(/,\s*,/g, ',').replace(/^,\s*|,\s*$/g, '');
  };

  const handleSaveLocation = () => {
    if (!address || !coordinates.lat || !coordinates.lng) {
      alert('Please select a valid address');
      return;
    }

    onAddressSelect({
      address,
      latitude: coordinates.lat,
      longitude: coordinates.lng
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MapPin className="h-5 w-5" />
          Pharmacy Location
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="address-search">Search Address</Label>
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              ref={searchInputRef}
              id="address-search"
              placeholder="Search for pharmacy address..."
              className="pl-10"
            />
          </div>
        </div>

        <div className="h-64 w-full rounded-lg overflow-hidden border">
          <div ref={mapRef} className="w-full h-full" />
        </div>

        {address && (
          <div className="space-y-2">
            <Label>Selected Address</Label>
            <div className="p-3 bg-muted rounded-lg">
              <p className="text-sm">{address}</p>
              <p className="text-xs text-muted-foreground mt-1">
                Coordinates: {coordinates.lat.toFixed(6)}, {coordinates.lng.toFixed(6)}
              </p>
            </div>
          </div>
        )}

        <Button onClick={handleSaveLocation} className="w-full">
          <MapPin className="h-4 w-4 mr-2" />
          Use This Location
        </Button>
      </CardContent>
    </Card>
  );
};