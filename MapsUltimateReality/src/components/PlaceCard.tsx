// Place Card Component for Maps Ultimate Reality

import React from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, DIMENSIONS, SHADOWS } from '../constants';
import { Place } from '../types';
import { getPriceLevelString, formatRelativeTime } from '../utils/helpers';

interface PlaceCardProps {
  place: Place;
  onPress: () => void;
  onSave?: () => void;
  onShare?: () => void;
  distance?: string;
  isSaved?: boolean;
  compact?: boolean;
}

export const PlaceCard: React.FC<PlaceCardProps> = ({
  place,
  onPress,
  onSave,
  onShare,
  distance,
  isSaved = false,
  compact = false,
}) => {
  const getCategoryIcon = (): keyof typeof Ionicons.glyphMap => {
    switch (place.category) {
      case 'restaurant': return 'restaurant';
      case 'cafe': return 'cafe';
      case 'shopping': return 'shopping-bag';
      case 'park': return 'leaf';
      case 'gas': return 'local-gas-station';
      case 'hospital': return 'local-hospital';
      case 'bank': return 'account-balance';
      case 'hotel': return 'hotel';
      case 'attraction': return 'camera';
      case 'gym': return 'fitness-center';
      default: return 'location';
    }
  };

  if (compact) {
    return (
      <TouchableOpacity style={styles.compactContainer} onPress={onPress}>
        <View style={styles.compactIcon}>
          <Ionicons name={getCategoryIcon()} size={20} color={COLORS.primary} />
        </View>
        <View style={styles.compactContent}>
          <Text style={styles.compactName} numberOfLines={1}>{place.name}</Text>
          {distance && <Text style={styles.compactDistance}>{distance}</Text>}
        </View>
        <Ionicons name="chevron-forward" size={20} color={COLORS.textSecondary} />
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity style={styles.container} onPress={onPress}>
      <View style={styles.imageContainer}>
        {place.photos?.[0] ? (
          <Image source={{ uri: place.photos[0] }} style={styles.image} />
        ) : (
          <View style={styles.placeholderImage}>
            <Ionicons name={getCategoryIcon()} size={40} color={COLORS.textSecondary} />
          </View>
        )}
        {place.isOpenNow !== undefined && (
          <View style={[styles.openBadge, place.isOpenNow ? styles.openBadgeGreen : styles.openBadgeRed]}>
            <Text style={styles.openBadgeText}>
              {place.isOpenNow ? 'Open' : 'Closed'}
            </Text>
          </View>
        )}
      </View>

      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.name} numberOfLines={1}>{place.name}</Text>
          <TouchableOpacity onPress={onSave} style={styles.saveButton}>
            <Ionicons
              name={isSaved ? 'heart' : 'heart-outline'}
              size={24}
              color={isSaved ? COLORS.error : COLORS.textSecondary}
            />
          </TouchableOpacity>
        </View>

        <View style={styles.ratingRow}>
          {place.rating && (
            <View style={styles.rating}>
              <Ionicons name="star" size={14} color={COLORS.accent} />
              <Text style={styles.ratingText}>{place.rating.toFixed(1)}</Text>
            </View>
          )}
          {place.reviewCount && (
            <Text style={styles.reviewCount}>({place.reviewCount})</Text>
          )}
          {place.priceLevel && (
            <Text style={styles.priceLevel}>{getPriceLevelString(place.priceLevel)}</Text>
          )}
        </View>

        <Text style={styles.address} numberOfLines={1}>{place.address}</Text>

        <View style={styles.footer}>
          {distance && (
            <View style={styles.distanceRow}>
              <Ionicons name="navigate" size={14} color={COLORS.textSecondary} />
              <Text style={styles.distanceText}>{distance}</Text>
            </View>
          )}
          {place.waitTime && (
            <View style={styles.waitTimeRow}>
              <Ionicons name="time" size={14} color={COLORS.textSecondary} />
              <Text style={styles.waitTimeText}>{place.waitTime}</Text>
            </View>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.white,
    borderRadius: DIMENSIONS.radius.lg,
    marginHorizontal: DIMENSIONS.spacing.md,
    marginVertical: DIMENSIONS.spacing.sm,
    overflow: 'hidden',
    ...SHADOWS.medium,
  },
  imageContainer: {
    height: 140,
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  placeholderImage: {
    width: '100%',
    height: '100%',
    backgroundColor: COLORS.mapBackground,
    justifyContent: 'center',
    alignItems: 'center',
  },
  openBadge: {
    position: 'absolute',
    top: DIMENSIONS.spacing.sm,
    left: DIMENSIONS.spacing.sm,
    paddingHorizontal: DIMENSIONS.spacing.sm,
    paddingVertical: DIMENSIONS.spacing.xs,
    borderRadius: DIMENSIONS.radius.sm,
  },
  openBadgeGreen: {
    backgroundColor: COLORS.success,
  },
  openBadgeRed: {
    backgroundColor: COLORS.error,
  },
  openBadgeText: {
    color: COLORS.white,
    fontSize: DIMENSIONS.fontSize.xs,
    fontWeight: '600',
  },
  content: {
    padding: DIMENSIONS.spacing.md,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: DIMENSIONS.spacing.xs,
  },
  name: {
    flex: 1,
    fontSize: DIMENSIONS.fontSize.lg,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginRight: DIMENSIONS.spacing.sm,
  },
  saveButton: {
    padding: DIMENSIONS.spacing.xs,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: DIMENSIONS.spacing.xs,
  },
  rating: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: DIMENSIONS.spacing.xs,
  },
  ratingText: {
    fontSize: DIMENSIONS.fontSize.sm,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginLeft: 2,
  },
  reviewCount: {
    fontSize: DIMENSIONS.fontSize.sm,
    color: COLORS.textSecondary,
    marginRight: DIMENSIONS.spacing.xs,
  },
  priceLevel: {
    fontSize: DIMENSIONS.fontSize.sm,
    color: COLORS.secondary,
  },
  address: {
    fontSize: DIMENSIONS.fontSize.sm,
    color: COLORS.textSecondary,
    marginBottom: DIMENSIONS.spacing.xs,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  distanceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: DIMENSIONS.spacing.md,
  },
  distanceText: {
    fontSize: DIMENSIONS.fontSize.sm,
    color: COLORS.textSecondary,
    marginLeft: 4,
  },
  waitTimeRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  waitTimeText: {
    fontSize: DIMENSIONS.fontSize.sm,
    color: COLORS.textSecondary,
    marginLeft: 4,
  },
  
  // Compact styles
  compactContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    padding: DIMENSIONS.spacing.md,
    borderRadius: DIMENSIONS.radius.md,
    marginVertical: DIMENSIONS.spacing.xs,
    ...SHADOWS.small,
  },
  compactIcon: {
    width: 40,
    height: 40,
    borderRadius: DIMENSIONS.radius.md,
    backgroundColor: COLORS.primaryLight + '20',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: DIMENSIONS.spacing.md,
  },
  compactContent: {
    flex: 1,
  },
  compactName: {
    fontSize: DIMENSIONS.fontSize.md,
    fontWeight: '500',
    color: COLORS.textPrimary,
  },
  compactDistance: {
    fontSize: DIMENSIONS.fontSize.sm,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
});

export default PlaceCard;