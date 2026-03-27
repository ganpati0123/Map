// Category Button Component for Maps Ultimate Reality

import React from 'react';
import { TouchableOpacity, Text, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, DIMENSIONS, SHADOWS } from '../constants';

interface CategoryButtonProps {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  onPress: () => void;
  color?: string;
  count?: number;
}

export const CategoryButton: React.FC<CategoryButtonProps> = ({
  icon,
  label,
  onPress,
  color = COLORS.primary,
  count,
}) => {
  return (
    <TouchableOpacity style={styles.container} onPress={onPress}>
      <View style={[styles.iconContainer, { backgroundColor: color + '20' }]}>
        <Ionicons name={icon} size={DIMENSIONS.icon.lg} color={color} />
      </View>
      <Text style={styles.label} numberOfLines={1}>{label}</Text>
      {count !== undefined && count > 0 && (
        <View style={styles.countBadge}>
          <Text style={styles.countText}>{count}</Text>
        </View>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    width: 72,
    marginHorizontal: DIMENSIONS.spacing.xs,
  },
  iconContainer: {
    width: 56,
    height: 56,
    borderRadius: DIMENSIONS.radius.lg,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: DIMENSIONS.spacing.xs,
    ...SHADOWS.small,
  },
  label: {
    fontSize: DIMENSIONS.fontSize.xs,
    color: COLORS.textPrimary,
    textAlign: 'center',
    fontWeight: '500',
  },
  countBadge: {
    position: 'absolute',
    top: 0,
    right: 8,
    backgroundColor: COLORS.primary,
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  countText: {
    fontSize: 10,
    color: COLORS.white,
    fontWeight: '700',
  },
});

export default CategoryButton;