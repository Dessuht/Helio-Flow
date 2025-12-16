import { useEffect, useRef, useState } from 'react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import { District } from '@/types/game';
import { Input } from '@/components/ui/input';
import { Map, Eye } from 'lucide-react';

interface HongKongMapProps {
  districts: District[];
  selectedDistrict: District | null;
  onDistrictSelect: (district: District) => void;
  mapboxToken?: string;
}

// Hong Kong district coordinates (approximate centers)
const DISTRICT_COORDS: Record<string, [number, number]> = {
  'Central': [114.1588, 22.2817],
  'Admiralty': [114.1655, 22.2793],
  'Wan Chai': [114.1733, 22.2783],
  'Causeway Bay': [114.1849, 22.2801],
  'North Point': [114.2001, 22.2912],
  'Sheung Wan': [114.1504, 22.2869],
  'Sai Ying Pun': [114.1421, 22.2859],
  'Kennedy Town': [114.1286, 22.2817],
  'Happy Valley': [114.1842, 22.2698],
  'Tai Hang': [114.1921, 22.2763],
  'The Peak': [114.1495, 22.2707],
  'Mid-Levels': [114.1522, 22.2802],
  'Aberdeen': [114.1534, 22.2481],
  'Ap Lei Chau': [114.1533, 22.2399],
  'Wong Chuk Hang': [114.1689, 22.2478],
  'Stanley': [114.2119, 22.2194],
  'Repulse Bay': [114.1977, 22.2369],
  'Shau Kei Wan': [114.2281, 22.2794],
  'Chai Wan': [114.2373, 22.2644],
  'Kowloon City': [114.1871, 22.3282],
  'Mong Kok': [114.1694, 22.3193],
  'Yau Ma Tei': [114.1703, 22.3134],
  'Tsim Sha Tsui': [114.1722, 22.2988],
  'Jordan': [114.1711, 22.3049],
  'Sham Shui Po': [114.1632, 22.3308],
};

// Faction colors with opacity for map overlays
const FACTION_COLORS: Record<string, string> = {
  'player': 'rgba(34, 197, 94, 0.6)',      // Green - primary
  '14K': 'rgba(236, 72, 153, 0.6)',        // Pink/Magenta
  'Wo Shing Wo': 'rgba(251, 191, 36, 0.6)', // Gold/Yellow
  'Big Circle Boys': 'rgba(239, 68, 68, 0.6)', // Red
  'neutral': 'rgba(107, 114, 128, 0.3)',   // Gray
  'contested': 'rgba(168, 85, 247, 0.5)',  // Purple
};

const getFactionFromDistrict = (district: District): string => {
  if (district.controlPercent >= 50) return 'player';
  if (district.rivalPresence >= 70) {
    return district.rivalFaction || '14K';
  }
  if (district.rivalPresence >= 30 && district.controlPercent >= 20) return 'contested';
  return 'neutral';
};

export const HongKongMap = ({ districts, selectedDistrict, onDistrictSelect, mapboxToken }: HongKongMapProps) => {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<mapboxgl.Map | null>(null);
  const markersRef = useRef<mapboxgl.Marker[]>([]);
  const [token, setToken] = useState(mapboxToken || '');
  const [mapLoaded, setMapLoaded] = useState(false);

  useEffect(() => {
    if (!mapContainer.current || !token) return;

    mapboxgl.accessToken = token;

    map.current = new mapboxgl.Map({
      container: mapContainer.current,
      style: 'mapbox://styles/mapbox/dark-v11',
      center: [114.17, 22.28],
      zoom: 11.5,
      pitch: 45,
      bearing: -17.6,
    });

    map.current.addControl(
      new mapboxgl.NavigationControl({ visualizePitch: true }),
      'top-right'
    );

    map.current.on('load', () => {
      setMapLoaded(true);
    });

    return () => {
      markersRef.current.forEach(m => m.remove());
      map.current?.remove();
    };
  }, [token]);

  // Add district markers when map is loaded
  useEffect(() => {
    if (!map.current || !mapLoaded) return;

    // Clear existing markers
    markersRef.current.forEach(m => m.remove());
    markersRef.current = [];

    districts.forEach((district) => {
      const coords = DISTRICT_COORDS[district.name];
      if (!coords) return;

      const faction = getFactionFromDistrict(district);
      const color = FACTION_COLORS[faction];

      // Create marker element
      const el = document.createElement('div');
      el.className = 'district-marker';
      el.style.cssText = `
        width: 60px;
        height: 60px;
        border-radius: 50%;
        background: ${color};
        border: 2px solid ${faction === 'player' ? '#22c55e' : faction === 'neutral' ? '#6b7280' : '#fff'};
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        transition: transform 0.2s, box-shadow 0.2s;
        box-shadow: 0 4px 12px rgba(0,0,0,0.4);
      `;

      el.innerHTML = `
        <span style="font-size: 8px; font-weight: 600; color: white; text-shadow: 0 1px 2px rgba(0,0,0,0.8); text-align: center; line-height: 1.1; padding: 2px;">${district.name}</span>
        ${district.explored ? `<span style="font-size: 10px; font-weight: bold; color: white; text-shadow: 0 1px 2px rgba(0,0,0,0.8);">${district.controlPercent}%</span>` : ''}
      `;

      el.addEventListener('mouseenter', () => {
        el.style.transform = 'scale(1.2)';
        el.style.zIndex = '100';
        el.style.boxShadow = '0 8px 24px rgba(0,0,0,0.6)';
      });

      el.addEventListener('mouseleave', () => {
        el.style.transform = 'scale(1)';
        el.style.zIndex = '1';
        el.style.boxShadow = '0 4px 12px rgba(0,0,0,0.4)';
      });

      el.addEventListener('click', () => {
        onDistrictSelect(district);
      });

      const marker = new mapboxgl.Marker({ element: el })
        .setLngLat(coords)
        .addTo(map.current!);

      markersRef.current.push(marker);
    });
  }, [districts, mapLoaded, onDistrictSelect]);

  // Fly to selected district
  useEffect(() => {
    if (!map.current || !selectedDistrict || !mapLoaded) return;
    const coords = DISTRICT_COORDS[selectedDistrict.name];
    if (coords) {
      map.current.flyTo({ center: coords, zoom: 14, duration: 1000 });
    }
  }, [selectedDistrict, mapLoaded]);

  if (!token) {
    return (
      <div className="card-noir rounded-lg p-6">
        <div className="flex items-center gap-2 mb-4">
          <Map className="h-5 w-5 text-accent" />
          <h2 className="font-display text-lg text-foreground">Hong Kong Territory Map</h2>
        </div>
        <p className="text-sm text-muted-foreground mb-4">
          Enter your Mapbox public token to view the territory map. Get one free at{' '}
          <a href="https://mapbox.com" target="_blank" rel="noopener noreferrer" className="text-primary underline">
            mapbox.com
          </a>
        </p>
        <Input
          placeholder="pk.eyJ1Ijo..."
          value={token}
          onChange={(e) => setToken(e.target.value)}
          className="bg-muted border-border"
        />
      </div>
    );
  }

  return (
    <div className="card-noir rounded-lg overflow-hidden">
      <div className="flex items-center justify-between p-3 border-b border-border">
        <div className="flex items-center gap-2">
          <Map className="h-5 w-5 text-accent" />
          <h2 className="font-display text-foreground">Hong Kong Territory</h2>
        </div>
        {selectedDistrict && (
          <span className="text-sm text-muted-foreground">{selectedDistrict.name}</span>
        )}
      </div>

      <div ref={mapContainer} className="h-[400px] w-full" />

      {/* Legend */}
      <div className="flex flex-wrap gap-3 p-3 border-t border-border text-xs">
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded-full" style={{ background: FACTION_COLORS.player }} />
          <span className="text-muted-foreground">Your Territory</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded-full" style={{ background: FACTION_COLORS['14K'] }} />
          <span className="text-muted-foreground">14K</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded-full" style={{ background: FACTION_COLORS['Wo Shing Wo'] }} />
          <span className="text-muted-foreground">Wo Shing Wo</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded-full" style={{ background: FACTION_COLORS['Big Circle Boys'] }} />
          <span className="text-muted-foreground">Big Circle Boys</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded-full" style={{ background: FACTION_COLORS.contested }} />
          <span className="text-muted-foreground">Contested</span>
        </div>
      </div>
    </div>
  );
};
