// Bottom Sheet Component for Maps Ultimate Reality

import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
  Dimensions,
  PanResponder,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, DIMENSIONS, SHADOWS } from '../constants';

interface BottomSheetProps {
  visible: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  snapPoints?: number[];
  initialSnapIndex?: number;
}

const { height: SCREEN_HEIGHT } = Dimensions.get('window');
const DEFAULT_SNAP_POINTS = [0.1, 0.5, 0.9];

export const BottomSheet: React.FC<BottomSheetProps> = ({
  visible,
  onClose,
  title,
  children,
  snapPoints = DEFAULT_SNAP_POINTS,
  initialSnapIndex = 1,
}) => {
  const animatedValue = useRef(new Animated.Value(visible ? snapPoints[initialSnapIndex] : 0)).current;
  const context = useRef({ y: 0 });

  useEffect(() => {
    if (visible) {
      Animated.spring(animatedValue, {
        toValue: snapPoints[initialSnapIndex],
        useNativeDriver: true,
        tension: 65,
        friction: 11,
      }).start();
    } else {
      Animated.timing(animatedValue, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start();
    }
  }, [visible]);

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: (_, gestureState) => {
        return Math.abs(gestureState.dy) > Math.abs(gestureState.dx);
      },
      onPanResponderGrant: () => {
        context.current.y = animatedValue._value;
      },
      onPanResponderMove: (_, gestureState) => {
        const newValue = context.current.y - gestureState.dy / SCREEN_HEIGHT;
        const clampedValue = Math.max(snapPoints[0], Math.min(snapPoints[snapPoints.length - 1], newValue));
        animatedValue.setValue(clampedValue);
      },
      onPanResponderRelease: (_, gestureState) => {
        const currentValue = animatedValue._value;
        const nearestSnap = snapPoints.reduce((prev, curr) => {
          return Math.abs(curr - currentValue) < Math.abs(prev - currentValue) ? curr : prev;
        });
        
        if (gestureState.dy > 50 || gestureState.dy < -50) {
          const newIndex = snapPoints.findIndex(s => s === nearestSnap);
          const direction = gestureState.dy > 0 ? 1 : -1;
          const nextIndex = Math.max(0, Math.min(snapPoints.length - 1, newIndex + direction));
          
          Animated.spring(animatedValue, {
            toValue: snapPoints[nextIndex],
            useNativeDriver: true,
            tension: 65,
            friction: 11,
          }).start();
        } else {
          Animated.spring(animatedValue, {
            toValue: nearestSnap,
            useNativeDriver: true,
            tension: 65,
            friction: 11,
          }).start();
        }
      },
    })
  ).current;

  if (!visible) return null;

  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.backdrop} onPress={onClose} activeOpacity={1} />
      <Animated.View
        style={[
          styles.sheet,
          {
            transform: [{ translateY: animatedValue.interpolate({
              inputRange: [0, 1],
              outputRange: [SCREEN_HEIGHT, 0],
              extrapolate: 'clamp',
            })}],
          },
        ]}
        {...panResponder.panHandlers}
      >
        <View style={styles.handleContainer}>
          <View style={styles.handle} />
        </View>
        
        {title && (
          <View style={styles.titleContainer}>
            <Text style={styles.title}>{title}</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Ionicons name="close" size={DIMENSIONS.icon.md} color={COLORS.textSecondary} />
            </TouchableOpacity>
          </View>
        )}
        
        <View style={styles.content}>
          {children}
        </View>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 1000,
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  sheet: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: SCREEN_HEIGHT * 0.9,
    backgroundColor: COLORS.white,
    borderTopLeftRadius: DIMENSIONS.radius.xl,
    borderTopRightRadius: DIMENSIONS.radius.xl,
    ...SHADOWS.large,
  },
  handleContainer: {
    alignItems: 'center',
    paddingVertical: DIMENSIONS.spacing.sm,
  },
  handle: {
    width: 40,
    height: 4,
    backgroundColor: COLORS.border,
    borderRadius: 2,
  },
  titleContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: DIMENSIONS.spacing.lg,
    paddingBottom: DIMENSIONS.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  title: {
    fontSize: DIMENSIONS.fontSize.xl,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  closeButton: {
    padding: DIMENSIONS.spacing.sm,
  },
  content: {
    flex: 1,
    paddingHorizontal: DIMENSIONS.spacing.md,
  },
});

export default BottomSheet;