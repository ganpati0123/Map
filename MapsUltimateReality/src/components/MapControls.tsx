// Map Controls Component for Maps Ultimate Reality

import React from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, DIMENSIONS, SHADOWS } from '../constants';

interface MapControlsProps {
  onZoomIn: () => void;
  onZoomOut: () => void;
  onCenterLocation: () => void;
  onToggleLayers: () => void;
  onToggle3D: () => void;
  onToggleTraffic: () => void;
  show3D?: boolean;
  showTraffic?: boolean;
  isFollowingLocation?: boolean;
}

export const MapControls: React.FC<MapControlsProps> = ({
  onZoomIn,
  onZoomOut,
  onCenterLocation,
  onToggleLayers,
  onToggle3D,
  onToggleTraffic,
  show3D = false,
  showTraffic = false,
  isFollowingLocation = false,
}) => {
  return (
    <View style={styles.container}>
      <View style={styles.verticalControls}>
        <TouchableOpacity style={styles.controlButton} onPress={onZoomIn}>
          <Ionicons name="add" size={DIMENSIONS.icon.md} color={COLORS.textPrimary} />
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.controlButton} onPress={onZoomOut}>
          <Ionicons name="remove" size={DIMENSIONS.icon.md} color={COLORS.textPrimary} />
        </TouchableOpacity>
      </View>

      <View style={styles.horizontalControls}>
        <TouchableOpacity 
          style={[styles.controlButton, isFollowingLocation && styles.controlButtonActive]} 
          onPress={onCenterLocation}
        >
          <Ionicons 
            name="locate" 
            size={DIMENSIONS.icon.md} 
            color={isFollowingLocation ? COLORS.white : COLORS.textPrimary} 
          />
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.controlButton, show3D && styles.controlButtonActive]} 
          onPress={onToggle3D}
        >
          <Ionicons 
            name="cube" 
            size={DIMENSIONS.icon.md} 
            color={show3D ? COLORS.white : COLORS.textPrimary} 
          />
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.controlButton, showTraffic && styles.controlButtonActive]} 
          onPress={onToggleTraffic}
        >
          <Ionicons 
            name="car" 
            size={DIMENSIONS.icon.md} 
            color={showTraffic ? COLORS.white : COLORS.textPrimary} 
          />
        </TouchableOpacity>

        <TouchableOpacity style={styles.controlButton} onPress={onToggleLayers}>
          <Ionicons name="layers" size={DIMENSIONS.icon.md} color={COLORS.textPrimary} />
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    right: DIMENSIONS.spacing.md,
    top: '40%',
    transform: [{ translateY: -50 }],
    zIndex: 10,
  },
  verticalControls: {
    backgroundColor: COLORS.white,
    borderRadius: DIMENSIONS.radius.lg,
    ...SHADOWS.medium,
    marginBottom: DIMENSIONS.spacing.md,
  },
  horizontalControls: {
    backgroundColor: COLORS.white,
    borderRadius: DIMENSIONS.radius.lg,
    ...SHADOWS.medium,
  },
  controlButton: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  controlButtonActive: {
    backgroundColor: COLORS.primary,
  },
});

export default MapControls;