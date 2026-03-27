// AR Navigation Screen for Maps Ultimate Reality

import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  Animated,
  Platform,
} from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, DIMENSIONS, SHADOWS } from '../constants';
import { useLocation, useNavigation } from '../hooks';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

interface ARNavigationScreenProps {
  navigation: any;
  route: any;
}

export const ARNavigationScreen: React.FC<ARNavigationScreenProps> = ({ navigation, route }) => {
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [isFlashOn, setIsFlashOn] = useState(false);
  const [showInfo, setShowInfo] = useState(true);
  const [currentPoiIndex, setCurrentPoiIndex] = useState(0);
  const fadeAnim = useRef(new Animated.Value(1)).current;
  
  const { location } = useLocation();
  const {
    isNavigating,
    currentStep,
    remainingDistance,
    remainingDuration,
    eta,
    currentSpeed,
  } = useNavigation();

  // POI data for AR overlay
  const poiData = [
    { name: 'Next Turn', distance: '150m', direction: 'right', type: 'navigation' },
    { name: 'Coffee Shop', distance: '200m', type: 'poi' },
    { name: 'Gas Station', distance: '500m', type: 'poi' },
    { name: 'Restaurant', distance: '300m', type: 'poi' },
  ];

  // Request camera permission
  useEffect(() => {
    const requestPermission = async () => {
      const { status } = await CameraView.requestCameraPermissionsAsync();
      setHasPermission(status === 'granted');
    };
    requestPermission();
  }, []);

  // Animate POI changes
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
  }, [currentPoiIndex]);

  // Handle flash toggle
  const handleFlashToggle = () => {
    setIsFlashOn(!isFlashOn);
  };

  // Handle close AR
  const handleClose = () => {
    navigation.goBack();
  };

  // Handle POI info
  const handlePoiInfo = (index: number) => {
    setCurrentPoiIndex(index);
  };

  // Get maneuver arrow rotation
  const getManeuverRotation = (): number => {
    if (!currentStep) return 0;
    // In real app, would calculate based on heading
    return 0;
  };

  if (hasPermission === null) {
    return (
      <View style={styles.container}>
        <Text style={styles.loadingText}>Requesting camera permission...</Text>
      </View>
    );
  }

  if (hasPermission === false) {
    return (
      <View style={styles.container}>
        <View style={styles.permissionContainer}>
          <Ionicons name="camera-outline" size={64} color={COLORS.textSecondary} />
          <Text style={styles.permissionTitle}>Camera Permission Required</Text>
          <Text style={styles.permissionText}>
            AR Navigation requires camera access to show augmented reality directions
          </Text>
          <TouchableOpacity 
            style={styles.permissionButton}
            onPress={() => CameraView.requestCameraPermissionsAsync()}
          >
            <Text style={styles.permissionButtonText}>Grant Permission</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Camera View */}
      <CameraView 
        style={styles.camera}
        facing="back"
        enableTorch={isFlashOn}
      >
        {/* AR Overlay */}
        <View style={styles.arOverlay}>
          {/* Top Bar */}
          <View style={styles.topBar}>
            <TouchableOpacity style={styles.topBarButton} onPress={handleClose}>
              <Ionicons name="close" size={28} color={COLORS.white} />
            </TouchableOpacity>

            <View style={styles.topBarInfo}>
              <Text style={styles.etaText}>ETA: {eta}</Text>
              <Text style={styles.distanceText}>{remainingDistance}</Text>
            </View>

            <TouchableOpacity style={styles.topBarButton} onPress={handleFlashToggle}>
              <Ionicons 
                name={isFlashOn ? 'flash' : 'flash-outline'} 
                size={28} 
                color={COLORS.white} 
              />
            </TouchableOpacity>
          </View>

          {/* Navigation Direction Arrow */}
          <View style={styles.arrowContainer}>
            <Animated.View 
              style={[
                styles.navigationArrow,
                { transform: [{ rotate: `${getManeuverRotation()}deg` }] },
              ]}
            >
              <Ionicons name="chevron-forward" size={80} color={COLORS.white} />
            </Animated.View>
          </View>

          {/* Current Instruction */}
          {currentStep && (
            <View style={styles.instructionContainer}>
              <Text style={styles.instructionText}>{currentStep.instruction}</Text>
              <Text style={styles.instructionDistance}>{currentStep.distance}</Text>
            </View>
          )}

          {/* POI Markers */}
          <View style={styles.poiContainer}>
            {poiData.map((poi, index) => (
              <TouchableOpacity
                key={index}
                style={[styles.poiMarker, index === currentPoiIndex && styles.poiMarkerActive]}
                onPress={() => handlePoiInfo(index)}
              >
                <View style={[styles.poiIcon, poi.type === 'navigation' && styles.poiIconNav]}>
                  <Ionicons 
                    name={poi.type === 'navigation' ? 'navigate' : 'location'} 
                    size={20} 
                    color={COLORS.white} 
                  />
                </View>
                <Text style={styles.poiName}>{poi.name}</Text>
                <Text style={styles.poiDistance}>{poi.distance}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Bottom Info Panel */}
          <View style={styles.bottomPanel}>
            <View style={styles.speedContainer}>
              <Text style={styles.speedValue}>{currentSpeed || 0}</Text>
              <Text style={styles.speedUnit}>km/h</Text>
            </View>

            <View style={styles.statsRow}>
              <View style={styles.statItem}>
                <Ionicons name="time" size={18} color={COLORS.white} />
                <Text style={styles.statText}>{remainingDuration}</Text>
              </View>
              <View style={styles.statItem}>
                <Ionicons name="navigate" size={18} color={COLORS.white} />
                <Text style={styles.statText}>{remainingDistance}</Text>
              </View>
            </View>
          </View>

          {/* Quick Actions */}
          <View style={styles.quickActions}>
            <TouchableOpacity style={styles.actionBtn}>
              <Ionicons name="camera" size={24} color={COLORS.white} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionBtn}>
              <Ionicons name="videocam" size={24} color={COLORS.white} />
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.actionBtn}
              onPress={() => setShowInfo(!showInfo)}
            >
              <Ionicons name="information-circle" size={24} color={COLORS.white} />
            </TouchableOpacity>
          </View>
        </View>
      </CameraView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.black,
  },
  camera: {
    flex: 1,
  },
  arOverlay: {
    flex: 1,
  },
  loadingText: {
    color: COLORS.white,
    fontSize: DIMENSIONS.fontSize.lg,
    textAlign: 'center',
    marginTop: DIMENSIONS.spacing.xxl,
  },
  permissionContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: DIMENSIONS.spacing.xl,
  },
  permissionTitle: {
    fontSize: DIMENSIONS.fontSize.xl,
    fontWeight: '600',
    color: COLORS.white,
    marginTop: DIMENSIONS.spacing.lg,
    textAlign: 'center',
  },
  permissionText: {
    fontSize: DIMENSIONS.fontSize.md,
    color: COLORS.textSecondary,
    marginTop: DIMENSIONS.spacing.md,
    textAlign: 'center',
  },
  permissionButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: DIMENSIONS.spacing.xl,
    paddingVertical: DIMENSIONS.spacing.md,
    borderRadius: DIMENSIONS.radius.lg,
    marginTop: DIMENSIONS.spacing.lg,
  },
  permissionButtonText: {
    color: COLORS.white,
    fontSize: DIMENSIONS.fontSize.md,
    fontWeight: '600',
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: Platform.OS === 'ios' ? 50 : 30,
    paddingHorizontal: DIMENSIONS.spacing.lg,
  },
  topBarButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  topBarInfo: {
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    paddingHorizontal: DIMENSIONS.spacing.lg,
    paddingVertical: DIMENSIONS.spacing.sm,
    borderRadius: DIMENSIONS.radius.lg,
    alignItems: 'center',
  },
  etaText: {
    fontSize: DIMENSIONS.fontSize.lg,
    fontWeight: '700',
    color: COLORS.white,
  },
  distanceText: {
    fontSize: DIMENSIONS.fontSize.sm,
    color: COLORS.white,
    opacity: 0.8,
  },
  arrowContainer: {
    position: 'absolute',
    top: '30%',
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  navigationArrow: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(26, 115, 232, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    ...SHADOWS.large,
  },
  instructionContainer: {
    position: 'absolute',
    top: '45%',
    left: DIMENSIONS.spacing.lg,
    right: DIMENSIONS.spacing.lg,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    padding: DIMENSIONS.spacing.lg,
    borderRadius: DIMENSIONS.radius.lg,
    alignItems: 'center',
  },
  instructionText: {
    fontSize: DIMENSIONS.fontSize.lg,
    fontWeight: '600',
    color: COLORS.white,
    textAlign: 'center',
  },
  instructionDistance: {
    fontSize: DIMENSIONS.fontSize.md,
    color: COLORS.white,
    opacity: 0.8,
    marginTop: DIMENSIONS.spacing.xs,
  },
  poiContainer: {
    position: 'absolute',
    right: DIMENSIONS.spacing.md,
    top: '35%',
    gap: DIMENSIONS.spacing.md,
  },
  poiMarker: {
    alignItems: 'center',
    padding: DIMENSIONS.spacing.sm,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    borderRadius: DIMENSIONS.radius.md,
  },
  poiMarkerActive: {
    backgroundColor: 'rgba(26, 115, 232, 0.8)',
  },
  poiIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.secondary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 4,
  },
  poiIconNav: {
    backgroundColor: COLORS.primary,
  },
  poiName: {
    fontSize: DIMENSIONS.fontSize.xs,
    color: COLORS.white,
    fontWeight: '600',
  },
  poiDistance: {
    fontSize: 10,
    color: COLORS.white,
    opacity: 0.8,
  },
  bottomPanel: {
    position: 'absolute',
    bottom: 100,
    left: DIMENSIONS.spacing.lg,
    right: DIMENSIONS.spacing.lg,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    borderRadius: DIMENSIONS.radius.lg,
    padding: DIMENSIONS.spacing.lg,
  },
  speedContainer: {
    alignItems: 'center',
    marginBottom: DIMENSIONS.spacing.md,
  },
  speedValue: {
    fontSize: 48,
    fontWeight: '700',
    color: COLORS.white,
  },
  speedUnit: {
    fontSize: DIMENSIONS.fontSize.md,
    color: COLORS.white,
    opacity: 0.8,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statText: {
    fontSize: DIMENSIONS.fontSize.md,
    color: COLORS.white,
    marginLeft: 4,
  },
  quickActions: {
    position: 'absolute',
    bottom: 20,
    right: DIMENSIONS.spacing.lg,
    gap: DIMENSIONS.spacing.md,
  },
  actionBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default ARNavigationScreen;