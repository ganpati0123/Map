// AI Assistant Screen for Maps Ultimate Reality

import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, DIMENSIONS, SHADOWS, SAMPLE_PLACES, SAMPLE_PARKING_SPOTS } from '../constants';
import { useLocation } from '../hooks';
import { useMapStore } from '../store';
import { ChatMessage } from '../types';
import { generateId, formatRelativeTime } from '../utils/helpers';

interface AIResponse {
  text: string;
  type: 'text' | 'places' | 'navigation' | 'parking' | 'route_plan' | 'transit';
  data?: any[];
  steps?: string[];
}

const SAMPLE_RESPONSES: AIResponse[] = [
  {
    text: "I found 5 great coffee shops near you that are open now with good ratings!",
    type: 'places',
    data: SAMPLE_PLACES.filter(p => p.category === 'cafe' || p.name.toLowerCase().includes('coffee')),
  },
  {
    text: "Here are some restaurants with parking available nearby:",
    type: 'places',
    data: SAMPLE_PLACES.filter(p => p.category === 'restaurant'),
  },
  {
    text: "I found several parking options nearby. The closest one has available spots.",
    type: 'parking',
    data: SAMPLE_PARKING_SPOTS,
  },
  {
    text: "Here's your optimized route to the destination with real-time traffic updates.",
    type: 'navigation',
    steps: [
      "Head north on Market Street",
      "Turn right onto 5th Street",
      "Continue for 2.5 km",
      "Turn left onto Mission Street",
      "Destination will be on your right",
    ],
  },
  {
    text: "I've planned a complete day trip from San Francisco to Napa Valley with stops at vineyards and scenic viewpoints.",
    type: 'route_plan',
  },
  {
    text: "Here's the best public transit route to your destination with real-time arrivals.",
    type: 'transit',
  },
];

export const AIAssistantScreen: React.FC<any> = ({ navigation }) => {
  const [inputText, setInputText] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const flatListRef = useRef<FlatList>(null);
  
  const { location } = useLocation();
  const { chatHistory, addChatMessage, clearChatHistory } = useMapStore();

  // Sample initial messages
  const initialMessages: ChatMessage[] = [
    {
      id: '1',
      role: 'assistant',
      content: "👋 Hi! I'm your Maps AI Assistant. I can help you with:\n\n🗺️ **Navigation** - Get directions and real-time traffic updates\n☕ **Places** - Find restaurants, cafes, shops, and more\n🅿️ **Parking** - Find available parking spots nearby\n🚇 **Transit** - Get public transit routes and schedules\n🏖️ **Trip Planning** - Plan multi-stop day trips and adventures\n\nJust ask me anything like:\n• \"Find coffee shops near me\"\n• \"What's the best route to downtown?\"\n• \"Where can I park nearby?\"\n• \"Plan a day trip to the beach\"",
      timestamp: Date.now(),
    },
  ];

  // Combined messages
  const allMessages = chatHistory.length > 0 ? chatHistory : initialMessages;

  // Handle send
  const handleSend = async () => {
    if (!inputText.trim() || isProcessing) return;

    const userMessage: ChatMessage = {
      id: generateId(),
      role: 'user',
      content: inputText.trim(),
      timestamp: Date.now(),
    };

    addChatMessage(userMessage);
    setInputText('');
    setIsProcessing(true);

    // Simulate AI processing
    setTimeout(() => {
      // Randomly select a response type based on query
      const response = generateAIResponse(inputText);
      
      const aiMessage: ChatMessage = {
        id: generateId(),
        role: 'assistant',
        content: response.text,
        timestamp: Date.now(),
        sources: response.data?.map((d: any) => d.name),
      };

      addChatMessage(aiMessage);
      setIsProcessing(false);
    }, 1500);
  };

  // Generate AI response based on query
  const generateAIResponse = (query: string): AIResponse => {
    const lowercaseQuery = query.toLowerCase();
    
    // Check query type
    if (lowercaseQuery.includes('coffee') || lowercaseQuery.includes('cafe') || lowercaseQuery.includes('restaurant')) {
      return SAMPLE_RESPONSES[0];
    } else if (lowercaseQuery.includes('parking') || lowercaseQuery.includes('park')) {
      return SAMPLE_RESPONSES[2];
    } else if (lowercaseQuery.includes('route') || lowercaseQuery.includes('direction') || lowercaseQuery.includes('navigate')) {
      return SAMPLE_RESPONSES[3];
    } else if (lowercaseQuery.includes('trip') || lowercaseQuery.includes('plan') || lowercaseQuery.includes('day')) {
      return SAMPLE_RESPONSES[4];
    } else if (lowercaseQuery.includes('transit') || lowercaseQuery.includes('bus') || lowercaseQuery.includes('train')) {
      return SAMPLE_RESPONSES[5];
    } else {
      // Default response
      return {
        text: `I understand you're asking about "${query}". Based on your current location in San Francisco, I can help you find the best options nearby. Here are some places you might be interested in:`,
        type: 'places',
        data: SAMPLE_PLACES.slice(0, 5),
      };
    }
  };

  // Handle suggestion press
  const handleSuggestionPress = (suggestion: string) => {
    setInputText(suggestion);
    // Auto send after short delay
    setTimeout(() => {
      handleSend();
    }, 300);
  };

  // Suggestions for quick actions
  const suggestions = [
    "Find coffee near me",
    "Best route to downtown",
    "Find parking",
    "Plan day trip",
    "Transit to airport",
    " restaurants open now",
  ];

  // Render message bubble
  const renderMessage = ({ item }: { item: ChatMessage }) => {
    const isUser = item.role === 'user';
    
    return (
      <View style={[styles.messageBubble, isUser ? styles.userBubble : styles.aiBubble]}>
        {!isUser && (
          <View style={styles.aiAvatar}>
            <Ionicons name="sparkles" size={20} color={COLORS.white} />
          </View>
        )}
        <View style={[styles.messageContent, isUser && styles.userMessageContent]}>
          <Text style={[styles.messageText, isUser && styles.userMessageText]}>
            {item.content}
          </Text>
          {item.sources && item.sources.length > 0 && (
            <View style={styles.sourcesContainer}>
              <Text style={styles.sourcesLabel}>Sources:</Text>
              {item.sources.map((source, index) => (
                <Text key={index} style={styles.sourceText}>{source}</Text>
              ))}
            </View>
          )}
          <Text style={styles.timestamp}>
            {formatRelativeTime(item.timestamp)}
          </Text>
        </View>
      </View>
    );
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={100}
    >
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <View style={styles.headerTitle}>
          <Ionicons name="sparkles" size={24} color={COLORS.secondary} />
          <Text style={styles.headerTitleText}>Maps AI Assistant</Text>
        </View>
        <TouchableOpacity onPress={clearChatHistory} style={styles.clearButton}>
          <Ionicons name="trash-outline" size={22} color={COLORS.textSecondary} />
        </TouchableOpacity>
      </View>

      {/* Messages List */}
      <FlatList
        ref={flatListRef}
        data={allMessages}
        renderItem={renderMessage}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.messagesList}
        showsVerticalScrollIndicator={false}
        onContentSizeChange={() => flatListRef.current?.scrollToEnd()}
      />

      {/* Suggestions */}
      {allMessages.length <= 1 && (
        <View style={styles.suggestionsContainer}>
          <Text style={styles.suggestionsTitle}>Try asking:</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {suggestions.map((suggestion, index) => (
              <TouchableOpacity
                key={index}
                style={styles.suggestionChip}
                onPress={() => handleSuggestionPress(suggestion)}
              >
                <Text style={styles.suggestionText}>{suggestion}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      )}

      {/* Input Area */}
      <View style={styles.inputContainer}>
        <View style={styles.inputWrapper}>
          <TextInput
            style={styles.input}
            value={inputText}
            onChangeText={setInputText}
            placeholder="Ask me anything about places, routes, parking..."
            placeholderTextColor={COLORS.textDisabled}
            multiline
            maxLength={500}
            editable={!isProcessing}
          />
          {inputText.length > 0 && (
            <TouchableOpacity 
              style={styles.clearInputButton}
              onPress={() => setInputText('')}
            >
              <Ionicons name="close-circle" size={20} color={COLORS.textSecondary} />
            </TouchableOpacity>
          )}
        </View>
        
        <TouchableOpacity
          style={[
            styles.sendButton,
            (!inputText.trim() || isProcessing) && styles.sendButtonDisabled,
          ]}
          onPress={handleSend}
          disabled={!inputText.trim() || isProcessing}
        >
          {isProcessing ? (
            <Ionicons name="hourglass" size={20} color={COLORS.white} />
          ) : (
            <Ionicons name="send" size={20} color={COLORS.white} />
          )}
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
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
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerTitleText: {
    fontSize: DIMENSIONS.fontSize.lg,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginLeft: DIMENSIONS.spacing.sm,
  },
  clearButton: {
    padding: DIMENSIONS.spacing.xs,
  },
  messagesList: {
    padding: DIMENSIONS.spacing.md,
    paddingBottom: DIMENSIONS.spacing.xl,
  },
  messageBubble: {
    flexDirection: 'row',
    marginBottom: DIMENSIONS.spacing.md,
    maxWidth: '85%',
  },
  userBubble: {
    alignSelf: 'flex-end',
    flexDirection: 'row-reverse',
  },
  aiBubble: {
    alignSelf: 'flex-start',
  },
  aiAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.secondary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: DIMENSIONS.spacing.sm,
  },
  messageContent: {
    backgroundColor: COLORS.white,
    padding: DIMENSIONS.spacing.md,
    borderRadius: DIMENSIONS.radius.lg,
    ...SHADOWS.small,
  },
  userMessageContent: {
    backgroundColor: COLORS.primary,
  },
  messageText: {
    fontSize: DIMENSIONS.fontSize.md,
    color: COLORS.textPrimary,
    lineHeight: 22,
  },
  userMessageText: {
    color: COLORS.white,
  },
  sourcesContainer: {
    marginTop: DIMENSIONS.spacing.sm,
    paddingTop: DIMENSIONS.spacing.sm,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  sourcesLabel: {
    fontSize: DIMENSIONS.fontSize.xs,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  sourceText: {
    fontSize: DIMENSIONS.fontSize.xs,
    color: COLORS.primary,
    marginTop: 2,
  },
  timestamp: {
    fontSize: DIMENSIONS.fontSize.xs,
    color: COLORS.textDisabled,
    marginTop: DIMENSIONS.spacing.xs,
    textAlign: 'right',
  },
  suggestionsContainer: {
    paddingHorizontal: DIMENSIONS.spacing.md,
    paddingBottom: DIMENSIONS.spacing.sm,
  },
  suggestionsTitle: {
    fontSize: DIMENSIONS.fontSize.sm,
    color: COLORS.textSecondary,
    marginBottom: DIMENSIONS.spacing.sm,
  },
  suggestionChip: {
    backgroundColor: COLORS.white,
    paddingHorizontal: DIMENSIONS.spacing.md,
    paddingVertical: DIMENSIONS.spacing.sm,
    borderRadius: DIMENSIONS.radius.full,
    marginRight: DIMENSIONS.spacing.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  suggestionText: {
    fontSize: DIMENSIONS.fontSize.sm,
    color: COLORS.textPrimary,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    padding: DIMENSIONS.spacing.md,
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  inputWrapper: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'flex-end',
    backgroundColor: COLORS.background,
    borderRadius: DIMENSIONS.radius.lg,
    paddingHorizontal: DIMENSIONS.spacing.md,
    paddingVertical: DIMENSIONS.spacing.sm,
    marginRight: DIMENSIONS.spacing.sm,
    maxHeight: 100,
  },
  input: {
    flex: 1,
    fontSize: DIMENSIONS.fontSize.md,
    color: COLORS.textPrimary,
    maxHeight: 80,
  },
  clearInputButton: {
    padding: DIMENSIONS.spacing.xs,
  },
  sendButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    ...SHADOWS.small,
  },
  sendButtonDisabled: {
    backgroundColor: COLORS.textDisabled,
  },
});

export default AIAssistantScreen;