// Utility functions for Maps Ultimate Reality

import { Dimensions, Platform } from 'react-native';

export const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

// Format distance in human readable format
export const formatDistance = (meters: number): string => {
  if (meters < 1000) {
    return `${Math.round(meters)} m`;
  }
  return `${(meters / 1000).toFixed(1)} km`;
};

// Format duration in human readable format
export const formatDuration = (seconds: number): string => {
  if (seconds < 60) {
    return `${Math.round(seconds)} sec`;
  }
  if (seconds < 3600) {
    const minutes = Math.round(seconds / 60);
    return `${minutes} min`;
  }
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.round((seconds % 3600) / 60);
  return `${hours} hr ${minutes} min`;
};

// Format time for arrival
export const formatArrivalTime = (minutesFromNow: number): string => {
  const arrivalTime = new Date(Date.now() + minutesFromNow * 60000);
  return arrivalTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
};

// Format date for display
export const formatDate = (timestamp: number): string => {
  const date = new Date(timestamp);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

// Format relative time (e.g., "5 min ago")
export const formatRelativeTime = (timestamp: number): string => {
  const now = Date.now();
  const diff = now - timestamp;
  
  if (diff < 60000) {
    return 'Just now';
  }
  if (diff < 3600000) {
    const minutes = Math.floor(diff / 60000);
    return `${minutes} min ago`;
  }
  if (diff < 86400000) {
    const hours = Math.floor(diff / 3600000);
    return `${hours} hr ago`;
  }
  const days = Math.floor(diff / 86400000);
  return `${days} day${days > 1 ? 's' : ''} ago`;
};

// Calculate distance between two coordinates using Haversine formula
export const calculateDistance = (
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number => {
  const R = 6371e3; // Earth's radius in meters
  const φ1 = (lat1 * Math.PI) / 180;
  const φ2 = (lat2 * Math.PI) / 180;
  const Δφ = ((lat2 - lat1) * Math.PI) / 180;
  const Δλ = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
    Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c;
};

// Get bounding box for coordinates with padding
export const getBoundingBox = (
  latitude: number,
  longitude: number,
  paddingMeters: number
): {
  latitudeDelta: number;
  longitudeDelta: number;
} => {
  const metersPerDegree = 111320;
  const latitudeDelta = (paddingMeters / metersPerDegree) * 2;
  const longitudeDelta = (paddingMeters / (metersPerDegree * Math.cos((latitude * Math.PI) / 180))) * 2;

  return { latitudeDelta, longitudeDelta };
};

// Generate unique ID
export const generateId = (): string => {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};

// Debounce function
export const debounce = <T extends (...args: any[]) => any>(
  func: T,
  wait: number
): ((...args: Parameters<T>) => void) => {
  let timeout: NodeJS.Timeout | null = null;

  return (...args: Parameters<T>) => {
    if (timeout) {
      clearTimeout(timeout);
    }
    timeout = setTimeout(() => func(...args), wait);
  };
};

// Throttle function
export const throttle = <T extends (...args: any[]) => any>(
  func: T,
  limit: number
): ((...args: Parameters<T>) => void) => {
  let inThrottle: boolean = false;

  return (...args: Parameters<T>) => {
    if (!inThrottle) {
      func(...args);
      inThrottle = true;
      setTimeout(() => (inThrottle = false), limit);
    }
  };
};

// Get platform-specific values
export const platform = () => {
  return Platform.OS;
};

// Normalize latitude/longitude for Google Maps URL
export const encodeLatLng = (latitude: number, longitude: number): string => {
  return `${latitude.toFixed(6)},${longitude.toFixed(6)}`;
};

// Parse address components
export const parseAddress = (address: string): {
  street: string;
  city: string;
  state: string;
  country: string;
  zipCode: string;
} => {
  const parts = address.split(',').map((p) => p.trim());
  
  return {
    street: parts[0] || '',
    city: parts[1] || '',
    state: parts[2] || '',
    country: parts[3] || '',
    zipCode: parts[4] || '',
  };
};

// Get initials from name
export const getInitials = (name: string): string => {
  return name
    .split(' ')
    .map((word) => word[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
};

// Format phone number
export const formatPhoneNumber = (phone: string): string => {
  const cleaned = phone.replace(/\D/g, '');
  if (cleaned.length === 10) {
    return `(${cleaned.slice(0, 3)}) ${cleaned.slice(3, 6)}-${cleaned.slice(6)}`;
  }
  return phone;
};

// Capitalize first letter
export const capitalize = (str: string): string => {
  return str.charAt(0).toUpperCase() + str.slice(1);
};

// Clamp value between min and max
export const clamp = (value: number, min: number, max: number): number => {
  return Math.min(Math.max(value, min), max);
};

// Linear interpolation
export const lerp = (start: number, end: number, t: number): number => {
  return start + (end - start) * t;
};

// Map value from one range to another
export const mapRange = (
  value: number,
  inMin: number,
  inMax: number,
  outMin: number,
  outMax: number
): number => {
  return ((value - inMin) * (outMax - outMin)) / (inMax - inMin) + outMin;
};

// Check if coordinates are valid
export const isValidCoordinates = (lat: number, lng: number): boolean => {
  return lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180;
};

// Get compass direction from heading
export const getCompassDirection = (heading: number): string => {
  const directions = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  const index = Math.round(heading / 45) % 8;
  return directions[index];
};

// Convert km/h to mph
export const kmhToMph = (kmh: number): number => {
  return kmh * 0.621371;
};

// Convert mph to km/h
export const mphToKmh = (mph: number): number => {
  return mph / 0.621371;
};

// Get price level string
export const getPriceLevelString = (level: number): string => {
  return '$'.repeat(level);
};

// Truncate text with ellipsis
export const truncateText = (text: string, maxLength: number): string => {
  if (text.length <= maxLength) {
    return text;
  }
  return text.slice(0, maxLength - 3) + '...';
};

// Shuffle array (for demo purposes)
export const shuffleArray = <T>(array: T[]): T[] => {
  const newArray = [...array];
  for (let i = newArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
  }
  return newArray;
};

// Group array by key
export const groupBy = <T>(
  array: T[],
  keyGetter: (item: T) => string
): Record<string, T[]> => {
  return array.reduce((result, item) => {
    const key = keyGetter(item);
    if (!result[key]) {
      result[key] = [];
    }
    result[key].push(item);
    return result;
  }, {} as Record<string, T[]>);
};

// Sort places by distance
export const sortByDistance = <T extends { coordinates: { latitude: number; longitude: number } }>(
  places: T[],
  userLat: number,
  userLng: number
): T[] => {
  return [...places].sort((a, b) => {
    const distA = calculateDistance(userLat, userLng, a.coordinates.latitude, a.coordinates.longitude);
    const distB = calculateDistance(userLat, userLng, b.coordinates.latitude, b.coordinates.longitude);
    return distA - distB;
  });
};

// Filter places by radius
export const filterByRadius = <T extends { coordinates: { latitude: number; longitude: number } }>(
  places: T[],
  userLat: number,
  userLng: number,
  radiusMeters: number
): T[] => {
  return places.filter((place) => {
    const distance = calculateDistance(
      userLat,
      userLng,
      place.coordinates.latitude,
      place.coordinates.longitude
    );
    return distance <= radiusMeters;
  });
};

export default {
  formatDistance,
  formatDuration,
  formatArrivalTime,
  formatDate,
  formatRelativeTime,
  calculateDistance,
  getBoundingBox,
  generateId,
  debounce,
  throttle,
  platform,
  encodeLatLng,
  parseAddress,
  getInitials,
  formatPhoneNumber,
  capitalize,
  clamp,
  lerp,
  mapRange,
  isValidCoordinates,
  getCompassDirection,
  kmhToMph,
  mphToKmh,
  getPriceLevelString,
  truncateText,
  shuffleArray,
  groupBy,
  sortByDistance,
  filterByRadius,
  SCREEN_WIDTH,
  SCREEN_HEIGHT,
};