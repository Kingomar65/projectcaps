import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Device } from '../services/api';

interface MapProps {
  devices: Device[];
  center?: [number, number];
  zoom?: number;
  onDeviceClick?: (device: Device) => void;
  height?: string;
}

export function Map({ devices, center = [14.5995, 120.9842], zoom = 12, onDeviceClick, height = '500px' }: MapProps) {
  const mapRef = useRef<L.Map | null>(null);
  const mapContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!mapContainerRef.current) return;

    // Initialize map
    if (!mapRef.current) {
      mapRef.current = L.map(mapContainerRef.current).setView(center, zoom);

      // Add OpenStreetMap tiles
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        maxZoom: 19,
      }).addTo(mapRef.current);
    }

    // Clear existing markers
    mapRef.current.eachLayer((layer) => {
      if (layer instanceof L.Marker) {
        mapRef.current?.removeLayer(layer);
      }
    });

    // Add markers for each device
    devices.forEach((device) => {
      if (!mapRef.current) return;

      // Create custom icon based on status
      const iconColor = getStatusColor(device.status);
      const iconHtml = `
        <div style="
          background-color: ${iconColor};
          width: 30px;
          height: 30px;
          border-radius: 50%;
          border: 3px solid white;
          box-shadow: 0 2px 8px rgba(0,0,0,0.3);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 16px;
        ">
          💧
        </div>
      `;

      const customIcon = L.divIcon({
        html: iconHtml,
        className: 'custom-marker',
        iconSize: [30, 30],
        iconAnchor: [15, 15],
      });

      // Create marker
      const marker = L.marker([device.latitude, device.longitude], {
        icon: customIcon,
      }).addTo(mapRef.current);

      // Create popup content
      const popupContent = `
        <div style="min-width: 200px; font-family: system-ui, -apple-system, sans-serif;">
          <h3 style="margin: 0 0 8px 0; font-size: 14px; font-weight: 600; color: #1e293b;">
            ${device.location_name}
          </h3>
          <div style="font-size: 12px; color: #64748b;">
            <p style="margin: 4px 0;"><strong>Device ID:</strong> ${device.device_id}</p>
            <p style="margin: 4px 0;"><strong>Status:</strong> 
              <span style="
                display: inline-block;
                padding: 2px 8px;
                border-radius: 4px;
                background-color: ${iconColor};
                color: white;
                font-size: 10px;
                font-weight: 600;
                text-transform: uppercase;
              ">${device.status}</span>
            </p>
            <p style="margin: 4px 0;"><strong>Water Level:</strong> ${device.water_level}%</p>
            <p style="margin: 4px 0;"><strong>Battery:</strong> ${device.battery_level}%</p>
            <p style="margin: 4px 0;"><strong>Last Update:</strong> ${formatTimestamp(device.last_update)}</p>
          </div>
        </div>
      `;

      marker.bindPopup(popupContent);

      // Add click event
      if (onDeviceClick) {
        marker.on('click', () => onDeviceClick(device));
      }
    });

    return () => {
      // Cleanup on unmount
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, [devices, center, zoom, onDeviceClick]);

  return <div ref={mapContainerRef} style={{ width: '100%', height }} className="rounded-lg overflow-hidden border border-border" />;
}

function getStatusColor(status: string): string {
  switch (status) {
    case 'normal':
      return '#10b981'; // green
    case 'warning':
      return '#f59e0b'; // amber
    case 'critical':
      return '#ef4444'; // red
    case 'offline':
      return '#64748b'; // gray
    default:
      return '#64748b';
  }
}

function formatTimestamp(timestamp: string): string {
  const date = new Date(timestamp);
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const minutes = Math.floor(diff / 60000);
  
  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes}m ago`;
  
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}
