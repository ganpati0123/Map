// Search Screen for Maps Ultimate Reality

import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  TextInput,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, DIMENSIONS, SHADOWS, SAMPLE_PLACES, DEFAULT_PLACES } from '../constants';
import { useLocation, useSearch } from '../hooks';
import { PlaceCard, CategoryButton } from '../components';
import { Place } from '../types';
import { calculateDistance, formatDistance } from '../utils/helpers';

interface SearchScreenProps {
  navigation: any;
}

export const SearchScreen: React.FC<SearchScreenProps> = ({ navigation }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  
  const { location } = useLocation();
  const { results, isSearching, search, clearSearch } = useSearch();

  // Handle search submit
  const handleSearch = useCallback((query: string) => {
    setSearchQuery(query);
    if (query.length > 0) {
      search(query, location ? { latitude: location.latitude, longitude: location.longitude } : undefined);
    }
  }, [search, location]);

  // Handle category press
  const handleCategoryPress = (category: string) => {
    if (selectedCategory === category) {
      setSelectedCategory(null);
      clearSearch();
    } else {
      setSelectedCategory(category);
      search(category, location ? { latitude: location.latitude, longitude: location.longitude } : undefined);
    }
  };

  // Get filtered results
  const getFilteredResults = (): Place[] => {
    if (selectedCategory) {
      return results.filter(p => p.category === selectedCategory);
    }
    return results;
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

  // Render header
  const renderHeader = () => (
    <View style={styles.headerContainer}>
      {/* Search Input */}
      <View style={styles.searchInputContainer}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <TextInput
          style={styles.searchInput}
          value={searchQuery}
          onChangeText={handleSearch}
          placeholder="Search places, addresses..."
          placeholderTextColor={COLORS.textDisabled}
          autoFocus
          returnKeyType="search"
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => { setSearchQuery(''); clearSearch(); }} style={styles.clearButton}>
            <Ionicons name="close-circle" size={20} color={COLORS.textSecondary} />
          </TouchableOpacity>
        )}
      </View>

      {/* Categories */}
      <View style={styles.categoriesContainer}>
        <FlatList
          horizontal
          data={DEFAULT_PLACES.categories}
          keyExtractor={(item) => item.id}
          showsHorizontalScrollIndicator={false}
          renderItem={({ item }) => (
            <CategoryButton
              icon={item.icon as any}
              label={item.name}
              onPress={() => handleCategoryPress(item.id)}
              color={selectedCategory === item.id ? COLORS.primary : COLORS.primary}
            />
          )}
          contentContainerStyle={styles.categoriesContent}
        />
      </View>

      {/* Filters Toggle */}
      <TouchableOpacity 
        style={styles.filterToggle}
        onPress={() => setShowFilters(!showFilters)}
      >
        <Ionicons name="options" size={20} color={COLORS.primary} />
        <Text style={styles.filterToggleText}>Filters</Text>
        <Ionicons 
          name={showFilters ? 'chevron-up' : 'chevron-down'} 
          size={20} 
          color={COLORS.textSecondary} 
        />
      </TouchableOpacity>

      {/* Filters Panel */}
      {showFilters && (
        <View style={styles.filtersPanel}>
          <View style={styles.filterGroup}>
            <Text style={styles.filterLabel}>Sort By</Text>
            <View style={styles.filterOptions}>
              {['Distance', 'Rating', 'Price'].map((option) => (
                <TouchableOpacity key={option} style={styles.filterChip}>
                  <Text style={styles.filterChipText}>{option}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
          <View style={styles.filterGroup}>
            <Text style={styles.filterLabel}>Open Now</Text>
            <TouchableOpacity style={styles.toggleButton}>
              <View style={[styles.toggle, true && styles.toggleActive]} />
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  );

  // Render place item
  const renderPlaceItem = ({ item }: { item: Place }) => (
    <PlaceCard
      place={item}
      onPress={() => navigation.navigate('PlaceDetails', { place: item })}
      distance={getDistanceToPlace(item)}
      isSaved={false}
    />
  );

  // Render empty state
  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <Ionicons name="search" size={64} color={COLORS.textDisabled} />
      <Text style={styles.emptyTitle}>No results found</Text>
      <Text style={styles.emptyText}>
        Try searching for something else or browse categories above
      </Text>
    </View>
  );

  // Recent searches (mock data)
  const recentSearches = ['Coffee shops', 'Gas stations', 'Restaurants', 'Supermarkets'];

  return (
    <View style={styles.container}>
      <FlatList
        data={getFilteredResults()}
        renderItem={renderPlaceItem}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={
          !isSearching && searchQuery.length === 0 ? (
            <View style={styles.recentContainer}>
              <Text style={styles.sectionTitle}>Recent Searches</Text>
              {recentSearches.map((item, index) => (
                <TouchableOpacity 
                  key={index} 
                  style={styles.recentItem}
                  onPress={() => handleSearch(item)}
                >
                  <Ionicons name="time" size={20} color={COLORS.textSecondary} />
                  <Text style={styles.recentText}>{item}</Text>
                </TouchableOpacity>
              ))}
            </View>
          ) : !isSearching ? renderEmptyState() : null
        }
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  headerContainer: {
    paddingTop: DIMENSIONS.spacing.md,
  },
  searchInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    marginHorizontal: DIMENSIONS.spacing.md,
    borderRadius: DIMENSIONS.radius.lg,
    paddingHorizontal: DIMENSIONS.spacing.md,
    ...SHADOWS.small,
  },
  backButton: {
    marginRight: DIMENSIONS.spacing.sm,
  },
  searchInput: {
    flex: 1,
    height: 48,
    fontSize: DIMENSIONS.fontSize.md,
    color: COLORS.textPrimary,
  },
  clearButton: {
    padding: DIMENSIONS.spacing.xs,
  },
  categoriesContainer: {
    marginTop: DIMENSIONS.spacing.md,
  },
  categoriesContent: {
    paddingHorizontal: DIMENSIONS.spacing.md,
  },
  filterToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: DIMENSIONS.spacing.md,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    marginTop: DIMENSIONS.spacing.md,
  },
  filterToggleText: {
    fontSize: DIMENSIONS.fontSize.md,
    color: COLORS.primary,
    marginHorizontal: DIMENSIONS.spacing.sm,
  },
  filtersPanel: {
    padding: DIMENSIONS.spacing.md,
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  filterGroup: {
    marginBottom: DIMENSIONS.spacing.md,
  },
  filterLabel: {
    fontSize: DIMENSIONS.fontSize.sm,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: DIMENSIONS.spacing.sm,
  },
  filterOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: DIMENSIONS.spacing.sm,
  },
  filterChip: {
    paddingHorizontal: DIMENSIONS.spacing.md,
    paddingVertical: DIMENSIONS.spacing.sm,
    backgroundColor: COLORS.background,
    borderRadius: DIMENSIONS.radius.full,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  filterChipText: {
    fontSize: DIMENSIONS.fontSize.sm,
    color: COLORS.textPrimary,
  },
  toggleButton: {
    alignSelf: 'flex-start',
  },
  toggle: {
    width: 50,
    height: 28,
    borderRadius: 14,
    backgroundColor: COLORS.border,
  },
  toggleActive: {
    backgroundColor: COLORS.primary,
  },
  listContent: {
    paddingBottom: DIMENSIONS.spacing.xl,
  },
  recentContainer: {
    padding: DIMENSIONS.spacing.lg,
  },
  sectionTitle: {
    fontSize: DIMENSIONS.fontSize.lg,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: DIMENSIONS.spacing.md,
  },
  recentItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: DIMENSIONS.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  recentText: {
    fontSize: DIMENSIONS.fontSize.md,
    color: COLORS.textPrimary,
    marginLeft: DIMENSIONS.spacing.md,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: DIMENSIONS.spacing.xl,
    marginTop: DIMENSIONS.spacing.xxl,
  },
  emptyTitle: {
    fontSize: DIMENSIONS.fontSize.lg,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginTop: DIMENSIONS.spacing.md,
  },
  emptyText: {
    fontSize: DIMENSIONS.fontSize.md,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: DIMENSIONS.spacing.sm,
  },
});

export default SearchScreen;