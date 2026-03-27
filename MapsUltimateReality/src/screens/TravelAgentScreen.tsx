// Travel Agent Screen for Maps Ultimate Reality

import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  FlatList,
  Image,
  Animated,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, DIMENSIONS, SHADOWS } from '../constants';

// Mock travel data
const TRENDING_DESTINATIONS = [
  { id: '1', name: 'Paris, France', image: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=400', rating: 4.8, trips: '2.5k' },
  { id: '2', name: 'Tokyo, Japan', image: 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=400', rating: 4.9, trips: '3.2k' },
  { id: '3', name: 'New York, USA', image: 'https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?w=400', rating: 4.7, trips: '4.1k' },
  { id: '4', name: 'Bali, Indonesia', image: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=400', rating: 4.6, trips: '1.8k' },
  { id: '5', name: 'Rome, Italy', image: 'https://images.unsplash.com/photo-1552832230-c0197dd311b5?w=400', rating: 4.8, trips: '2.9k' },
  { id: '6', name: 'Sydney, Australia', image: 'https://images.unsplash.com/photo-1506973035872-a4ec16b8e8d9?w=400', rating: 4.7, trips: '1.5k' },
];

const HOTELS = [
  { id: '1', name: 'Grand Palace Hotel', location: 'Downtown', price: '$250/night', rating: 4.8, image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=400' },
  { id: '2', name: 'Seaside Resort & Spa', location: 'Beachfront', price: '$320/night', rating: 4.9, image: 'https://images.unsplash.com/photo-1582719508461-905c673771fd?w=400' },
  { id: '3', name: 'City Center Inn', location: 'Central', price: '$150/night', rating: 4.5, image: 'https://images.unsplash.com/photo-1564501049412-61c2a3083791?w=400' },
  { id: '4', name: 'Mountain View Lodge', location: 'Hills', price: '$200/night', rating: 4.7, image: 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=400' },
];

const FLIGHTS = [
  { id: '1', airline: 'Delta Airlines', departure: '10:30 AM', arrival: '2:45 PM', duration: '8h 15m', price: '$450', stops: 'Non-stop' },
  { id: '2', airline: 'United Airlines', departure: '8:00 AM', arrival: '4:30 PM', duration: '12h 30m', price: '$380', stops: '1 stop' },
  { id: '3', airline: 'American Airlines', departure: '6:15 PM', arrival: '11:00 PM', duration: '10h 45m', price: '$420', stops: '1 stop' },
];

const LOCAL_EXPERIENCES = [
  { id: '1', name: 'Food Tour', duration: '3 hours', rating: 4.9, price: '$75', type: 'Food' },
  { id: '2', name: 'Museum Visit', duration: '2 hours', rating: 4.7, price: '$30', type: 'Culture' },
  { id: '3', name: 'Sunset Cruise', duration: '4 hours', rating: 4.8, price: '$120', type: 'Leisure' },
  { id: '4', name: 'City Walking Tour', duration: '5 hours', rating: 4.6, price: '$50', type: 'Adventure' },
];

interface TravelAgentScreenProps {
  navigation: any;
}

export const TravelAgentScreen: React.FC<TravelAgentScreenProps> = ({ navigation }) => {
  const [tripType, setTripType] = useState<'business' | 'vacation' | 'adventure' | 'romantic'>('vacation');
  const [budget, setBudget] = useState<'budget' | 'moderate' | 'luxury'>('moderate');
  const [travelers, setTravelers] = useState('2');
  const [dates, setDates] = useState('');
  const [destination, setDestination] = useState('');
  const [isPlanning, setIsPlanning] = useState(false);
  const [activeTab, setActiveTab] = useState<'plan' | 'destinations' | 'bookings'>('plan');
  
  const fadeAnim = React.useRef(new Animated.Value(0)).current;

  // Handle plan trip
  const handlePlanTrip = () => {
    if (!destination) return;
    
    setIsPlanning(true);
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 500,
      useNativeDriver: true,
    }).start();

    // Simulate trip planning
    setTimeout(() => {
      setIsPlanning(false);
    }, 2000);
  };

  // Render destination card
  const renderDestinationCard = ({ item }: { item: any }) => (
    <TouchableOpacity style={styles.destinationCard}>
      <Image source={{ uri: item.image }} style={styles.destinationImage} />
      <View style={styles.destinationOverlay}>
        <Text style={styles.destinationName}>{item.name}</Text>
        <View style={styles.destinationMeta}>
          <View style={styles.destinationRating}>
            <Ionicons name="star" size={12} color={COLORS.accent} />
            <Text style={styles.destinationRatingText}>{item.rating}</Text>
          </View>
          <Text style={styles.destinationTrips}>{item.trips} trips</Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  // Render hotel card
  const renderHotelCard = ({ item }: { item: any }) => (
    <TouchableOpacity style={styles.hotelCard}>
      <Image source={{ uri: item.image }} style={styles.hotelImage} />
      <View style={styles.hotelInfo}>
        <Text style={styles.hotelName}>{item.name}</Text>
        <Text style={styles.hotelLocation}>{item.location}</Text>
        <View style={styles.hotelMeta}>
          <View style={styles.hotelRating}>
            <Ionicons name="star" size={14} color={COLORS.accent} />
            <Text style={styles.hotelRatingText}>{item.rating}</Text>
          </View>
          <Text style={styles.hotelPrice}>{item.price}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  // Render flight card
  const renderFlightCard = ({ item }: { item: any }) => (
    <TouchableOpacity style={styles.flightCard}>
      <View style={styles.flightAirline}>
        <Ionicons name="airplane" size={24} color={COLORS.primary} />
        <Text style={styles.airlineName}>{item.airline}</Text>
      </View>
      <View style={styles.flightDetails}>
        <View style={styles.flightTime}>
          <Text style={styles.flightTimeText}>{item.departure}</Text>
          <Text style={styles.flightDuration}>{item.duration}</Text>
        </View>
        <View style={styles.flightStops}>
          <View style={styles.flightLine} />
          <Text style={styles.flightStopsText}>{item.stops}</Text>
        </View>
        <View style={styles.flightTime}>
          <Text style={styles.flightTimeText}>{item.arrival}</Text>
        </View>
      </View>
      <View style={styles.flightPrice}>
        <Text style={styles.priceText}>{item.price}</Text>
        <TouchableOpacity style={styles.bookButton}>
          <Text style={styles.bookButtonText}>Book</Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

  // Render experience card
  const renderExperienceCard = ({ item }: { item: any }) => (
    <TouchableOpacity style={styles.experienceCard}>
      <View style={styles.experienceIcon}>
        <Ionicons name="ticket" size={20} color={COLORS.primary} />
      </View>
      <View style={styles.experienceInfo}>
        <Text style={styles.experienceName}>{item.name}</Text>
        <Text style={styles.experienceType}>{item.type} • {item.duration}</Text>
        <View style={styles.experienceMeta}>
          <View style={styles.experienceRating}>
            <Ionicons name="star" size={12} color={COLORS.accent} />
            <Text style={styles.experienceRatingText}>{item.rating}</Text>
          </View>
          <Text style={styles.experiencePrice}>{item.price}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <View style={styles.headerTitleContainer}>
          <Ionicons name="sparkles" size={24} color={COLORS.secondary} />
          <Text style={styles.headerTitle}>AI Travel Agent</Text>
        </View>
        <TouchableOpacity>
          <Ionicons name="notifications-outline" size={24} color={COLORS.textPrimary} />
        </TouchableOpacity>
      </View>

      {/* Tabs */}
      <View style={styles.tabsContainer}>
        {(['plan', 'destinations', 'bookings'] as const).map((tab) => (
          <TouchableOpacity
            key={tab}
            style={[styles.tab, activeTab === tab && styles.tabActive]}
            onPress={() => setActiveTab(tab)}
          >
            <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Content */}
      {activeTab === 'plan' && (
        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {/* Welcome Banner */}
          <View style={styles.welcomeBanner}>
            <Text style={styles.welcomeTitle}>Plan Your Dream Trip ✈️</Text>
            <Text style={styles.welcomeSubtitle}>
              Tell me about your perfect vacation and I'll create a personalized itinerary for you
            </Text>
          </View>

          {/* Destination Input */}
          <View style={styles.inputSection}>
            <Text style={styles.inputLabel}>Where do you want to go?</Text>
            <View style={styles.inputContainer}>
              <Ionicons name="location" size={20} color={COLORS.primary} />
              <TextInput
                style={styles.input}
                value={destination}
                onChangeText={setDestination}
                placeholder="Enter destination or ask AI..."
                placeholderTextColor={COLORS.textDisabled}
              />
              <TouchableOpacity>
                <Ionicons name="mic" size={20} color={COLORS.primary} />
              </TouchableOpacity>
            </View>
          </View>

          {/* Trip Type */}
          <View style={styles.inputSection}>
            <Text style={styles.inputLabel}>Trip Type</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {[
                { id: 'business', icon: 'briefcase', label: 'Business' },
                { id: 'vacation', icon: 'sunny', label: 'Vacation' },
                { id: 'adventure', icon: 'fitness', label: 'Adventure' },
                { id: 'romantic', icon: 'heart', label: 'Romantic' },
              ].map((type) => (
                <TouchableOpacity
                  key={type.id}
                  style={[styles.typeChip, tripType === type.id && styles.typeChipActive]}
                  onPress={() => setTripType(type.id as any)}
                >
                  <Ionicons 
                    name={type.icon as any} 
                    size={20} 
                    color={tripType === type.id ? COLORS.white : COLORS.primary} 
                  />
                  <Text style={[styles.typeChipText, tripType === type.id && styles.typeChipTextActive]}>
                    {type.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          {/* Budget */}
          <View style={styles.inputSection}>
            <Text style={styles.inputLabel}>Budget</Text>
            <View style={styles.budgetContainer}>
              {(['budget', 'moderate', 'luxury'] as const).map((b) => (
                <TouchableOpacity
                  key={b}
                  style={[styles.budgetButton, budget === b && styles.budgetButtonActive]}
                  onPress={() => setBudget(b)}
                >
                  <Text style={[styles.budgetButtonText, budget === b && styles.budgetButtonTextActive]}>
                    {b.charAt(0).toUpperCase() + b.slice(1)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Travel Details */}
          <View style={styles.inputSection}>
            <Text style={styles.inputLabel}>Travel Details</Text>
            <View style={styles.detailsRow}>
              <View style={styles.detailInput}>
                <Ionicons name="calendar" size={20} color={COLORS.textSecondary} />
                <TextInput
                  style={styles.detailInputText}
                  value={dates}
                  onChangeText={setDates}
                  placeholder="Select dates"
                  placeholderTextColor={COLORS.textDisabled}
                />
              </View>
              <View style={styles.detailInput}>
                <Ionicons name="people" size={20} color={COLORS.textSecondary} />
                <TextInput
                  style={styles.detailInputText}
                  value={travelers}
                  onChangeText={setTravelers}
                  placeholder="Travelers"
                  placeholderTextColor={COLORS.textDisabled}
                  keyboardType="numeric"
                />
              </View>
            </View>
          </View>

          {/* AI Suggestions */}
          <View style={styles.suggestionsSection}>
            <Text style={styles.sectionTitle}>Popular Destinations</Text>
            <FlatList
              data={TRENDING_DESTINATIONS}
              renderItem={renderDestinationCard}
              keyExtractor={(item) => item.id}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.horizontalList}
            />
          </View>

          {/* Generate Button */}
          <TouchableOpacity 
            style={[styles.generateButton, !destination && styles.generateButtonDisabled]}
            onPress={handlePlanTrip}
            disabled={!destination || isPlanning}
          >
            <Ionicons name="sparkles" size={24} color={COLORS.white} />
            <Text style={styles.generateButtonText}>
              {isPlanning ? 'Creating Your Trip...' : 'Generate Trip Plan'}
            </Text>
          </TouchableOpacity>
        </ScrollView>
      )}

      {activeTab === 'destinations' && (
        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Trending Destinations</Text>
            <FlatList
              data={TRENDING_DESTINATIONS}
              renderItem={renderDestinationCard}
              keyExtractor={(item) => item.id}
              numColumns={2}
              contentContainerStyle={styles.gridList}
              scrollEnabled={false}
            />
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Recommended Hotels</Text>
            <FlatList
              data={HOTELS}
              renderItem={renderHotelCard}
              keyExtractor={(item) => item.id}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.horizontalList}
            />
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Local Experiences</Text>
            <FlatList
              data={LOCAL_EXPERIENCES}
              renderItem={renderExperienceCard}
              keyExtractor={(item) => item.id}
              contentContainerStyle={styles.experienceList}
              scrollEnabled={false}
            />
          </View>
        </ScrollView>
      )}

      {activeTab === 'bookings' && (
        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {/* Flight Search */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Available Flights</Text>
            <View style={styles.flightFilters}>
              {['Best', 'Cheapest', 'Fastest'].map((filter) => (
                <TouchableOpacity key={filter} style={styles.flightFilter}>
                  <Text style={styles.flightFilterText}>{filter}</Text>
                </TouchableOpacity>
              ))}
            </View>
            {FLIGHTS.map((flight) => (
              <View key={flight.id}>
                {renderFlightCard({ item: flight })}
              </View>
            ))}
          </View>

          {/* Booking Summary */}
          <View style={styles.summarySection}>
            <Text style={styles.sectionTitle}>Your Bookings</Text>
            <View style={styles.emptyBooking}>
              <Ionicons name="calendar-outline" size={48} color={COLORS.textDisabled} />
              <Text style={styles.emptyBookingText}>No bookings yet</Text>
              <Text style={styles.emptyBookingSubtext}>Your trip bookings will appear here</Text>
            </View>
          </View>
        </ScrollView>
      )}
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
  headerTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: DIMENSIONS.fontSize.xl,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginLeft: DIMENSIONS.spacing.sm,
  },
  tabsContainer: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  tab: {
    flex: 1,
    paddingVertical: DIMENSIONS.spacing.md,
    alignItems: 'center',
  },
  tabActive: {
    borderBottomWidth: 2,
    borderBottomColor: COLORS.primary,
  },
  tabText: {
    fontSize: DIMENSIONS.fontSize.md,
    color: COLORS.textSecondary,
  },
  tabTextActive: {
    color: COLORS.primary,
    fontWeight: '600',
  },
  content: {
    flex: 1,
    padding: DIMENSIONS.spacing.md,
  },
  welcomeBanner: {
    backgroundColor: COLORS.primaryDark,
    borderRadius: DIMENSIONS.radius.lg,
    padding: DIMENSIONS.spacing.lg,
    marginBottom: DIMENSIONS.spacing.lg,
  },
  welcomeTitle: {
    fontSize: DIMENSIONS.fontSize.xl,
    fontWeight: '700',
    color: COLORS.white,
    marginBottom: DIMENSIONS.spacing.sm,
  },
  welcomeSubtitle: {
    fontSize: DIMENSIONS.fontSize.md,
    color: COLORS.white,
    opacity: 0.9,
  },
  inputSection: {
    marginBottom: DIMENSIONS.spacing.lg,
  },
  inputLabel: {
    fontSize: DIMENSIONS.fontSize.md,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: DIMENSIONS.spacing.sm,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: DIMENSIONS.radius.lg,
    paddingHorizontal: DIMENSIONS.spacing.md,
    ...SHADOWS.small,
  },
  input: {
    flex: 1,
    height: 48,
    marginLeft: DIMENSIONS.spacing.sm,
    fontSize: DIMENSIONS.fontSize.md,
    color: COLORS.textPrimary,
  },
  typeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: DIMENSIONS.spacing.md,
    paddingVertical: DIMENSIONS.spacing.sm,
    backgroundColor: COLORS.white,
    borderRadius: DIMENSIONS.radius.full,
    marginRight: DIMENSIONS.spacing.sm,
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  typeChipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  typeChipText: {
    fontSize: DIMENSIONS.fontSize.sm,
    color: COLORS.primary,
    marginLeft: DIMENSIONS.spacing.xs,
  },
  typeChipTextActive: {
    color: COLORS.white,
  },
  budgetContainer: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    borderRadius: DIMENSIONS.radius.lg,
    padding: DIMENSIONS.spacing.xs,
    ...SHADOWS.small,
  },
  budgetButton: {
    flex: 1,
    paddingVertical: DIMENSIONS.spacing.md,
    alignItems: 'center',
    borderRadius: DIMENSIONS.radius.md,
  },
  budgetButtonActive: {
    backgroundColor: COLORS.primary,
  },
  budgetButtonText: {
    fontSize: DIMENSIONS.fontSize.md,
    color: COLORS.textPrimary,
  },
  budgetButtonTextActive: {
    color: COLORS.white,
    fontWeight: '600',
  },
  detailsRow: {
    flexDirection: 'row',
    gap: DIMENSIONS.spacing.md,
  },
  detailInput: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: DIMENSIONS.radius.lg,
    paddingHorizontal: DIMENSIONS.spacing.md,
    ...SHADOWS.small,
  },
  detailInputText: {
    flex: 1,
    height: 48,
    marginLeft: DIMENSIONS.spacing.sm,
    fontSize: DIMENSIONS.fontSize.md,
    color: COLORS.textPrimary,
  },
  suggestionsSection: {
    marginBottom: DIMENSIONS.spacing.lg,
  },
  sectionTitle: {
    fontSize: DIMENSIONS.fontSize.lg,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: DIMENSIONS.spacing.md,
  },
  horizontalList: {
    paddingVertical: DIMENSIONS.spacing.sm,
  },
  destinationCard: {
    width: 160,
    height: 200,
    borderRadius: DIMENSIONS.radius.lg,
    overflow: 'hidden',
    marginRight: DIMENSIONS.spacing.md,
    ...SHADOWS.medium,
  },
  destinationImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  destinationOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: DIMENSIONS.spacing.md,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
  },
  destinationName: {
    fontSize: DIMENSIONS.fontSize.md,
    fontWeight: '600',
    color: COLORS.white,
    marginBottom: 4,
  },
  destinationMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  destinationRating: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  destinationRatingText: {
    fontSize: DIMENSIONS.fontSize.sm,
    color: COLORS.white,
    marginLeft: 4,
  },
  destinationTrips: {
    fontSize: DIMENSIONS.fontSize.xs,
    color: COLORS.white,
    opacity: 0.8,
  },
  generateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.secondary,
    padding: DIMENSIONS.spacing.lg,
    borderRadius: DIMENSIONS.radius.lg,
    marginTop: DIMENSIONS.spacing.lg,
    marginBottom: DIMENSIONS.spacing.xl,
    ...SHADOWS.medium,
  },
  generateButtonDisabled: {
    backgroundColor: COLORS.textDisabled,
  },
  generateButtonText: {
    fontSize: DIMENSIONS.fontSize.lg,
    fontWeight: '600',
    color: COLORS.white,
    marginLeft: DIMENSIONS.spacing.sm,
  },
  gridList: {
    paddingVertical: DIMENSIONS.spacing.sm,
  },
  hotelCard: {
    width: 200,
    backgroundColor: COLORS.white,
    borderRadius: DIMENSIONS.radius.lg,
    overflow: 'hidden',
    marginRight: DIMENSIONS.spacing.md,
    ...SHADOWS.small,
  },
  hotelImage: {
    width: '100%',
    height: 120,
    resizeMode: 'cover',
  },
  hotelInfo: {
    padding: DIMENSIONS.spacing.md,
  },
  hotelName: {
    fontSize: DIMENSIONS.fontSize.md,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  hotelLocation: {
    fontSize: DIMENSIONS.fontSize.sm,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  hotelMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: DIMENSIONS.spacing.sm,
  },
  hotelRating: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  hotelRatingText: {
    fontSize: DIMENSIONS.fontSize.sm,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginLeft: 4,
  },
  hotelPrice: {
    fontSize: DIMENSIONS.fontSize.md,
    fontWeight: '700',
    color: COLORS.primary,
  },
  experienceList: {
    paddingVertical: DIMENSIONS.spacing.sm,
  },
  experienceCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    padding: DIMENSIONS.spacing.md,
    borderRadius: DIMENSIONS.radius.lg,
    marginBottom: DIMENSIONS.spacing.sm,
    ...SHADOWS.small,
  },
  experienceIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.primaryLight + '20',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: DIMENSIONS.spacing.md,
  },
  experienceInfo: {
    flex: 1,
  },
  experienceName: {
    fontSize: DIMENSIONS.fontSize.md,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  experienceType: {
    fontSize: DIMENSIONS.fontSize.sm,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  experienceMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: DIMENSIONS.spacing.xs,
  },
  experienceRating: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  experienceRatingText: {
    fontSize: DIMENSIONS.fontSize.sm,
    color: COLORS.textPrimary,
    marginLeft: 4,
  },
  experiencePrice: {
    fontSize: DIMENSIONS.fontSize.md,
    fontWeight: '600',
    color: COLORS.secondary,
  },
  flightFilters: {
    flexDirection: 'row',
    marginBottom: DIMENSIONS.spacing.md,
  },
  flightFilter: {
    paddingHorizontal: DIMENSIONS.spacing.md,
    paddingVertical: DIMENSIONS.spacing.xs,
    backgroundColor: COLORS.white,
    borderRadius: DIMENSIONS.radius.full,
    marginRight: DIMENSIONS.spacing.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  flightFilterText: {
    fontSize: DIMENSIONS.fontSize.sm,
    color: COLORS.textSecondary,
  },
  flightCard: {
    backgroundColor: COLORS.white,
    borderRadius: DIMENSIONS.radius.lg,
    padding: DIMENSIONS.spacing.md,
    marginBottom: DIMENSIONS.spacing.sm,
    ...SHADOWS.small,
  },
  flightAirline: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: DIMENSIONS.spacing.md,
  },
  airlineName: {
    fontSize: DIMENSIONS.fontSize.md,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginLeft: DIMENSIONS.spacing.sm,
  },
  flightDetails: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: DIMENSIONS.spacing.md,
  },
  flightTime: {
    alignItems: 'center',
  },
  flightTimeText: {
    fontSize: DIMENSIONS.fontSize.lg,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  flightDuration: {
    fontSize: DIMENSIONS.fontSize.sm,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  flightStops: {
    flex: 1,
    alignItems: 'center',
  },
  flightLine: {
    width: '80%',
    height: 2,
    backgroundColor: COLORS.border,
    marginBottom: 4,
  },
  flightStopsText: {
    fontSize: DIMENSIONS.fontSize.xs,
    color: COLORS.textSecondary,
  },
  flightPrice: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: DIMENSIONS.spacing.md,
  },
  priceText: {
    fontSize: DIMENSIONS.fontSize.xl,
    fontWeight: '700',
    color: COLORS.primary,
  },
  bookButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: DIMENSIONS.spacing.lg,
    paddingVertical: DIMENSIONS.spacing.sm,
    borderRadius: DIMENSIONS.radius.md,
  },
  bookButtonText: {
    fontSize: DIMENSIONS.fontSize.sm,
    fontWeight: '600',
    color: COLORS.white,
  },
  summarySection: {
    marginTop: DIMENSIONS.spacing.lg,
  },
  emptyBooking: {
    alignItems: 'center',
    padding: DIMENSIONS.spacing.xxl,
    backgroundColor: COLORS.white,
    borderRadius: DIMENSIONS.radius.lg,
    ...SHADOWS.small,
  },
  emptyBookingText: {
    fontSize: DIMENSIONS.fontSize.lg,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginTop: DIMENSIONS.spacing.md,
  },
  emptyBookingSubtext: {
    fontSize: DIMENSIONS.fontSize.md,
    color: COLORS.textSecondary,
    marginTop: DIMENSIONS.spacing.xs,
  },
});

export default TravelAgentScreen;