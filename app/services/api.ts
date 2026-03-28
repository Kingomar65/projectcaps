// API Service for InfinityFree Backend Integration
// Replace 'YOUR_DOMAIN' with your actual InfinityFree domain

const API_BASE_URL = import.meta.env.VITE_API_URL || 'https://your-domain.infinityfreeapp.com/api';

export interface Device {
  id: number;
  device_id: string;
  location_name: string;
  latitude: number;
  longitude: number;
  status: 'normal' | 'warning' | 'critical' | 'offline';
  water_level: number;
  battery_level: number;
  last_update: string;
  maintenance_due?: string;
}

export interface Alert {
  id: number;
  device_id: string;
  location_name: string;
  alert_type: 'critical' | 'warning' | 'info';
  message: string;
  timestamp: string;
  resolved: boolean;
}

export interface MaintenanceRecord {
  id: number;
  device_id: string;
  location_name: string;
  maintenance_type: string;
  status: 'pending' | 'in_progress' | 'completed';
  scheduled_date: string;
  completed_date?: string;
  technician?: string;
  notes?: string;
}

export interface SystemStats {
  total_devices: number;
  normal_devices: number;
  warning_devices: number;
  critical_devices: number;
  offline_devices: number;
  avg_water_level: number;
  avg_battery_level: number;
  active_alerts: number;
}

// Authentication
export async function login(username: string, password: string): Promise<{ success: boolean; token?: string; message?: string }> {
  try {
    const response = await fetch(`${API_BASE_URL}/auth.php`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ username, password }),
    });
    
    if (!response.ok) {
      throw new Error('Login failed');
    }
    
    return await response.json();
  } catch (error) {
    console.error('Login error:', error);
    return { success: false, message: 'Network error. Please check your connection.' };
  }
}

// Get all devices
export async function getDevices(): Promise<Device[]> {
  try {
    const response = await fetch(`${API_BASE_URL}/get_devices.php`);
    
    if (!response.ok) {
      throw new Error('Failed to fetch devices');
    }
    
    const data = await response.json();
    return data.devices || [];
  } catch (error) {
    console.error('Error fetching devices:', error);
    return [];
  }
}

// Get system statistics
export async function getStats(): Promise<SystemStats> {
  try {
    const response = await fetch(`${API_BASE_URL}/get_stats.php`);
    
    if (!response.ok) {
      throw new Error('Failed to fetch stats');
    }
    
    const data = await response.json();
    return data.stats;
  } catch (error) {
    console.error('Error fetching stats:', error);
    return {
      total_devices: 0,
      normal_devices: 0,
      warning_devices: 0,
      critical_devices: 0,
      offline_devices: 0,
      avg_water_level: 0,
      avg_battery_level: 0,
      active_alerts: 0,
    };
  }
}

// Get alerts
export async function getAlerts(limit?: number): Promise<Alert[]> {
  try {
    const url = limit ? `${API_BASE_URL}/get_alerts.php?limit=${limit}` : `${API_BASE_URL}/get_alerts.php`;
    const response = await fetch(url);
    
    if (!response.ok) {
      throw new Error('Failed to fetch alerts');
    }
    
    const data = await response.json();
    return data.alerts || [];
  } catch (error) {
    console.error('Error fetching alerts:', error);
    return [];
  }
}

// Get maintenance records
export async function getMaintenanceRecords(): Promise<MaintenanceRecord[]> {
  try {
    const response = await fetch(`${API_BASE_URL}/get_maintenance.php`);
    
    if (!response.ok) {
      throw new Error('Failed to fetch maintenance records');
    }
    
    const data = await response.json();
    return data.maintenance || [];
  } catch (error) {
    console.error('Error fetching maintenance records:', error);
    return [];
  }
}

// Admin: Add device
export async function addDevice(device: Omit<Device, 'id' | 'last_update'>): Promise<{ success: boolean; message?: string }> {
  try {
    const response = await fetch(`${API_BASE_URL}/admin/add_device.php`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('auth_token') || ''}`,
      },
      body: JSON.stringify(device),
    });
    
    if (!response.ok) {
      throw new Error('Failed to add device');
    }
    
    return await response.json();
  } catch (error) {
    console.error('Error adding device:', error);
    return { success: false, message: 'Failed to add device' };
  }
}

// Admin: Update device
export async function updateDevice(id: number, device: Partial<Device>): Promise<{ success: boolean; message?: string }> {
  try {
    const response = await fetch(`${API_BASE_URL}/admin/update_device.php`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('auth_token') || ''}`,
      },
      body: JSON.stringify({ id, ...device }),
    });
    
    if (!response.ok) {
      throw new Error('Failed to update device');
    }
    
    return await response.json();
  } catch (error) {
    console.error('Error updating device:', error);
    return { success: false, message: 'Failed to update device' };
  }
}

// Admin: Delete device
export async function deleteDevice(id: number): Promise<{ success: boolean; message?: string }> {
  try {
    const response = await fetch(`${API_BASE_URL}/admin/delete_device.php`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('auth_token') || ''}`,
      },
      body: JSON.stringify({ id }),
    });
    
    if (!response.ok) {
      throw new Error('Failed to delete device');
    }
    
    return await response.json();
  } catch (error) {
    console.error('Error deleting device:', error);
    return { success: false, message: 'Failed to delete device' };
  }
}
