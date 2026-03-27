// Saved Places Screen for Maps Ultimate Reality

import React, { useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, DIMENSIONS, SHADOWS, SAMPLE_PLACES } from '../constants';
import { useMapStore } from '../store';
import { PlaceCard } from '../components';
import { SavedPlace } from '../types';

interface SavedPlacesScreenProps {
  navigation: any;
}

export const SavedPlacesScreen: React.FC<SavedPlacesScreenProps> = ({ navigation }) => {
  const [activeTab, setActiveTab] = useState<'all' | 'favorites' | 'home' | 'work'>('all');
  
  const { savedPlaces, removeSavedPlace } = useMapStore();

  // Combine saved places with sample data for demo
  const allSavedPlaces: SavedPlace[] = savedPlaces.length > 0 
    ? savedPlaces 
    : SAMPLE_PLACES.slice(0, 5).map((place: any) => ({
        ...place,
        isFavorite: Math.random() > 0.5,
        isHome: place.name.includes('Home'),
        isWork: place.name.includes('Work'),
        createdAt: Date.now() - Math.random() * 86400000 * 30,
      }));

  // Filter places based on active tab
  const filteredPlaces = allSavedPlaces.filter(place => {
    switch (activeTab) {
      case 'favorites': return place.isFavorite;
      case 'home': return place.isHome;
      case 'work': return place.isWork;
      default: return true;
    }
  });

  // Handle delete place
  const handleDeletePlace = (placeId: string) => {
    Alert.alert(
      'Delete Place',
      'Are you sure you want to remove this place?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => removeSavedPlace(placeId) },
      ]
    );
  };

  // Render tab button
  const renderTabButton = (tab: typeof activeTab, label: string, icon: keyof typeof Ionicons.glyphMap) => (
    <TouchableOpacity 
      style={[styles.tabButton, activeTab === tab && styles.tabButtonActive]}
      onPress={() => setActiveTab(tab)}
    >
      <Ionicons 
        name={icon} 
        size={20} 
        color={activeTab === tab ? COLORS.primary : COLORS.textSecondary} 
      />
      <Text style={[styles.tabButtonText, activeTab === tab && styles.tabButtonTextActive]}>
        {label}
      </Text>
    </TouchableOpacity>
  );

  // Render place item
  const renderPlaceItem = ({ item }: { item: SavedPlace }) => (
    <PlaceCard
      place={item}
      onPress={() => navigation.navigate('PlaceDetails', { place: item })}
      isSaved={item.isFavorite}
      onSave={() => {}}
      onShare={() => {}}
    />
  );

  // Render list header
  const renderListHeader = () => (
    <View style={styles.listHeader}>
      <Text style={styles.listTitle}>
        {activeTab === 'all' && 'All Saved Places'}
        {activeTab === 'favorites' && 'Favorites'}
        {activeTab === 'home' && 'Home'}
        {activeTab === 'work' && 'Work'}
      </Text>
      <Text style={styles.listCount}>{filteredPlaces.length} places</Text>
    </View>
  );

  // Render empty state
  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <Ionicons name="bookmark-outline" size={64} color={COLORS.textDisabled} />
      <Text style={styles.emptyTitle}>No saved places</Text>
      <Text style={styles.emptyText}>
        {activeTab === 'all' 
          ? 'Save places by tapping the heart icon on any place'
          : `No ${activeTab} places saved yet`
        }
      </Text>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Saved Places</Text>
        <TouchableOpacity onPress={() => navigation.navigate('Settings')}>
          <Ionicons name="settings-outline" size={24} color={COLORS.textPrimary} />
        </TouchableOpacity>
      </View>

      {/* Tabs */}
      <View style={styles.tabsContainer}>
        {renderTabButton('all', 'All', 'bookmark')}
        {renderTabButton('favorites', 'Favorites', 'heart')}
        {renderTabButton('home', 'Home', 'home')}
        {renderTabButton('work', 'Work', 'business')}
      </View>

      {/* Places List */}
      <FlatList
        data={filteredPlaces}
        renderItem={renderPlaceItem}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={renderListHeader}
        ListEmptyComponent={renderEmptyState}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />

      {/* Add Button */}
      <TouchableOpacity 
        style={styles.addButton}
        onPress={() => navigation.navigate('Map')}
      >
        <Ionicons name="add" size={28} color={COLORS.white} />
      </TouchableOpacity>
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
  tabsContainer: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    paddingHorizontal: DIMENSIONS.spacing.md,
    paddingBottom: DIMENSIONS.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  tabButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: DIMENSIONS.spacing.sm,
    marginHorizontal: DIMENSIONS.spacing.xs,
    borderRadius: DIMENSIONS.radius.lg,
  },
  tabButtonActive: {
    backgroundColor: COLORS.primaryLight + '20',
  },
  tabButtonText: {
    fontSize: DIMENSIONS.fontSize.sm,
    color: COLORS.textSecondary,
    marginLeft: 4,
  },
  tabButtonTextActive: {
    color: COLORS.primary,
    fontWeight: '600',
  },
  listContent: {
    paddingBottom: DIMENSIONS.spacing.xxl,
  },
  listHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: DIMENSIONS.spacing.md,
  },
  listTitle: {
    fontSize: DIMENSIONS.fontSize.lg,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  listCount: {
    fontSize: DIMENSIONS.fontSize.sm,
    color: COLORS.textSecondary,
  },
  emptyContainer: {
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
  addButton: {
    position: 'absolute',
    bottom: DIMENSIONS.spacing.lg,
    right: DIMENSIONS.spacing.lg,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    ...SHADOWS.large,
  },
});

export default SavedPlacesScreen;