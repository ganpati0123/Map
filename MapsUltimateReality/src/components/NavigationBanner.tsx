// Navigation Banner Component for Maps Ultimate Reality

import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, DIMENSIONS, SHADOWS } from '../constants';

interface NavigationBannerProps {
  instruction: string;
  distance: string;
  duration: string;
  eta: string;
  currentSpeed?: number | null;
  speedLimit?: number;
  trafficCondition: 'light' | 'moderate' | 'heavy';
  onCancel: () => void;
  onOverview: () => void;
  onVolumeToggle: () => void;
  isMuted?: boolean;
}

export const NavigationBanner: React.FC<NavigationBannerProps> = ({
  instruction,
  distance,
  duration,
  eta,
  currentSpeed,
  speedLimit = 60,
  trafficCondition,
  onCancel,
  onOverview,
  onVolumeToggle,
  isMuted = false,
}) => {
  const getTrafficColor = (): string => {
    switch (trafficCondition) {
      case 'light': return COLORS.success;
      case 'moderate': return COLORS.warning;
      case 'heavy': return COLORS.error;
      default: return COLORS.success;
    }
  };

  const getTrafficIcon = (): keyof typeof Ionicons.glyphMap => {
    switch (trafficCondition) {
      case 'light': return 'car-sport';
      case 'moderate': return 'car';
      case 'heavy': return 'alert-circle';
      default: return 'car-sport';
    }
  };

  const isSpeeding = currentSpeed && currentSpeed > speedLimit;

  return (
    <View style={styles.container}>
      <View style={styles.topBar}>
        <TouchableOpacity style={styles.cancelButton} onPress={onCancel}>
          <Ionicons name="close" size={DIMENSIONS.icon.lg} color={COLORS.white} />
        </TouchableOpacity>

        <View style={styles.timeContainer}>
          <Text style={styles.etaLabel}>Arrival</Text>
          <Text style={styles.etaTime}>{eta}</Text>
        </View>

        <TouchableOpacity style={styles.overviewButton} onPress={onOverview}>
          <Ionicons name="menu" size={DIMENSIONS.icon.lg} color={COLORS.white} />
        </TouchableOpacity>
      </View>

      <View style={styles.mainContent}>
        <View style={styles.instructionContainer}>
          <View style={styles.maneuverIcon}>
            <Ionicons name="arrow-forward" size={32} color={COLORS.white} />
          </View>
          <View style={styles.instructionTextContainer}>
            <Text style={styles.instructionText}>{instruction}</Text>
            <Text style={styles.distanceText}>{distance}</Text>
          </View>
        </View>

        <View style={styles.statsContainer}>
          <View style={styles.statItem}>
            <Ionicons name="time" size={16} color={COLORS.white} />
            <Text style={styles.statText}>{duration}</Text>
          </View>

          <View style={styles.statItem}>
            <Ionicons name={getTrafficIcon()} size={16} color={getTrafficColor()} />
            <Text style={[styles.statText, { color: getTrafficColor() }]}>
              {trafficCondition.charAt(0).toUpperCase() + trafficCondition.slice(1)}
            </Text>
          </View>

          {currentSpeed !== null && (
            <View style={styles.statItem}>
              <Text style={[styles.speedText, isSpeeding && styles.speedWarning]}>
                {currentSpeed} km/h
              </Text>
              <Text style={styles.speedLimitText}>/ {speedLimit} km/h</Text>
            </View>
          )}
        </View>
      </View>

      <View style={styles.bottomBar}>
        <TouchableOpacity style={styles.volumeButton} onPress={onVolumeToggle}>
          <Ionicons
            name={isMuted ? 'volume-mute' : 'volume-high'}
            size={DIMENSIONS.icon.md}
            color={COLORS.white}
          />
        </TouchableOpacity>

        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: '65%' }]} />
        </View>

        <TouchableOpacity style={styles.exitButton}>
          <Ionicons name="exit" size={DIMENSIONS.icon.md} color={COLORS.white} />
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 50,
    left: 0,
    right: 0,
    backgroundColor: COLORS.primaryDark,
    borderRadius: DIMENSIONS.radius.lg,
    marginHorizontal: DIMENSIONS.spacing.md,
    overflow: 'hidden',
    ...SHADOWS.large,
    zIndex: 100,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: DIMENSIONS.spacing.md,
    paddingVertical: DIMENSIONS.spacing.sm,
    backgroundColor: 'rgba(0, 0, 0, 0.2)',
  },
  cancelButton: {
    padding: DIMENSIONS.spacing.sm,
  },
  timeContainer: {
    alignItems: 'center',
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
  overviewButton: {
    padding: DIMENSIONS.spacing.sm,
  },
  mainContent: {
    padding: DIMENSIONS.spacing.md,
  },
  instructionContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: DIMENSIONS.spacing.md,
  },
  maneuverIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: DIMENSIONS.spacing.md,
  },
  instructionTextContainer: {
    flex: 1,
  },
  instructionText: {
    fontSize: DIMENSIONS.fontSize.lg,
    fontWeight: '600',
    color: COLORS.white,
    marginBottom: 4,
  },
  distanceText: {
    fontSize: DIMENSIONS.fontSize.md,
    color: COLORS.white,
    opacity: 0.8,
  },
  statsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: DIMENSIONS.spacing.sm,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.2)',
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statText: {
    fontSize: DIMENSIONS.fontSize.sm,
    color: COLORS.white,
    marginLeft: 4,
  },
  speedText: {
    fontSize: DIMENSIONS.fontSize.md,
    fontWeight: '700',
    color: COLORS.white,
  },
  speedWarning: {
    color: COLORS.error,
  },
  speedLimitText: {
    fontSize: DIMENSIONS.fontSize.sm,
    color: COLORS.white,
    opacity: 0.7,
  },
  bottomBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: DIMENSIONS.spacing.md,
    paddingVertical: DIMENSIONS.spacing.sm,
    backgroundColor: 'rgba(0, 0, 0, 0.2)',
  },
  volumeButton: {
    padding: DIMENSIONS.spacing.xs,
  },
  exitButton: {
    padding: DIMENSIONS.spacing.xs,
  },
  progressBar: {
    flex: 1,
    height: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    borderRadius: 2,
    marginHorizontal: DIMENSIONS.spacing.md,
  },
  progressFill: {
    height: '100%',
    backgroundColor: COLORS.white,
    borderRadius: 2,
  },
});

export default NavigationBanner;