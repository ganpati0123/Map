// Map View Screen for Maps Ultimate Reality

import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  View,
  StyleSheet,
  Platform,
  PermissionsAndroid,
  Alert,
  TouchableOpacity,
  Text,
  ScrollView,
} from 'react-native';
import MapView, { Marker, Polyline, PROVIDER_GOOGLE, Region, Camera } from 'react-native-maps';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, DIMENSIONS, SHADOWS, MAP_CONFIG, SAMPLE_PLACES, DEFAULT_PLACES } from '../constants';
import { useLocation, useNavigation, useSearch } from '../hooks';
import { useMapStore } from '../store';
import { MapControls, SearchBar, CategoryButton, PlaceCard, NavigationBanner, BottomSheet } from '../components';
import { Coordinates, Place, MapType } from '../types';
import { calculateDistance, formatDistance } from '../utils/helpers';

// Type for map reference
type MapViewType = MapView;

export const MapScreen: React.FC<any> = ({ navigation }) => {
  const mapRef = useRef<MapViewType>(null);
  const [selectedPlace, setSelectedPlace] = useState<Place | null>(null);
  const [showSearchResults, setShowSearchResults] = useState(false);
  const [showCategories, setShowCategories] = useState(true);
  const [isFollowingLocation, setIsFollowingLocation] = useState(false);
  const [show3D, setShow3D] = useState(false);
  const [showTraffic, setShowTraffic] = useState(true);
  const [showLayers, setShowLayers] = useState(false);
  const [mapType, setMapType] = useState<MapType>('standard');
  const [isNavigating, setIsNavigating] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  
  const { location, hasPermission, requestPermission, refreshLocation } = useLocation();
  const { results: searchResults, isSearching, search, clearSearch } = useSearch();
  const {
    isNavigating: isNavActive,
    currentRoute,
    currentStep,
    remainingDistance,
    remainingDuration,
    eta,
    currentSpeed,
    speedLimit,
    trafficCondition,
    startNavigation: startNav,
    stopNavigation: stopNav,
    updateLocation: updateNavLocation,
  } = useNavigation();
  
  const {
    savedPlaces,
    transportMode,
    setTransportMode,
    showTraffic: storeShowTraffic,
    toggleTraffic,
    selectedPlace: storeSelectedPlace,
    setSelectedPlace: setStoreSelectedPlace,
  } = useMapStore();

  // Request permissions on mount
  useEffect(() => {
    const requestPermissions = async () => {
      if (Platform.OS === 'android') {
        try {
          const granted = await PermissionsAndroid.requestMultiple([
            PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
            PermissionsAndroid.PERMISSIONS.ACCESS_COARSE_LOCATION,
          ]);
          
          if (granted['android.permission.ACCESS_FINE_LOCATION'] === PermissionsAndroid.RESULTS.GRANTED) {
            await requestPermission();
          }
        } catch (err) {
          console.warn('Permission request error:', err);
        }
      }
    };
    
    requestPermissions();
  }, []);

  // Center on user location
  const centerOnLocation = useCallback(async () => {
    if (location && mapRef.current) {
      mapRef.current.animateToRegion({
        latitude: location.latitude,
        longitude: location.longitude,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      });
      setIsFollowingLocation(true);
      
      // Update navigation if active
      if (isNavActive) {
        updateNavLocation({
          latitude: location.latitude,
          longitude: location.longitude,
          speed: location.speed,
          heading: location.heading,
        });
      }
    }
  }, [location, isNavActive, updateNavLocation]);

  // Handle map region change
  const handleRegionChange = (region: Region) => {
    // Stop following when user interacts with map
    if (isFollowingLocation) {
      setIsFollowingLocation(false);
    }
  };

  // Handle place selection
  const handlePlaceSelect = (place: Place) => {
    setSelectedPlace(place);
    setStoreSelectedPlace(place);
    setShowSearchResults(false);
    
    if (mapRef.current) {
      mapRef.current.animateToRegion({
        latitude: place.coordinates.latitude,
        longitude: place.coordinates.longitude,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      });
    }
  };

  // Handle search
  const handleSearch = (query: string) => {
    if (query.length > 0) {
      search(query, location ? { latitude: location.latitude, longitude: location.longitude } : undefined);
      setShowSearchResults(true);
      setShowCategories(false);
    } else {
      setShowSearchResults(false);
      setShowCategories(true);
    }
  };

  // Handle navigation start
  const handleStartNavigation = () => {
    if (selectedPlace && location) {
      startNav(
        { latitude: location.latitude, longitude: location.longitude },
        selectedPlace.coordinates,
        transportMode
      );
      setIsNavigating(true);
    }
  };

  // Handle navigation stop
  const handleStopNavigation = () => {
    stopNav();
    setIsNavigating(false);
  };

  // Handle layer toggle
  const handleToggleLayers = () => {
    const types: MapType[] = ['standard', 'satellite', 'terrain', 'hybrid'];
    const currentIndex = types.indexOf(mapType);
    const nextIndex = (currentIndex + 1) % types.length;
    setMapType(types[nextIndex]);
  };

  // Calculate distance to place
  const getDistanceToPlace = (place: Place): string => {
    if (!location) return '';
    const distance = calculateDistance(
      location.latitude,
      location.longitude,
      place.coordinates.latitude,
      place.coordinates.longitude
    );
    return formatDistance(distance);
  };

  // Initial region
  const initialRegion: Region = location ? {
    latitude: location.latitude,
    longitude: location.longitude,
    latitudeDelta: MAP_CONFIG.defaultDelta.latitudeDelta,
    longitudeDelta: MAP_CONFIG.defaultDelta.longitudeDelta,
  } : {
    latitude: MAP_CONFIG.defaultCenter.latitude,
    longitude: MAP_CONFIG.defaultCenter.longitude,
    latitudeDelta: MAP_CONFIG.defaultDelta.latitudeDelta,
    longitudeDelta: MAP_CONFIG.defaultDelta.longitudeDelta,
  };

  // Render navigation banner
  const renderNavigationBanner = () => {
    if (!isNavigating || !currentStep) return null;
    
    return (
      <NavigationBanner
        instruction={currentStep.instruction}
        distance={remainingDistance || ''}
        duration={remainingDuration || ''}
        eta={eta}
        currentSpeed={currentSpeed}
        speedLimit={speedLimit}
        trafficCondition={trafficCondition}
        onCancel={handleStopNavigation}
        onOverview={() => {}}
        onVolumeToggle={() => setIsMuted(!isMuted)}
        isMuted={isMuted}
      />
    );
  };

  // Render markers
  const renderMarkers = () => {
    const markers = SAMPLE_PLACES.map((place: any) => (
      <Marker
        key={place.id}
        coordinate={{
          latitude: place.coordinates.latitude,
          longitude: place.coordinates.longitude,
        }}
        title={place.name}
        description={place.address}
        onPress={() => handlePlaceSelect(place)}
      >
        <View style={styles.markerContainer}>
          <Ionicons name="location" size={24} color={COLORS.primary} />
        </View>
      </Marker>
    ));

    // Current location marker
    if (location) {
      markers.push(
        <Marker
          key="current-location"
          coordinate={{
            latitude: location.latitude,
            longitude: location.longitude,
          }}
          title="Your Location"
        >
          <View style={styles.currentLocationMarker}>
            <View style={styles.currentLocationDot} />
          </View>
        </Marker>
      );
    }

    return markers;
  };

  // Render route
  const renderRoute = () => {
    if (!isNavigating || !currentRoute) return null;
    
    const coordinates = currentRoute.steps.map(step => ({
      latitude: step.endLocation.latitude,
      longitude: step.endLocation.longitude,
    }));

    return (
      <Polyline
        coordinates={coordinates}
        strokeColor={COLORS.routePrimary}
        strokeWidth={5}
      />
    );
  };

  return (
    <View style={styles.container}>
      {/* Map */}
      <MapView
        ref={mapRef}
        style={styles.map}
        provider={PROVIDER_GOOGLE}
        initialRegion={initialRegion}
        onRegionChangeComplete={handleRegionChange}
        mapType={mapType as any}
        showsUserLocation={false}
        showsMyLocationButton={false}
        showsTraffic={showTraffic}
        showsBuildings={show3D}
        pitch={show3D ? 45 : 0}
        rotateEnabled={true}
        zoomControlEnabled={false}
      >
        {renderMarkers()}
        {renderRoute()}
      </MapView>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <SearchBar
          value={searchResults.length > 0 ? searchResults[0]?.name || '' : ''}
          onChangeText={handleSearch}
          onClear={clearSearch}
          placeholder="Search places, addresses..."
          showFilter={true}
          showMic={true}
          loading={isSearching}
        />
      </View>

      {/* Search Results */}
      {showSearchResults && searchResults.length > 0 && (
        <View style={styles.searchResultsContainer}>
          <ScrollView style={styles.searchResultsList}>
            {searchResults.map((place: any) => (
              <PlaceCard
                key={place.id}
                place={place}
                onPress={() => handlePlaceSelect(place)}
                distance={getDistanceToPlace(place)}
                compact
              />
            ))}
          </ScrollView>
        </View>
      )}

      {/* Categories */}
      {showCategories && !isNavigating && (
        <View style={styles.categoriesContainer}>
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoriesContent}
          >
            {DEFAULT_PLACES.categories.slice(0, 8).map((category: any) => (
              <CategoryButton
                key={category.id}
                icon={category.icon as any}
                label={category.name}
                onPress={() => {
                  search(category.name);
                  setShowSearchResults(true);
                }}
                color={COLORS.primary}
              />
            ))}
          </ScrollView>
        </View>
      )}

      {/* Quick Actions */}
      {!isNavigating && (
        <View style={styles.quickActionsContainer}>
          <TouchableOpacity style={styles.quickActionButton} onPress={() => navigation.navigate('SavedPlaces')}>
            <Ionicons name="bookmark" size={24} color={COLORS.primary} />
            <Text style={styles.quickActionText}>Saved</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.quickActionButton} onPress={() => navigation.navigate('OfflineMaps')}>
            <Ionicons name="download" size={24} color={COLORS.primary} />
            <Text style={styles.quickActionText}>Offline</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.quickActionButton} onPress={() => navigation.navigate('AIAssistant')}>
            <Ionicons name="chatbubble-ellipses" size={24} color={COLORS.primary} />
            <Text style={styles.quickActionText}>AI Assist</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Map Controls */}
      <MapControls
        onZoomIn={() => mapRef.current?.animateToRegion({ ...(mapRef.current as any).region, latitudeDelta: 0.01, longitudeDelta: 0.01 })}
        onZoomOut={() => mapRef.current?.animateToRegion({ ...(mapRef.current as any).region, latitudeDelta: 0.05, longitudeDelta: 0.05 })}
        onCenterLocation={centerOnLocation}
        onToggleLayers={handleToggleLayers}
        onToggle3D={() => setShow3D(!show3D)}
        onToggleTraffic={() => setShowTraffic(!showTraffic)}
        show3D={show3D}
        showTraffic={showTraffic}
        isFollowingLocation={isFollowingLocation}
      />

      {/* Navigation Banner */}
      {renderNavigationBanner()}

      {/* Bottom Sheet for Selected Place */}
      {selectedPlace && !isNavigating && (
        <BottomSheet
          visible={!!selectedPlace}
          onClose={() => {
            setSelectedPlace(null);
            setStoreSelectedPlace(null);
          }}
          title={selectedPlace.name}
          snapPoints={[0.1, 0.6]}
        >
          <View style={styles.placeDetailsContent}>
            <View style={styles.placeHeader}>
              <View style={styles.placeRating}>
                {selectedPlace.rating && (
                  <>
                    <Ionicons name="star" size={16} color={COLORS.accent} />
                    <Text style={styles.ratingText}>{selectedPlace.rating.toFixed(1)}</Text>
                    {selectedPlace.reviewCount && (
                      <Text style={styles.reviewText}>({selectedPlace.reviewCount} reviews)</Text>
                    )}
                  </>
                )}
              </View>
              {selectedPlace.priceLevel && (
                <Text style={styles.priceText}>{'$'.repeat(selectedPlace.priceLevel)}</Text>
              )}
            </View>

            <Text style={styles.placeAddress}>{selectedPlace.address}</Text>

            {selectedPlace.isOpenNow !== undefined && (
              <View style={[styles.openNowBadge, selectedPlace.isOpenNow ? styles.openGreen : styles.openRed]}>
                <Text style={styles.openNowText}>
                  {selectedPlace.isOpenNow ? 'Open Now' : 'Closed'}
                </Text>
              </View>
            )}

            <View style={styles.placeActions}>
              <TouchableOpacity 
                style={styles.actionButton}
                onPress={handleStartNavigation}
              >
                <Ionicons name="navigate" size={20} color={COLORS.white} />
                <Text style={styles.actionButtonText}>Directions</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.actionButton, styles.secondaryAction]}
                onPress={() => navigation.navigate('PlaceDetails', { place: selectedPlace })}
              >
                <Ionicons name="information-circle" size={20} color={COLORS.primary} />
                <Text style={[styles.actionButtonText, styles.secondaryActionText]}>Details</Text>
              </TouchableOpacity>
            </View>
          </View>
        </BottomSheet>
      )}

      {/* Floating AI Button */}
      <TouchableOpacity 
        style={styles.aiButton}
        onPress={() => navigation.navigate('AIAssistant')}
      >
        <Ionicons name="sparkles" size={24} color={COLORS.white} />
        <Text style={styles.aiButtonText}>AI</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.mapBackground,
  },
  map: {
    flex: 1,
  },
  searchContainer: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 50 : 10,
    left: 0,
    right: 0,
    zIndex: 10,
  },
  searchResultsContainer: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 100 : 60,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: COLORS.white,
    zIndex: 20,
  },
  searchResultsList: {
    flex: 1,
    paddingTop: DIMENSIONS.spacing.sm,
  },
  categoriesContainer: {
    position: 'absolute',
    bottom: Platform.OS === 'ios' ? 80 : 70,
    left: 0,
    right: 0,
    zIndex: 10,
  },
  categoriesContent: {
    paddingHorizontal: DIMENSIONS.spacing.md,
    paddingVertical: DIMENSIONS.spacing.sm,
  },
  quickActionsContainer: {
    position: 'absolute',
    bottom: Platform.OS === 'ios' ? 20 : 10,
    left: DIMENSIONS.spacing.md,
    flexDirection: 'row',
    zIndex: 15,
  },
  quickActionButton: {
    backgroundColor: COLORS.white,
    paddingHorizontal: DIMENSIONS.spacing.md,
    paddingVertical: DIMENSIONS.spacing.sm,
    borderRadius: DIMENSIONS.radius.lg,
    marginRight: DIMENSIONS.spacing.sm,
    alignItems: 'center',
    ...SHADOWS.medium,
  },
  quickActionText: {
    fontSize: DIMENSIONS.fontSize.xs,
    color: COLORS.textPrimary,
    marginTop: 2,
  },
  markerContainer: {
    backgroundColor: COLORS.white,
    borderRadius: 20,
    padding: 4,
    ...SHADOWS.small,
  },
  currentLocationMarker: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: COLORS.primary,
    borderWidth: 3,
    borderColor: COLORS.white,
    ...SHADOWS.medium,
  },
  currentLocationDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: COLORS.white,
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: [{ translateX: -5 }, { translateY: -5 }],
  },
  placeDetailsContent: {
    padding: DIMENSIONS.spacing.md,
  },
  placeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: DIMENSIONS.spacing.sm,
  },
  placeRating: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingText: {
    fontSize: DIMENSIONS.fontSize.md,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginLeft: 4,
  },
  reviewText: {
    fontSize: DIMENSIONS.fontSize.sm,
    color: COLORS.textSecondary,
    marginLeft: 4,
  },
  priceText: {
    fontSize: DIMENSIONS.fontSize.md,
    color: COLORS.secondary,
    fontWeight: '600',
  },
  placeAddress: {
    fontSize: DIMENSIONS.fontSize.md,
    color: COLORS.textSecondary,
    marginBottom: DIMENSIONS.spacing.md,
  },
  openNowBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: DIMENSIONS.spacing.sm,
    paddingVertical: DIMENSIONS.spacing.xs,
    borderRadius: DIMENSIONS.radius.sm,
    marginBottom: DIMENSIONS.spacing.md,
  },
  openGreen: {
    backgroundColor: COLORS.success + '20',
  },
  openRed: {
    backgroundColor: COLORS.error + '20',
  },
  openNowText: {
    fontSize: DIMENSIONS.fontSize.sm,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  placeActions: {
    flexDirection: 'row',
    gap: DIMENSIONS.spacing.md,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    paddingVertical: DIMENSIONS.spacing.md,
    borderRadius: DIMENSIONS.radius.lg,
    ...SHADOWS.small,
  },
  secondaryAction: {
    backgroundColor: COLORS.white,
    borderWidth: 2,
    borderColor: COLORS.primary,
  },
  actionButtonText: {
    color: COLORS.white,
    fontSize: DIMENSIONS.fontSize.md,
    fontWeight: '600',
    marginLeft: DIMENSIONS.spacing.sm,
  },
  secondaryActionText: {
    color: COLORS.primary,
  },
  aiButton: {
    position: 'absolute',
    bottom: Platform.OS === 'ios' ? 90 : 80,
    right: DIMENSIONS.spacing.md,
    backgroundColor: COLORS.secondary,
    paddingHorizontal: DIMENSIONS.spacing.md,
    paddingVertical: DIMENSIONS.spacing.md,
    borderRadius: 30,
    flexDirection: 'row',
    alignItems: 'center',
    ...SHADOWS.large,
    zIndex: 25,
  },
  aiButtonText: {
    color: COLORS.white,
    fontSize: DIMENSIONS.fontSize.md,
    fontWeight: '700',
    marginLeft: DIMENSIONS.spacing.xs,
  },
});

export default MapScreen;