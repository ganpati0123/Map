// Constants for Maps Ultimate Reality

export const COLORS = {
  // Primary colors
  primary: '#1a73e8',
  primaryLight: '#4a9eff',
  primaryDark: '#1557b0',
  
  // Secondary colors
  secondary: '#34a853',
  secondaryLight: '#69d489',
  secondaryDark: '#237a31',
  
  // Accent colors
  accent: '#fbbc04',
  accentLight: '#ffe162',
  accentDark: '#c89000',
  
  // Status colors
  success: '#34a853',
  warning: '#fbbc04',
  error: '#ea4335',
  info: '#4285f4',
  
  // Neutral colors
  white: '#ffffff',
  black: '#000000',
  background: '#f8f9fa',
  surface: '#ffffff',
  card: '#ffffff',
  border: '#e8eaed',
  divider: '#e8eaed',
  
  // Text colors
  textPrimary: '#202124',
  textSecondary: '#5f6368',
  textDisabled: '#9aa0a6',
  textOnPrimary: '#ffffff',
  
  // Map colors
  mapBackground: '#f5f5f5',
  road: '#ffffff',
  roadAlt: '#e0e0e0',
  water: '#a8d5e5',
  park: '#c5e9c6',
  building: '#d9d9d9',
  
  // Navigation colors
  routePrimary: '#1a73e8',
  routeAlternate: '#34a853',
  navigationMarker: '#ea4335',
  currentLocation: '#1a73e8',
  
  // Traffic colors
  trafficLight: '#34a853',
  trafficModerate: '#fbbc04',
  trafficHeavy: '#ea4335',
  
  // Transit colors
  transitLine1: '#e53935',
  transitLine2: '#1e88e5',
  transitLine3: '#43a047',
  transitLine4: '#fb8c00',
  transitLine5: '#8e24aa',
  
  // Dark mode
  dark: {
    background: '#121212',
    surface: '#1e1e1e',
    card: '#2d2d2d',
    border: '#3d3d3d',
    textPrimary: '#ffffff',
    textSecondary: '#b0b0b0',
  },
};

export const DIMENSIONS = {
  // Spacing
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 48,
  },
  
  // Border radius
  radius: {
    sm: 4,
    md: 8,
    lg: 12,
    xl: 16,
    full: 9999,
  },
  
  // Font sizes
  fontSize: {
    xs: 10,
    sm: 12,
    md: 14,
    lg: 16,
    xl: 18,
    xxl: 24,
    xxxl: 32,
    display: 48,
  },
  
  // Icon sizes
  icon: {
    sm: 16,
    md: 24,
    lg: 32,
    xl: 48,
  },
  
  // Header heights
  headerHeight: 56,
  tabBarHeight: 60,
  searchBarHeight: 48,
  
  // Map settings
  defaultZoom: 15,
  maxZoom: 20,
  minZoom: 3,
  clusterRadius: 50,
};

export const SHADOWS = {
  small: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  medium: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 4,
  },
  large: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 8,
  },
};

export const ANIMATION = {
  duration: {
    fast: 150,
    normal: 300,
    slow: 500,
  },
  easing: {
    default: 'ease-in-out',
    accelerate: 'cubic-bezier(0.4, 0, 1, 1)',
    decelerate: 'cubic-bezier(0, 0, 0.2, 1)',
  },
};

export const MAP_CONFIG = {
  // Default center (San Francisco)
  defaultCenter: {
    latitude: 37.7749,
    longitude: -122.4194,
  },
  
  // Default delta for region
  defaultDelta: {
    latitudeDelta: 0.0922,
    longitudeDelta: 0.0421,
  },
  
  // API keys (would be set via environment)
  googleMapsApiKey: '',
  
  // Map style JSON for custom styling
  mapStyle: [],
  
  // Clustering settings
  clustering: {
    maxZoom: 16,
    minClusterSize: 3,
    spiderfyOnMaxZoom: true,
    disableClusteringAtZoom: 18,
  },
};

export const SEARCH_CONFIG = {
  // Search radius in meters
  defaultRadius: 5000,
  maxRadius: 50000,
  minRadius: 100,
  
  // Autocomplete settings
  debounceTime: 300,
  maxPredictions: 10,
  
  // Place details
  fields: [
    'place_id',
    'name',
    'formatted_address',
    'geometry',
    'rating',
    'user_ratings_total',
    'price_level',
    'type',
    'formatted_phone_number',
    'website',
    'photos',
    'opening_hours',
    'current_opening_hours',
    'utc_offset_minutes',
    'vicinity',
  ],
};

export const NAVIGATION_CONFIG = {
  // Voice guidance settings
  voiceGuidance: true,
  announceInterval: 5000, // meters
  
  // Route calculation
  alternatives: true,
  avoidTolls: false,
  avoidHighways: false,
  avoidFerries: false,
  optimizeWaypoints: true,
  
  // Navigation update interval
  updateInterval: 1000, // ms
  locationAccuracy: 10, // meters
  
  // Speed limits
  speedLimitWarning: 5, // km/h over limit
  speedCameraWarning: 300, // meters before
  speedCameraLocations: [], // would be populated from API
  
  // ETA calculation
  trafficAware: true,
  predictionDaysAhead: 7,
};

export const AR_CONFIG = {
  // AR overlay settings
  overlayOpacity: 0.8,
  maxDistance: 1000, // meters for POI display
  
  // Camera settings
  cameraFov: 60,
  updateInterval: 100, // ms
  
  // AR markers
  markerSize: 50,
  markerDistance: 100, // meters between markers
};

export const AI_CONFIG = {
  // AI Assistant settings
  model: 'gpt-4',
  temperature: 0.7,
  maxTokens: 1000,
  
  // Context window
  contextMessages: 10,
  contextTimeWindow: 3600000, // 1 hour in ms
  
  // Trip planning
  maxStops: 10,
  maxDays: 30,
  optimizeFor: ['time', 'distance', 'scenery'],
};

export const STORAGE_KEYS = {
  // User preferences
  preferences: '@maps_ultimate_preferences',
  savedPlaces: '@maps_ultimate_saved_places',
  placeLists: '@maps_ultimate_place_lists',
  offlineMaps: '@maps_ultimate_offline_maps',
  locationHistory: '@maps_ultimate_location_history',
  friendsLocations: '@maps_ultimate_friends_locations',
  
  // Cache
  searchHistory: '@maps_ultimate_search_history',
  recentPlaces: '@maps_ultimate_recent_places',
  favorites: '@maps_ultimate_favorites',
  
  // Auth
  userToken: '@maps_ultimate_user_token',
  userProfile: '@maps_ultimate_user_profile',
  
  // Settings
  settings: '@maps_ultimate_settings',
  theme: '@maps_ultimate_theme',
};

export const API_CONFIG = {
  baseUrl: 'https://maps.googleapis.com/maps/api',
  places: '/place',
  directions: '/directions',
  geocoding: '/geocode',
  distanceMatrix: '/distancematrix',
  elevation: '/elevation',
  timezone: '/timezone',
  
  // Rate limiting
  rateLimit: {
    requestsPerSecond: 10,
    burst: 20,
  },
  
  // Timeouts
  timeout: 30000, // ms
};

export const DEFAULT_PLACES = {
  // Sample data for demo purposes
  categories: [
    { id: 'restaurant', name: 'Restaurants', icon: 'restaurant' },
    { id: 'cafe', name: 'Cafes', icon: 'cafe' },
    { id: 'shopping', name: 'Shopping', icon: 'shopping-bag' },
    { id: 'park', name: 'Parks', icon: 'leaf' },
    { id: 'gas', name: 'Gas Stations', icon: 'local-gas-station' },
    { id: 'hospital', name: 'Hospitals', icon: 'local-hospital' },
    { id: 'bank', name: 'Banks', icon: 'account-balance' },
    { id: 'hotel', name: 'Hotels', icon: 'hotel' },
    { id: 'attraction', name: 'Attractions', icon: 'attractions' },
    { id: 'gym', name: 'Fitness', icon: 'fitness-center' },
  ],
  
  nearbySuggestions: [
    'Coffee nearby',
    'Gas stations',
    'Restaurants',
    'Shopping centers',
    'ATM',
    'Pharmacy',
    'Hotels',
    'Parking',
    'EV charging',
    'Fast food',
  ],
};

export const SAMPLE_ROUTES = {
  // Sample route data for demo
  driving: {
    distance: '12.5 km',
    duration: '18 min',
    traffic: 'Light traffic',
  },
  walking: {
    distance: '1.2 km',
    duration: '15 min',
  },
  transit: {
    distance: '10.8 km',
    duration: '25 min',
    transfers: '2',
  },
};

export const SAMPLE_PLACES: any[] = [
  {
    id: '1',
    name: 'Downtown Coffee Shop',
    address: '123 Main St, San Francisco, CA',
    coordinates: { latitude: 37.7849, longitude: -122.4094 },
    rating: 4.5,
    reviewCount: 234,
    priceLevel: 2,
    category: 'cafe',
    isOpenNow: true,
    hours: { openNow: true },
  },
  {
    id: '2',
    name: 'Central Park',
    address: 'Central Park, San Francisco, CA',
    coordinates: { latitude: 37.7694, longitude: -122.4862 },
    rating: 4.8,
    reviewCount: 5420,
    category: 'park',
  },
  {
    id: '3',
    name: 'Golden Gate Bridge',
    address: 'Golden Gate Bridge, San Francisco, CA',
    coordinates: { latitude: 37.8199, longitude: -122.4783 },
    rating: 4.9,
    reviewCount: 12500,
    category: 'attraction',
  },
  {
    id: '4',
    name: 'Union Square',
    address: 'Union Square, San Francisco, CA',
    coordinates: { latitude: 37.7880, longitude: -122.4075 },
    rating: 4.3,
    reviewCount: 3200,
    category: 'shopping',
  },
  {
    id: '5',
    name: 'Chinatown',
    address: 'Chinatown, San Francisco, CA',
    coordinates: { latitude: 37.7941, longitude: -122.4078 },
    rating: 4.5,
    reviewCount: 4500,
    category: 'attraction',
  },
  {
    id: '6',
    name: 'Embarcadero Center',
    address: '275 Battery St, San Francisco, CA',
    coordinates: { latitude: 37.7952, longitude: -122.3993 },
    rating: 4.2,
    reviewCount: 1800,
    category: 'shopping',
  },
  {
    id: '7',
    name: 'Ferry Building',
    address: '1 Ferry Building, San Francisco, CA',
    coordinates: { latitude: 37.7955, longitude: -122.3937 },
    rating: 4.6,
    reviewCount: 5600,
    category: 'shopping',
  },
  {
    id: '8',
    name: 'Lombard Street',
    address: 'Lombard St, San Francisco, CA',
    coordinates: { latitude: 37.8021, longitude: -122.4187 },
    rating: 4.7,
    reviewCount: 8900,
    category: 'attraction',
  },
  {
    id: '9',
    name: 'Fisherman\'s Wharf',
    address: 'Fisherman\'s Wharf, San Francisco, CA',
    coordinates: { latitude: 37.8080, longitude: -122.4177 },
    rating: 4.4,
    reviewCount: 15000,
    category: 'attraction',
  },
  {
    id: '10',
    name: 'Alcatraz Island',
    address: 'Alcatraz Island, San Francisco, CA',
    coordinates: { latitude: 37.8267, longitude: -122.4230 },
    rating: 4.8,
    reviewCount: 9800,
    category: 'attraction',
  },
];

export const SAMPLE_TRANSIT_ROUTES = [
  {
    id: '1',
    lineName: 'BART - Yellow Line',
    lineColor: '#f2a900',
    direction: 'Millbrae',
    duration: '18 min',
    fare: '$3.20',
    stations: [
      { id: 's1', name: 'Powell St', coordinates: { latitude: 37.7844, longitude: -122.4080 } },
      { id: 's2', name: 'Montgomery St', coordinates: { latitude: 37.7894, longitude: -122.4018 } },
      { id: 's3', name: 'Embarcadero', coordinates: { latitude: 37.7929, longitude: -122.3968 } },
      { id: 's4', name: 'West Oakland', coordinates: { latitude: 37.8044, longitude: -122.2947 } },
    ],
  },
  {
    id: '2',
    lineName: 'Muni - 38 Geary',
    lineColor: '#0071bc',
    direction: 'Fort Mason',
    duration: '22 min',
    fare: '$2.50',
    stations: [
      { id: 's1', name: 'Powell & Market', coordinates: { latitude: 37.7845, longitude: -122.4080 } },
      { id: 's2', name: 'Grant & Market', coordinates: { latitude: 37.7875, longitude: -122.4045 } },
      { id: 's3', name: 'Stockton & Market', coordinates: { latitude: 37.7890, longitude: -122.4020 } },
    ],
  },
];

export const SAMPLE_PARKING_SPOTS = [
  {
    id: '1',
    name: 'Union Square Garage',
    address: '250 Post St, San Francisco, CA',
    coordinates: { latitude: 37.7875, longitude: -122.4065 },
    type: 'garage',
    availability: 'available',
    price: '$4/hour',
    distance: '0.2 km',
    rating: 4.2,
    totalSpaces: 300,
    availableSpaces: 45,
    isEVCharging: true,
  },
  {
    id: '2',
    name: 'Mission & 5th Parking',
    address: '345 Mission St, San Francisco, CA',
    coordinates: { latitude: 37.7855, longitude: -122.4000 },
    type: 'lot',
    availability: 'limited',
    price: '$3/hour',
    distance: '0.3 km',
    rating: 3.8,
  },
  {
    id: '3',
    name: 'Embarcadero Center Garage',
    address: '275 Battery St, San Francisco, CA',
    coordinates: { latitude: 37.7950, longitude: -122.3990 },
    type: 'garage',
    availability: 'available',
    price: '$5/hour',
    distance: '0.5 km',
    rating: 4.5,
    isEVCharging: true,
  },
];

export const SAMPLE_FRIENDS = [
  {
    id: '1',
    name: 'John Smith',
    avatar: 'https://i.pravatar.cc/150?img=1',
    coordinates: { latitude: 37.7900, longitude: -122.4000 },
    lastUpdated: Date.now() - 300000,
    isSharing: true,
  },
  {
    id: '2',
    name: 'Sarah Johnson',
    avatar: 'https://i.pravatar.cc/150?img=2',
    coordinates: { latitude: 37.7750, longitude: -122.4200 },
    lastUpdated: Date.now() - 600000,
    isSharing: true,
  },
  {
    id: '3',
    name: 'Mike Williams',
    avatar: 'https://i.pravatar.cc/150?img=3',
    coordinates: { latitude: 37.7950, longitude: -122.4100 },
    lastUpdated: Date.now() - 900000,
    isSharing: true,
  },
];

export default {
  COLORS,
  DIMENSIONS,
  SHADOWS,
  ANIMATION,
  MAP_CONFIG,
  SEARCH_CONFIG,
  NAVIGATION_CONFIG,
  AR_CONFIG,
  AI_CONFIG,
  STORAGE_KEYS,
  API_CONFIG,
  DEFAULT_PLACES,
  SAMPLE_ROUTES,
  SAMPLE_PLACES,
  SAMPLE_TRANSIT_ROUTES,
  SAMPLE_PARKING_SPOTS,
  SAMPLE_FRIENDS,
};