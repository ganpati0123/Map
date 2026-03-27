// Search Bar Component for Maps Ultimate Reality

import React, { useState } from 'react';
import {
  View,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Animated,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, DIMENSIONS, SHADOWS } from '../constants';

interface SearchBarProps {
  value: string;
  onChangeText: (text: string) => void;
  onSubmit?: () => void;
  onFocus?: () => void;
  onBlur?: () => void;
  onClear?: () => void;
  onMicPress?: () => void;
  onFilterPress?: () => void;
  placeholder?: string;
  autoFocus?: boolean;
  showFilter?: boolean;
  showMic?: boolean;
  loading?: boolean;
}

export const SearchBar: React.FC<SearchBarProps> = ({
  value,
  onChangeText,
  onSubmit,
  onFocus,
  onBlur,
  onClear,
  onMicPress,
  onFilterPress,
  placeholder = 'Search places, addresses...',
  autoFocus = false,
  showFilter = true,
  showMic = true,
  loading = false,
}) => {
  const [isFocused, setIsFocused] = useState(false);
  const animatedWidth = useState(new Animated.Value(DIMENSIONS.searchBarHeight))[0];

  const handleFocus = () => {
    setIsFocused(true);
    Animated.timing(animatedWidth, {
      toValue: DIMENSIONS.searchBarHeight + 4,
      duration: 200,
      useNativeDriver: false,
    }).start();
    onFocus?.();
  };

  const handleBlur = () => {
    setIsFocused(false);
    Animated.timing(animatedWidth, {
      toValue: DIMENSIONS.searchBarHeight,
      duration: 200,
      useNativeDriver: false,
    }).start();
    onBlur?.();
  };

  const handleClear = () => {
    onChangeText('');
    onClear?.();
  };

  return (
    <View style={styles.container}>
      <Animated.View
        style={[
          styles.searchContainer,
          isFocused && styles.searchContainerFocused,
          { height: animatedWidth },
        ]}
      >
        <TouchableOpacity style={styles.searchIconContainer}>
          <Ionicons
            name="search"
            size={DIMENSIONS.icon.md}
            color={isFocused ? COLORS.primary : COLORS.textSecondary}
          />
        </TouchableOpacity>

        <TextInput
          style={styles.input}
          value={value}
          onChangeText={onChangeText}
          onSubmitEditing={onSubmit}
          onFocus={handleFocus}
          onBlur={handleBlur}
          placeholder={placeholder}
          placeholderTextColor={COLORS.textDisabled}
          autoFocus={autoFocus}
          returnKeyType="search"
          autoCapitalize="none"
          autoCorrect={false}
        />

        {value.length > 0 && (
          <TouchableOpacity onPress={handleClear} style={styles.clearButton}>
            <Ionicons
              name="close-circle"
              size={DIMENSIONS.icon.md}
              color={COLORS.textSecondary}
            />
          </TouchableOpacity>
        )}

        {showMic && !value && (
          <TouchableOpacity onPress={onMicPress} style={styles.micButton}>
            <Ionicons
              name="mic"
              size={DIMENSIONS.icon.md}
              color={COLORS.textSecondary}
            />
          </TouchableOpacity>
        )}

        {showFilter && (
          <TouchableOpacity
            onPress={onFilterPress}
            style={styles.filterButton}
          >
            <Ionicons
              name="options"
              size={DIMENSIONS.icon.md}
              color={COLORS.textSecondary}
            />
          </TouchableOpacity>
        )}
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: DIMENSIONS.spacing.md,
    paddingVertical: DIMENSIONS.spacing.sm,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: DIMENSIONS.radius.lg,
    paddingHorizontal: DIMENSIONS.spacing.sm,
    ...SHADOWS.medium,
  },
  searchContainerFocused: {
    borderWidth: 2,
    borderColor: COLORS.primary,
  },
  searchIconContainer: {
    padding: DIMENSIONS.spacing.sm,
  },
  input: {
    flex: 1,
    fontSize: DIMENSIONS.fontSize.md,
    color: COLORS.textPrimary,
    paddingVertical: DIMENSIONS.spacing.sm,
  },
  clearButton: {
    padding: DIMENSIONS.spacing.xs,
  },
  micButton: {
    padding: DIMENSIONS.spacing.xs,
    marginLeft: DIMENSIONS.spacing.xs,
  },
  filterButton: {
    padding: DIMENSIONS.spacing.xs,
    marginLeft: DIMENSIONS.spacing.xs,
    borderLeftWidth: 1,
    borderLeftColor: COLORS.border,
  },
});

export default SearchBar;