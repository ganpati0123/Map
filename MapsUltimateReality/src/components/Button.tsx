// Custom Button Component for Maps Ultimate Reality

import React from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ViewStyle,
  TextStyle,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, DIMENSIONS, SHADOWS } from '../constants';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  size?: 'small' | 'medium' | 'large';
  icon?: keyof typeof Ionicons.glyphMap;
  iconPosition?: 'left' | 'right';
  disabled?: boolean;
  loading?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
  fullWidth?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  title,
  onPress,
  variant = 'primary',
  size = 'medium',
  icon,
  iconPosition = 'left',
  disabled = false,
  loading = false,
  style,
  textStyle,
  fullWidth = false,
}) => {
  const getButtonStyle = (): ViewStyle[] => {
    const styles: ViewStyle[] = [buttonStyles.base, buttonStyles[size]];
    
    switch (variant) {
      case 'primary':
        styles.push(buttonStyles.primary);
        break;
      case 'secondary':
        styles.push(buttonStyles.secondary);
        break;
      case 'outline':
        styles.push(buttonStyles.outline);
        break;
      case 'ghost':
        styles.push(buttonStyles.ghost);
        break;
    }
    
    if (disabled || loading) {
      styles.push(buttonStyles.disabled);
    }
    
    if (fullWidth) {
      styles.push(buttonStyles.fullWidth);
    }
    
    return styles;
  };

  const getTextStyle = (): TextStyle[] => {
    const styles: TextStyle[] = [buttonStyles.text, buttonStyles[`${size}Text`]];
    
    switch (variant) {
      case 'primary':
        styles.push(buttonStyles.primaryText);
        break;
      case 'secondary':
        styles.push(buttonStyles.secondaryText);
        break;
      case 'outline':
        styles.push(buttonStyles.outlineText);
        break;
      case 'ghost':
        styles.push(buttonStyles.ghostText);
        break;
    }
    
    return styles;
  };

  const getIconColor = (): string => {
    if (disabled) return COLORS.textDisabled;
    switch (variant) {
      case 'primary':
        return COLORS.white;
      case 'secondary':
        return COLORS.white;
      case 'outline':
        return COLORS.primary;
      case 'ghost':
        return COLORS.primary;
      default:
        return COLORS.white;
    }
  };

  const renderContent = () => {
    if (loading) {
      return <ActivityIndicator color={getIconColor()} size="small" />;
    }

    return (
      <>
        {icon && iconPosition === 'left' && (
          <Ionicons name={icon} size={size === 'small' ? 16 : size === 'large' ? 24 : 20} color={getIconColor()} style={styles.iconLeft} />
        )}
        <Text style={[...getTextStyle(), textStyle]}>{title}</Text>
        {icon && iconPosition === 'right' && (
          <Ionicons name={icon} size={size === 'small' ? 16 : size === 'large' ? 24 : 20} color={getIconColor()} style={styles.iconRight} />
        )}
      </>
    );
  };

  return (
    <TouchableOpacity
      style={[...getButtonStyle(), style]}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.7}
    >
      {renderContent()}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  iconLeft: {
    marginRight: 8,
  },
  iconRight: {
    marginLeft: 8,
  },
});

const buttonStyles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: DIMENSIONS.radius.lg,
    ...SHADOWS.small,
  },
  
  // Sizes
  small: {
    paddingVertical: DIMENSIONS.spacing.sm,
    paddingHorizontal: DIMENSIONS.spacing.md,
    minHeight: 36,
  },
  medium: {
    paddingVertical: DIMENSIONS.spacing.md,
    paddingHorizontal: DIMENSIONS.spacing.lg,
    minHeight: 48,
  },
  large: {
    paddingVertical: DIMENSIONS.spacing.lg,
    paddingHorizontal: DIMENSIONS.spacing.xl,
    minHeight: 56,
  },
  
  // Variants
  primary: {
    backgroundColor: COLORS.primary,
  },
  secondary: {
    backgroundColor: COLORS.secondary,
  },
  outline: {
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderColor: COLORS.primary,
  },
  ghost: {
    backgroundColor: 'transparent',
    ...SHADOWS.small,
    elevation: 0,
    shadowOpacity: 0,
  },
  
  // States
  disabled: {
    opacity: 0.5,
  },
  
  // Text styles
  text: {
    fontWeight: '600',
  },
  smallText: {
    fontSize: DIMENSIONS.fontSize.sm,
  },
  mediumText: {
    fontSize: DIMENSIONS.fontSize.md,
  },
  largeText: {
    fontSize: DIMENSIONS.fontSize.lg,
  },
  
  primaryText: {
    color: COLORS.white,
  },
  secondaryText: {
    color: COLORS.white,
  },
  outlineText: {
    color: COLORS.primary,
  },
  ghostText: {
    color: COLORS.primary,
  },
  
  fullWidth: {
    width: '100%',
  },
});

export default Button;