// Settings Screen for Maps Ultimate Reality

import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Switch,
  Alert,
  Linking,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, DIMENSIONS, SHADOWS } from '../constants';
import { useMapStore } from '../store';

interface SettingsScreenProps {
  navigation: any;
}

export const SettingsScreen: React.FC<SettingsScreenProps> = ({ navigation }) => {
  const { preferences, updatePreferences } = useMapStore();

  // Settings state
  const [settings, setSettings] = useState({
    voiceGuidance: true,
    trafficUpdates: true,
    locationHistory: true,
    darkMode: false,
    notifications: true,
    offlineMapsAutoUpdate: true,
    metricUnits: true,
    gestureNavigation: true,
    hapticFeedback: true,
  });

  // Update setting
  const updateSetting = (key: string, value: boolean) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
  };

  // Handle privacy policy
  const handlePrivacyPolicy = () => {
    Linking.openURL('https://example.com/privacy');
  };

  // Handle terms of service
  const handleTermsOfService = () => {
    Linking.openURL('https://example.com/terms');
  };

  // Handle about
  const handleAbout = () => {
    Alert.alert(
      'Maps Ultimate Reality',
      'Version 1.0.0\n\n© 2024 Maps Ultimate Reality\nAll rights reserved.',
      [{ text: 'OK' }]
    );
  };

  // Render setting item
  const renderSettingItem = (
    title: string,
    subtitle: string,
    icon: keyof typeof Ionicons.glyphMap,
    value: boolean,
    onToggle: () => void
  ) => (
    <View style={styles.settingItem}>
      <View style={styles.settingIcon}>
        <Ionicons name={icon} size={22} color={COLORS.primary} />
      </View>
      <View style={styles.settingInfo}>
        <Text style={styles.settingTitle}>{title}</Text>
        <Text style={styles.settingSubtitle}>{subtitle}</Text>
      </View>
      <Switch
        value={value}
        onValueChange={onToggle}
        trackColor={{ false: COLORS.border, true: COLORS.primaryLight }}
        thumbColor={value ? COLORS.primary : COLORS.white}
      />
    </View>
  );

  // Render action item
  const renderActionItem = (
    title: string,
    subtitle: string,
    icon: keyof typeof Ionicons.glyphMap,
    onPress: () => void,
    showArrow: boolean = true
  ) => (
    <TouchableOpacity style={styles.actionItem} onPress={onPress}>
      <View style={styles.settingIcon}>
        <Ionicons name={icon} size={22} color={COLORS.primary} />
      </View>
      <View style={styles.settingInfo}>
        <Text style={styles.settingTitle}>{title}</Text>
        <Text style={styles.settingSubtitle}>{subtitle}</Text>
      </View>
      {showArrow && (
        <Ionicons name="chevron-forward" size={20} color={COLORS.textSecondary} />
      )}
    </TouchableOpacity>
  );

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Settings</Text>
        <View style={{ width: 40 }} />
      </View>

      {/* Navigation Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Navigation</Text>
        
        {renderSettingItem(
          'Voice Guidance',
          'Announce directions while navigating',
          'volume-high',
          settings.voiceGuidance,
          () => updateSetting('voiceGuidance', !settings.voiceGuidance)
        )}
        
        {renderSettingItem(
          'Traffic Updates',
          'Show real-time traffic information',
          'car-sport',
          settings.trafficUpdates,
          () => updateSetting('trafficUpdates', !settings.trafficUpdates)
        )}
        
        {renderSettingItem(
          'Gesture Navigation',
          'Use gestures for map interaction',
          'hand-left',
          settings.gestureNavigation,
          () => updateSetting('gestureNavigation', !settings.gestureNavigation)
        )}
      </View>

      {/* Display Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Display</Text>
        
        {renderSettingItem(
          'Dark Mode',
          'Use dark theme throughout the app',
          'moon',
          settings.darkMode,
          () => updateSetting('darkMode', !settings.darkMode)
        )}
        
        {renderSettingItem(
          'Haptic Feedback',
          'Vibrate for interactions',
          'phone-portrait',
          settings.hapticFeedback,
          () => updateSetting('hapticFeedback', !settings.hapticFeedback)
        )}
        
        {renderSettingItem(
          'Metric Units',
          'Use kilometers instead of miles',
          'speedometer',
          settings.metricUnits,
          () => updateSetting('metricUnits', !settings.metricUnits)
        )}
      </View>

      {/* Privacy Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Privacy & Data</Text>
        
        {renderSettingItem(
          'Location History',
          'Save your location history',
          'time',
          settings.locationHistory,
          () => updateSetting('locationHistory', !settings.locationHistory)
        )}
        
        {renderSettingItem(
          'Notifications',
          'Receive push notifications',
          'notifications',
          settings.notifications,
          () => updateSetting('notifications', !settings.notifications)
        )}
        
        {renderSettingItem(
          'Auto-Update Offline Maps',
          'Automatically update downloaded maps',
          'cloud-download',
          settings.offlineMapsAutoUpdate,
          () => updateSetting('offlineMapsAutoUpdate', !settings.offlineMapsAutoUpdate)
        )}
      </View>

      {/* Account Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Account</Text>
        
        {renderActionItem(
          'Google Account',
          'Sign in with Google',
          'logo-google',
          () => Alert.alert('Google Sign-In', 'This would open Google sign-in flow'),
          false
        )}
        
        {renderActionItem(
          'Saved Places',
          'Manage your saved locations',
          'bookmark',
          () => navigation.navigate('SavedPlaces')
        )}
        
        {renderActionItem(
          'Contribution History',
          'View your contributions',
          'people',
          () => Alert.alert('Contributions', 'View your contributed places and reviews')
        )}
      </View>

      {/* Advanced Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Advanced</Text>
        
        {renderActionItem(
          'Developer Options',
          'Debug and testing features',
          'code-slash',
          () => Alert.alert('Developer Options', 'Developer settings would appear here')
        )}
        
        {renderActionItem(
          'Clear Cache',
          'Free up storage space',
          'trash',
          () => Alert.alert('Clear Cache', 'Are you sure you want to clear the cache?', [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Clear', onPress: () => Alert.alert('Cache Cleared') },
          ])
        )}
        
        {renderActionItem(
          'Reset Settings',
          'Reset all settings to default',
          'refresh',
          () => Alert.alert('Reset Settings', 'This will reset all settings to default values.', [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Reset', style: 'destructive', onPress: () => {} },
          ])
        )}
      </View>

      {/* Legal Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Legal</Text>
        
        {renderActionItem(
          'Privacy Policy',
          'Read our privacy policy',
          'shield-checkmark',
          handlePrivacyPolicy
        )}
        
        {renderActionItem(
          'Terms of Service',
          'Read our terms of service',
          'document-text',
          handleTermsOfService
        )}
        
        {renderActionItem(
          'About',
          'App version and information',
          'information-circle',
          handleAbout
        )}
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        <Text style={styles.footerText}>Maps Ultimate Reality v1.0.0</Text>
        <Text style={styles.footerCopyright}>© 2024 All rights reserved</Text>
      </View>
    </ScrollView>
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
  section: {
    marginTop: DIMENSIONS.spacing.lg,
    paddingHorizontal: DIMENSIONS.spacing.md,
  },
  sectionTitle: {
    fontSize: DIMENSIONS.fontSize.sm,
    fontWeight: '600',
    color: COLORS.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: DIMENSIONS.spacing.sm,
    marginLeft: DIMENSIONS.spacing.sm,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    padding: DIMENSIONS.spacing.md,
    marginBottom: DIMENSIONS.spacing.xs,
    borderRadius: DIMENSIONS.radius.lg,
    ...SHADOWS.small,
  },
  actionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    padding: DIMENSIONS.spacing.md,
    marginBottom: DIMENSIONS.spacing.xs,
    borderRadius: DIMENSIONS.radius.lg,
    ...SHADOWS.small,
  },
  settingIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.primaryLight + '20',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: DIMENSIONS.spacing.md,
  },
  settingInfo: {
    flex: 1,
  },
  settingTitle: {
    fontSize: DIMENSIONS.fontSize.md,
    fontWeight: '500',
    color: COLORS.textPrimary,
  },
  settingSubtitle: {
    fontSize: DIMENSIONS.fontSize.sm,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  footer: {
    alignItems: 'center',
    padding: DIMENSIONS.spacing.xl,
    marginTop: DIMENSIONS.spacing.lg,
  },
  footerText: {
    fontSize: DIMENSIONS.fontSize.sm,
    color: COLORS.textSecondary,
  },
  footerCopyright: {
    fontSize: DIMENSIONS.fontSize.xs,
    color: COLORS.textDisabled,
    marginTop: 4,
  },
});

export default SettingsScreen;