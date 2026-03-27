// Trip Planning Screen for Maps Ultimate Reality

import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  FlatList,
  Animated,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, DIMENSIONS, SHADOWS, SAMPLE_PLACES } from '../constants';
import { useLocation } from '../hooks';
import { AITripPlan, TripStop, Coordinates } from '../types';
import { generateId, formatDuration } from '../utils/helpers';

interface TripPlanningScreenProps {
  navigation: any;
  route: any;
}

// Sample trip templates
const TRIP_TEMPLATES = [
  { id: '1', name: 'Day Trip', icon: 'sunny', description: 'Full day adventure' },
  { id: '2', name: 'Weekend Getaway', icon: 'calendar', description: '2-3 days trip' },
  { id: '3', name: 'Road Trip', icon: 'car', description: 'Long distance journey' },
  { id: '4', name: 'City Tour', icon: 'business', description: 'Explore the city' },
];

// Sample stops
const SAMPLE_STOPS: TripStop[] = [
  { id: '1', name: 'Breakfast Spot', coordinates: { latitude: 37.7849, longitude: -122.4094 }, type: 'breakfast', duration: 45, estimatedArrival: '9:00 AM' },
  { id: '2', name: 'Golden Gate Bridge', coordinates: { latitude: 37.8199, longitude: -122.4783 }, type: 'viewpoint', duration: 60, estimatedArrival: '11:00 AM' },
  { id: '3', name: 'Lunch Place', coordinates: { latitude: 37.8080, longitude: -122.4177 }, type: 'lunch', duration: 60, estimatedArrival: '12:30 PM' },
  { id: '4', name: 'Fisherman\'s Wharf', coordinates: { latitude: 37.8080, longitude: -122.4177 }, type: 'attraction', duration: 90, estimatedArrival: '2:00 PM' },
  { id: '5', name: 'Alcatraz Island', coordinates: { latitude: 37.8267, longitude: -122.4230 }, type: 'attraction', duration: 120, estimatedArrival: '4:00 PM' },
];

export const TripPlanningScreen: React.FC<TripPlanningScreenProps> = ({ navigation, route }) => {
  const [tripName, setTripName] = useState('');
  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null);
  const [startLocation, setStartLocation] = useState('');
  const [endLocation, setEndLocation] = useState('');
  const [stops, setStops] = useState<TripStop[]>([]);
  const [isPlanning, setIsPlanning] = useState(false);
  const [activeTab, setActiveTab] = useState<'create' | 'saved' | 'templates'>('create');
  
  const { location } = useLocation();

  // Handle create trip
  const handleCreateTrip = () => {
    if (!tripName || !startLocation || !endLocation) {
      return;
    }
    
    setIsPlanning(true);
    
    // Simulate trip planning
    setTimeout(() => {
      setStops(SAMPLE_STOPS);
      setIsPlanning(false);
    }, 2000);
  };

  // Handle add stop
  const handleAddStop = () => {
    const newStop: TripStop = {
      id: generateId(),
      name: 'New Stop',
      coordinates: { latitude: 37.78, longitude: -122.41 },
      type: 'rest',
      duration: 30,
      estimatedArrival: '3:00 PM',
    };
    setStops([...stops, newStop]);
  };

  // Handle remove stop
  const handleRemoveStop = (stopId: string) => {
    setStops(stops.filter(s => s.id !== stopId));
  };

  // Handle reorder stops
  const handleReorderStops = (fromIndex: number, toIndex: number) => {
    const newStops = [...stops];
    const [removed] = newStops.splice(fromIndex, 1);
    newStops.splice(toIndex, 0, removed);
    setStops(newStops);
  };

  // Calculate total duration
  const calculateTotalDuration = (): string => {
    const totalMinutes = stops.reduce((acc, stop) => acc + stop.duration, 0);
    return formatDuration(totalMinutes * 60);
  };

  // Get stop type icon
  const getStopTypeIcon = (type: string): keyof typeof Ionicons.glyphMap => {
    switch (type) {
      case 'breakfast': return 'cafe';
      case 'lunch': return 'restaurant';
      case 'dinner': return 'wine';
      case 'viewpoint': return 'camera';
      case 'attraction': return 'ticket';
      case 'fuel': return 'local-gas-station';
      case 'rest': return 'bed';
      default: return 'location';
    }
  };

  // Get stop type color
  const getStopTypeColor = (type: string): string => {
    switch (type) {
      case 'breakfast': return COLORS.accent;
      case 'lunch': return COLORS.error;
      case 'dinner': return COLORS.secondary;
      case 'viewpoint': return COLORS.primary;
      case 'attraction': return '#9c27b0';
      case 'fuel': return '#ff9800';
      case 'rest': return '#00bcd4';
      default: return COLORS.primary;
    }
  };

  // Render saved trips
  const renderSavedTripItem = ({ item }: { item: any }) => (
    <TouchableOpacity style={styles.savedTripItem}>
      <View style={styles.savedTripIcon}>
        <Ionicons name="map" size={24} color={COLORS.primary} />
      </View>
      <View style={styles.savedTripInfo}>
        <Text style={styles.savedTripName}>{item.name}</Text>
        <Text style={styles.savedTripDetails}>{item.stops} stops • {item.duration}</Text>
      </View>
      <Ionicons name="chevron-forward" size={20} color={COLORS.textSecondary} />
    </TouchableOpacity>
  );

  // Render template item
  const renderTemplateItem = ({ item }: { item: any }) => (
    <TouchableOpacity 
      style={[styles.templateItem, selectedTemplate === item.id && styles.templateItemSelected]}
      onPress={() => setSelectedTemplate(item.id)}
    >
      <View style={styles.templateIcon}>
        <Ionicons name={item.icon as any} size={28} color={COLORS.primary} />
      </View>
      <Text style={styles.templateName}>{item.name}</Text>
      <Text style={styles.templateDescription}>{item.description}</Text>
    </TouchableOpacity>
  );

  // Render stop item
  const renderStopItem = ({ item, index }: { item: TripStop; index: number }) => (
    <View style={styles.stopItem}>
      <View style={styles.stopNumber}>
        <Text style={styles.stopNumberText}>{index + 1}</Text>
      </View>
      <View style={styles.stopConnector}>
        <View style={[styles.stopDot, { backgroundColor: getStopTypeColor(item.type) }]} />
        <View style={styles.stopLine} />
      </View>
      <View style={styles.stopCard}>
        <View style={[styles.stopTypeBadge, { backgroundColor: getStopTypeColor(item.type) + '20' }]}>
          <Ionicons name={getStopTypeIcon(item.type)} size={14} color={getStopTypeColor(item.type)} />
          <Text style={[styles.stopTypeText, { color: getStopTypeColor(item.type) }]}>{item.type}</Text>
        </View>
        <Text style={styles.stopName}>{item.name}</Text>
        <View style={styles.stopDetails}>
          <View style={styles.stopDetailItem}>
            <Ionicons name="time" size={14} color={COLORS.textSecondary} />
            <Text style={styles.stopDetailText}>{item.duration} min</Text>
          </View>
          <View style={styles.stopDetailItem}>
            <Ionicons name="navigate" size={14} color={COLORS.textSecondary} />
            <Text style={styles.stopDetailText}>{item.estimatedArrival}</Text>
          </View>
        </View>
      </View>
      <TouchableOpacity 
        style={styles.removeStopButton}
        onPress={() => handleRemoveStop(item.id)}
      >
        <Ionicons name="close" size={18} color={COLORS.error} />
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Plan Trip</Text>
        <TouchableOpacity onPress={() => navigation.navigate('AIAssistant')}>
          <Ionicons name="sparkles" size={24} color={COLORS.secondary} />
        </TouchableOpacity>
      </View>

      {/* Tabs */}
      <View style={styles.tabsContainer}>
        {(['create', 'saved', 'templates'] as const).map((tab) => (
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
      {activeTab === 'create' && (
        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {/* Trip Name */}
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Trip Name</Text>
            <View style={styles.inputContainer}>
              <Ionicons name="flag" size={20} color={COLORS.textSecondary} />
              <TextInput
                style={styles.input}
                value={tripName}
                onChangeText={setTripName}
                placeholder="Enter trip name"
                placeholderTextColor={COLORS.textDisabled}
              />
            </View>
          </View>

          {/* Start Location */}
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Start Location</Text>
            <View style={styles.inputContainer}>
              <Ionicons name="location" size={20} color={COLORS.textSecondary} />
              <TextInput
                style={styles.input}
                value={startLocation}
                onChangeText={setStartLocation}
                placeholder="Where does the trip start?"
                placeholderTextColor={COLORS.textDisabled}
              />
            </View>
          </View>

          {/* End Location */}
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Destination</Text>
            <View style={styles.inputContainer}>
              <Ionicons name="flag" size={20} color={COLORS.textSecondary} />
              <TextInput
                style={styles.input}
                value={endLocation}
                onChangeText={setEndLocation}
                placeholder="Where are you going?"
                placeholderTextColor={COLORS.textDisabled}
              />
            </View>
          </View>

          {/* Quick Add Stops */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Quick Add Stops</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {['Breakfast', 'Lunch', 'Dinner', 'Viewpoint', 'Attraction', 'Rest Stop'].map((type) => (
                <TouchableOpacity 
                  key={type} 
                  style={styles.quickAddButton}
                  onPress={() => {
                    const newStop: TripStop = {
                      id: generateId(),
                      name: `${type} Place`,
                      coordinates: { latitude: 37.78, longitude: -122.41 },
                      type: type.toLowerCase() as any,
                      duration: type === 'Attraction' ? 90 : 45,
                      estimatedArrival: '12:00 PM',
                    };
                    setStops([...stops, newStop]);
                  }}
                >
                  <Ionicons name="add" size={20} color={COLORS.primary} />
                  <Text style={styles.quickAddText}>{type}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          {/* Stops List */}
          {stops.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Trip Stops ({stops.length})</Text>
              <Text style={styles.totalDuration}>Total: {calculateTotalDuration()}</Text>
              
              {stops.map((stop, index) => (
                <View key={stop.id}>
                  {renderStopItem({ item: stop, index })}
                </View>
              ))}

              <TouchableOpacity style={styles.addStopButton} onPress={handleAddStop}>
                <Ionicons name="add-circle" size={24} color={COLORS.primary} />
                <Text style={styles.addStopText}>Add another stop</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* Generate with AI Button */}
          <TouchableOpacity 
            style={styles.aiGenerateButton}
            onPress={() => navigation.navigate('AIAssistant')}
          >
            <Ionicons name="sparkles" size={24} color={COLORS.white} />
            <Text style={styles.aiGenerateText}>Generate with AI</Text>
          </TouchableOpacity>

          {/* Create Trip Button */}
          <TouchableOpacity 
            style={[styles.createButton, (!tripName || !startLocation || !endLocation) && styles.createButtonDisabled]}
            onPress={handleCreateTrip}
            disabled={!tripName || !startLocation || !endLocation}
          >
            <Text style={styles.createButtonText}>
              {isPlanning ? 'Planning...' : 'Create Trip'}
            </Text>
          </TouchableOpacity>
        </ScrollView>
      )}

      {activeTab === 'saved' && (
        <FlatList
          data={[
            { id: '1', name: 'SF Bay Area Day Trip', stops: 5, duration: '8 hours' },
            { id: '2', name: 'Napa Valley Weekend', stops: 8, duration: '2 days' },
            { id: '3', name: 'Coastal Drive', stops: 6, duration: '6 hours' },
          ]}
          renderItem={renderSavedTripItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
        />
      )}

      {activeTab === 'templates' && (
        <FlatList
          data={TRIP_TEMPLATES}
          renderItem={renderTemplateItem}
          keyExtractor={(item) => item.id}
          numColumns={2}
          contentContainerStyle={styles.listContent}
        />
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
  inputGroup: {
    marginBottom: DIMENSIONS.spacing.lg,
  },
  inputLabel: {
    fontSize: DIMENSIONS.fontSize.sm,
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
  section: {
    marginBottom: DIMENSIONS.spacing.lg,
  },
  sectionTitle: {
    fontSize: DIMENSIONS.fontSize.lg,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: DIMENSIONS.spacing.md,
  },
  totalDuration: {
    fontSize: DIMENSIONS.fontSize.sm,
    color: COLORS.textSecondary,
    marginBottom: DIMENSIONS.spacing.sm,
  },
  quickAddButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    paddingHorizontal: DIMENSIONS.spacing.md,
    paddingVertical: DIMENSIONS.spacing.sm,
    borderRadius: DIMENSIONS.radius.full,
    marginRight: DIMENSIONS.spacing.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  quickAddText: {
    fontSize: DIMENSIONS.fontSize.sm,
    color: COLORS.primary,
    marginLeft: 4,
  },
  stopItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: DIMENSIONS.spacing.sm,
  },
  stopNumber: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  stopNumberText: {
    fontSize: DIMENSIONS.fontSize.sm,
    fontWeight: '600',
    color: COLORS.white,
  },
  stopConnector: {
    width: 20,
    alignItems: 'center',
    marginHorizontal: DIMENSIONS.spacing.xs,
  },
  stopDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  stopLine: {
    width: 2,
    flex: 1,
    backgroundColor: COLORS.border,
    marginTop: 4,
  },
  stopCard: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderRadius: DIMENSIONS.radius.lg,
    padding: DIMENSIONS.spacing.md,
    ...SHADOWS.small,
  },
  stopTypeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: DIMENSIONS.spacing.sm,
    paddingVertical: 2,
    borderRadius: 4,
    marginBottom: DIMENSIONS.spacing.xs,
  },
  stopTypeText: {
    fontSize: DIMENSIONS.fontSize.xs,
    fontWeight: '600',
    marginLeft: 4,
    textTransform: 'capitalize',
  },
  stopName: {
    fontSize: DIMENSIONS.fontSize.md,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  stopDetails: {
    flexDirection: 'row',
    marginTop: DIMENSIONS.spacing.xs,
  },
  stopDetailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: DIMENSIONS.spacing.md,
  },
  stopDetailText: {
    fontSize: DIMENSIONS.fontSize.sm,
    color: COLORS.textSecondary,
    marginLeft: 4,
  },
  removeStopButton: {
    padding: DIMENSIONS.spacing.xs,
  },
  addStopButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: DIMENSIONS.spacing.md,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: COLORS.primary,
    borderRadius: DIMENSIONS.radius.lg,
  },
  addStopText: {
    fontSize: DIMENSIONS.fontSize.md,
    color: COLORS.primary,
    marginLeft: DIMENSIONS.spacing.sm,
    fontWeight: '600',
  },
  aiGenerateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.secondary,
    padding: DIMENSIONS.spacing.md,
    borderRadius: DIMENSIONS.radius.lg,
    marginTop: DIMENSIONS.spacing.lg,
    ...SHADOWS.medium,
  },
  aiGenerateText: {
    fontSize: DIMENSIONS.fontSize.md,
    fontWeight: '600',
    color: COLORS.white,
    marginLeft: DIMENSIONS.spacing.sm,
  },
  createButton: {
    backgroundColor: COLORS.primary,
    padding: DIMENSIONS.spacing.lg,
    borderRadius: DIMENSIONS.radius.lg,
    alignItems: 'center',
    marginTop: DIMENSIONS.spacing.md,
    marginBottom: DIMENSIONS.spacing.xl,
    ...SHADOWS.medium,
  },
  createButtonDisabled: {
    backgroundColor: COLORS.textDisabled,
  },
  createButtonText: {
    fontSize: DIMENSIONS.fontSize.lg,
    fontWeight: '600',
    color: COLORS.white,
  },
  listContent: {
    padding: DIMENSIONS.spacing.md,
  },
  savedTripItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    padding: DIMENSIONS.spacing.md,
    marginBottom: DIMENSIONS.spacing.sm,
    borderRadius: DIMENSIONS.radius.lg,
    ...SHADOWS.small,
  },
  savedTripIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: COLORS.primaryLight + '20',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: DIMENSIONS.spacing.md,
  },
  savedTripInfo: {
    flex: 1,
  },
  savedTripName: {
    fontSize: DIMENSIONS.fontSize.md,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  savedTripDetails: {
    fontSize: DIMENSIONS.fontSize.sm,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  templateItem: {
    flex: 1,
    backgroundColor: COLORS.white,
    padding: DIMENSIONS.spacing.lg,
    margin: DIMENSIONS.spacing.xs,
    borderRadius: DIMENSIONS.radius.lg,
    alignItems: 'center',
    ...SHADOWS.small,
  },
  templateItemSelected: {
    borderWidth: 2,
    borderColor: COLORS.primary,
  },
  templateIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: COLORS.primaryLight + '20',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: DIMENSIONS.spacing.sm,
  },
  templateName: {
    fontSize: DIMENSIONS.fontSize.md,
    fontWeight: '600',
    color: COLORS.textPrimary,
    textAlign: 'center',
  },
  templateDescription: {
    fontSize: DIMENSIONS.fontSize.sm,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: 4,
  },
});

export default TripPlanningScreen;