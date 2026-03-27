// Indoor Navigation Screen for Maps Ultimate Reality

import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  Animated,
  ScrollView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, DIMENSIONS, SHADOWS } from '../constants';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

// Floor data
const FLOORS = ['G', '1', '2', '3', '4'];

// Sample indoor locations
const INDOOR_LOCATIONS = [
  { id: '1', name: 'Food Court', type: 'restaurant', floor: 'G', x: 0.2, y: 0.3 },
  { id: '2', name: 'Restrooms', type: 'restroom', floor: 'G', x: 0.8, y: 0.2 },
  { id: '3', name: 'Gates 1-10', type: 'gate', floor: '1', x: 0.3, y: 0.5 },
  { id: '4', name: 'Gates 11-20', type: 'gate', floor: '1', x: 0.7, y: 0.5 },
  { id: '5', name: 'Gates 21-30', type: 'gate', floor: '2', x: 0.5, y: 0.5 },
  { id: '6', name: 'Security', type: 'security', floor: 'G', x: 0.5, y: 0.8 },
  { id: '7', name: 'Information', type: 'info', floor: 'G', x: 0.5, y: 0.4 },
  { id: '8', name: 'Lounge A', type: 'lounge', floor: '2', x: 0.2, y: 0.3 },
  { id: '9', name: 'Lounge B', type: 'lounge', floor: '2', x: 0.8, y: 0.3 },
  { id: '10', name: 'Duty Free', type: 'shop', floor: '1', x: 0.4, y: 0.2 },
];

// Sample current location
const USER_POSITION = { x: 0.3, y: 0.7 };

interface IndoorNavigationScreenProps {
  navigation: any;
  route: any;
}

export const IndoorNavigationScreen: React.FC<IndoorNavigationScreenProps> = ({ navigation, route }) => {
  const [selectedFloor, setSelectedFloor] = useState('G');
  const [selectedLocation, setSelectedLocation] = useState<any>(null);
  const [isNavigating, setIsNavigating] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [showElevator, setShowElevator] = useState(false);
  const fadeAnim = useRef(new Animated.Value(1)).current;
  
  // Get locations for current floor
  const floorLocations = INDOOR_LOCATIONS.filter(loc => loc.floor === selectedFloor);

  // Navigation steps (mock data)
  const navigationSteps = [
    { instruction: 'Walk towards the escalator', distance: '25m' },
    { instruction: 'Take the escalator to Level 1', distance: '1 floor' },
    { instruction: 'Turn right and walk towards Gate 5', distance: '40m' },
    { instruction: 'You have arrived at Gate 5', distance: '0m' },
  ];

  // Handle location select
  const handleLocationSelect = (location: any) => {
    setSelectedLocation(location);
    if (location.floor !== selectedFloor) {
      setShowElevator(true);
    }
  };

  // Handle start navigation
  const handleStartNavigation = () => {
    if (!selectedLocation) return;
    setIsNavigating(true);
    setCurrentStep(0);
  };

  // Handle stop navigation
  const handleStopNavigation = () => {
    setIsNavigating(false);
    setCurrentStep(0);
    setSelectedLocation(null);
  };

  // Animate step changes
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

  // Get location icon
  const getLocationIcon = (type: string): keyof typeof Ionicons.glyphMap => {
    switch (type) {
      case 'restaurant': return 'restaurant';
      case 'restroom': return 'man';
      case 'gate': return 'airplane';
      case 'security': return 'shield-checkmark';
      case 'info': return 'information-circle';
      case 'lounge': return 'bed';
      case 'shop': return 'bag';
      default: return 'location';
    }
  };

  // Get location color
  const getLocationColor = (type: string): string => {
    switch (type) {
      case 'restaurant': return COLORS.error;
      case 'restroom': return COLORS.primary;
      case 'gate': return COLORS.secondary;
      case 'security': return COLORS.warning;
      case 'info': return COLORS.info;
      case 'lounge': return '#9c27b0';
      case 'shop': return '#ff9800';
      default: return COLORS.primary;
    }
  };

  // Render floor selector
  const renderFloorSelector = () => (
    <View style={styles.floorSelector}>
      {FLOORS.map((floor) => (
        <TouchableOpacity
          key={floor}
          style={[styles.floorButton, selectedFloor === floor && styles.floorButtonActive]}
          onPress={() => setSelectedFloor(floor)}
        >
          <Text style={[styles.floorText, selectedFloor === floor && styles.floorTextActive]}>
            {floor}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );

  // Render indoor map
  const renderIndoorMap = () => (
    <View style={styles.mapContainer}>
      {/* Map background */}
      <View style={styles.mapBackground}>
        {/* Grid lines */}
        <View style={styles.gridContainer}>
          {[...Array(10)].map((_, i) => (
            <View key={`h-${i}`} style={[styles.gridLine, styles.horizontalLine, { top: `${i * 10}%` }]} />
          ))}
          {[...Array(10)].map((_, i) => (
            <View key={`v-${i}`} style={[styles.gridLine, styles.verticalLine, { left: `${i * 10}%` }]} />
          ))}
        </View>

        {/* User position */}
        <View style={[styles.userPosition, { left: `${USER_POSITION.x * 100}%`, top: `${USER_POSITION.y * 100}%` }]}>
          <View style={styles.userDot} />
          <View style={styles.userPulse} />
        </View>

        {/* Location markers */}
        {floorLocations.map((location) => (
          <TouchableOpacity
            key={location.id}
            style={[
              styles.locationMarker,
              { left: `${location.x * 100}%`, top: `${location.y * 100}%` },
              selectedLocation?.id === location.id && styles.locationMarkerSelected,
            ]}
            onPress={() => handleLocationSelect(location)}
          >
            <View style={[styles.markerIcon, { backgroundColor: getLocationColor(location.type) }]}>
              <Ionicons name={getLocationIcon(location.type)} size={14} color={COLORS.white} />
            </View>
          </TouchableOpacity>
        ))}

        {/* Navigation path (when navigating) */}
        {isNavigating && selectedLocation && (
          <View style={styles.navigationPath}>
            <View style={[styles.pathLine, { 
              left: `${USER_POSITION.x * 100}%`, 
              top: `${USER_POSITION.y * 100}%`,
              width: `${Math.abs(selectedLocation.x - USER_POSITION.x) * 100}%`,
              height: 4,
              backgroundColor: COLORS.primary,
              transform: [{ rotate: '0deg' }],
            }]} />
          </View>
        )}
      </View>

      {/* Floor label */}
      <View style={styles.floorLabel}>
        <Text style={styles.floorLabelText}>Level {selectedFloor}</Text>
      </View>
    </View>
  );

  // Render location list
  const renderLocationList = () => (
    <View style={styles.locationList}>
      <Text style={styles.sectionTitle}>Nearby Locations</Text>
      <ScrollView showsVerticalScrollIndicator={false}>
        {floorLocations.map((location) => (
          <TouchableOpacity
            key={location.id}
            style={[styles.locationItem, selectedLocation?.id === location.id && styles.locationItemSelected]}
            onPress={() => handleLocationSelect(location)}
          >
            <View style={[styles.locationIcon, { backgroundColor: getLocationColor(location.type) + '20' }]}>
              <Ionicons name={getLocationIcon(location.type)} size={20} color={getLocationColor(location.type)} />
            </View>
            <View style={styles.locationInfo}>
              <Text style={styles.locationName}>{location.name}</Text>
              <Text style={styles.locationType}>{location.type}</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={COLORS.textSecondary} />
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );

  // Render navigation panel
  const renderNavigationPanel = () => {
    if (!isNavigating) return null;
    
    return (
      <View style={styles.navigationPanel}>
        <View style={styles.navHeader}>
          <Text style={styles.navDestination}>{selectedLocation?.name}</Text>
          <TouchableOpacity onPress={handleStopNavigation}>
            <Ionicons name="close" size={24} color={COLORS.textPrimary} />
          </TouchableOpacity>
        </View>
        
        <Animated.View style={[styles.navContent, { opacity: fadeAnim }]}>
          <View style={styles.navStep}>
            <View style={styles.stepNumber}>
              <Text style={styles.stepNumberText}>{currentStep + 1}</Text>
            </View>
            <View style={styles.stepInfo}>
              <Text style={styles.stepInstruction}>{navigationSteps[currentStep].instruction}</Text>
              <Text style={styles.stepDistance}>{navigationSteps[currentStep].distance}</Text>
            </View>
          </View>
          
          <View style={styles.navProgress}>
            <View style={styles.progressDots}>
              {navigationSteps.map((_, index) => (
                <View 
                  key={index} 
                  style={[styles.progressDot, index <= currentStep && styles.progressDotActive]} 
                />
              ))}
            </View>
          </View>
        </Animated.View>

        <View style={styles.navActions}>
          <TouchableOpacity 
            style={[styles.navButton, currentStep === 0 && styles.navButtonDisabled]}
            onPress={() => setCurrentStep(Math.max(0, currentStep - 1))}
            disabled={currentStep === 0}
          >
            <Ionicons name="chevron-back" size={24} color={currentStep === 0 ? COLORS.textDisabled : COLORS.primary} />
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={[styles.navButton, currentStep === navigationSteps.length - 1 && styles.navButtonDisabled]}
            onPress={() => {
              if (currentStep < navigationSteps.length - 1) {
                setCurrentStep(currentStep + 1);
              } else {
                handleStopNavigation();
              }
            }}
            disabled={currentStep === navigationSteps.length - 1}
          >
            <Ionicons 
              name={currentStep === navigationSteps.length - 1 ? 'checkmark' : 'chevron-forward'} 
              size={24} 
              color={currentStep === navigationSteps.length - 1 ? COLORS.secondary : COLORS.primary} 
            />
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  // Render selected location details
  const renderLocationDetails = () => {
    if (!selectedLocation || isNavigating) return null;
    
    return (
      <View style={styles.locationDetails}>
        <View style={styles.detailsHeader}>
          <View style={[styles.detailsIcon, { backgroundColor: getLocationColor(selectedLocation.type) + '20' }]}>
            <Ionicons name={getLocationIcon(selectedLocation.type)} size={24} color={getLocationColor(selectedLocation.type)} />
          </View>
          <View style={styles.detailsInfo}>
            <Text style={styles.detailsName}>{selectedLocation.name}</Text>
            <Text style={styles.detailsFloor}>Level {selectedLocation.floor}</Text>
          </View>
          <TouchableOpacity onPress={() => setSelectedLocation(null)}>
            <Ionicons name="close" size={24} color={COLORS.textSecondary} />
          </TouchableOpacity>
        </View>
        
        <View style={styles.detailsActions}>
          <TouchableOpacity style={styles.directionButton} onPress={handleStartNavigation}>
            <Ionicons name="navigate" size={20} color={COLORS.white} />
            <Text style={styles.directionButtonText}>Get Directions</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.infoButton}>
            <Ionicons name="information-circle" size={20} color={COLORS.primary} />
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Indoor Navigation</Text>
        <TouchableOpacity>
          <Ionicons name="search" size={24} color={COLORS.textPrimary} />
        </TouchableOpacity>
      </View>

      {/* Building Info */}
      <View style={styles.buildingInfo}>
        <Ionicons name="business" size={20} color={COLORS.primary} />
        <Text style={styles.buildingName}>San Francisco International Airport</Text>
        <Text style={styles.buildingTerminal}>Terminal 2</Text>
      </View>

      {/* Floor Selector */}
      {renderFloorSelector()}

      {/* Main Content */}
      <View style={styles.mainContent}>
        {/* Map */}
        {renderIndoorMap()}
        
        {/* Location List */}
        {renderLocationList()}
      </View>

      {/* Location Details Panel */}
      {renderLocationDetails()}

      {/* Navigation Panel */}
      {renderNavigationPanel()}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: DIMENSIONS.spacing.md,
    paddingVertical: DIMENSIONS.spacing.md,
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  backButton: {
    padding: DIMENSIONS.spacing.xs,
  },
  headerTitle: {
    fontSize: DIMENSIONS.fontSize.xl,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  buildingInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    padding: DIMENSIONS.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  buildingName: {
    fontSize: DIMENSIONS.fontSize.md,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginLeft: DIMENSIONS.spacing.sm,
  },
  buildingTerminal: {
    fontSize: DIMENSIONS.fontSize.sm,
    color: COLORS.textSecondary,
    marginLeft: DIMENSIONS.spacing.sm,
  },
  floorSelector: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    paddingHorizontal: DIMENSIONS.spacing.md,
    paddingVertical: DIMENSIONS.spacing.sm,
    justifyContent: 'space-around',
  },
  floorButton: {
    paddingHorizontal: DIMENSIONS.spacing.lg,
    paddingVertical: DIMENSIONS.spacing.sm,
    borderRadius: DIMENSIONS.radius.lg,
  },
  floorButtonActive: {
    backgroundColor: COLORS.primary,
  },
  floorText: {
    fontSize: DIMENSIONS.fontSize.md,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  floorTextActive: {
    color: COLORS.white,
  },
  mainContent: {
    flex: 1,
    flexDirection: 'row',
  },
  mapContainer: {
    flex: 1,
    backgroundColor: COLORS.mapBackground,
    margin: DIMENSIONS.spacing.sm,
    borderRadius: DIMENSIONS.radius.lg,
    overflow: 'hidden',
    position: 'relative',
  },
  mapBackground: {
    flex: 1,
    position: 'relative',
  },
  gridContainer: {
    ...StyleSheet.absoluteFillObject,
  },
  gridLine: {
    position: 'absolute',
    backgroundColor: COLORS.border,
  },
  horizontalLine: {
    left: 0,
    right: 0,
    height: 1,
  },
  verticalLine: {
    top: 0,
    bottom: 0,
    width: 1,
  },
  userPosition: {
    position: 'absolute',
    width: 24,
    height: 24,
    marginLeft: -12,
    marginTop: -12,
  },
  userDot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: COLORS.primary,
    borderWidth: 3,
    borderColor: COLORS.white,
    position: 'absolute',
    top: 4,
    left: 4,
  },
  userPulse: {
    position: 'absolute',
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: COLORS.primary,
    opacity: 0.3,
  },
  locationMarker: {
    position: 'absolute',
    width: 32,
    height: 32,
    marginLeft: -16,
    marginTop: -16,
  },
  locationMarkerSelected: {
    transform: [{ scale: 1.2 }],
  },
  markerIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    ...SHADOWS.medium,
  },
  navigationPath: {
    position: 'absolute',
    ...StyleSheet.absoluteFillObject,
  },
  pathLine: {
    position: 'absolute',
  },
  floorLabel: {
    position: 'absolute',
    bottom: DIMENSIONS.spacing.md,
    left: DIMENSIONS.spacing.md,
    backgroundColor: COLORS.white,
    paddingHorizontal: DIMENSIONS.spacing.md,
    paddingVertical: DIMENSIONS.spacing.xs,
    borderRadius: DIMENSIONS.radius.md,
    ...SHADOWS.small,
  },
  floorLabelText: {
    fontSize: DIMENSIONS.fontSize.sm,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  locationList: {
    width: 200,
    backgroundColor: COLORS.white,
    borderLeftWidth: 1,
    borderLeftColor: COLORS.border,
  },
  sectionTitle: {
    fontSize: DIMENSIONS.fontSize.sm,
    fontWeight: '600',
    color: COLORS.textSecondary,
    padding: DIMENSIONS.spacing.md,
    textTransform: 'uppercase',
  },
  locationItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: DIMENSIONS.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  locationItemSelected: {
    backgroundColor: COLORS.primaryLight + '10',
  },
  locationIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: DIMENSIONS.spacing.sm,
  },
  locationInfo: {
    flex: 1,
  },
  locationName: {
    fontSize: DIMENSIONS.fontSize.md,
    fontWeight: '500',
    color: COLORS.textPrimary,
  },
  locationType: {
    fontSize: DIMENSIONS.fontSize.sm,
    color: COLORS.textSecondary,
    textTransform: 'capitalize',
  },
  locationDetails: {
    position: 'absolute',
    bottom: 100,
    left: DIMENSIONS.spacing.md,
    right: DIMENSIONS.spacing.md,
    backgroundColor: COLORS.white,
    borderRadius: DIMENSIONS.radius.lg,
    padding: DIMENSIONS.spacing.lg,
    ...SHADOWS.large,
  },
  detailsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: DIMENSIONS.spacing.md,
  },
  detailsIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: DIMENSIONS.spacing.md,
  },
  detailsInfo: {
    flex: 1,
  },
  detailsName: {
    fontSize: DIMENSIONS.fontSize.lg,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  detailsFloor: {
    fontSize: DIMENSIONS.fontSize.sm,
    color: COLORS.textSecondary,
  },
  detailsActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  directionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.primary,
    padding: DIMENSIONS.spacing.md,
    borderRadius: DIMENSIONS.radius.lg,
    marginRight: DIMENSIONS.spacing.sm,
  },
  directionButtonText: {
    fontSize: DIMENSIONS.fontSize.md,
    fontWeight: '600',
    color: COLORS.white,
    marginLeft: DIMENSIONS.spacing.sm,
  },
  infoButton: {
    width: 48,
    height: 48,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.primaryLight + '20',
    borderRadius: DIMENSIONS.radius.lg,
  },
  navigationPanel: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: COLORS.white,
    borderTopLeftRadius: DIMENSIONS.radius.xl,
    borderTopRightRadius: DIMENSIONS.radius.xl,
    padding: DIMENSIONS.spacing.lg,
    ...SHADOWS.large,
  },
  navHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: DIMENSIONS.spacing.md,
  },
  navDestination: {
    fontSize: DIMENSIONS.fontSize.lg,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  navContent: {
    marginBottom: DIMENSIONS.spacing.md,
  },
  navStep: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: DIMENSIONS.spacing.md,
  },
  stepNumber: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: DIMENSIONS.spacing.md,
  },
  stepNumberText: {
    fontSize: DIMENSIONS.fontSize.md,
    fontWeight: '600',
    color: COLORS.white,
  },
  stepInfo: {
    flex: 1,
  },
  stepInstruction: {
    fontSize: DIMENSIONS.fontSize.md,
    fontWeight: '500',
    color: COLORS.textPrimary,
  },
  stepDistance: {
    fontSize: DIMENSIONS.fontSize.sm,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  navProgress: {
    alignItems: 'center',
    marginTop: DIMENSIONS.spacing.sm,
  },
  progressDots: {
    flexDirection: 'row',
  },
  progressDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.border,
    marginHorizontal: 4,
  },
  progressDotActive: {
    backgroundColor: COLORS.primary,
  },
  navActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: DIMENSIONS.spacing.md,
  },
  navButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: COLORS.primaryLight + '20',
    justifyContent: 'center',
    alignItems: 'center',
  },
  navButtonDisabled: {
    backgroundColor: COLORS.border,
  },
});

export default IndoorNavigationScreen;