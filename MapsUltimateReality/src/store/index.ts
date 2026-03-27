// Zustand store for Maps Ultimate Reality

import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  Location,
  MapType,
  TransportMode,
  SavedPlace,
  PlaceList,
  OfflineMap,
  NavigationState,
  FriendLocation,
  AITripPlan,
  ChatMessage,
  UserPreferences,
  TimelineEntry,
  Route,
  Coordinates,
} from '../types';
import { STORAGE_KEYS } from '../constants';

interface MapState {
  // Location
  currentLocation: Location | null;
  locationPermission: 'granted' | 'denied' | 'undetermined';
  
  // Map settings
  mapType: MapType;
  showTraffic: boolean;
  show3DBuildings: boolean;
  showIndoorMaps: boolean;
  showPublicTransit: boolean;
  zoomLevel: number;
  pitch: number;
  heading: number;
  
  // Navigation
  navigationState: NavigationState;
  isNavigating: boolean;
  currentRoute: Route | null;
  currentStepIndex: number;
  
  // Transport mode
  transportMode: TransportMode;
  
  // Search
  searchQuery: string;
  searchResults: any[];
  isSearching: boolean;
  
  // Saved places
  savedPlaces: SavedPlace[];
  placeLists: PlaceList[];
  
  // Offline maps
  offlineMaps: OfflineMap[];
  downloadedRegions: string[];
  
  // Friends
  friendsLocations: FriendLocation[];
  
  // AI features
  tripPlans: AITripPlan[];
  chatHistory: ChatMessage[];
  aiAssistantActive: boolean;
  
  // Timeline
  timeline: TimelineEntry[];
  
  // User preferences
  preferences: UserPreferences;
  
  // UI state
  selectedPlace: any | null;
  isSidebarOpen: boolean;
  isARModeActive: boolean;
  currentBottomSheet: 'none' | 'search' | 'navigation' | 'placeDetails' | 'settings';
  
  // Actions
  setCurrentLocation: (location: Location | null) => void;
  setLocationPermission: (status: 'granted' | 'denied' | 'undetermined') => void;
  setMapType: (type: MapType) => void;
  setTransportMode: (mode: TransportMode) => void;
  toggleTraffic: () => void;
  toggle3DBuildings: () => void;
  toggleIndoorMaps: () => void;
  togglePublicTransit: () => void;
  setZoomLevel: (level: number) => void;
  setPitch: (pitch: number) => void;
  setHeading: (heading: number) => void;
  
  // Navigation actions
  startNavigation: (route: Route) => void;
  stopNavigation: () => void;
  updateNavigationStep: (stepIndex: number) => void;
  
  // Search actions
  setSearchQuery: (query: string) => void;
  setSearchResults: (results: any[]) => void;
  setIsSearching: (isSearching: boolean) => void;
  clearSearch: () => void;
  
  // Saved places actions
  addSavedPlace: (place: SavedPlace) => void;
  removeSavedPlace: (placeId: string) => void;
  updateSavedPlace: (placeId: string, updates: Partial<SavedPlace>) => void;
  addPlaceList: (list: PlaceList) => void;
  removePlaceList: (listId: string) => void;
  
  // Offline maps actions
  addOfflineMap: (map: OfflineMap) => void;
  removeOfflineMap: (mapId: string) => void;
  updateOfflineMapProgress: (mapId: string, progress: number, status: string) => void;
  
  // Friends actions
  updateFriendLocation: (friendId: string, coordinates: Coordinates) => void;
  addFriend: (friend: FriendLocation) => void;
  removeFriend: (friendId: string) => void;
  
  // AI features actions
  addTripPlan: (plan: AITripPlan) => void;
  removeTripPlan: (planId: string) => void;
  addChatMessage: (message: ChatMessage) => void;
  clearChatHistory: () => void;
  setAIAssistantActive: (active: boolean) => void;
  
  // Timeline actions
  addTimelineEntry: (entry: TimelineEntry) => void;
  clearTimeline: () => void;
  
  // Preferences actions
  updatePreferences: (updates: Partial<UserPreferences>) => void;
  
  // UI actions
  setSelectedPlace: (place: any | null) => void;
  toggleSidebar: () => void;
  setARModeActive: (active: boolean) => void;
  setBottomSheet: (sheet: 'none' | 'search' | 'navigation' | 'placeDetails' | 'settings') => void;
  
  // Persistence
  loadPersistedState: () => Promise<void>;
  persistState: () => Promise<void>;
}

export const useMapStore = create<MapState>((set, get) => ({
  // Initial state
  currentLocation: null,
  locationPermission: 'undetermined',
  
  mapType: 'standard',
  showTraffic: true,
  show3DBuildings: true,
  showIndoorMaps: true,
  showPublicTransit: true,
  zoomLevel: 15,
  pitch: 0,
  heading: 0,
  
  navigationState: {
    isNavigating: false,
    currentStepIndex: 0,
  },
  isNavigating: false,
  currentRoute: null,
  currentStepIndex: 0,
  
  transportMode: 'driving',
  
  searchQuery: '',
  searchResults: [],
  isSearching: false,
  
  savedPlaces: [],
  placeLists: [],
  
  offlineMaps: [],
  downloadedRegions: [],
  
  friendsLocations: [],
  
  tripPlans: [],
  chatHistory: [],
  aiAssistantActive: false,
  
  timeline: [],
  
  preferences: {
    defaultMapType: 'standard',
    defaultTransportMode: 'driving',
    avoidTolls: false,
    avoidHighways: false,
    showTraffic: true,
    voiceGuidance: true,
    units: 'metric',
    theme: 'auto',
  },
  
  selectedPlace: null,
  isSidebarOpen: false,
  isARModeActive: false,
  currentBottomSheet: 'none',
  
  // Actions
  setCurrentLocation: (location) => set({ currentLocation: location }),
  setLocationPermission: (status) => set({ locationPermission: status }),
  setMapType: (type) => set({ mapType: type }),
  setTransportMode: (mode) => set({ transportMode: mode }),
  toggleTraffic: () => set((state) => ({ showTraffic: !state.showTraffic })),
  toggle3DBuildings: () => set((state) => ({ show3DBuildings: !state.show3DBuildings })),
  toggleIndoorMaps: () => set((state) => ({ showIndoorMaps: !state.showIndoorMaps })),
  togglePublicTransit: () => set((state) => ({ showPublicTransit: !state.showPublicTransit })),
  setZoomLevel: (level) => set({ zoomLevel: level }),
  setPitch: (pitch) => set({ pitch: pitch }),
  setHeading: (heading) => set({ heading: heading }),
  
  startNavigation: (route) =>
    set({
      isNavigating: true,
      currentRoute: route,
      currentStepIndex: 0,
      navigationState: {
        isNavigating: true,
        currentRoute: route,
        currentStepIndex: 0,
        nextInstruction: route.steps[0]?.instruction,
        remainingDistance: route.distance,
        remainingDuration: route.duration,
      },
    }),
  
  stopNavigation: () =>
    set({
      isNavigating: false,
      currentRoute: null,
      currentStepIndex: 0,
      navigationState: {
        isNavigating: false,
        currentStepIndex: 0,
      },
    }),
  
  updateNavigationStep: (stepIndex) =>
    set((state) => ({
      currentStepIndex: stepIndex,
      navigationState: {
        ...state.navigationState,
        currentStepIndex: stepIndex,
        nextInstruction: state.currentRoute?.steps[stepIndex]?.instruction,
      },
    })),
  
  setSearchQuery: (query) => set({ searchQuery: query }),
  setSearchResults: (results) => set({ searchResults: results }),
  setIsSearching: (isSearching) => set({ isSearching }),
  clearSearch: () => set({ searchQuery: '', searchResults: [] }),
  
  addSavedPlace: (place) =>
    set((state) => ({ savedPlaces: [...state.savedPlaces, place] })),
  removeSavedPlace: (placeId) =>
    set((state) => ({
      savedPlaces: state.savedPlaces.filter((p) => p.id !== placeId),
    })),
  updateSavedPlace: (placeId, updates) =>
    set((state) => ({
      savedPlaces: state.savedPlaces.map((p) =>
        p.id === placeId ? { ...p, ...updates } : p
      ),
    })),
  addPlaceList: (list) =>
    set((state) => ({ placeLists: [...state.placeLists, list] })),
  removePlaceList: (listId) =>
    set((state) => ({
      placeLists: state.placeLists.filter((l) => l.id !== listId),
    })),
  
  addOfflineMap: (map) =>
    set((state) => ({ offlineMaps: [...state.offlineMaps, map] })),
  removeOfflineMap: (mapId) =>
    set((state) => ({
      offlineMaps: state.offlineMaps.filter((m) => m.id !== mapId),
    })),
  updateOfflineMapProgress: (mapId, progress, status) =>
    set((state) => ({
      offlineMaps: state.offlineMaps.map((m) =>
        m.id === mapId
          ? { ...m, downloadProgress: progress, downloadStatus: status as any }
          : m
      ),
    })),
  
  updateFriendLocation: (friendId, coordinates) =>
    set((state) => ({
      friendsLocations: state.friendsLocations.map((f) =>
        f.id === friendId ? { ...f, coordinates, lastUpdated: Date.now() } : f
      ),
    })),
  addFriend: (friend) =>
    set((state) => ({ friendsLocations: [...state.friendsLocations, friend] })),
  removeFriend: (friendId) =>
    set((state) => ({
      friendsLocations: state.friendsLocations.filter((f) => f.id !== friendId),
    })),
  
  addTripPlan: (plan) =>
    set((state) => ({ tripPlans: [...state.tripPlans, plan] })),
  removeTripPlan: (planId) =>
    set((state) => ({
      tripPlans: state.tripPlans.filter((p) => p.id !== planId),
    })),
  addChatMessage: (message) =>
    set((state) => ({ chatHistory: [...state.chatHistory, message] })),
  clearChatHistory: () => set({ chatHistory: [] }),
  setAIAssistantActive: (active) => set({ aiAssistantActive: active }),
  
  addTimelineEntry: (entry) =>
    set((state) => ({ timeline: [...state.timeline, entry] })),
  clearTimeline: () => set({ timeline: [] }),
  
  updatePreferences: (updates) =>
    set((state) => ({
      preferences: { ...state.preferences, ...updates },
    })),
  
  setSelectedPlace: (place) => set({ selectedPlace: place }),
  toggleSidebar: () => set((state) => ({ isSidebarOpen: !state.isSidebarOpen })),
  setARModeActive: (active) => set({ isARModeActive: active }),
  setBottomSheet: (sheet) => set({ currentBottomSheet: sheet }),
  
  // Persistence
  loadPersistedState: async () => {
    try {
      const [savedPlaces, placeLists, preferences, downloadedRegions, timeline] =
        await Promise.all([
          AsyncStorage.getItem(STORAGE_KEYS.savedPlaces),
          AsyncStorage.getItem(STORAGE_KEYS.placeLists),
          AsyncStorage.getItem(STORAGE_KEYS.preferences),
          AsyncStorage.getItem('downloadedRegions'),
          AsyncStorage.getItem(STORAGE_KEYS.locationHistory),
        ]);

      set({
        savedPlaces: savedPlaces ? JSON.parse(savedPlaces) : [],
        placeLists: placeLists ? JSON.parse(placeLists) : [],
        preferences: preferences
          ? JSON.parse(preferences)
          : get().preferences,
        downloadedRegions: downloadedRegions ? JSON.parse(downloadedRegions) : [],
        timeline: timeline ? JSON.parse(timeline) : [],
      });
    } catch (error) {
      console.error('Error loading persisted state:', error);
    }
  },
  
  persistState: async () => {
    try {
      const { savedPlaces, placeLists, preferences, downloadedRegions, timeline } = get();
      await Promise.all([
        AsyncStorage.setItem(STORAGE_KEYS.savedPlaces, JSON.stringify(savedPlaces)),
        AsyncStorage.setItem(STORAGE_KEYS.placeLists, JSON.stringify(placeLists)),
        AsyncStorage.setItem(STORAGE_KEYS.preferences, JSON.stringify(preferences)),
        AsyncStorage.setItem('downloadedRegions', JSON.stringify(downloadedRegions)),
        AsyncStorage.setItem(STORAGE_KEYS.locationHistory, JSON.stringify(timeline)),
      ]);
    } catch (error) {
      console.error('Error persisting state:', error);
    }
  },
}));

export default useMapStore;