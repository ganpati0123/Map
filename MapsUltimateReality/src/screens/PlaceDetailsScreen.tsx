// Place Details Screen for Maps Ultimate Reality

import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  Image,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Linking,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, DIMENSIONS, SHADOWS, SAMPLE_PLACES } from '../constants';
import { Button } from '../components';
import { Place } from '../types';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface PlaceDetailsScreenProps {
  route: any;
  navigation: any;
}

export const PlaceDetailsScreen: React.FC<PlaceDetailsScreenProps> = ({ route, navigation }) => {
  const [showAllPhotos, setShowAllPhotos] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  
  // Get place from route params or use default
  const place: Place = route.params?.place || SAMPLE_PLACES[0];

  // Mock photos
  const photos = place.photos || [
    'https://images.unsplash.com/photo-1552566626-52f8b828add9?w=800',
    'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800',
    'https://images.unsplash.com/photo-1559339352-11d035aa65de?w=800',
    'https://images.unsplash.com/photo-1514933651103-005eec06c04b?w=800',
  ];

  // Handle directions
  const handleDirections = () => {
    navigation.navigate('Navigation', { destination: place.coordinates });
  };

  // Handle call
  const handleCall = () => {
    if (place.phone) {
      Linking.openURL(`tel:${place.phone}`);
    }
  };

  // Handle website
  const handleWebsite = () => {
    if (place.website) {
      Linking.openURL(place.website);
    }
  };

  // Handle share
  const handleShare = () => {
    // Share functionality would go here
  };

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Image Gallery */}
        <View style={styles.imageGallery}>
          {photos.slice(0, showAllPhotos ? photos.length : 2).map((photo, index) => (
            <TouchableOpacity 
              key={index}
              onPress={() => setShowAllPhotos(!showAllPhotos)}
            >
              <Image 
                source={{ uri: photo }} 
                style={[
                  styles.galleryImage,
                  index === 0 && styles.mainImage,
                  index === 1 && !showAllPhotos && styles.secondaryImage,
                ]} 
              />
            </TouchableOpacity>
          ))}
          
          {!showAllPhotos && photos.length > 2 && (
            <TouchableOpacity 
              style={styles.showAllPhotosButton}
              onPress={() => setShowAllPhotos(true)}
            >
              <Text style={styles.showAllPhotosText}>Show all {photos.length} photos</Text>
            </TouchableOpacity>
          )}

          {/* Back Button */}
          <TouchableOpacity 
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="arrow-back" size={24} color={COLORS.textPrimary} />
          </TouchableOpacity>

          {/* Share Button */}
          <TouchableOpacity 
            style={styles.shareButton}
            onPress={handleShare}
          >
            <Ionicons name="share-outline" size={24} color={COLORS.textPrimary} />
          </TouchableOpacity>
        </View>

        {/* Content */}
        <View style={styles.content}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.placeName}>{place.name}</Text>
            <TouchableOpacity onPress={() => setIsSaved(!isSaved)}>
              <Ionicons 
                name={isSaved ? 'heart' : 'heart-outline'} 
                size={28} 
                color={isSaved ? COLORS.error : COLORS.textSecondary} 
              />
            </TouchableOpacity>
          </View>

          {/* Rating & Category */}
          <View style={styles.ratingRow}>
            {place.rating && (
              <View style={styles.ratingContainer}>
                <Ionicons name="star" size={18} color={COLORS.accent} />
                <Text style={styles.ratingText}>{place.rating.toFixed(1)}</Text>
              </View>
            )}
            {place.reviewCount && (
              <Text style={styles.reviewCount}>({place.reviewCount} reviews)</Text>
            )}
            {place.priceLevel && (
              <Text style={styles.priceLevel}>{'$'.repeat(place.priceLevel)}</Text>
            )}
            <Text style={styles.category}>{place.category}</Text>
          </View>

          {/* Status */}
          {place.isOpenNow !== undefined && (
            <View style={[styles.statusBadge, place.isOpenNow ? styles.openNow : styles.closedNow]}>
              <Ionicons 
                name={place.isOpenNow ? 'checkmark-circle' : 'close-circle'} 
                size={16} 
                color={place.isOpenNow ? COLORS.success : COLORS.error} 
              />
              <Text style={[styles.statusText, place.isOpenNow ? styles.openNowText : styles.closedNowText]}>
                {place.isOpenNow ? 'Open now' : 'Closed'}
              </Text>
            </View>
          )}

          {/* Address */}
          <TouchableOpacity style={styles.addressContainer}>
            <Ionicons name="location" size={20} color={COLORS.textSecondary} />
            <Text style={styles.address}>{place.address}</Text>
            <Ionicons name="chevron-forward" size={20} color={COLORS.textSecondary} />
          </TouchableOpacity>

          {/* Distance */}
          <View style={styles.distanceRow}>
            <Ionicons name="navigate" size={20} color={COLORS.primary} />
            <Text style={styles.distanceText}>1.2 km away</Text>
          </View>

          {/* Action Buttons */}
          <View style={styles.actionsContainer}>
            <Button
              title="Directions"
              onPress={handleDirections}
              icon="navigate"
              size="large"
              fullWidth
            />
            
            <View style={styles.secondaryActions}>
              {place.phone && (
                <TouchableOpacity style={styles.secondaryButton} onPress={handleCall}>
                  <Ionicons name="call" size={22} color={COLORS.primary} />
                  <Text style={styles.secondaryButtonText}>Call</Text>
                </TouchableOpacity>
              )}
              
              {place.website && (
                <TouchableOpacity style={styles.secondaryButton} onPress={handleWebsite}>
                  <Ionicons name="globe" size={22} color={COLORS.primary} />
                  <Text style={styles.secondaryButtonText}>Website</Text>
                </TouchableOpacity>
              )}
              
              <TouchableOpacity style={styles.secondaryButton}>
                <Ionicons name="share-social" size={22} color={COLORS.primary} />
                <Text style={styles.secondaryButtonText}>Share</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Quick Info */}
          <View style={styles.infoSection}>
            <Text style={styles.sectionTitle}>Quick Info</Text>
            
            <View style={styles.infoGrid}>
              <View style={styles.infoItem}>
                <Ionicons name="time" size={20} color={COLORS.textSecondary} />
                <Text style={styles.infoLabel}>Hours</Text>
                <Text style={styles.infoValue}>9:00 AM - 10:00 PM</Text>
              </View>
              
              <View style={styles.infoItem}>
                <Ionicons name="car" size={20} color={COLORS.textSecondary} />
                <Text style={styles.infoLabel}>Parking</Text>
                <Text style={styles.infoValue}>Street & Lot</Text>
              </View>
              
              <View style={styles.infoItem}>
                <Ionicons name="wifi" size={20} color={COLORS.textSecondary} />
                <Text style={styles.infoLabel}>Wi-Fi</Text>
                <Text style={styles.infoValue}>Free</Text>
              </View>
              
              <View style={styles.infoItem}>
                <Ionicons name="restaurant" size={20} color={COLORS.textSecondary} />
                <Text style={styles.infoLabel}>Meals</Text>
                <Text style={styles.infoValue}>Dine-in, Takeout</Text>
              </View>
            </View>
          </View>

          {/* Reviews Preview */}
          <View style={styles.reviewsSection}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Reviews</Text>
              <TouchableOpacity>
                <Text style={styles.seeAllText}>See all reviews</Text>
              </TouchableOpacity>
            </View>
            
            {/* Sample Reviews */}
            {[
              { user: 'John D.', rating: 5, text: 'Great place! Amazing food and excellent service.', time: '2 days ago' },
              { user: 'Sarah M.', rating: 4, text: 'Good experience overall. Would recommend.', time: '1 week ago' },
            ].map((review, index) => (
              <View key={index} style={styles.reviewItem}>
                <View style={styles.reviewHeader}>
                  <View style={styles.reviewerAvatar}>
                    <Text style={styles.avatarText}>{review.user[0]}</Text>
                  </View>
                  <View style={styles.reviewerInfo}>
                    <Text style={styles.reviewerName}>{review.user}</Text>
                    <Text style={styles.reviewTime}>{review.time}</Text>
                  </View>
                  <View style={styles.reviewRating}>
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Ionicons 
                        key={star}
                        name={star <= review.rating ? 'star' : 'star-outline'}
                        size={14}
                        color={COLORS.accent}
                      />
                    ))}
                  </View>
                </View>
                <Text style={styles.reviewText}>{review.text}</Text>
              </View>
            ))}
          </View>

          {/* Questions */}
          <View style={styles.questionsSection}>
            <Text style={styles.sectionTitle}>Common Questions</Text>
            
            {[
              { question: 'Is this place wheelchair accessible?', answer: 'Yes, there is wheelchair access at the main entrance.' },
              { question: 'Do they accept reservations?', answer: 'Yes, reservations are recommended for weekend dining.' },
            ].map((qa, index) => (
              <View key={index} style={styles.qaItem}>
                <Text style={styles.questionText}>{qa.question}</Text>
                <Text style={styles.answerText}>{qa.answer}</Text>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  imageGallery: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    height: 220,
    position: 'relative',
  },
  galleryImage: {
    resizeMode: 'cover',
  },
  mainImage: {
    width: SCREEN_WIDTH,
    height: 220,
  },
  secondaryImage: {
    position: 'absolute',
    right: DIMENSIONS.spacing.md,
    bottom: DIMENSIONS.spacing.md,
    width: 100,
    height: 80,
    borderRadius: DIMENSIONS.radius.md,
  },
  showAllPhotosButton: {
    position: 'absolute',
    right: DIMENSIONS.spacing.md,
    bottom: DIMENSIONS.spacing.md,
    backgroundColor: COLORS.white,
    paddingHorizontal: DIMENSIONS.spacing.md,
    paddingVertical: DIMENSIONS.spacing.sm,
    borderRadius: DIMENSIONS.radius.md,
    ...SHADOWS.small,
  },
  showAllPhotosText: {
    fontSize: DIMENSIONS.fontSize.sm,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  backButton: {
    position: 'absolute',
    top: 50,
    left: DIMENSIONS.spacing.md,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.white,
    justifyContent: 'center',
    alignItems: 'center',
    ...SHADOWS.medium,
  },
  shareButton: {
    position: 'absolute',
    top: 50,
    right: DIMENSIONS.spacing.md,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.white,
    justifyContent: 'center',
    alignItems: 'center',
    ...SHADOWS.medium,
  },
  content: {
    padding: DIMENSIONS.spacing.lg,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: DIMENSIONS.spacing.sm,
  },
  placeName: {
    flex: 1,
    fontSize: DIMENSIONS.fontSize.xxl,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginRight: DIMENSIONS.spacing.md,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: DIMENSIONS.spacing.md,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: DIMENSIONS.spacing.sm,
  },
  ratingText: {
    fontSize: DIMENSIONS.fontSize.lg,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginLeft: 4,
  },
  reviewCount: {
    fontSize: DIMENSIONS.fontSize.md,
    color: COLORS.textSecondary,
    marginRight: DIMENSIONS.spacing.sm,
  },
  priceLevel: {
    fontSize: DIMENSIONS.fontSize.md,
    color: COLORS.secondary,
    marginRight: DIMENSIONS.spacing.sm,
  },
  category: {
    fontSize: DIMENSIONS.fontSize.sm,
    color: COLORS.textSecondary,
    textTransform: 'capitalize',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: DIMENSIONS.spacing.sm,
    paddingVertical: DIMENSIONS.spacing.xs,
    borderRadius: DIMENSIONS.radius.sm,
    marginBottom: DIMENSIONS.spacing.md,
  },
  openNow: {
    backgroundColor: COLORS.success + '20',
  },
  closedNow: {
    backgroundColor: COLORS.error + '20',
  },
  statusText: {
    fontSize: DIMENSIONS.fontSize.sm,
    fontWeight: '600',
    marginLeft: 4,
  },
  openNowText: {
    color: COLORS.success,
  },
  closedNowText: {
    color: COLORS.error,
  },
  addressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: DIMENSIONS.spacing.sm,
  },
  address: {
    flex: 1,
    fontSize: DIMENSIONS.fontSize.md,
    color: COLORS.textSecondary,
    marginLeft: DIMENSIONS.spacing.sm,
  },
  distanceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: DIMENSIONS.spacing.lg,
  },
  distanceText: {
    fontSize: DIMENSIONS.fontSize.md,
    color: COLORS.primary,
    marginLeft: DIMENSIONS.spacing.sm,
    fontWeight: '500',
  },
  actionsContainer: {
    marginBottom: DIMENSIONS.spacing.lg,
  },
  secondaryActions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: DIMENSIONS.spacing.md,
  },
  secondaryButton: {
    alignItems: 'center',
    padding: DIMENSIONS.spacing.md,
  },
  secondaryButtonText: {
    fontSize: DIMENSIONS.fontSize.sm,
    color: COLORS.primary,
    marginTop: 4,
  },
  infoSection: {
    marginBottom: DIMENSIONS.spacing.lg,
  },
  sectionTitle: {
    fontSize: DIMENSIONS.fontSize.lg,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: DIMENSIONS.spacing.md,
  },
  infoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  infoItem: {
    width: '50%',
    paddingVertical: DIMENSIONS.spacing.md,
    paddingRight: DIMENSIONS.spacing.md,
  },
  infoLabel: {
    fontSize: DIMENSIONS.fontSize.sm,
    color: COLORS.textSecondary,
    marginTop: 4,
  },
  infoValue: {
    fontSize: DIMENSIONS.fontSize.md,
    color: COLORS.textPrimary,
    fontWeight: '500',
  },
  reviewsSection: {
    marginBottom: DIMENSIONS.spacing.lg,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: DIMENSIONS.spacing.md,
  },
  seeAllText: {
    fontSize: DIMENSIONS.fontSize.sm,
    color: COLORS.primary,
  },
  reviewItem: {
    backgroundColor: COLORS.white,
    borderRadius: DIMENSIONS.radius.lg,
    padding: DIMENSIONS.spacing.md,
    marginBottom: DIMENSIONS.spacing.sm,
    ...SHADOWS.small,
  },
  reviewHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: DIMENSIONS.spacing.sm,
  },
  reviewerAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: DIMENSIONS.spacing.sm,
  },
  avatarText: {
    fontSize: DIMENSIONS.fontSize.md,
    fontWeight: '600',
    color: COLORS.white,
  },
  reviewerInfo: {
    flex: 1,
  },
  reviewerName: {
    fontSize: DIMENSIONS.fontSize.md,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  reviewTime: {
    fontSize: DIMENSIONS.fontSize.xs,
    color: COLORS.textSecondary,
  },
  reviewRating: {
    flexDirection: 'row',
  },
  reviewText: {
    fontSize: DIMENSIONS.fontSize.md,
    color: COLORS.textPrimary,
    lineHeight: 22,
  },
  questionsSection: {
    marginBottom: DIMENSIONS.spacing.xl,
  },
  qaItem: {
    backgroundColor: COLORS.white,
    borderRadius: DIMENSIONS.radius.lg,
    padding: DIMENSIONS.spacing.md,
    marginBottom: DIMENSIONS.spacing.sm,
    ...SHADOWS.small,
  },
  questionText: {
    fontSize: DIMENSIONS.fontSize.md,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: DIMENSIONS.spacing.sm,
  },
  answerText: {
    fontSize: DIMENSIONS.fontSize.md,
    color: COLORS.textSecondary,
    lineHeight: 20,
  },
});

export default PlaceDetailsScreen;