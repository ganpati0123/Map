// Navigation hook for Maps Ultimate Reality

import { useState, useCallback, useRef, useEffect } from 'react';
import * as Speech from 'expo-speech';
import { useMapStore } from '../store';
import { Route, Coordinates, RouteStep, NavigationState } from '../types';
import { calculateDistance, formatDuration, generateId } from '../utils/helpers';
import { SAMPLE_PLACES } from '../constants';

interface NavigationHookOptions {
  voiceGuidance?: boolean;
  announceInterval?: number;
}

interface NavigationHookReturn {
  isNavigating: boolean;
  currentRoute: Route | null;
  currentStep: RouteStep | null;
  nextStep: RouteStep | null;
  progress: number;
  remainingDistance: string;
  remainingDuration: string;
  currentSpeed: number | null;
  speedLimit: number;
  eta: string;
  trafficCondition: 'light' | 'moderate' | 'heavy';
  startNavigation: (origin: Coordinates, destination: Coordinates, mode?: string) => Promise<void>;
  stopNavigation: () => void;
  updateLocation: (location: { latitude: number; longitude: number; speed?: number; heading?: number }) => void;
  recalculateRoute: (origin: Coordinates, destination: Coordinates) => Promise<void>;
  announceNextStep: () => void;
}

export const useNavigation = (options: NavigationHookOptions = {}): NavigationHookReturn => {
  const { voiceGuidance = true, announceInterval = 5000 } = options;
  
  const [isNavigating, setIsNavigating] = useState(false);
  const [currentRoute, setCurrentRoute] = useState<Route | null>(null);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const [remainingDistance, setRemainingDistance] = useState('');
  const [remainingDuration, setRemainingDuration] = useState('');
  const [currentSpeed, setCurrentSpeed] = useState<number | null>(null);
  const [speedLimit] = useState(60); // km/h
  const [trafficCondition, setTrafficCondition] = useState<'light' | 'moderate' | 'heavy'>('light');
  
  const lastAnnounceTime = useRef(0);
  const { startNavigation: storeStartNavigation, stopNavigation: storeStopNavigation } = useMapStore();

  // Calculate current step
  const currentStep = currentRoute?.steps[currentStepIndex] || null;
  const nextStep = currentRoute?.steps[currentStepIndex + 1] || null;

  // Calculate ETA
  const calculateETA = (): string => {
    if (!currentRoute) return '--:--';
    const now = new Date();
    const durationMs = parseDurationToSeconds(currentRoute.duration) * 1000;
    const arrival = new Date(now.getTime() + durationMs);
    return arrival.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  // Helper to parse duration string to seconds
  const parseDurationToSeconds = (duration: string): number => {
    const match = duration.match(/(\d+)\s*min/);
    if (match) return parseInt(match[1]) * 60;
    const hourMatch = duration.match(/(\d+)\s*hr/);
    const minMatch = duration.match(/(\d+)\s*min/);
    let seconds = 0;
    if (hourMatch) seconds += parseInt(hourMatch[1]) * 3600;
    if (minMatch) seconds += parseInt(minMatch[1]) * 60;
    return seconds;
  };

  // Generate sample route
  const generateRoute = async (origin: Coordinates, destination: Coordinates): Promise<Route> => {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 500));
    
    const distance = calculateDistance(origin.latitude, origin.longitude, destination.latitude, destination.longitude);
    const durationSeconds = Math.round((distance / 1000 / 40) * 3600); // Assume 40 km/h average
    
    // Generate steps based on distance
    const steps: RouteStep[] = [];
    const numSteps = Math.max(3, Math.min(10, Math.round(distance / 500)));
    
    let currentLat = origin.latitude;
    let currentLng = origin.longitude;
    const latStep = (destination.latitude - origin.latitude) / numSteps;
    const lngStep = (destination.longitude - origin.longitude) / numSteps;
    
    const instructions = [
      'Head north on',
      'Turn right onto',
      'Turn left onto',
      'Continue on',
      'Slight right onto',
      'Slight left onto',
      'Keep right onto',
      'Keep left onto',
      'Take the exit onto',
      'At the roundabout, take the first exit onto',
    ];
    
    const streets = ['Main Street', 'Oak Avenue', 'Market Street', 'Broadway', 'Mission Street', 'Valencia Street'];
    
    for (let i = 0; i < numSteps; i++) {
      const stepDistance = distance / numSteps;
      const stepDuration = durationSeconds / numSteps;
      
      steps.push({
        instruction: i === 0 
          ? `Start navigation to ${streets[i % streets.length]}`
          : `${instructions[i % instructions.length]} ${streets[i % streets.length]}`,
        distance: `${(stepDistance / 1000).toFixed(1)} km`,
        duration: `${Math.round(stepDuration / 60)} min`,
        startLocation: { latitude: currentLat, longitude: currentLng },
        endLocation: { 
          latitude: currentLat + latStep, 
          longitude: currentLng + lngStep 
        },
        maneuver: i === 0 ? 'depart' : i < numSteps / 2 ? 'turn-right' : 'turn-left',
      });
      
      currentLat += latStep;
      currentLng += lngStep;
    }
    
    // Add final step
    steps.push({
      instruction: 'You have arrived at your destination',
      distance: '0 m',
      duration: '0 min',
      startLocation: steps[steps.length - 1].endLocation,
      endLocation: destination,
      arrive: true,
    });

    return {
      id: generateId(),
      origin,
      destination,
      distance: `${(distance / 1000).toFixed(1)} km`,
      duration: formatDuration(durationSeconds),
      steps,
      trafficSpeedEntry: 'moderate',
    };
  };

  const startNavigation = useCallback(async (
    origin: Coordinates,
    destination: Coordinates,
    mode: string = 'driving'
  ) => {
    setIsNavigating(true);
    setCurrentStepIndex(0);
    setProgress(0);
    
    try {
      const route = await generateRoute(origin, destination);
      setCurrentRoute(route);
      
      const totalDuration = parseDurationToSeconds(route.duration);
      setRemainingDistance(route.distance);
      setRemainingDuration(formatDuration(totalDuration));
      
      storeStartNavigation(route);
      
      // Announce first instruction
      if (voiceGuidance && route.steps[0]) {
        Speech.speak(route.steps[0].instruction, {
          language: 'en',
          pitch: 1.0,
          rate: 0.9,
        });
        lastAnnounceTime.current = Date.now();
      }
      
      // Determine traffic condition based on route
      if (route.trafficSpeedEntry === 'heavy') {
        setTrafficCondition('heavy');
      } else if (route.trafficSpeedEntry === 'moderate') {
        setTrafficCondition('moderate');
      } else {
        setTrafficCondition('light');
      }
    } catch (error) {
      console.error('Failed to start navigation:', error);
      setIsNavigating(false);
    }
  }, [voiceGuidance, storeStartNavigation]);

  const stopNavigation = useCallback(() => {
    setIsNavigating(false);
    setCurrentRoute(null);
    setCurrentStepIndex(0);
    setProgress(0);
    setRemainingDistance('');
    setRemainingDuration('');
    Speech.stop();
    storeStopNavigation();
  }, [storeStopNavigation]);

  const updateLocation = useCallback((location: { 
    latitude: number; 
    longitude: number; 
    speed?: number; 
    heading?: number 
  }) => {
    if (!isNavigating || !currentRoute) return;
    
    // Update current speed
    if (location.speed !== undefined) {
      setCurrentSpeed(Math.round(location.speed * 3.6)); // Convert m/s to km/h
    }
    
    // Check if we've reached the next step
    const nextStepLocation = currentRoute.steps[currentStepIndex]?.endLocation;
    if (nextStepLocation) {
      const distance = calculateDistance(
        location.latitude,
        location.longitude,
        nextStepLocation.latitude,
        nextStepLocation.longitude
      );
      
      // If within 30 meters of the step, move to next step
      if (distance < 30 && currentStepIndex < currentRoute.steps.length - 1) {
        const newStepIndex = currentStepIndex + 1;
        setCurrentStepIndex(newStepIndex);
        
        const remainingSteps = currentRoute.steps.slice(newStepIndex);
        const remainingSecs = remainingSteps.reduce((acc, step) => {
          const match = step.duration.match(/(\d+)/);
          return acc + (match ? parseInt(match[1]) * 60 : 0);
        }, 0);
        
        setRemainingDuration(formatDuration(remainingSecs));
        
        // Voice announce if enabled
        if (voiceGuidance && currentRoute.steps[newStepIndex]) {
          const now = Date.now();
          if (now - lastAnnounceTime.current > announceInterval) {
            Speech.speak(currentRoute.steps[newStepIndex].instruction, {
              language: 'en',
              pitch: 1.0,
              rate: 0.9,
            });
            lastAnnounceTime.current = now;
          }
        }
        
        // Check if arrived
        if (newStepIndex === currentRoute.steps.length - 1) {
          Speech.speak('You have arrived at your destination', {
            language: 'en',
            pitch: 1.0,
            rate: 0.9,
          });
          stopNavigation();
        }
      }
    }
  }, [isNavigating, currentRoute, currentStepIndex, voiceGuidance, announceInterval, stopNavigation]);

  const recalculateRoute = useCallback(async (origin: Coordinates, destination: Coordinates) => {
    if (!isNavigating) return;
    
    const newRoute = await generateRoute(origin, destination);
    setCurrentRoute(newRoute);
    setCurrentStepIndex(0);
    
    const totalDuration = parseDurationToSeconds(newRoute.duration);
    setRemainingDistance(newRoute.distance);
    setRemainingDuration(formatDuration(totalDuration));
  }, [isNavigating]);

  const announceNextStep = useCallback(() => {
    if (currentRoute && currentRoute.steps[currentStepIndex + 1]) {
      Speech.speak(currentRoute.steps[currentStepIndex + 1].instruction, {
        language: 'en',
        pitch: 1.0,
        rate: 0.9,
      });
    }
  }, [currentRoute, currentStepIndex]);

  return {
    isNavigating,
    currentRoute,
    currentStep,
    nextStep,
    progress,
    remainingDistance,
    remainingDuration,
    currentSpeed,
    speedLimit,
    eta: calculateETA(),
    trafficCondition,
    startNavigation,
    stopNavigation,
    updateLocation,
    recalculateRoute,
    announceNextStep,
  };
};

export default useNavigation;