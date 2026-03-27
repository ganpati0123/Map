// Location Sharing Screen for Maps Ultimate Reality

import React, { useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, DIMENSIONS, SHADOWS, SAMPLE_FRIENDS } from '../constants';
import { useMapStore } from '../store';
import { FriendLocation } from '../types';
import { formatRelativeTime, getInitials } from '../utils/helpers';

interface LocationSharingScreenProps {
  navigation: any;
}

export const LocationSharingScreen: React.FC<LocationSharingScreenProps> = ({ navigation }) => {
  const [activeTab, setActiveTab] = useState<'friends' | 'sharing'>('friends');
  const [isSharingEnabled, setIsSharingEnabled] = useState(true);
  
  const { friendsLocations, addFriend, removeFriend } = useMapStore();

  // Use sample data if no friends
  const allFriends = friendsLocations.length > 0 ? friendsLocations : SAMPLE_FRIENDS;

  // Handle toggle sharing
  const handleToggleSharing = () => {
    setIsSharingEnabled(!isSharingEnabled);
  };

  // Handle share location
  const handleShareLocation = (friendId: string) => {
    // Would implement location sharing functionality
  };

  // Render friend item
  const renderFriendItem = ({ item }: { item: FriendLocation }) => (
    <View style={styles.friendItem}>
      <View style={styles.friendAvatar}>
        {item.avatar ? (
          <Image source={{ uri: item.avatar }} style={styles.avatarImage} />
        ) : (
          <Text style={styles.avatarText}>{getInitials(item.name)}</Text>
        )}
        {item.isSharing && <View style={styles.onlineIndicator} />}
      </View>

      <View style={styles.friendInfo}>
        <Text style={styles.friendName}>{item.name}</Text>
        <Text style={styles.lastUpdated}>
          Last updated: {formatRelativeTime(item.lastUpdated)}
        </Text>
        {item.isSharing && (
          <View style={styles.locationBadge}>
            <Ionicons name="location" size={12} color={COLORS.primary} />
            <Text style={styles.locationText}>Sharing location</Text>
          </View>
        )}
      </View>

      <View style={styles.friendActions}>
        <TouchableOpacity 
          style={styles.actionButton}
          onPress={() => handleShareLocation(item.id)}
        >
          <Ionicons name="share-social" size={20} color={COLORS.primary} />
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionButton}>
          <Ionicons name="chatbubble" size={20} color={COLORS.primary} />
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Location Sharing</Text>
        <TouchableOpacity>
          <Ionicons name="settings-outline" size={24} color={COLORS.textPrimary} />
        </TouchableOpacity>
      </View>

      {/* Sharing Toggle */}
      <View style={styles.sharingToggle}>
        <View style={styles.sharingInfo}>
          <Ionicons name="location" size={24} color={isSharingEnabled ? COLORS.success : COLORS.textSecondary} />
          <View style={styles.sharingText}>
            <Text style={styles.sharingTitle}>Share Your Location</Text>
            <Text style={styles.sharingSubtitle}>
              {isSharingEnabled ? 'Your location is visible to friends' : 'Location sharing is off'}
            </Text>
          </View>
        </View>
        <TouchableOpacity 
          style={[styles.toggleButton, isSharingEnabled && styles.toggleButtonActive]}
          onPress={handleToggleSharing}
        >
          <View style={[styles.toggleKnob, isSharingEnabled && styles.toggleKnobActive]} />
        </TouchableOpacity>
      </View>

      {/* Tabs */}
      <View style={styles.tabsContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'friends' && styles.tabActive]}
          onPress={() => setActiveTab('friends')}
        >
          <Text style={[styles.tabText, activeTab === 'friends' && styles.tabTextActive]}>
            Friends
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'sharing' && styles.tabActive]}
          onPress={() => setActiveTab('sharing')}
        >
          <Text style={[styles.tabText, activeTab === 'sharing' && styles.tabTextActive]}>
            Currently Sharing
          </Text>
        </TouchableOpacity>
      </View>

      {/* Content */}
      {activeTab === 'friends' && (
        <FlatList
          data={allFriends}
          renderItem={renderFriendItem}
          keyExtractor={(item) => item.id}
          ListHeaderComponent={
            <Text style={styles.sectionTitle}>
              Friends ({allFriends.length})
            </Text>
          }
          contentContainerStyle={styles.listContent}
        />
      )}

      {activeTab === 'sharing' && (
        <View style={styles.sharingList}>
          {allFriends.filter(f => f.isSharing).map((friend) => (
            <View key={friend.id} style={styles.sharingItem}>
              <View style={styles.sharingFriendInfo}>
                <View style={styles.miniAvatar}>
                  <Text style={styles.miniAvatarText}>{getInitials(friend.name)}</Text>
                </View>
                <Text style={styles.sharingFriendName}>{friend.name}</Text>
              </View>
              <Text style={styles.sharingTime}>
                Since {formatRelativeTime(friend.lastUpdated)}
              </Text>
            </View>
          ))}
          {allFriends.filter(f => f.isSharing).length === 0 && (
            <View style={styles.emptyState}>
              <Ionicons name="people-outline" size={64} color={COLORS.textDisabled} />
              <Text style={styles.emptyTitle}>No one sharing</Text>
              <Text style={styles.emptyText}>
                Enable location sharing to see friends' locations
              </Text>
            </View>
          )}
        </View>
      )}

      {/* Add Friend Button */}
      <TouchableOpacity style={styles.addButton}>
        <Ionicons name="person-add" size={24} color={COLORS.white} />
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
  sharingToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.white,
    padding: DIMENSIONS.spacing.lg,
    marginHorizontal: DIMENSIONS.spacing.md,
    marginTop: DIMENSIONS.spacing.md,
    borderRadius: DIMENSIONS.radius.lg,
    ...SHADOWS.small,
  },
  sharingInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  sharingText: {
    marginLeft: DIMENSIONS.spacing.md,
  },
  sharingTitle: {
    fontSize: DIMENSIONS.fontSize.md,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  sharingSubtitle: {
    fontSize: DIMENSIONS.fontSize.sm,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  toggleButton: {
    width: 50,
    height: 28,
    borderRadius: 14,
    backgroundColor: COLORS.border,
    padding: 2,
  },
  toggleButtonActive: {
    backgroundColor: COLORS.success,
  },
  toggleKnob: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: COLORS.white,
  },
  toggleKnobActive: {
    transform: [{ translateX: 22 }],
  },
  tabsContainer: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    marginTop: DIMENSIONS.spacing.md,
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
  sectionTitle: {
    fontSize: DIMENSIONS.fontSize.lg,
    fontWeight: '600',
    color: COLORS.textPrimary,
    paddingHorizontal: DIMENSIONS.spacing.lg,
    paddingVertical: DIMENSIONS.spacing.md,
  },
  listContent: {
    paddingHorizontal: DIMENSIONS.spacing.md,
    paddingBottom: 100,
  },
  friendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    padding: DIMENSIONS.spacing.md,
    marginBottom: DIMENSIONS.spacing.sm,
    borderRadius: DIMENSIONS.radius.lg,
    ...SHADOWS.small,
  },
  friendAvatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: DIMENSIONS.spacing.md,
    position: 'relative',
  },
  avatarImage: {
    width: 56,
    height: 56,
    borderRadius: 28,
  },
  avatarText: {
    fontSize: DIMENSIONS.fontSize.lg,
    fontWeight: '600',
    color: COLORS.white,
  },
  onlineIndicator: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: COLORS.success,
    borderWidth: 2,
    borderColor: COLORS.white,
  },
  friendInfo: {
    flex: 1,
  },
  friendName: {
    fontSize: DIMENSIONS.fontSize.md,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  lastUpdated: {
    fontSize: DIMENSIONS.fontSize.sm,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  locationBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
    backgroundColor: COLORS.primaryLight + '20',
    paddingHorizontal: DIMENSIONS.spacing.sm,
    paddingVertical: 2,
    borderRadius: 4,
    alignSelf: 'flex-start',
  },
  locationText: {
    fontSize: DIMENSIONS.fontSize.xs,
    color: COLORS.primary,
    marginLeft: 4,
  },
  friendActions: {
    flexDirection: 'row',
  },
  actionButton: {
    padding: DIMENSIONS.spacing.sm,
    marginLeft: DIMENSIONS.spacing.xs,
  },
  sharingList: {
    padding: DIMENSIONS.spacing.md,
  },
  sharingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    padding: DIMENSIONS.spacing.md,
    marginBottom: DIMENSIONS.spacing.sm,
    borderRadius: DIMENSIONS.radius.lg,
    ...SHADOWS.small,
  },
  sharingFriendInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  miniAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: DIMENSIONS.spacing.sm,
  },
  miniAvatarText: {
    fontSize: DIMENSIONS.fontSize.md,
    fontWeight: '600',
    color: COLORS.white,
  },
  sharingFriendName: {
    fontSize: DIMENSIONS.fontSize.md,
    color: COLORS.textPrimary,
    fontWeight: '500',
  },
  sharingTime: {
    fontSize: DIMENSIONS.fontSize.sm,
    color: COLORS.textSecondary,
  },
  emptyState: {
    alignItems: 'center',
    padding: DIMENSIONS.spacing.xxl,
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

export default LocationSharingScreen;