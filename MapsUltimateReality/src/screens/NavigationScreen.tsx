// Navigation Screen for Maps Ultimate Reality

import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Dimensions,
} from 'react-native';
import MapView, { Marker, Polyline, PROVIDER_GOOGLE } from 'react-native-maps';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, DIMENSIONS, SHADOWS, MAP_CONFIG } from '../constants';
import { useLocation, useNavigation } from '../hooks';
import { Coordinates } from '../types';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export const NavigationScreen: React.FC<any> = ({ navigation, route }) => {
  const mapRef = useRef<MapView>(null);
  const [isMuted, setIsMuted] = useState(false);
  const [showRouteInfo, setShowRouteInfo] = useState(true);
  const [currentManeuverIndex, setCurrentManeuverIndex] = useState(0);
  const fadeAnim = useState(new Animated.Value(1))[0];
  
  const { location } = useLocation();
  const {
    isNavigating,
    currentRoute,
    currentStep,
    nextStep,
    remainingDistance,
    remainingDuration,
    eta,
    currentSpeed,
    speedLimit,
    trafficCondition,
    startNavigation,
    stopNavigation,
  } = useNavigation();

  // Get route params
  const destination = route.params?.destination as Coordinates | undefined;

  // Start navigation when screen loads and destination is provided
  useEffect(() => {
    if (destination && location) {
      startNavigation(
        { latitude: location.latitude, longitude: location.longitude },
        destination,
        'driving'
      );
    }
  }, [destination, location]);

  // Animate when step changes
  useEffect(() => {
    Animated.sequence([
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 150,
        useNativeDriver: true,
      }),
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 150,
        useNativeDriver: true,
      }),
    ]).start();
  }, [currentStep]);

  // Get traffic color
  const getTrafficColor = (): string => {
    switch (trafficCondition) {
      case 'light': return COLORS.success;
      case 'moderate': return COLORS.warning;
      case 'heavy': return COLORS.error;
      default: return COLORS.success;
    }
  };

  // Get maneuver icon based on step
  const getManeuverIcon = (): keyof typeof Ionicons.glyphMap => {
    if (!currentStep) return 'navigate';
    
    const maneuver = currentStep.maneuver || '';
    if (maneuver.includes('turn-right')) return 'chevron-forward';
    if (maneuver.includes('turn-left')) return 'chevron-back';
    if (maneuver.includes('depart')) return 'flag';
    if (maneuver.includes('arrive')) return 'flag';
    return 'navigate';
  };

  // Handle cancel navigation
  const handleCancel = () => {
    stopNavigation();
    navigation.goBack();
  };

  // Handle exit (end navigation)
  const handleExit = () => {
    stopNavigation();
    navigation.navigate('Map');
  };

  // Get route coordinates for polyline
  const getRouteCoordinates = (): Coordinates[] => {
    if (!currentRoute) return [];
    return currentRoute.steps.map(step => step.endLocation);
  };

  return (
    <View style={styles.container}>
      {/* Map */}
      <MapView
        ref={mapRef}
        style={styles.map}
        provider={PROVIDER_GOOGLE}
        initialRegion={{
          latitude: location?.latitude || MAP_CONFIG.defaultCenter.latitude,
          longitude: location?.longitude || MAP_CONFIG.defaultCenter.longitude,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        }}
        showsUserLocation={true}
        showsMyLocationButton={false}
        showsTraffic={true}
        pitch={45}
      >
        {/* Route Polyline */}
        {currentRoute && (
          <Polyline
            coordinates={getRouteCoordinates()}
            strokeColor={COLORS.routePrimary}
            strokeWidth={6}
          />
        )}
        
        {/* Destination Marker */}
        {destination && (
          <Marker coordinate={destination}>
            <View style={styles.destinationMarker}>
              <Ionicons name="location" size={28} color={COLORS.error} />
            </View>
          </Marker>
        )}
      </MapView>

      {/* Top Bar */}
      <View style={styles.topBar}>
        <TouchableOpacity style={styles.topBarButton} onPress={handleCancel}>
          <Ionicons name="close" size={28} color={COLORS.white} />
        </TouchableOpacity>

        <View style={styles.etaContainer}>
          <Text style={styles.etaLabel}>Arrival</Text>
          <Text style={styles.etaTime}>{eta}</Text>
        </View>

        <TouchableOpacity 
          style={styles.topBarButton}
          onPress={() => setShowRouteInfo(!showRouteInfo)}
        >
          <Ionicons 
            name={showRouteInfo ? 'menu' : 'list'} 
            size={28} 
            color={COLORS.white} 
          />
        </TouchableOpacity>
      </View>

      {/* Main Navigation Card */}
      <View style={styles.navigationCard}>
        {/* Current Instruction */}
        <Animated.View style={[styles.instructionContainer, { opacity: fadeAnim }]}>
          <View style={styles.maneuverContainer}>
            <View style={styles.maneuverCircle}>
              <Ionicons 
                name={getManeuverIcon()} 
                size={36} 
                color={COLORS.primary} 
              />
            </View>
          </View>
          
          <Text style={styles.instructionText}>
            {currentStep?.instruction || 'Starting navigation...'}
          </Text>
          
          <Text style={styles.distanceText}>
            {currentStep?.distance || '0 m'}
          </Text>
        </Animated.View>

        {/* Stats Row */}
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Ionicons name="time" size={20} color={COLORS.textSecondary} />
            <Text style={styles.statValue}>{remainingDuration || '0 min'}</Text>
            <Text style={styles.statLabel}>Time</Text>
          </View>

          <View style={styles.statDivider} />

          <View style={styles.statItem}>
            <Ionicons name="speedometer" size={20} color={COLORS.textSecondary} />
            <Text style={[
              styles.statValue,
              currentSpeed && currentSpeed > speedLimit && styles.speedWarning
            ]}>
              {currentSpeed || 0} km/h
            </Text>
            <Text style={styles.statLabel}>Speed</Text>
          </View>

          <View style={styles.statDivider} />

          <View style={styles.statItem}>
            <Ionicons 
              name="car-sport" 
              size={20} 
              color={getTrafficColor()} 
            />
            <Text style={[styles.statValue, { color: getTrafficColor() }]}>
              {trafficCondition}
            </Text>
            <Text style={styles.statLabel}>Traffic</Text>
          </View>
        </View>

        {/* Progress Bar */}
        <View style={styles.progressContainer}>
          <View style={styles.progressTrack}>
            <View style={styles.progressFill} />
          </View>
        </View>
      </View>

      {/* Bottom Controls */}
      <View style={styles.bottomControls}>
        <TouchableOpacity 
          style={styles.controlButton}
          onPress={() => setIsMuted(!isMuted)}
        >
          <Ionicons 
            name={isMuted ? 'volume-mute' : 'volume-high'} 
            size={24} 
            color={COLORS.primary} 
          />
        </TouchableOpacity>

        <TouchableOpacity style={styles.controlButton}>
          <Ionicons name="camera" size={24} color={COLORS.primary} />
        </TouchableOpacity>

        <TouchableOpacity style={styles.exitButton} onPress={handleExit}>
          <Text style={styles.exitButtonText}>Exit Navigation</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.controlButton}>
          <Ionicons name="share" size={24} color={COLORS.primary} />
        </TouchableOpacity>

        <TouchableOpacity style={styles.controlButton}>
          <Ionicons name="layers" size={24} color={COLORS.primary} />
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.mapBackground,
  },
  map: {
    flex: 1,
  },
  topBar: {
    position: 'absolute',
    top: 50,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: DIMENSIONS.spacing.md,
    zIndex: 10,
  },
  topBarButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    ...SHADOWS.medium,
  },
  etaContainer: {
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    paddingHorizontal: DIMENSIONS.spacing.lg,
    paddingVertical: DIMENSIONS.spacing.sm,
    borderRadius: DIMENSIONS.radius.lg,
    alignItems: 'center',
    ...SHADOWS.medium,
  },
  etaLabel: {
    fontSize: DIMENSIONS.fontSize.xs,
    color: COLORS.white,
    opacity: 0.8,
  },
  etaTime: {
    fontSize: DIMENSIONS.fontSize.xl,
    fontWeight: '700',
    color: COLORS.white,
  },
  navigationCard: {
    position: 'absolute',
    bottom: 100,
    left: DIMENSIONS.spacing.md,
    right: DIMENSIONS.spacing.md,
    backgroundColor: COLORS.white,
    borderRadius: DIMENSIONS.radius.xl,
    padding: DIMENSIONS.spacing.lg,
    ...SHADOWS.large,
  },
  instructionContainer: {
    alignItems: 'center',
    marginBottom: DIMENSIONS.spacing.md,
  },
  maneuverContainer: {
    marginBottom: DIMENSIONS.spacing.md,
  },
  maneuverCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: COLORS.primaryLight + '20',
    justifyContent: 'center',
    alignItems: 'center',
  },
  instructionText: {
    fontSize: DIMENSIONS.fontSize.xl,
    fontWeight: '600',
    color: COLORS.textPrimary,
    textAlign: 'center',
    marginBottom: DIMENSIONS.spacing.sm,
  },
  distanceText: {
    fontSize: DIMENSIONS.fontSize.lg,
    color: COLORS.textSecondary,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingVertical: DIMENSIONS.spacing.md,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    marginTop: DIMENSIONS.spacing.md,
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statValue: {
    fontSize: DIMENSIONS.fontSize.md,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginTop: 4,
  },
  statLabel: {
    fontSize: DIMENSIONS.fontSize.xs,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  statDivider: {
    width: 1,
    height: 40,
    backgroundColor: COLORS.border,
  },
  speedWarning: {
    color: COLORS.error,
  },
  progressContainer: {
    marginTop: DIMENSIONS.spacing.md,
  },
  progressTrack: {
    height: 4,
    backgroundColor: COLORS.border,
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    width: '35%',
    backgroundColor: COLORS.primary,
    borderRadius: 2,
  },
  bottomControls: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingVertical: DIMENSIONS.spacing.md,
    paddingHorizontal: DIMENSIONS.spacing.lg,
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    ...SHADOWS.medium,
  },
  controlButton: {
    padding: DIMENSIONS.spacing.sm,
  },
  exitButton: {
    backgroundColor: COLORS.error,
    paddingHorizontal: DIMENSIONS.spacing.lg,
    paddingVertical: DIMENSIONS.spacing.sm,
    borderRadius: DIMENSIONS.radius.lg,
  },
  exitButtonText: {
    color: COLORS.white,
    fontSize: DIMENSIONS.fontSize.sm,
    fontWeight: '600',
  },
  destinationMarker: {
    backgroundColor: COLORS.white,
    borderRadius: 20,
    padding: 8,
    ...SHADOWS.medium,
  },
});

export default NavigationScreen;