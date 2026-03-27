// Timeline Screen for Maps Ultimate Reality

import React, { useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, DIMENSIONS, SHADOWS, SAMPLE_PLACES } from '../constants';
import { useMapStore } from '../store';
import { TimelineEntry } from '../types';
import { formatDate, formatRelativeTime } from '../utils/helpers';

interface TimelineScreenProps {
  navigation: any;
}

// Sample timeline entries
const SAMPLE_TIMELINE: TimelineEntry[] = [
  {
    id: '1',
    coordinates: { latitude: 37.7849, longitude: -122.4094 },
    placeName: 'Downtown Coffee Shop',
    timestamp: Date.now() - 3600000,
    duration: 45,
    type: 'visited',
  },
  {
    id: '2',
    coordinates: { latitude: 37.7880, longitude: -122.4075 },
    placeName: 'Union Square',
    timestamp: Date.now() - 7200000,
    duration: 30,
    type: 'visited',
  },
  {
    id: '3',
    coordinates: { latitude: 37.7955, longitude: -122.3937 },
    placeName: 'Ferry Building',
    timestamp: Date.now() - 14400000,
    duration: 60,
    type: 'visited',
  },
  {
    id: '4',
    coordinates: { latitude: 37.8199, longitude: -122.4783 },
    placeName: 'Golden Gate Bridge',
    timestamp: Date.now() - 86400000,
    duration: 90,
    type: 'visited',
  },
  {
    id: '5',
    coordinates: { latitude: 37.8080, longitude: -122.4177 },
    placeName: 'Fisherman\'s Wharf',
    timestamp: Date.now() - 172800000,
    duration: 45,
    type: 'visited',
  },
];

export const TimelineScreen: React.FC<TimelineScreenProps> = ({ navigation }) => {
  const [activeFilter, setActiveFilter] = useState<'all' | 'places' | 'routes'>('all');
  const { timeline, clearTimeline } = useMapStore();

  // Use sample data if no timeline
  const allEntries = timeline.length > 0 ? timeline : SAMPLE_TIMELINE;

  // Filter entries
  const filteredEntries = allEntries.filter(entry => {
    if (activeFilter === 'places') return entry.type === 'visited';
    if (activeFilter === 'routes') return entry.type === 'transit';
    return true;
  });

  // Group entries by date
  const groupedEntries = filteredEntries.reduce((groups: any, entry) => {
    const date = formatDate(entry.timestamp);
    if (!groups[date]) {
      groups[date] = [];
    }
    groups[date].push(entry);
    return groups;
  }, {});

  // Get unique dates
  const dates = Object.keys(groupedEntries);

  // Get type icon
  const getTypeIcon = (type: string): keyof typeof Ionicons.glyphMap => {
    switch (type) {
      case 'visited': return 'location';
      case 'transit': return 'car';
      case 'stop': return 'flag';
      default: return 'location';
    }
  };

  // Render entry item
  const renderEntryItem = ({ item }: { item: TimelineEntry }) => (
    <TouchableOpacity 
      style={styles.entryItem}
      onPress={() => navigation.navigate('PlaceDetails', { place: { name: item.placeName, coordinates: item.coordinates, address: 'View on map' } })}
    >
      <View style={styles.entryIconContainer}>
        <Ionicons name={getTypeIcon(item.type)} size={20} color={COLORS.primary} />
      </View>
      
      <View style={styles.entryInfo}>
        <Text style={styles.entryName}>{item.placeName || 'Location'}</Text>
        <Text style={styles.entryTime}>{formatRelativeTime(item.timestamp)}</Text>
        {item.duration && (
          <Text style={styles.entryDuration}>Duration: {item.duration} min</Text>
        )}
      </View>

      <Ionicons name="chevron-forward" size={20} color={COLORS.textSecondary} />
    </TouchableOpacity>
  );

  // Render date group
  const renderDateGroup = (date: string) => (
    <View key={date} style={styles.dateGroup}>
      <Text style={styles.dateHeader}>{date}</Text>
      {groupedEntries[date].map((entry: TimelineEntry) => (
        <View key={entry.id} style={styles.entryWrapper}>
          {renderEntryItem({ item: entry })}
        </View>
      ))}
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Timeline</Text>
        <TouchableOpacity>
          <Ionicons name="trash-outline" size={24} color={COLORS.textPrimary} />
        </TouchableOpacity>
      </View>

      {/* Stats */}
      <View style={styles.statsContainer}>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{allEntries.length}</Text>
          <Text style={styles.statLabel}>Places</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={styles.statValue}>12</Text>
          <Text style={styles.statLabel}>Days</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={styles.statValue}>8h 45m</Text>
          <Text style={styles.statLabel}>Time out</Text>
        </View>
      </View>

      {/* Filters */}
      <View style={styles.filtersContainer}>
        {(['all', 'places', 'routes'] as const).map((filter) => (
          <TouchableOpacity
            key={filter}
            style={[styles.filterButton, activeFilter === filter && styles.filterButtonActive]}
            onPress={() => setActiveFilter(filter)}
          >
            <Text style={[styles.filterText, activeFilter === filter && styles.filterTextActive]}>
              {filter.charAt(0).toUpperCase() + filter.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Timeline List */}
      <ScrollView contentContainerStyle={styles.timelineContent}>
        {dates.map(renderDateGroup)}
      </ScrollView>

      {/* Export Button */}
      <TouchableOpacity style={styles.exportButton}>
        <Ionicons name="download" size={20} color={COLORS.white} />
        <Text style={styles.exportText}>Export Timeline</Text>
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
  statsContainer: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    padding: DIMENSIONS.spacing.lg,
    marginHorizontal: DIMENSIONS.spacing.md,
    marginTop: DIMENSIONS.spacing.md,
    borderRadius: DIMENSIONS.radius.lg,
    ...SHADOWS.small,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    fontSize: DIMENSIONS.fontSize.xxl,
    fontWeight: '700',
    color: COLORS.primary,
  },
  statLabel: {
    fontSize: DIMENSIONS.fontSize.sm,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  statDivider: {
    width: 1,
    height: 40,
    backgroundColor: COLORS.border,
  },
  filtersContainer: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    marginTop: DIMENSIONS.spacing.md,
    paddingHorizontal: DIMENSIONS.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  filterButton: {
    flex: 1,
    paddingVertical: DIMENSIONS.spacing.md,
    alignItems: 'center',
  },
  filterButtonActive: {
    borderBottomWidth: 2,
    borderBottomColor: COLORS.primary,
  },
  filterText: {
    fontSize: DIMENSIONS.fontSize.md,
    color: COLORS.textSecondary,
  },
  filterTextActive: {
    color: COLORS.primary,
    fontWeight: '600',
  },
  timelineContent: {
    padding: DIMENSIONS.spacing.md,
    paddingBottom: 100,
  },
  dateGroup: {
    marginBottom: DIMENSIONS.spacing.lg,
  },
  dateHeader: {
    fontSize: DIMENSIONS.fontSize.lg,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: DIMENSIONS.spacing.md,
  },
  entryWrapper: {
    marginBottom: DIMENSIONS.spacing.sm,
  },
  entryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    padding: DIMENSIONS.spacing.md,
    borderRadius: DIMENSIONS.radius.lg,
    ...SHADOWS.small,
  },
  entryIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.primaryLight + '20',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: DIMENSIONS.spacing.md,
  },
  entryInfo: {
    flex: 1,
  },
  entryName: {
    fontSize: DIMENSIONS.fontSize.md,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  entryTime: {
    fontSize: DIMENSIONS.fontSize.sm,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  entryDuration: {
    fontSize: DIMENSIONS.fontSize.sm,
    color: COLORS.primary,
    marginTop: 2,
  },
  exportButton: {
    position: 'absolute',
    bottom: DIMENSIONS.spacing.lg,
    left: DIMENSIONS.spacing.md,
    right: DIMENSIONS.spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.primary,
    padding: DIMENSIONS.spacing.md,
    borderRadius: DIMENSIONS.radius.lg,
    ...SHADOWS.medium,
  },
  exportText: {
    fontSize: DIMENSIONS.fontSize.md,
    fontWeight: '600',
    color: COLORS.white,
    marginLeft: DIMENSIONS.spacing.sm,
  },
});

export default TimelineScreen;