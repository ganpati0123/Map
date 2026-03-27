// Location hook for Maps Ultimate Reality

import { useState, useEffect, useCallback, useRef } from 'react';
import * as Location from 'expo-location';
import { LocationObject } from 'expo-location';
import { useMapStore } from '../store';
import { Location as LocationType } from '../types';

interface LocationHookOptions {
  enableHighAccuracy?: boolean;
  trackLocation?: boolean;
  distanceInterval?: number;
}

interface LocationHookReturn {
  location: LocationType | null;
  error: string | null;
  isLoading: boolean;
  hasPermission: boolean;
  requestPermission: () => Promise<boolean>;
  refreshLocation: () => Promise<void>;
  watchLocation: () => void;
  stopWatching: () => void;
}

export const useLocation = (options: LocationHookOptions = {}): LocationHookReturn => {
  const {
    enableHighAccuracy = true,
    trackLocation = false,
    distanceInterval = 10,
  } = options;

  const [location, setLocation] = useState<LocationType | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [hasPermission, setHasPermission] = useState(false);
  
  const watchSubscription = useRef<Location.LocationSubscription | null>(null);
  
  const { setCurrentLocation, setLocationPermission } = useMapStore();

  const requestPermission = useCallback(async (): Promise<boolean> => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      
      if (status === 'granted') {
        setHasPermission(true);
        setLocationPermission('granted');
        return true;
      } else {
        setHasPermission(false);
        setLocationPermission('denied');
        return false;
      }
    } catch (err) {
      setError('Failed to request location permission');
      return false;
    }
  }, [setLocationPermission]);

  const getCurrentLocation = useCallback(async (): Promise<LocationObject | null> => {
    try {
      if (!hasPermission) {
        const granted = await requestPermission();
        if (!granted) return null;
      }

      const location = await Location.getCurrentPositionAsync({
        accuracy: enableHighAccuracy
          ? Location.Accuracy.BestForNavigation
          : Location.Accuracy.Balanced,
      });
      
      return location;
    } catch (err: any) {
      setError(err.message || 'Failed to get location');
      return null;
    }
  }, [hasPermission, requestPermission, enableHighAccuracy]);

  const refreshLocation = useCallback(async (): Promise<void> => {
    setIsLoading(true);
    setError(null);

    try {
      const location = await getCurrentLocation();
      
      if (location) {
        const locationData: LocationType = {
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
          altitude: location.coords.altitude ?? undefined,
          accuracy: location.coords.accuracy ?? undefined,
          heading: location.coords.heading ?? undefined,
          speed: location.coords.speed ?? undefined,
          timestamp: location.timestamp,
        };
        
        setLocation(locationData);
        setCurrentLocation(locationData);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to refresh location');
    } finally {
      setIsLoading(false);
    }
  }, [getCurrentLocation, setCurrentLocation]);

  const watchLocation = useCallback(() => {
    if (watchSubscription.current) {
      return;
    }

    const startWatching = async () => {
      if (!hasPermission) {
        const granted = await requestPermission();
        if (!granted) return;
      }

      watchSubscription.current = await Location.watchPositionAsync(
        {
          accuracy: enableHighAccuracy
            ? Location.Accuracy.BestForNavigation
            : Location.Accuracy.Balanced,
          distanceInterval,
          timeInterval: 1000,
        },
        (location) => {
          const locationData: LocationType = {
            latitude: location.coords.latitude,
            longitude: location.coords.longitude,
            altitude: location.coords.altitude ?? undefined,
            accuracy: location.coords.accuracy ?? undefined,
            heading: location.coords.heading ?? undefined,
            speed: location.coords.speed ?? undefined,
            timestamp: location.timestamp,
          };
          
          setLocation(locationData);
          setCurrentLocation(locationData);
        }
      );
    };

    startWatching();
  }, [hasPermission, requestPermission, enableHighAccuracy, distanceInterval, setCurrentLocation]);

  const stopWatching = useCallback(() => {
    if (watchSubscription.current) {
      watchSubscription.current.remove();
      watchSubscription.current = null;
    }
  }, []);

  // Initial location fetch
  useEffect(() => {
    const init = async () => {
      setIsLoading(true);
      
      const { status } = await Location.getForegroundPermissionsAsync();
      
      if (status === 'granted') {
        setHasPermission(true);
        setLocationPermission('granted');
        await refreshLocation();
      } else {
        setHasPermission(false);
        setLocationPermission('undetermined');
        setIsLoading(false);
      }
    };

    init();

    return () => {
      stopWatching();
    };
  }, []);

  // Track location if enabled
  useEffect(() => {
    if (trackLocation && hasPermission) {
      watchLocation();
    }
    
    return () => {
      if (trackLocation) {
        stopWatching();
      }
    };
  }, [trackLocation, hasPermission, watchLocation, stopWatching]);

  return {
    location,
    error,
    isLoading,
    hasPermission,
    requestPermission,
    refreshLocation,
    watchLocation,
    stopWatching,
  };
};

export default useLocation;