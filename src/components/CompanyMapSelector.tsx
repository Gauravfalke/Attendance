import React, { useState, useEffect, useRef } from 'react';
import { 
  APIProvider, Map, AdvancedMarker, Pin, InfoWindow, useMap, useMapsLibrary 
} from '@vis.gl/react-google-maps';
import { MapPin, Search, Navigation, HelpCircle, Check, Info, Settings } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const API_KEY =
  process.env.GOOGLE_MAPS_PLATFORM_KEY ||
  (import.meta as any).env?.VITE_GOOGLE_MAPS_PLATFORM_KEY ||
  (globalThis as any).GOOGLE_MAPS_PLATFORM_KEY ||
  '';

const hasValidKey = Boolean(API_KEY) && API_KEY !== 'YOUR_API_KEY' && API_KEY.trim() !== '';

export interface OfficeLocation {
  id: string;
  name: string;
  lat: number;
  lng: number;
  address: string;
  color: string;
}

export const OFFICE_LOCATIONS: OfficeLocation[] = [
  {
    id: 'Apex Global Technologies',
    name: 'Apex Global Technologies (HQ)',
    lat: 37.7749,
    lng: -122.4194,
    address: '100 Pine St, San Francisco, CA 94111',
    color: '#10b981', // Emerald
  },
  {
    id: 'Horizon Digital Systems',
    name: 'Horizon Digital Systems (Research Lab)',
    lat: 37.8715,
    lng: -122.2730,
    address: '2121 Berkeley Way, Berkeley, CA 94704',
    color: '#f59e0b', // Amber
  }
];

interface CompanyMapSelectorProps {
  selectedSite: string;
  customSiteName: string;
  onSelectSite: (site: string, customName?: string) => void;
}

// Inner map search controller
function MapSearchBox({ onPlaceSelect }: { onPlaceSelect: (name: string, lat: number, lng: number) => void }) {
  const map = useMap();
  const placesLib = useMapsLibrary('places');
  const [searchQuery, setSearchQuery] = useState('');
  const [autocompleteService, setAutocompleteService] = useState<google.maps.places.AutocompleteService | null>(null);
  const [placesService, setPlacesService] = useState<google.maps.places.PlacesService | null>(null);
  const [predictions, setPredictions] = useState<google.maps.places.AutocompletePrediction[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!placesLib || !map) return;
    setAutocompleteService(new placesLib.AutocompleteService());
    // Create a div wrapper for PlacesService as it requires a DOM element or map node
    const dummyDiv = document.createElement('div');
    setPlacesService(new placesLib.PlacesService(dummyDiv));
  }, [placesLib, map]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearchChange = (val: string) => {
    setSearchQuery(val);
    if (!val.trim() || !autocompleteService) {
      setPredictions([]);
      return;
    }

    autocompleteService.getPlacePredictions(
      {
        input: val,
        locationBias: map ? map.getBounds() : undefined,
      },
      (results, status) => {
        if (status === google.maps.places.PlacesServiceStatus.OK && results) {
          setPredictions(results);
          setIsOpen(true);
        } else {
          setPredictions([]);
        }
      }
    );
  };

  const handlePredictionClick = (prediction: google.maps.places.AutocompletePrediction) => {
    if (!placesService || !map) return;
    setIsOpen(false);
    setSearchQuery(prediction.description);

    placesService.getDetails(
      {
        placeId: prediction.place_id,
        fields: ['name', 'geometry', 'formatted_address'],
      },
      (place, status) => {
        if (status === google.maps.places.PlacesServiceStatus.OK && place && place.geometry?.location) {
          const loc = place.geometry.location;
          const lat = loc.lat();
          const lng = loc.lng();
          const name = place.name || prediction.structured_formatting.main_text;
          
          map.setCenter({ lat, lng });
          map.setZoom(15);
          onPlaceSelect(name, lat, lng);
        }
      }
    );
  };

  return (
    <div ref={wrapperRef} className="absolute top-3 left-3 right-3 z-10 max-w-sm">
      <div className="relative shadow-lg rounded-xl overflow-hidden bg-white border border-slate-100 flex items-center px-3 py-1.5 gap-2">
        <Search className="h-4 w-4 text-slate-400 shrink-0" />
        <input
          type="text"
          placeholder="Search for custom office, cafe, city..."
          value={searchQuery}
          onChange={(e) => handleSearchChange(e.target.value)}
          onFocus={() => predictions.length > 0 && setIsOpen(true)}
          className="w-full text-xs font-semibold text-slate-700 bg-transparent outline-none border-none placeholder-slate-400 py-1"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setPredictions([]);
            }}
            className="text-[10px] text-slate-400 hover:text-slate-600 font-bold px-1"
          >
            Clear
          </button>
        )}
      </div>

      <AnimatePresence>
        {isOpen && predictions.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 5 }}
            className="absolute left-0 right-0 mt-1.5 bg-white border border-slate-100 shadow-xl rounded-xl overflow-hidden max-h-56 overflow-y-auto z-20 divide-y divide-slate-50"
          >
            {predictions.map((p) => (
              <button
                key={p.place_id}
                type="button"
                onClick={() => handlePredictionClick(p)}
                className="w-full text-left px-3 py-2 text-xs hover:bg-slate-50 text-slate-600 font-semibold flex flex-col gap-0.5 cursor-pointer"
              >
                <span className="text-slate-800 font-bold truncate">{p.structured_formatting.main_text}</span>
                <span className="text-[10px] text-slate-400 truncate">{p.structured_formatting.secondary_text}</span>
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function CompanyMapSelector({ selectedSite, customSiteName, onSelectSite }: CompanyMapSelectorProps) {
  const [hoveredOffice, setHoveredOffice] = useState<string | null>(null);
  const [selectedOffice, setSelectedOffice] = useState<OfficeLocation | null>(null);
  
  // Custom pinned site (Remote or Other)
  const [customPin, setCustomPin] = useState<{ lat: number; lng: number; name: string } | null>(null);
  const [customType, setCustomType] = useState<'Remote' | 'Other'>('Remote');

  // Map Instance helper to fly to a location
  const mapRef = useRef<google.maps.Map | null>(null);

  useEffect(() => {
    // If external selection is one of our default offices, synchronize state
    const matchedOffice = OFFICE_LOCATIONS.find(o => o.id === selectedSite);
    if (matchedOffice) {
      setSelectedOffice(matchedOffice);
      setCustomPin(null);
    } else if (selectedSite === 'Remote Work') {
      setSelectedOffice(null);
      if (!customPin) {
        setCustomPin({ lat: 37.7600, lng: -122.4350, name: customSiteName || 'Remote Work (Home/Cafe)' });
      }
      setCustomType('Remote');
    } else if (['Home', 'Office'].includes(selectedSite)) {
      setSelectedOffice(null);
      setCustomPin(null);
    } else if (selectedSite === 'Other') {
      setSelectedOffice(null);
      if (!customPin) {
        setCustomPin({ lat: 37.7800, lng: -122.4200, name: customSiteName || 'Custom Location' });
      }
      setCustomType('Other');
    } else if (!selectedSite) {
      setSelectedOffice(null);
      setCustomPin(null);
    }
  }, [selectedSite, customSiteName]);

  const handleOfficeSelect = (office: OfficeLocation) => {
    setSelectedOffice(office);
    setCustomPin(null);
    onSelectSite(office.id, '');
    if (mapRef.current) {
      mapRef.current.panTo({ lat: office.lat, lng: office.lng });
      mapRef.current.setZoom(14);
    }
  };

  const handleMapClick = (e: any) => {
    if (!e.detail?.latLng) return;
    const { lat, lng } = e.detail.latLng;
    
    // Choose custom mode depending on whether Remote or Other is current, default to Remote
    const type = selectedSite === 'Other' ? 'Other' : 'Remote Work';
    const label = type === 'Remote Work' ? 'Remote Work (Cafe/Home)' : 'Custom Office Location';
    
    setCustomPin({ lat, lng, name: label });
    setCustomType(type === 'Remote Work' ? 'Remote' : 'Other');
    setSelectedOffice(null);
    
    onSelectSite(type, label);
  };

  const handleCustomPlaceSelect = (name: string, lat: number, lng: number) => {
    setCustomPin({ lat, lng, name });
    setCustomType('Other');
    setSelectedOffice(null);
    onSelectSite('Other', name);
  };

  // If Google Maps API key is missing, render the beautifully guided instructions card
  if (!hasValidKey) {
    return (
      <div className="space-y-2" id="map-fallback-root">
        <select
          value={selectedSite}
          onChange={(e) => {
            const val = e.target.value;
            if (val === 'Other') {
              onSelectSite('Other', 'Custom Site');
            } else {
              onSelectSite(val, val);
            }
          }}
          className="block w-full px-3 py-2.5 border border-slate-200 rounded-xl bg-slate-50/50 focus:bg-white focus:ring-2 focus:ring-indigo-500 text-xs font-semibold text-slate-700 cursor-pointer"
        >
          <option value="">-- Select Location --</option>
          <option value="Home">Home</option>
          <option value="Office">Office</option>
          <option value="Other">Other / Custom Location</option>
        </select>

        {selectedSite === 'Other' && (
          <input
            type="text"
            required
            placeholder="Enter custom location name..."
            value={customSiteName === 'Custom Site' ? '' : customSiteName}
            onChange={(e) => onSelectSite('Other', e.target.value)}
            className="block w-full px-3.5 py-2 border border-slate-200 rounded-xl bg-slate-50/50 focus:bg-white focus:ring-2 focus:ring-indigo-500 text-xs font-semibold text-slate-700 placeholder-slate-400 mt-2"
          />
        )}
      </div>
    );
  }

  return (
    <div className="space-y-3" id="live-map-selector-root">
      {/* Selector Info Header */}
      <div className="flex items-center justify-between bg-indigo-50/30 border border-indigo-100/50 rounded-xl px-3 py-2 text-[11px] text-indigo-800">
        <span className="flex items-center gap-1.5 font-semibold">
          <MapPin className="h-3.5 w-3.5 text-indigo-600 animate-bounce" />
          {selectedOffice ? (
            <span>Selected: <strong>{selectedOffice.name}</strong></span>
          ) : customPin ? (
            <span>Pinned {customType === 'Remote' ? 'Remote' : 'Custom'} Site: <strong>{customPin.name}</strong></span>
          ) : (
            <span>Tap on any office pin or map coordinate to select.</span>
          )}
        </span>
        <button
          type="button"
          onClick={() => {
            if (mapRef.current) {
              mapRef.current.setCenter({ lat: 37.7749, lng: -122.4194 });
              mapRef.current.setZoom(10);
            }
          }}
          className="text-[10px] font-extrabold text-indigo-600 hover:underline cursor-pointer flex items-center gap-0.5"
        >
          <Navigation className="h-3 w-3" /> Reset View
        </button>
      </div>

      {/* Map Container */}
      <div className="relative border border-slate-100 rounded-2xl overflow-hidden bg-slate-50 shadow-inner h-80 w-full">
        <APIProvider apiKey={API_KEY} version="weekly">
          <Map
            defaultCenter={{ lat: 37.7749, lng: -122.4194 }}
            defaultZoom={10}
            mapId="DEMO_MAP_ID"
            onClick={handleMapClick}
            onLoad={(map) => { mapRef.current = map; }}
            internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
            style={{ width: '100%', height: '100%' }}
            disableDefaultUI={false}
            zoomControl={true}
            streetViewControl={false}
            mapTypeControl={false}
          >
            {/* Search autocomplete inside map */}
            <MapSearchBox onPlaceSelect={handleCustomPlaceSelect} />

            {/* Office Locations Pins */}
            {OFFICE_LOCATIONS.map((office) => {
              const isSelected = selectedOffice?.id === office.id;
              return (
                <AdvancedMarker
                  key={office.id}
                  position={{ lat: office.lat, lng: office.lng }}
                  onClick={() => handleOfficeSelect(office)}
                  onMouseEnter={() => setHoveredOffice(office.id)}
                  onMouseLeave={() => setHoveredOffice(null)}
                >
                  <Pin 
                    background={office.color} 
                    borderColor={isSelected ? '#ffffff' : office.color}
                    glyphColor="#ffffff" 
                    scale={isSelected ? 1.3 : 1.0}
                  />
                  
                  {/* Hover or selected tooltip info */}
                  {(hoveredOffice === office.id || isSelected) && (
                    <InfoWindow position={{ lat: office.lat, lng: office.lng }} disableAutoPan={true}>
                      <div className="p-1 max-w-[180px] text-slate-800">
                        <p className="font-extrabold text-[11px] leading-tight text-indigo-900">{office.name}</p>
                        <p className="text-[9px] text-slate-500 mt-1 leading-snug">{office.address}</p>
                        {isSelected && (
                          <div className="mt-1 flex items-center gap-0.5 text-[8px] font-black text-emerald-600 uppercase tracking-wider">
                            <Check className="h-2.5 w-2.5" /> Selected Office
                          </div>
                        )}
                      </div>
                    </InfoWindow>
                  )}
                </AdvancedMarker>
              );
            })}

            {/* Dynamic click custom pin (Remote / Other) */}
            {customPin && (
              <AdvancedMarker
                position={{ lat: customPin.lat, lng: customPin.lng }}
                onClick={() => {}}
              >
                <Pin 
                  background={customType === 'Remote' ? '#3b82f6' : '#a855f7'} 
                  borderColor="#ffffff"
                  glyphColor="#ffffff"
                  scale={1.2}
                />
                <InfoWindow position={{ lat: customPin.lat, lng: customPin.lng }} disableAutoPan={true}>
                  <div className="p-1 max-w-[180px] text-slate-800">
                    <p className="font-extrabold text-[11px] text-slate-900 uppercase">
                      📍 {customType === 'Remote' ? 'Remote Work Site' : 'Custom Pinned Site'}
                    </p>
                    <p className="text-[10px] font-semibold text-indigo-600 mt-0.5 italic">"{customPin.name}"</p>
                    <p className="text-[8px] text-slate-400 font-mono mt-1">Lat: {customPin.lat.toFixed(4)}, Lng: {customPin.lng.toFixed(4)}</p>
                  </div>
                </InfoWindow>
              </AdvancedMarker>
            )}
          </Map>
        </APIProvider>
      </div>

      {/* Inline Quick Select Buttons */}
      <div className="grid grid-cols-4 gap-1.5">
        {OFFICE_LOCATIONS.map((office) => {
          const isSelected = selectedOffice?.id === office.id;
          return (
            <button
              key={office.id}
              type="button"
              onClick={() => handleOfficeSelect(office)}
              className={`py-1.5 px-1 rounded-lg border text-[9px] font-extrabold uppercase text-center transition-all cursor-pointer ${
                isSelected 
                  ? 'bg-indigo-50 border-indigo-200 text-indigo-700 font-black' 
                  : 'bg-white hover:bg-slate-50 border-slate-100 text-slate-500'
              }`}
            >
              {office.name.split(' (')[0]}
            </button>
          );
        })}
      </div>
    </div>
  );
}
