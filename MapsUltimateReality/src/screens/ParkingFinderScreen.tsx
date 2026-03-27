// Parking Finder Screen for Maps Ultimate Reality

import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Animated,
  ScrollView,
  TextInput,
  Dimensions,
} from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, DIMENSIONS, SHADOWS, SAMPLE_PARKING_SPOTS, MAP_CONFIG } from '../constants';
import { useLocation } from '../hooks';
import { ParkingSpot } from '../types';
import { formatDistance, generateId } from '../utils/helpers';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// Sample parking data
const PARKING_SPOTS: ParkingSpot[] = [
  {
    id: '1',
    name: 'Union Square Garage',
    address: '250 Post St, San Francisco, CA',
    coordinates: { latitude: 37.7875, longitude: -122.4065 },
    type: 'garage',
    availability: 'available',
    price: '$4/hour',
    distance: '0.2 km',
    rating: 4.2,
    totalSpaces: 300,
    availableSpaces: 45,
    isEVCharging: true,
    hours: '24/7',
  },
  {
    id: '2',
    name: 'Mission & 5th Parking',
    address: '345 Mission St, San Francisco, CA',
    coordinates: { latitude: 37.7855, longitude: -122.4000 },
    type: 'lot',
    availability: 'limited',
    price: '$3/hour',
    distance: '0.3 km',
    rating: 3.8,
    totalSpaces: 50,
    availableSpaces: 5,
    hours: '6 AM - 11 PM',
  },
  {
    id: '3',
    name: 'Embarcadero Center Garage',
    address: '275 Battery St, San Francisco, CA',
    coordinates: { latitude: 37.7950, longitude: -122.3990 },
    type: 'garage',
    availability: 'available',
    price: '$5/hour',
    distance: '0.5 km',
    rating: 4.5,
    totalSpaces: 500,
    availableSpaces: 120,
    isEVCharging: true,
    hours: '24/7',
  },
  {
    id: '4',
    name: 'Sutter Street Parking',
    address: '450 Sutter St, San Francisco, CA',
    coordinates: { latitude: 37.7890, longitude: -122.4040 },
    type: 'garage',
    availability: 'available',
    price: '$3.50/hour',
    distance: '0.4 km',
    rating: 4.0,
    totalSpaces: 200,
    availableSpaces: 30,
    hours: '7 AM - 10 PM',
  },
  {
    id: '5',
    name: 'Market Street Lot',
    address: '100 Market St, San Francisco, CA',
    coordinates: { latitude: 37.7935, longitude: -122.3960 },
    type: 'lot',
    availability: 'full',
    price: '$4/hour',
    distance: '0.6 km',
    rating: 3.5,
    totalSpaces: 30,
    availableSpaces: 0,
    hours: '8 AM - 8 PM',
  },
];

interface ParkingFinderScreenProps {
  navigation: any;
}

export const ParkingFinderScreen: React.FC<ParkingFinderScreenProps> = ({ navigation }) => {
  const mapRef = useRef<MapView>(null);
  const [selectedSpot, setSelectedSpot] = useState<ParkingSpot | null>(null);
  const [filterType, setFilterType] = useState<'all' | 'garage' | 'lot' | 'street'>('all');
  const [filterAvailability, setFilterAvailability] = useState<'all' | 'available' | 'limited'>('all');
  const [sortBy, setSortBy] = useState<'distance' | 'price' | 'rating'>('distance');
  const [showFilters, setShowFilters] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  
  const { location } = useLocation();

  // Filter parking spots
  const filteredSpots = PARKING_SPOTS.filter(spot => {
    if (filterType !== 'all' && spot.type !== filterType) return false;
    if (filterAvailability === 'available' && spot.availability !== 'available') return false;
    if (filterAvailability === 'limited' && spot.availability !== 'limited') return false;
    if (searchQuery && !spot.name.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  }).sort((a, b) => {
    if (sortBy === 'distance') {
      const distA = parseFloat(a.distance || '0');
      const distB = parseFloat(b.distance || '0');
      return distA - distB;
    }
    if (sortBy === 'price') {
      const priceA = parseFloat(a.price?.replace('$', '').replace('/hour', '') || '0');
      const priceB = parseFloat(b.price?.replace('$', '').replace('/hour', '') || '0');
      return priceA - priceB;
    }
    if (sortBy === 'rating') {
      return (b.rating || 0) - (a.rating || 0);
    }
    return 0;
  });

  // Get availability color
  const getAvailabilityColor = (availability: string): string => {
    switch (availability) {
      case 'available': return COLORS.success;
      case 'limited': return COLORS.warning;
      case 'full': return COLORS.error;
      default: return COLORS.textSecondary;
    }
  };

  // Get type icon
  const getTypeIcon = (type: string): keyof typeof Ionicons.glyphMap => {
    switch (type) {
      case 'garage': return 'business';
      case 'lot': return 'car';
      case 'street': return 'map';
      default: return 'car';
    }
  };

  // Handle spot selection
  const handleSpotSelect = (spot: ParkingSpot) => {
    setSelectedSpot(spot);
    mapRef.current?.animateToRegion({
      latitude: spot.coordinates.latitude,
      longitude: spot.coordinates.longitude,
      latitudeDelta: 0.01,
      longitudeDelta: 0.01,
    });
  };

  // Handle navigate to spot
  const handleNavigate = () => {
    if (selectedSpot) {
      navigation.navigate('Navigation', { destination: selectedSpot.coordinates });
    }
  };

  // Handle reserve spot
  const handleReserve = () => {
    // Would integrate with parking reservation API
    alert('Reservation feature would be available here');
  };

  // Render filter chip
  const renderFilterChip = (label: string, value: string, current: string, setter: any) => (
    <TouchableOpacity
      style={[styles.filterChip, current === value && styles.filterChipActive]}
      onPress={() => setter(value)}
    >
      <Text style={[styles.filterChipText, current === value && styles.filterChipTextActive]}>
        {label}
      </Text>
    </TouchableOpacity>
  );

  // Render parking spot item
  const renderSpotItem = ({ item }: { item: ParkingSpot }) => (
    <TouchableOpacity
      style={[styles.spotItem, selectedSpot?.id === item.id && styles.spotItemSelected]}
      onPress={() => handleSpotSelect(item)}
    >
      <View style={[styles.spotIcon, { backgroundColor: getAvailabilityColor(item.availability) + '20' }]}>
        <Ionicons name={getTypeIcon(item.type)} size={24} color={getAvailabilityColor(item.availability)} />
      </View>
      
      <View style={styles.spotInfo}>
        <Text style={styles.spotName}>{item.name}</Text>
        <Text style={styles.spotAddress}>{item.address}</Text>
        
        <View style={styles.spotMeta}>
          <View style={styles.spotMetaItem}>
            <Text style={[styles.spotMetaText, { color: getAvailabilityColor(item.availability) }]}>
              {item.availability === 'full' ? 'Full' : `${item.availableSpaces} spots`}
            </Text>
          </View>
          <View style={styles.spotMetaItem}>
            <Ionicons name="cash" size={14} color={COLORS.textSecondary} />
            <Text style={styles.spotMetaText}>{item.price}</Text>
          </View>
          <View style={styles.spotMetaItem}>
            <Ionicons name="star" size={14} color={COLORS.accent} />
            <Text style={styles.spotMetaText}>{item.rating?.toFixed(1) || 'N/A'}</Text>
          </View>
        </View>
        
        {item.isEVCharging && (
          <View style={styles.evBadge}>
            <Ionicons name="flash" size={12} color={COLORS.secondary} />
            <Text style={styles.evBadgeText}>EV Charging</Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );

  // Initial region
  const initialRegion = location ? {
    latitude: location.latitude,
    longitude: location.longitude,
    latitudeDelta: 0.02,
    longitudeDelta: 0.02,
  } : {
    latitude: MAP_CONFIG.defaultCenter.latitude,
    longitude: MAP_CONFIG.defaultCenter.longitude,
    latitudeDelta: 0.02,
    longitudeDelta: 0.02,
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Parking</Text>
        <TouchableOpacity onPress={() => setShowFilters(!showFilters)}>
          <Ionicons name="options" size={24} color={COLORS.textPrimary} />
        </TouchableOpacity>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <View style={styles.searchBar}>
          <Ionicons name="search" size={20} color={COLORS.textSecondary} />
          <TextInput
            style={styles.searchInput}
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Search parking locations..."
            placeholderTextColor={COLORS.textDisabled}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Ionicons name="close-circle" size={20} color={COLORS.textSecondary} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Filters Panel */}
      {showFilters && (
        <View style={styles.filtersPanel}>
          <View style={styles.filterSection}>
            <Text style={styles.filterLabel}>Type</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {renderFilterChip('All', 'all', filterType, setFilterType)}
              {renderFilterChip('Garage', 'garage', filterType, setFilterType)}
              {renderFilterChip('Lot', 'lot', filterType, setFilterType)}
              {renderFilterChip('Street', 'street', filterType, setFilterType)}
            </ScrollView>
          </View>
          
          <View style={styles.filterSection}>
            <Text style={styles.filterLabel}>Availability</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {renderFilterChip('All', 'all', filterAvailability, setFilterAvailability)}
              {renderFilterChip('Available', 'available', filterAvailability, setFilterAvailability)}
              {renderFilterChip('Limited', 'limited', filterAvailability, setFilterAvailability)}
            </ScrollView>
          </View>
          
          <View style={styles.filterSection}>
            <Text style={styles.filterLabel}>Sort By</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {renderFilterChip('Distance', 'distance', sortBy, setSortBy)}
              {renderFilterChip('Price', 'price', sortBy, setSortBy)}
              {renderFilterChip('Rating', 'rating', sortBy, setSortBy)}
            </ScrollView>
          </View>
        </View>
      )}

      {/* Map */}
      <View style={styles.mapContainer}>
        <MapView
          ref={mapRef}
          style={styles.map}
          provider={PROVIDER_GOOGLE}
          initialRegion={initialRegion}
          showsUserLocation={true}
          showsMyLocationButton={true}
        >
          {filteredSpots.map((spot) => (
            <Marker
              key={spot.id}
              coordinate={spot.coordinates}
              onPress={() => handleSpotSelect(spot)}
            >
              <View style={[styles.marker, selectedSpot?.id === spot.id && styles.markerSelected]}>
                <Ionicons 
                  name={getTypeIcon(spot.type)} 
                  size={16} 
                  color={selectedSpot?.id === spot.id ? COLORS.white : getAvailabilityColor(spot.availability)} 
                />
              </View>
            </Marker>
          ))}
        </MapView>

        {/* Results Count */}
        <View style={styles.resultsBadge}>
          <Text style={styles.resultsText}>{filteredSpots.length} parking spots</Text>
        </View>
      </View>

      {/* Parking List */}
      <View style={styles.listContainer}>
        <FlatList
          data={filteredSpots}
          renderItem={renderSpotItem}
          keyExtractor={(item) => item.id}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
        />
      </View>

      {/* Selected Spot Details */}
      {selectedSpot && (
        <View style={styles.spotDetails}>
          <View style={styles.detailsHeader}>
            <View>
              <Text style={styles.detailsName}>{selectedSpot.name}</Text>
              <Text style={styles.detailsAddress}>{selectedSpot.address}</Text>
            </View>
            <TouchableOpacity onPress={() => setSelectedSpot(null)}>
              <Ionicons name="close" size={24} color={COLORS.textSecondary} />
            </TouchableOpacity>
          </View>
          
          <View style={styles.detailsStats}>
            <View style={styles.statBox}>
              <Text style={styles.statLabel}>Availability</Text>
              <Text style={[styles.statValue, { color: getAvailabilityColor(selectedSpot.availability) }]}>
                {selectedSpot.availability === 'full' ? 'Full' : `${selectedSpot.availableSpaces}/${selectedSpot.totalSpaces}`}
              </Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statLabel}>Price</Text>
              <Text style={styles.statValue}>{selectedSpot.price}</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statLabel}>Hours</Text>
              <Text style={styles.statValue}>{selectedSpot.hours}</Text>
            </View>
          </View>
          
          <View style={styles.detailsActions}>
            <TouchableOpacity style={styles.actionButtonPrimary} onPress={handleNavigate}>
              <Ionicons name="navigate" size={20} color={COLORS.white} />
              <Text style={styles.actionButtonPrimaryText}>Navigate</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionButtonSecondary} onPress={handleReserve}>
              <Ionicons name="calendar" size={20} color={COLORS.primary} />
              <Text style={styles.actionButtonSecondaryText}>Reserve</Text>
            </TouchableOpacity>
          </View>
        </View>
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
  headerTitle: {
    fontSize: DIMENSIONS.fontSize.xl,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  searchContainer: {
    padding: DIMENSIONS.spacing.md,
    backgroundColor: COLORS.white,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    borderRadius: DIMENSIONS.radius.lg,
    paddingHorizontal: DIMENSIONS.spacing.md,
    height: 44,
  },
  searchInput: {
    flex: 1,
    marginLeft: DIMENSIONS.spacing.sm,
    fontSize: DIMENSIONS.fontSize.md,
    color: COLORS.textPrimary,
  },
  filtersPanel: {
    backgroundColor: COLORS.white,
    paddingBottom: DIMENSIONS.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  filterSection: {
    paddingHorizontal: DIMENSIONS.spacing.md,
    marginBottom: DIMENSIONS.spacing.sm,
  },
  filterLabel: {
    fontSize: DIMENSIONS.fontSize.sm,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginBottom: DIMENSIONS.spacing.xs,
  },
  filterChip: {
    paddingHorizontal: DIMENSIONS.spacing.md,
    paddingVertical: DIMENSIONS.spacing.xs,
    backgroundColor: COLORS.background,
    borderRadius: DIMENSIONS.radius.full,
    marginRight: DIMENSIONS.spacing.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  filterChipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  filterChipText: {
    fontSize: DIMENSIONS.fontSize.sm,
    color: COLORS.textSecondary,
  },
  filterChipTextActive: {
    color: COLORS.white,
  },
  mapContainer: {
    flex: 1,
    position: 'relative',
  },
  map: {
    flex: 1,
  },
  marker: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.white,
    justifyContent: 'center',
    alignItems: 'center',
    ...SHADOWS.medium,
  },
  markerSelected: {
    backgroundColor: COLORS.primary,
  },
  resultsBadge: {
    position: 'absolute',
    top: DIMENSIONS.spacing.md,
    left: DIMENSIONS.spacing.md,
    backgroundColor: COLORS.white,
    paddingHorizontal: DIMENSIONS.spacing.md,
    paddingVertical: DIMENSIONS.spacing.xs,
    borderRadius: DIMENSIONS.radius.full,
    ...SHADOWS.small,
  },
  resultsText: {
    fontSize: DIMENSIONS.fontSize.sm,
    color: COLORS.textPrimary,
    fontWeight: '500',
  },
  listContainer: {
    height: 160,
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  listContent: {
    paddingHorizontal: DIMENSIONS.spacing.md,
    paddingVertical: DIMENSIONS.spacing.md,
  },
  spotItem: {
    width: 280,
    backgroundColor: COLORS.background,
    borderRadius: DIMENSIONS.radius.lg,
    padding: DIMENSIONS.spacing.md,
    marginRight: DIMENSIONS.spacing.sm,
    ...SHADOWS.small,
  },
  spotItemSelected: {
    borderWidth: 2,
    borderColor: COLORS.primary,
  },
  spotIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: DIMENSIONS.spacing.sm,
  },
  spotInfo: {},
  spotName: {
    fontSize: DIMENSIONS.fontSize.md,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  spotAddress: {
    fontSize: DIMENSIONS.fontSize.sm,
    color: COLORS.textSecondary,
    marginBottom: DIMENSIONS.spacing.sm,
  },
  spotMeta: {
    flexDirection: 'row',
    marginBottom: DIMENSIONS.spacing.xs,
  },
  spotMetaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: DIMENSIONS.spacing.md,
  },
  spotMetaText: {
    fontSize: DIMENSIONS.fontSize.sm,
    color: COLORS.textSecondary,
    marginLeft: 4,
  },
  evBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.secondary + '20',
    paddingHorizontal: DIMENSIONS.spacing.sm,
    paddingVertical: 2,
    borderRadius: 4,
    alignSelf: 'flex-start',
  },
  evBadgeText: {
    fontSize: DIMENSIONS.fontSize.xs,
    color: COLORS.secondary,
    marginLeft: 4,
    fontWeight: '600',
  },
  spotDetails: {
    position: 'absolute',
    bottom: 170,
    left: DIMENSIONS.spacing.md,
    right: DIMENSIONS.spacing.md,
    backgroundColor: COLORS.white,
    borderRadius: DIMENSIONS.radius.lg,
    padding: DIMENSIONS.spacing.lg,
    ...SHADOWS.large,
  },
  detailsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: DIMENSIONS.spacing.md,
  },
  detailsName: {
    fontSize: DIMENSIONS.fontSize.lg,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  detailsAddress: {
    fontSize: DIMENSIONS.fontSize.sm,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  detailsStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: DIMENSIONS.spacing.md,
  },
  statBox: {
    alignItems: 'center',
    flex: 1,
  },
  statLabel: {
    fontSize: DIMENSIONS.fontSize.xs,
    color: COLORS.textSecondary,
    marginBottom: 4,
  },
  statValue: {
    fontSize: DIMENSIONS.fontSize.md,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  detailsActions: {
    flexDirection: 'row',
    gap: DIMENSIONS.spacing.sm,
  },
  actionButtonPrimary: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.primary,
    padding: DIMENSIONS.spacing.md,
    borderRadius: DIMENSIONS.radius.lg,
  },
  actionButtonPrimaryText: {
    fontSize: DIMENSIONS.fontSize.md,
    fontWeight: '600',
    color: COLORS.white,
    marginLeft: DIMENSIONS.spacing.sm,
  },
  actionButtonSecondary: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.primaryLight + '20',
    padding: DIMENSIONS.spacing.md,
    borderRadius: DIMENSIONS.radius.lg,
  },
  actionButtonSecondaryText: {
    fontSize: DIMENSIONS.fontSize.md,
    fontWeight: '600',
    color: COLORS.primary,
    marginLeft: DIMENSIONS.spacing.sm,
  },
});

export default ParkingFinderScreen;