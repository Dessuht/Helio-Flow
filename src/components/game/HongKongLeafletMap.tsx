import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { District, RivalFaction } from '@/types/game';

interface HongKongLeafletMapProps {
  districts: District[];
  selectedDistrict: District | null;
  onDistrictSelect: (district: District) => void;
  playerFamilyName?: string;
  isIndependent?: boolean; // true if player started their own family
}

// Hong Kong district coordinates (approximate centers)
const DISTRICT_COORDS: Record<string, [number, number]> = {
  'Central': [22.2820, 114.1588],
  'Wan Chai': [22.2783, 114.1747],
  'Causeway Bay': [22.2800, 114.1850],
  'Tsim Sha Tsui': [22.2988, 114.1722],
  'Mong Kok': [22.3193, 114.1694],
  'Kowloon City': [22.3282, 114.1915],
  'Sham Shui Po': [22.3303, 114.1622],
  'Yau Ma Tei': [22.3119, 114.1708],
  'Jordan': [22.3048, 114.1713],
  'Aberdeen': [22.2480, 114.1535],
  'Stanley': [22.2180, 114.2140],
  'Repulse Bay': [22.2360, 114.1970],
};

// Faction colors - Sun Yee On uses amber/gold
const FACTION_COLORS: Record<RivalFaction | 'player' | 'Sun Yee On' | 'contested', string> = {
  'none': '#6b7280',
  '14K': '#dc2626',
  'Wo Shing Wo': '#2563eb',
  'Big Circle Boys': '#16a34a',
  'player': '#f59e0b', // Only used if independent
  'Sun Yee On': '#f59e0b', // Family color (amber)
  'contested': '#8b5cf6',
};

const getDistrictFaction = (district: District): RivalFaction | 'player' | 'contested' => {
  if (district.controlPercent > 50) return 'player';
  if (district.rivalPresence > 50 && district.rivalFaction) return district.rivalFaction;
  if (district.controlPercent > 20 && district.rivalPresence > 20) return 'contested';
  return district.rivalFaction || 'none';
};

export const HongKongLeafletMap = ({ 
  districts, 
  selectedDistrict, 
  onDistrictSelect,
  playerFamilyName = 'Sun Yee On',
  isIndependent = false,
}: HongKongLeafletMapProps) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersRef = useRef<L.CircleMarker[]>([]);
  const [mapReady, setMapReady] = useState(false);
  
  // Determine player legend label
  const playerLegendLabel = isIndependent ? 'You' : playerFamilyName;

  // Initialize map after component mounts and container has dimensions
  useEffect(() => {
    if (!mapRef.current) return;
    
    // Wait for next frame to ensure container has dimensions
    const timer = setTimeout(() => {
      if (mapInstanceRef.current || !mapRef.current) return;
      
      try {
        // Initialize map centered on Hong Kong with zoom constraints
        const map = L.map(mapRef.current, {
          center: [22.3193, 114.1694], // Hong Kong center
          zoom: 13,
          minZoom: 12, // Can't zoom out past this
          maxZoom: 15,
          zoomControl: true,
          attributionControl: false,
          maxBounds: [
            [22.20, 114.05], // Southwest corner (tighter)
            [22.45, 114.30], // Northeast corner (tighter)
          ],
          maxBoundsViscosity: 1.0,
        });

        // Use CartoDB dark tiles (free, no API key needed)
        L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
          maxZoom: 15,
          minZoom: 12,
        }).addTo(map);

        mapInstanceRef.current = map;
        setMapReady(true);
        
        // Force a resize to ensure tiles load
        setTimeout(() => map.invalidateSize(), 100);
      } catch (error) {
        console.error('Failed to initialize map:', error);
      }
    }, 100);

    return () => {
      clearTimeout(timer);
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  // Update markers when districts change OR when map becomes ready
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || !mapReady) {
      console.log('[Map] Waiting for map to be ready...', { mapReady, hasMap: !!map });
      return;
    }

    console.log('[Map] Adding markers for', districts.length, 'districts');

    // Clear existing markers
    markersRef.current.forEach(marker => marker.remove());
    markersRef.current = [];

    // Add district markers
    districts.forEach(district => {
      const coords = DISTRICT_COORDS[district.name];
      if (!coords) {
        console.log('[Map] No coords for district:', district.name);
        return;
      }

      const faction = getDistrictFaction(district);
      const color = FACTION_COLORS[faction];
      const isSelected = selectedDistrict?.id === district.id;

      // Create circle marker
      const marker = L.circleMarker(coords, {
        radius: isSelected ? 20 : 15,
        fillColor: color,
        fillOpacity: district.explored ? 0.7 : 0.3,
        color: isSelected ? '#ffffff' : color,
        weight: isSelected ? 3 : 1,
      }).addTo(map);

      // Add popup
      const popupContent = `
        <div style="min-width: 120px;">
          <strong>${district.name}</strong>
          ${district.explored ? `
            <br/>Control: ${district.controlPercent}%
            <br/>Rival: ${district.rivalPresence}%
            ${district.rivalFaction && district.rivalFaction !== 'none' ? `<br/>Faction: ${district.rivalFaction}` : ''}
          ` : '<br/><em>Unexplored</em>'}
        </div>
      `;
      marker.bindPopup(popupContent);

      // Click handler
      marker.on('click', () => {
        onDistrictSelect(district);
      });

      markersRef.current.push(marker);
    });

    console.log('[Map] Added', markersRef.current.length, 'markers');

    // Pan to selected district
    if (selectedDistrict) {
      const coords = DISTRICT_COORDS[selectedDistrict.name];
      if (coords) {
        map.panTo(coords, { animate: true });
      }
    }
  }, [districts, selectedDistrict, onDistrictSelect, mapReady]);

  return (
    <div className="relative w-full overflow-hidden rounded-lg" style={{ height: '320px' }}>
      {/* Custom styles for Leaflet zoom controls */}
      <style>{`
        .leaflet-control-zoom {
          margin-top: 50px !important;
          margin-left: 8px !important;
        }
        .leaflet-control-zoom a {
          width: 28px !important;
          height: 28px !important;
          line-height: 26px !important;
          font-size: 14px !important;
        }
      `}</style>
      <div ref={mapRef} className="absolute inset-0" style={{ minHeight: '320px', zIndex: 1 }} />
      
      {!mapReady && (
        <div className="absolute inset-0 flex items-center justify-center bg-muted/50 rounded-lg">
          <p className="text-sm text-muted-foreground">Loading map...</p>
        </div>
      )}
      
      {/* Compact Legend - horizontal bar at top */}
      <div className="absolute top-2 left-2 right-2 flex items-center justify-center gap-3 p-2 rounded-lg bg-card/80 backdrop-blur border border-border z-[1000]">
        <div className="flex items-center gap-1">
          <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: FACTION_COLORS['Sun Yee On'] }} />
          <span className="text-[10px] text-muted-foreground">{playerLegendLabel}</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: FACTION_COLORS['14K'] }} />
          <span className="text-[10px] text-muted-foreground">14K</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: FACTION_COLORS['Wo Shing Wo'] }} />
          <span className="text-[10px] text-muted-foreground">WSW</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: FACTION_COLORS['Big Circle Boys'] }} />
          <span className="text-[10px] text-muted-foreground">BCB</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: FACTION_COLORS.contested }} />
          <span className="text-[10px] text-muted-foreground">??</span>
        </div>
      </div>
    </div>
  );
};
