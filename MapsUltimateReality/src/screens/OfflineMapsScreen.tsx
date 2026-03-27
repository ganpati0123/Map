// Offline Maps Screen for Maps Ultimate Reality

import React, { useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Animated,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, DIMENSIONS, SHADOWS } from '../constants';
import { useMapStore } from '../store';
import { OfflineMap } from '../types';

interface OfflineMapsScreenProps {
  navigation: any;
}

// Sample offline regions
const SAMPLE_OFFLINE_MAPS: OfflineMap[] = [
  {
    id: '1',
    name: 'San Francisco Bay Area',
    region: { latitude: 37.7749, longitude: -122.4194 },
    bounds: {
      northeast: { latitude: 37.85, longitude: -122.35 },
      southwest: { latitude: 37.7, longitude: -122.5 },
    },
    downloadSize: '245 MB',
    downloadStatus: 'downloaded',
    lastUpdated: Date.now() - 86400000 * 2,
  },
  {
    id: '2',
    name: 'Los Angeles Metro',
    region: { latitude: 34.0522, longitude: -118.2437 },
    bounds: {
      northeast: { latitude: 34.15, longitude: -118.1 },
      southwest: { latitude: 33.9, longitude: -118.4 },
    },
    downloadSize: '312 MB',
    downloadStatus: 'downloading',
    downloadProgress: 65,
  },
  {
    id: '3',
    name: 'New York City',
    region: { latitude: 40.7128, longitude: -74.006 },
    bounds: {
      northeast: { latitude: 40.9, longitude: -73.85 },
      southwest: { latitude: 40.5, longitude: -74.2 },
    },
    downloadSize: '428 MB',
    downloadStatus: 'notDownloaded',
  },
  {
    id: '4',
    name: 'Seattle Metro',
    region: { latitude: 47.6062, longitude: -122.3321 },
    bounds: {
      northeast: { latitude: 47.7, longitude: -122.2 },
      southwest: { latitude: 47.5, longitude: -122.45 },
    },
    downloadSize: '198 MB',
    downloadStatus: 'notDownloaded',
  },
];

export const OfflineMapsScreen: React.FC<OfflineMapsScreenProps> = ({ navigation }) => {
  const [selectedRegion, setSelectedRegion] = useState<string | null>(null);
  const { offlineMaps, addOfflineMap, removeOfflineMap, updateOfflineMapProgress } = useMapStore();

  // Use sample data if no saved maps
  const allMaps = offlineMaps.length > 0 ? offlineMaps : SAMPLE_OFFLINE_MAPS;

  // Handle download
  const handleDownload = (map: OfflineMap) => {
    Alert.alert(
      'Download Offline Map',
      `Download ${map.name} (${map.downloadSize})? This will use storage space on your device.`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Download', 
          onPress: () => {
            // Simulate download progress
            let progress = 0;
            const interval = setInterval(() => {
              progress += 10;
              updateOfflineMapProgress(map.id, progress, progress >= 100 ? 'downloaded' : 'downloading');
              if (progress >= 100) clearInterval(interval);
            }, 500);
          }
        },
      ]
    );
  };

  // Handle delete
  const handleDelete = (mapId: string) => {
    Alert.alert(
      'Delete Offline Map',
      'Are you sure you want to delete this offline map?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => removeOfflineMap(mapId) },
      ]
    );
  };

  // Get status icon and color
  const getStatusInfo = (status: string) => {
    switch (status) {
      case 'downloaded':
        return { icon: 'checkmark-circle' as const, color: COLORS.success };
      case 'downloading':
        return { icon: 'cloud-download' as const, color: COLORS.warning };
      case 'error':
        return { icon: 'alert-circle' as const, color: COLORS.error };
      default:
        return { icon: 'cloud-download-outline' as const, color: COLORS.textSecondary };
    }
  };

  // Render map item
  const renderMapItem = ({ item }: { item: OfflineMap }) => {
    const statusInfo = getStatusInfo(item.downloadStatus);
    const isSelected = selectedRegion === item.id;

    return (
      <TouchableOpacity
        style={[styles.mapItem, isSelected && styles.mapItemSelected]}
        onPress={() => setSelectedRegion(item.id === selectedRegion ? null : item.id)}
      >
        <View style={styles.mapIconContainer}>
          <Ionicons name="map" size={28} color={COLORS.primary} />
        </View>

        <View style={styles.mapInfo}>
          <Text style={styles.mapName}>{item.name}</Text>
          <Text style={styles.mapSize}>{item.downloadSize}</Text>

          {item.downloadStatus === 'downloading' && (
            <View style={styles.progressContainer}>
              <View style={styles.progressTrack}>
                <View style={[styles.progressFill, { width: `${item.downloadProgress || 0}%` }]} />
              </View>
              <Text style={styles.progressText}>{item.downloadProgress}%</Text>
            </View>
          )}
        </View>

        <View style={styles.statusContainer}>
          <Ionicons name={statusInfo.icon} size={24} color={statusInfo.color} />
        </View>

        {isSelected && (
          <View style={styles.actionButtons}>
            {item.downloadStatus === 'downloaded' && (
              <>
                <TouchableOpacity 
                  style={styles.actionButton}
                  onPress={() => Alert.alert('Update', 'Checking for updates...')}
                >
                  <Ionicons name="refresh" size={20} color={COLORS.primary} />
                </TouchableOpacity>
                <TouchableOpacity 
                  style={styles.actionButton}
                  onPress={() => handleDelete(item.id)}
                >
                  <Ionicons name="trash" size={20} color={COLORS.error} />
                </TouchableOpacity>
              </>
            )}
            {item.downloadStatus === 'notDownloaded' && (
              <TouchableOpacity 
                style={styles.downloadButton}
                onPress={() => handleDownload(item)}
              >
                <Text style={styles.downloadButtonText}>Download</Text>
              </TouchableOpacity>
            )}
            {item.downloadStatus === 'downloading' && (
              <TouchableOpacity 
                style={styles.cancelButton}
                onPress={() => updateOfflineMapProgress(item.id, 0, 'notDownloaded')}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
            )}
          </View>
        )}
      </TouchableOpacity>
    );
  };

  // Calculate total storage used
  const totalStorage = allMaps
    .filter(m => m.downloadStatus === 'downloaded')
    .reduce((acc, m) => acc + parseInt(m.downloadSize), 0);

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Offline Maps</Text>
        <View style={{ width: 40 }} />
      </View>

      {/* Storage Info */}
      <View style={styles.storageContainer}>
        <View style={styles.storageInfo}>
          <Ionicons name="server" size={24} color={COLORS.primary} />
          <View style={styles.storageText}>
            <Text style={styles.storageLabel}>Storage Used</Text>
            <Text style={styles.storageValue}>{totalStorage} MB</Text>
          </View>
        </View>
        <Text style={styles.storageHint}>
          Download maps to use them offline
        </Text>
      </View>

      {/* Available Regions */}
      <View style={styles.sectionContainer}>
        <Text style={styles.sectionTitle}>Available Regions</Text>
        <FlatList
          data={allMaps}
          renderItem={renderMapItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      </View>

      {/* Feature Info */}
      <View style={styles.featuresContainer}>
        <Text style={styles.featuresTitle}>Offline Map Features</Text>
        {[
          { icon: 'navigate', text: 'Turn-by-turn navigation' },
          { icon: 'search', text: 'Search for places offline' },
          { icon: 'download', text: 'Download for offline use' },
          { icon: 'wifi-off', text: 'Works without internet' },
        ].map((feature, index) => (
          <View key={index} style={styles.featureItem}>
            <Ionicons name={feature.icon as any} size={20} color={COLORS.secondary} />
            <Text style={styles.featureText}>{feature.text}</Text>
          </View>
        ))}
      </View>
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
  storageContainer: {
    backgroundColor: COLORS.white,
    padding: DIMENSIONS.spacing.lg,
    marginHorizontal: DIMENSIONS.spacing.md,
    marginTop: DIMENSIONS.spacing.md,
    borderRadius: DIMENSIONS.radius.lg,
    ...SHADOWS.small,
  },
  storageInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: DIMENSIONS.spacing.sm,
  },
  storageText: {
    marginLeft: DIMENSIONS.spacing.md,
  },
  storageLabel: {
    fontSize: DIMENSIONS.fontSize.sm,
    color: COLORS.textSecondary,
  },
  storageValue: {
    fontSize: DIMENSIONS.fontSize.xl,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  storageHint: {
    fontSize: DIMENSIONS.fontSize.sm,
    color: COLORS.textSecondary,
  },
  sectionContainer: {
    flex: 1,
    paddingTop: DIMENSIONS.spacing.lg,
  },
  sectionTitle: {
    fontSize: DIMENSIONS.fontSize.lg,
    fontWeight: '600',
    color: COLORS.textPrimary,
    paddingHorizontal: DIMENSIONS.spacing.lg,
    marginBottom: DIMENSIONS.spacing.md,
  },
  listContent: {
    paddingHorizontal: DIMENSIONS.spacing.md,
    paddingBottom: DIMENSIONS.spacing.lg,
  },
  mapItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    padding: DIMENSIONS.spacing.md,
    marginBottom: DIMENSIONS.spacing.sm,
    borderRadius: DIMENSIONS.radius.lg,
    ...SHADOWS.small,
  },
  mapItemSelected: {
    borderWidth: 2,
    borderColor: COLORS.primary,
  },
  mapIconContainer: {
    width: 48,
    height: 48,
    borderRadius: DIMENSIONS.radius.md,
    backgroundColor: COLORS.primaryLight + '20',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: DIMENSIONS.spacing.md,
  },
  mapInfo: {
    flex: 1,
  },
  mapName: {
    fontSize: DIMENSIONS.fontSize.md,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  mapSize: {
    fontSize: DIMENSIONS.fontSize.sm,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: DIMENSIONS.spacing.xs,
  },
  progressTrack: {
    flex: 1,
    height: 4,
    backgroundColor: COLORS.border,
    borderRadius: 2,
    marginRight: DIMENSIONS.spacing.sm,
  },
  progressFill: {
    height: '100%',
    backgroundColor: COLORS.primary,
    borderRadius: 2,
  },
  progressText: {
    fontSize: DIMENSIONS.fontSize.xs,
    color: COLORS.textSecondary,
    width: 35,
    textAlign: 'right',
  },
  statusContainer: {
    marginLeft: DIMENSIONS.spacing.sm,
  },
  actionButtons: {
    position: 'absolute',
    right: DIMENSIONS.spacing.md,
    bottom: DIMENSIONS.spacing.sm,
    flexDirection: 'row',
  },
  actionButton: {
    padding: DIMENSIONS.spacing.xs,
    marginLeft: DIMENSIONS.spacing.xs,
  },
  downloadButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: DIMENSIONS.spacing.md,
    paddingVertical: DIMENSIONS.spacing.xs,
    borderRadius: DIMENSIONS.radius.md,
  },
  downloadButtonText: {
    color: COLORS.white,
    fontSize: DIMENSIONS.fontSize.sm,
    fontWeight: '600',
  },
  cancelButton: {
    backgroundColor: COLORS.error + '20',
    paddingHorizontal: DIMENSIONS.spacing.md,
    paddingVertical: DIMENSIONS.spacing.xs,
    borderRadius: DIMENSIONS.radius.md,
  },
  cancelButtonText: {
    color: COLORS.error,
    fontSize: DIMENSIONS.fontSize.sm,
    fontWeight: '600',
  },
  featuresContainer: {
    backgroundColor: COLORS.white,
    padding: DIMENSIONS.spacing.lg,
    margin: DIMENSIONS.spacing.md,
    borderRadius: DIMENSIONS.radius.lg,
    ...SHADOWS.small,
  },
  featuresTitle: {
    fontSize: DIMENSIONS.fontSize.md,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: DIMENSIONS.spacing.md,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: DIMENSIONS.spacing.sm,
  },
  featureText: {
    fontSize: DIMENSIONS.fontSize.md,
    color: COLORS.textSecondary,
    marginLeft: DIMENSIONS.spacing.md,
  },
});

export default OfflineMapsScreen;