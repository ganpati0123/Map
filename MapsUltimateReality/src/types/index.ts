// Type definitions for Maps Ultimate Reality

export interface Coordinates {
  latitude: number;
  longitude: number;
}

export interface Location extends Coordinates {
  altitude?: number;
  accuracy?: number;
  heading?: number;
  speed?: number;
  timestamp?: number;
}

export interface Place {
  id: string;
  name: string;
  address: string;
  coordinates: Coordinates;
  rating?: number;
  reviewCount?: number;
  priceLevel?: number;
  category?: string;
  phone?: string;
  website?: string;
  photos?: string[];
  hours?: BusinessHours;
  isOpenNow?: boolean;
  waitTime?: string;
  locationType?: string;
}

export interface BusinessHours {
  openNow: boolean;
  regularHours?: TimeSlot[];
  specialHours?: SpecialHours[];
}

export interface TimeSlot {
  day: number;
  openTime: string;
  closeTime: string;
}

export interface SpecialHours {
  date: string;
  openTime: string;
  closeTime: string;
  isClosed?: boolean;
}

export interface Route {
  id: string;
  origin: Coordinates;
  destination: Coordinates;
  waypoints?: Coordinates[];
  distance: string;
  duration: string;
  steps: RouteStep[];
  polyline?: string;
  trafficSpeedEntry?: string;
}

export interface RouteStep {
  instruction: string;
  distance: string;
  duration: string;
  startLocation: Coordinates;
  endLocation: Coordinates;
  maneuver?: string;
}

export interface NavigationState {
  isNavigating: boolean;
  currentRoute?: Route;
  currentStepIndex: number;
  nextInstruction?: string;
  remainingDistance?: string;
  remainingDuration?: string;
  currentSpeed?: number;
  speedLimit?: number;
  eta?: string;
  trafficCondition?: 'light' | 'moderate' | 'heavy';
}

export interface SearchFilters {
  query?: string;
  radius?: number;
  type?: string;
  openNow?: boolean;
  minRating?: number;
  priceLevel?: number;
  category?: string;
}

export interface SavedPlace extends Place {
  isFavorite: boolean;
  isHome?: boolean;
  isWork?: boolean;
  listId?: string;
  createdAt: number;
}

export interface PlaceList {
  id: string;
  name: string;
  places: SavedPlace[];
  createdAt: number;
}

export interface FriendLocation {
  id: string;
  name: string;
  avatar?: string;
  coordinates: Coordinates;
  lastUpdated: number;
  isSharing: boolean;
}

export interface OfflineMap {
  id: string;
  name: string;
  region: Coordinates;
  bounds: {
    northeast: Coordinates;
    southwest: Coordinates;
  };
  downloadSize: string;
  downloadStatus: 'notDownloaded' | 'downloading' | 'downloaded' | 'error';
  downloadProgress?: number;
  lastUpdated?: number;
}

export interface TransitRoute {
  id: string;
  lineName: string;
  lineColor: string;
  direction: string;
  stations: TransitStation[];
  duration: string;
  fare?: string;
  departureTime?: string;
}

export interface TransitStation {
  id: string;
  name: string;
  coordinates: Coordinates;
  arrivalTime?: string;
  departureTime?: string;
  platform?: string;
}

export interface AITripPlan {
  id: string;
  name: string;
  startLocation: Coordinates;
  endLocation: Coordinates;
  stops: TripStop[];
  totalDistance: string;
  totalDuration: string;
  suggestedDepartureTime?: string;
  createdAt: number;
}

export interface TripStop {
  id: string;
  name: string;
  coordinates: Coordinates;
  type: 'breakfast' | 'lunch' | 'dinner' | 'viewpoint' | 'attraction' | 'fuel' | 'rest';
  duration: number;
  estimatedArrival: string;
  notes?: string;
}

export interface ParkingSpot {
  id: string;
  name: string;
  address: string;
  coordinates: Coordinates;
  type: 'street' | 'lot' | 'garage' | 'valet';
  availability: 'available' | 'limited' | 'full';
  price?: string;
  distance?: string;
  rating?: number;
  totalSpaces?: number;
  availableSpaces?: number;
  hours?: string;
  isEVCharging?: boolean;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
  sources?: string[];
}

export interface TimelineEntry {
  id: string;
  coordinates: Coordinates;
  placeName?: string;
  timestamp: number;
  duration?: number;
  type: 'visited' | 'transit' | 'stop';
}

export type MapType = 'standard' | 'satellite' | 'terrain' | 'hybrid';
export type TransportMode = 'driving' | 'walking' | 'cycling' | 'transit';
export type NavigationType = 'drive' | 'walk' | 'bike' | 'transit' | 'fly';

export interface UserPreferences {
  defaultMapType: MapType;
  defaultTransportMode: TransportMode;
  avoidTolls: boolean;
  avoidHighways: boolean;
  showTraffic: boolean;
  voiceGuidance: boolean;
  units: 'metric' | 'imperial';
  theme: 'light' | 'dark' | 'auto';
}