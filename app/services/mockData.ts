// Mock Data for Development
// This will be replaced with real API calls in production

import { Device, Alert, MaintenanceRecord, SystemStats } from './api';

export const mockDevices: Device[] = [
  {
    id: 1,
    device_id: 'DRN-001',
    location_name: 'Manila City Hall',
    latitude: 14.5995,
    longitude: 120.9842,
    status: 'normal',
    water_level: 25,
    battery_level: 85,
    last_update: new Date().toISOString(),
  },
  {
    id: 2,
    device_id: 'DRN-002',
    location_name: 'Quezon Avenue',
    latitude: 14.6417,
    longitude: 121.0444,
    status: 'warning',
    water_level: 65,
    battery_level: 72,
    last_update: new Date(Date.now() - 300000).toISOString(),
  },
  {
    id: 3,
    device_id: 'DRN-003',
    location_name: 'EDSA Shrine',
    latitude: 14.5636,
    longitude: 121.0561,
    status: 'critical',
    water_level: 85,
    battery_level: 45,
    last_update: new Date(Date.now() - 120000).toISOString(),
  },
  {
    id: 4,
    device_id: 'DRN-004',
    location_name: 'BGC Central',
    latitude: 14.5547,
    longitude: 121.0481,
    status: 'normal',
    water_level: 30,
    battery_level: 90,
    last_update: new Date(Date.now() - 60000).toISOString(),
  },
  {
    id: 5,
    device_id: 'DRN-005',
    location_name: 'Makati CBD',
    latitude: 14.5547,
    longitude: 121.0244,
    status: 'offline',
    water_level: 0,
    battery_level: 15,
    last_update: new Date(Date.now() - 7200000).toISOString(),
  },
  {
    id: 6,
    device_id: 'DRN-006',
    location_name: 'Roxas Boulevard',
    latitude: 14.5764,
    longitude: 120.9822,
    status: 'warning',
    water_level: 70,
    battery_level: 55,
    last_update: new Date(Date.now() - 180000).toISOString(),
  },
  {
    id: 7,
    device_id: 'DRN-007',
    location_name: 'Ortigas Center',
    latitude: 14.5864,
    longitude: 121.0561,
    status: 'normal',
    water_level: 20,
    battery_level: 88,
    last_update: new Date(Date.now() - 90000).toISOString(),
  },
  {
    id: 8,
    device_id: 'DRN-008',
    location_name: 'Taft Avenue',
    latitude: 14.5547,
    longitude: 120.9928,
    status: 'normal',
    water_level: 35,
    battery_level: 78,
    last_update: new Date(Date.now() - 150000).toISOString(),
  },
];

export const mockAlerts: Alert[] = [
  {
    id: 1,
    device_id: 'DRN-003',
    location_name: 'EDSA Shrine',
    alert_type: 'critical',
    message: 'Critical water level detected - 85%. Immediate attention required!',
    timestamp: new Date(Date.now() - 120000).toISOString(),
    resolved: false,
  },
  {
    id: 2,
    device_id: 'DRN-006',
    location_name: 'Roxas Boulevard',
    alert_type: 'warning',
    message: 'Water level rising - 70%. Monitor closely.',
    timestamp: new Date(Date.now() - 180000).toISOString(),
    resolved: false,
  },
  {
    id: 3,
    device_id: 'DRN-002',
    location_name: 'Quezon Avenue',
    alert_type: 'warning',
    message: 'Water level at 65%. Potential flooding risk.',
    timestamp: new Date(Date.now() - 300000).toISOString(),
    resolved: false,
  },
  {
    id: 4,
    device_id: 'DRN-005',
    location_name: 'Makati CBD',
    alert_type: 'critical',
    message: 'Device offline. Low battery (15%). Maintenance required.',
    timestamp: new Date(Date.now() - 7200000).toISOString(),
    resolved: false,
  },
  {
    id: 5,
    device_id: 'DRN-003',
    location_name: 'EDSA Shrine',
    alert_type: 'warning',
    message: 'Battery level low - 45%. Schedule replacement.',
    timestamp: new Date(Date.now() - 3600000).toISOString(),
    resolved: false,
  },
  {
    id: 6,
    device_id: 'DRN-001',
    location_name: 'Manila City Hall',
    alert_type: 'info',
    message: 'Routine maintenance completed successfully.',
    timestamp: new Date(Date.now() - 86400000).toISOString(),
    resolved: true,
  },
];

export const mockMaintenance: MaintenanceRecord[] = [
  {
    id: 1,
    device_id: 'DRN-005',
    location_name: 'Makati CBD',
    maintenance_type: 'Battery Replacement',
    status: 'pending',
    scheduled_date: new Date(Date.now() + 86400000).toISOString(),
    technician: 'Juan dela Cruz',
    notes: 'Critical - Device offline due to low battery',
  },
  {
    id: 2,
    device_id: 'DRN-003',
    location_name: 'EDSA Shrine',
    maintenance_type: 'Sensor Calibration',
    status: 'in_progress',
    scheduled_date: new Date().toISOString(),
    technician: 'Maria Santos',
    notes: 'Checking water level sensor accuracy',
  },
  {
    id: 3,
    device_id: 'DRN-006',
    location_name: 'Roxas Boulevard',
    maintenance_type: 'Cleaning & Inspection',
    status: 'pending',
    scheduled_date: new Date(Date.now() + 172800000).toISOString(),
    technician: 'Pedro Garcia',
    notes: 'Routine quarterly maintenance',
  },
  {
    id: 4,
    device_id: 'DRN-001',
    location_name: 'Manila City Hall',
    maintenance_type: 'Software Update',
    status: 'completed',
    scheduled_date: new Date(Date.now() - 86400000).toISOString(),
    completed_date: new Date(Date.now() - 43200000).toISOString(),
    technician: 'Ana Reyes',
    notes: 'Firmware upgraded to v2.1.3',
  },
  {
    id: 5,
    device_id: 'DRN-002',
    location_name: 'Quezon Avenue',
    maintenance_type: 'Battery Replacement',
    status: 'pending',
    scheduled_date: new Date(Date.now() + 259200000).toISOString(),
    technician: 'Carlos Rivera',
    notes: 'Preventive - Battery at 72%',
  },
];

export const mockStats: SystemStats = {
  total_devices: 8,
  normal_devices: 4,
  warning_devices: 2,
  critical_devices: 1,
  offline_devices: 1,
  avg_water_level: 41,
  avg_battery_level: 66,
  active_alerts: 5,
};

// Mock authentication
export function mockLogin(username: string, password: string): { success: boolean; token?: string; message?: string } {
  // For development: admin/admin123
  if (username === 'admin' && password === 'admin123') {
    return {
      success: true,
      token: 'mock-jwt-token-' + Date.now(),
    };
  }
  
  return {
    success: false,
    message: 'Invalid username or password',
  };
}
