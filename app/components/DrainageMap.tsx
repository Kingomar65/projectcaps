import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { DrainageDevice } from '../utils/mockApi';

interface DrainageMapProps {
  devices: DrainageDevice[];
  height?: string;
  editable?: boolean;
  onMarkerMove?: (id: number, lat: number, lng: number) => void;
}

export function DrainageMap({ devices, height = '500px', editable = false, onMarkerMove }: DrainageMapProps) {
  const mapRef = useRef<L.Map | null>(null);
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const markersRef = useRef<Map<number, L.CircleMarker>>(new Map());

  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    // Initialize map
    const map = L.map(mapContainerRef.current).setView([14.60, 121.10], 13);
    mapRef.current = map;

    // Add tile layer
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '© OpenStreetMap contributors'
    }).addTo(map);

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (!mapRef.current) return;

    const map = mapRef.current;

    // Clear existing markers
    markersRef.current.forEach(marker => marker.remove());
    markersRef.current.clear();

    // Add markers for each device
    devices.forEach(device => {
      let color = 'green';
      
      if (device.float_switch === 1) {
        color = 'red';
      } else if (device.water_detected === 1) {
        color = 'yellow';
      }

      const marker = L.circleMarker(
        [device.latitude, device.longitude],
        {
          color: color,
          fillColor: color,
          fillOpacity: 0.6,
          radius: 8,
          weight: 2
        }
      ).addTo(map);

      marker.bindPopup(`
        <div style="min-width: 200px;">
          <strong style="font-size: 14px;">${device.name}</strong><br/>
          <div style="margin-top: 8px; font-size: 12px;">
            <strong>Drainage ID:</strong> ${device.drainage_id}<br/>
            <strong>Water Detected:</strong> ${device.water_detected ? 'Yes' : 'No'}<br/>
            <strong>Float Switch:</strong> ${device.float_switch ? 'Activated' : 'Normal'}<br/>
            <strong>Motor Status:</strong> ${device.motor_status}<br/>
            <strong>Battery:</strong> ${device.battery_level}%<br/>
            <strong>Last Update:</strong> ${device.last_update}
          </div>
        </div>
      `);

      if (editable) {
        marker.dragging?.enable();
        marker.on('dragend', () => {
          const pos = marker.getLatLng();
          if (onMarkerMove) {
            onMarkerMove(device.id, pos.lat, pos.lng);
          }
        });
      }

      markersRef.current.set(device.id, marker);
    });
  }, [devices, editable, onMarkerMove]);

  return (
    <div 
      ref={mapContainerRef} 
      style={{ height, width: '100%', borderRadius: '8px', overflow: 'hidden' }}
      className="shadow-md"
    />
  );
}
