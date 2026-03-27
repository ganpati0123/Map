// Transit Screen for Maps Ultimate Reality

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
import { COLORS, DIMENSIONS, SHADOWS, SAMPLE_TRANSIT_ROUTES } from '../constants';
import { useLocation } from '../hooks';
import { TransitRoute, TransitStation } from '../types';
import { formatRelativeTime } from '../utils/helpers';

interface TransitScreenProps {
  navigation: any;
}

export const TransitScreen: React.FC<TransitScreenProps> = ({ navigation }) => {
  const [selectedRoute, setSelectedRoute] = useState<TransitRoute | null>(null);
  const [activeTab, setActiveTab] = useState<'routes' | 'nearby' | 'schedules'>('routes');
  
  const { location } = useLocation();

  // Sample transit data
  const routes: TransitRoute[] = SAMPLE_TRANSIT_ROUTES;

  // Nearby stations (mock data)
  const nearbyStations = [
    { id: '1', name: 'Powell St Station', lines: ['BART', 'Muni'], distance: '0.2 km', nextArrival: '3 min' },
    { id: '2', name: 'Montgomery St Station', lines: ['BART', 'Muni'], distance: '0.4 km', nextArrival: '5 min' },
    { id: '3', name: 'Embarcadero Station', lines: ['BART', 'Muni', 'F-Line'], distance: '0.6 km', nextArrival: '2 min' },
  ];

  // Render route item
  const renderRouteItem = ({ item }: { item: TransitRoute }) => (
    <TouchableOpacity
      style={[styles.routeItem, selectedRoute?.id === item.id && styles.routeItemSelected]}
      onPress={() => setSelectedRoute(item)}
    >
      <View style={[styles.lineBadge, { backgroundColor: item.lineColor }]}>
        <Text style={styles.lineBadgeText}>{item.lineName.split(' - ')[1] || item.lineName.slice(0, 3)}</Text>
      </View>
      
      <View style={styles.routeInfo}>
        <Text style={styles.routeName}>{item.lineName}</Text>
        <Text style={styles.routeDirection}>To {item.direction}</Text>
        
        <View style={styles.routeStats}>
          <View style={styles.routeStat}>
            <Ionicons name="time" size={14} color={COLORS.textSecondary} />
            <Text style={styles.routeStatText}>{item.duration}</Text>
          </View>
          <View style={styles.routeStat}>
            <Ionicons name="cash" size={14} color={COLORS.textSecondary} />
            <Text style={styles.routeStatText}>{item.fare}</Text>
          </View>
        </View>
      </View>

      <View style={styles.routeArrow}>
        <Ionicons name="chevron-forward" size={24} color={COLORS.textSecondary} />
      </View>
    </TouchableOpacity>
  );

  // Render station item
  const renderStationItem = ({ item }: { item: any }) => (
    <TouchableOpacity style={styles.stationItem}>
      <View style={styles.stationIcon}>
        <Ionicons name="train" size={24} color={COLORS.primary} />
      </View>
      
      <View style={styles.stationInfo}>
        <Text style={styles.stationName}>{item.name}</Text>
        <View style={styles.stationLines}>
          {item.lines.map((line: string, index: number) => (
            <View key={index} style={styles.lineChip}>
              <Text style={styles.lineChipText}>{line}</Text>
            </View>
          ))}
        </View>
        <Text style={styles.stationDistance}>{item.distance}</Text>
      </View>

      <View style={styles.arrivalInfo}>
        <Text style={styles.arrivalLabel}>Next</Text>
        <Text style={styles.arrivalTime}>{item.nextArrival}</Text>
      </View>
    </TouchableOpacity>
  );

  // Render selected route details
  const renderRouteDetails = () => {
    if (!selectedRoute) return null;
    
    return (
      <View style={styles.routeDetails}>
        <View style={styles.routeDetailsHeader}>
          <Text style={styles.routeDetailsTitle}>{selectedRoute.lineName}</Text>
          <TouchableOpacity onPress={() => setSelectedRoute(null)}>
            <Ionicons name="close" size={24} color={COLORS.textPrimary} />
          </TouchableOpacity>
        </View>

        <Text style={styles.routeDetailsDirection}>Direction: {selectedRoute.direction}</Text>

        <Text style={styles.stationsTitle}>Stations</Text>
        {selectedRoute.stations.map((station, index) => (
          <View key={station.id} style={styles.stationRow}>
            <View style={styles.stationDot}>
              {index === 0 && <View style={styles.stationDotInner} />}
            </View>
            <View style={styles.stationRowInfo}>
              <Text style={styles.stationRowName}>{station.name}</Text>
              {station.arrivalTime && (
                <Text style={styles.stationRowTime}>{station.arrivalTime}</Text>
              )}
            </View>
          </View>
        ))}
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Transit</Text>
        <TouchableOpacity>
          <Ionicons name="notifications-outline" size={24} color={COLORS.textPrimary} />
        </TouchableOpacity>
      </View>

      {/* Tabs */}
      <View style={styles.tabsContainer}>
        {['routes', 'nearby', 'schedules'].map((tab) => (
          <TouchableOpacity
            key={tab}
            style={[styles.tab, activeTab === tab && styles.tabActive]}
            onPress={() => setActiveTab(tab as any)}
          >
            <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Content */}
      {activeTab === 'routes' && (
        <FlatList
          data={routes}
          renderItem={renderRouteItem}
          keyExtractor={(item) => item.id}
          ListHeaderComponent={<Text style={styles.sectionTitle}>Routes</Text>}
          contentContainerStyle={styles.listContent}
        />
      )}

      {activeTab === 'nearby' && (
        <FlatList
          data={nearbyStations}
          renderItem={renderStationItem}
          keyExtractor={(item) => item.id}
          ListHeaderComponent={<Text style={styles.sectionTitle}>Nearby Stations</Text>}
          contentContainerStyle={styles.listContent}
        />
      )}

      {activeTab === 'schedules' && (
        <ScrollView contentContainerStyle={styles.schedulesContent}>
          <Text style={styles.sectionTitle}>Schedules</Text>
          
          {/* Sample schedule */}
          {['Weekday', 'Saturday', 'Sunday'].map((day) => (
            <View key={day} style={styles.scheduleCard}>
              <Text style={styles.scheduleDay}>{day}</Text>
              <Text style={styles.scheduleInfo}>First train: 5:00 AM</Text>
              <Text style={styles.scheduleInfo}>Last train: 12:30 AM</Text>
              <Text style={styles.scheduleInfo}>Frequency: Every 15 minutes</Text>
            </View>
          ))}
        </ScrollView>
      )}

      {/* Route Details Modal */}
      {renderRouteDetails()}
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
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  tab: {
    flex: 1,
    paddingVertical: DIMENSIONS.spacing.md,
    alignItems: 'center',
  },
  tabActive: {
    borderBottomWidth: 3,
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
  sectionTitle: {
    fontSize: DIMENSIONS.fontSize.lg,
    fontWeight: '600',
    color: COLORS.textPrimary,
    paddingHorizontal: DIMENSIONS.spacing.lg,
    paddingVertical: DIMENSIONS.spacing.md,
  },
  listContent: {
    paddingHorizontal: DIMENSIONS.spacing.md,
    paddingBottom: DIMENSIONS.spacing.lg,
  },
  routeItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    padding: DIMENSIONS.spacing.md,
    marginBottom: DIMENSIONS.spacing.sm,
    borderRadius: DIMENSIONS.radius.lg,
    ...SHADOWS.small,
  },
  routeItemSelected: {
    borderWidth: 2,
    borderColor: COLORS.primary,
  },
  lineBadge: {
    width: 48,
    height: 48,
    borderRadius: DIMENSIONS.radius.md,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: DIMENSIONS.spacing.md,
  },
  lineBadgeText: {
    fontSize: DIMENSIONS.fontSize.sm,
    fontWeight: '700',
    color: COLORS.white,
  },
  routeInfo: {
    flex: 1,
  },
  routeName: {
    fontSize: DIMENSIONS.fontSize.md,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  routeDirection: {
    fontSize: DIMENSIONS.fontSize.sm,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  routeStats: {
    flexDirection: 'row',
    marginTop: DIMENSIONS.spacing.xs,
  },
  routeStat: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: DIMENSIONS.spacing.md,
  },
  routeStatText: {
    fontSize: DIMENSIONS.fontSize.sm,
    color: COLORS.textSecondary,
    marginLeft: 4,
  },
  routeArrow: {
    padding: DIMENSIONS.spacing.xs,
  },
  stationItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    padding: DIMENSIONS.spacing.md,
    marginBottom: DIMENSIONS.spacing.sm,
    borderRadius: DIMENSIONS.radius.lg,
    ...SHADOWS.small,
  },
  stationIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: COLORS.primaryLight + '20',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: DIMENSIONS.spacing.md,
  },
  stationInfo: {
    flex: 1,
  },
  stationName: {
    fontSize: DIMENSIONS.fontSize.md,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  stationLines: {
    flexDirection: 'row',
    marginTop: 4,
  },
  lineChip: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: DIMENSIONS.spacing.sm,
    paddingVertical: 2,
    borderRadius: 4,
    marginRight: 4,
  },
  lineChipText: {
    fontSize: DIMENSIONS.fontSize.xs,
    color: COLORS.white,
    fontWeight: '600',
  },
  stationDistance: {
    fontSize: DIMENSIONS.fontSize.sm,
    color: COLORS.textSecondary,
    marginTop: 4,
  },
  arrivalInfo: {
    alignItems: 'flex-end',
  },
  arrivalLabel: {
    fontSize: DIMENSIONS.fontSize.xs,
    color: COLORS.textSecondary,
  },
  arrivalTime: {
    fontSize: DIMENSIONS.fontSize.lg,
    fontWeight: '700',
    color: COLORS.primary,
  },
  schedulesContent: {
    padding: DIMENSIONS.spacing.md,
  },
  scheduleCard: {
    backgroundColor: COLORS.white,
    padding: DIMENSIONS.spacing.lg,
    borderRadius: DIMENSIONS.radius.lg,
    marginBottom: DIMENSIONS.spacing.md,
    ...SHADOWS.small,
  },
  scheduleDay: {
    fontSize: DIMENSIONS.fontSize.lg,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: DIMENSIONS.spacing.sm,
  },
  scheduleInfo: {
    fontSize: DIMENSIONS.fontSize.md,
    color: COLORS.textSecondary,
    marginTop: 4,
  },
  routeDetails: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: COLORS.white,
    borderTopLeftRadius: DIMENSIONS.radius.xl,
    borderTopRightRadius: DIMENSIONS.radius.xl,
    padding: DIMENSIONS.spacing.lg,
    ...SHADOWS.large,
  },
  routeDetailsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: DIMENSIONS.spacing.sm,
  },
  routeDetailsTitle: {
    fontSize: DIMENSIONS.fontSize.lg,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  routeDetailsDirection: {
    fontSize: DIMENSIONS.fontSize.md,
    color: COLORS.textSecondary,
    marginBottom: DIMENSIONS.spacing.md,
  },
  stationsTitle: {
    fontSize: DIMENSIONS.fontSize.md,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: DIMENSIONS.spacing.sm,
  },
  stationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: DIMENSIONS.spacing.sm,
  },
  stationDot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: DIMENSIONS.spacing.md,
  },
  stationDotInner: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.primary,
  },
  stationRowInfo: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  stationRowName: {
    fontSize: DIMENSIONS.fontSize.md,
    color: COLORS.textPrimary,
  },
  stationRowTime: {
    fontSize: DIMENSIONS.fontSize.sm,
    color: COLORS.textSecondary,
  },
});

export default TransitScreen;