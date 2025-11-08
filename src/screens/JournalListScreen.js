import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { BlurView } from 'expo-blur';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Animated,
  Dimensions,
  FlatList,
  KeyboardAvoidingView,
  Modal,
  PanResponder,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { getEntries, saveEntry } from '../storage';
import { theme } from '../theme';

const SCREEN_WIDTH = Dimensions.get('window').width;
const SCREEN_HEIGHT = Dimensions.get('window').height;

export default function JournalListScreen({ navigation }) {
  const [entries, setEntries] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [newEntryContent, setNewEntryContent] = useState('');
  
  // FAB dragging state (adjusted for no bottom tabs)
  const pan = useRef(new Animated.ValueXY({ 
    x: SCREEN_WIDTH - 88, 
    y: SCREEN_HEIGHT - (Platform.OS === 'ios' ? 200 : 200) 
  })).current;
  const [isDragging, setIsDragging] = useState(false);
  
  // Modal animation
  const modalScale = useRef(new Animated.Value(0.85)).current;
  const modalOpacity = useRef(new Animated.Value(0)).current;
  const backdropOpacity = useRef(new Animated.Value(0)).current;
  
  // PanResponder for draggable FAB
  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: () => {
        setIsDragging(true);
        pan.setOffset({
          x: pan.x._value,
          y: pan.y._value,
        });
        pan.setValue({ x: 0, y: 0 });
      },
      onPanResponderMove: Animated.event(
        [null, { dx: pan.x, dy: pan.y }],
        { useNativeDriver: false }
      ),
      onPanResponderRelease: (_, gesture) => {
        pan.flattenOffset();
        setIsDragging(false);
        
        // If barely moved, treat as tap
        if (Math.abs(gesture.dx) < 5 && Math.abs(gesture.dy) < 5) {
          setModalVisible(true);
        }
        
        // Snap to edge
        const finalX = pan.x._value < SCREEN_WIDTH / 2 
          ? 24 
          : SCREEN_WIDTH - 88;
        
        Animated.spring(pan.x, {
          toValue: finalX,
          useNativeDriver: false,
          tension: 100,
          friction: 10,
        }).start();
        
        // Keep within bounds (adjusted for no bottom tabs)
        let finalY = pan.y._value;
        const minY = 60;
        const maxY = SCREEN_HEIGHT - 200;
        finalY = Math.max(minY, Math.min(maxY, finalY));
        
        Animated.spring(pan.y, {
          toValue: finalY,
          useNativeDriver: false,
          tension: 100,
          friction: 10,
        }).start();
      },
    })
  ).current;

  const loadEntries = async () => {
    const loadedEntries = await getEntries();
    setEntries(loadedEntries);
  };

  useFocusEffect(
    useCallback(() => {
      loadEntries();
    }, [])
  );

  // Animate modal appearance with iOS native spring
  useEffect(() => {
    if (modalVisible) {
      // Reset values
      modalScale.setValue(0.85);
      modalOpacity.setValue(0);
      backdropOpacity.setValue(0);
      
      Animated.parallel([
        Animated.spring(modalScale, {
          toValue: 1,
          useNativeDriver: true,
          bounciness: 2,
          speed: 14,
        }),
        Animated.timing(modalOpacity, {
          toValue: 1,
          duration: 250,
          useNativeDriver: true,
        }),
        Animated.timing(backdropOpacity, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.spring(modalScale, {
          toValue: 0.85,
          useNativeDriver: true,
          bounciness: 0,
          speed: 16,
        }),
        Animated.timing(modalOpacity, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(backdropOpacity, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [modalVisible, modalScale, modalOpacity, backdropOpacity]);

  const formatDate = (timestamp) => {
    const date = new Date(timestamp);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return 'Today';
    } else if (date.toDateString() === yesterday.toDateString()) {
      return 'Yesterday';
    } else {
      return date.toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric', 
        year: 'numeric' 
      });
    }
  };

  const formatTime = (timestamp) => {
    return new Date(timestamp).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  };

  const handleSaveEntry = async () => {
    if (newEntryContent.trim()) {
      await saveEntry(newEntryContent.trim());
      setNewEntryContent('');
      setModalVisible(false);
      loadEntries();
    }
  };

  // Generate contribution calendar data (last 12 weeks)
  const getContributionData = () => {
    const weeks = [];
    const today = new Date();
    
    for (let weekIndex = 11; weekIndex >= 0; weekIndex--) {
      const week = [];
      for (let dayIndex = 0; dayIndex < 7; dayIndex++) {
        const date = new Date(today);
        date.setDate(date.getDate() - (weekIndex * 7 + (6 - dayIndex)));
        
        const dateString = date.toDateString();
        const hasEntry = entries.some(entry => 
          new Date(entry.timestamp).toDateString() === dateString
        );
        
        week.push({
          date: dateString,
          hasEntry,
          dayOfWeek: dayIndex,
        });
      }
      weeks.push(week);
    }
    
    return weeks;
  };

  const contributionWeeks = getContributionData();

  const renderEntry = ({ item }) => (
    <Pressable
      style={({ pressed }) => [
        styles.entryCard,
        pressed && styles.entryCardPressed,
      ]}
      onPress={() => navigation.navigate('JournalEntry', { entryId: item.id })}
    >
      <View style={styles.entryHeader}>
        <Text style={styles.entryDate}>{formatDate(item.timestamp)}</Text>
        <Text style={styles.entryTime}>{formatTime(item.timestamp)}</Text>
      </View>
      <Text style={styles.entryContent} numberOfLines={3}>
        {item.content || 'Empty entry'}
      </Text>
    </Pressable>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Ionicons name="book-outline" size={80} color={theme.colors.textTertiary} />
      <Text style={styles.emptyStateTitle}>Your Void Awaits</Text>
      <Text style={styles.emptyStateSubtitle}>
        Tap the + button to create your first entry
      </Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={entries}
        renderItem={renderEntry}
        keyExtractor={(item) => item.id}
        contentContainerStyle={[
          styles.listContent,
          entries.length === 0 && styles.listContentEmpty,
        ]}
        ListHeaderComponent={() => (
          <>
            <Text style={styles.voidHeadline}>VOID</Text>
            <View style={styles.calendarContainer}>
              <Text style={styles.calendarTitle}>Contribution Calendar</Text>
            <ScrollView 
              horizontal 
              showsHorizontalScrollIndicator={false}
              style={styles.calendarScroll}
            >
              <View style={styles.calendar}>
                {contributionWeeks.map((week, weekIndex) => (
                  <View key={weekIndex} style={styles.calendarWeek}>
                    {week.map((day, dayIndex) => (
                      <View
                        key={dayIndex}
                        style={[
                          styles.calendarDay,
                          day.hasEntry && styles.calendarDayFilled,
                        ]}
                      />
                    ))}
                  </View>
                ))}
              </View>
            </ScrollView>
            <View style={styles.calendarLegend}>
              <Text style={styles.legendText}>Less</Text>
              <View style={[styles.legendBox, styles.legendBoxEmpty]} />
              <View style={[styles.legendBox, styles.legendBoxFilled]} />
              <Text style={styles.legendText}>More</Text>
            </View>
          </View>
          </>
        )}
        ListEmptyComponent={renderEmptyState}
        showsVerticalScrollIndicator={false}
      />
      
      {/* Draggable Floating Action Button */}
      <Animated.View
        style={[
          styles.fabContainer,
          {
            transform: [
              { translateX: pan.x },
              { translateY: pan.y },
              { scale: isDragging ? 1.1 : 1 },
            ],
          },
        ]}
        {...panResponder.panHandlers}
      >
        <View style={styles.fab}>
          <Ionicons name="add" size={32} color={theme.colors.background} />
        </View>
      </Animated.View>

      {/* Modal for new entry with blur effect */}
      <Modal
        animationType="none"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <Animated.View style={[StyleSheet.absoluteFill, { opacity: backdropOpacity }]}>
          <BlurView intensity={20} tint="dark" style={StyleSheet.absoluteFill} />
        </Animated.View>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalKeyboardView}
        >
          <Pressable 
            style={styles.modalTouchableOverlay} 
            onPress={() => setModalVisible(false)}
          >
            <Animated.View 
              style={[
                styles.modalContentWrapper,
                {
                  opacity: modalOpacity,
                  transform: [{ scale: modalScale }],
                },
              ]}
            >
                <Pressable style={styles.modalContent} onPress={(e) => e.stopPropagation()}>
                    {/* Modal drag handle */}
                    <View style={styles.modalHandle} />
                    
                    <View style={styles.modalHeader}>
                      <Text style={styles.modalTitle}>New Entry</Text>
                      <Pressable onPress={() => setModalVisible(false)}>
                        <Ionicons name="close" size={28} color={theme.colors.text} />
                      </Pressable>
                    </View>
                    
                    <TextInput
                      style={styles.modalInput}
                      placeholder="Write your thoughts..."
                      placeholderTextColor={theme.colors.textTertiary}
                      multiline
                      autoFocus
                      value={newEntryContent}
                      onChangeText={setNewEntryContent}
                    />
                    
                    <View style={styles.modalActionsContainer}>
                      <View style={styles.modalActions}>
                        <Pressable
                          style={({ pressed }) => [
                            styles.modalButton,
                            styles.modalButtonCancel,
                            pressed && styles.modalButtonPressed,
                          ]}
                          onPress={() => {
                            setNewEntryContent('');
                            setModalVisible(false);
                          }}
                        >
                          <Text style={styles.modalButtonTextCancel}>Cancel</Text>
                        </Pressable>
                        
                        <Pressable
                          style={({ pressed }) => [
                            styles.modalButton,
                            styles.modalButtonSave,
                            pressed && styles.modalButtonPressed,
                            !newEntryContent.trim() && styles.modalButtonDisabled,
                          ]}
                          onPress={handleSaveEntry}
                          disabled={!newEntryContent.trim()}
                        >
                          <Text style={styles.modalButtonTextSave}>Save</Text>
                        </Pressable>
                      </View>
                    </View>
                  </Pressable>
                </Animated.View>
              </Pressable>
            </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  listContent: {
    padding: theme.spacing.md,
    paddingTop: Platform.OS === 'ios' ? 60 : 40,
  },
  listContentEmpty: {
    flex: 1,
    justifyContent: 'center',
  },
  voidHeadline: {
    fontSize: 48,
    fontWeight: 'bold',
    color: theme.colors.text,
    letterSpacing: 4,
    marginBottom: theme.spacing.lg,
    marginTop: theme.spacing.md,
    textAlign: 'left',
  },
  entryCard: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  entryCardPressed: {
    backgroundColor: theme.colors.surfaceHighlight,
    ...theme.shadows.small,
  },
  entryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.sm,
  },
  entryDate: {
    ...theme.typography.subheading,
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text,
  },
  entryTime: {
    ...theme.typography.caption,
    color: theme.colors.textSecondary,
  },
  entryContent: {
    ...theme.typography.body,
    color: theme.colors.textSecondary,
    lineHeight: 24,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: theme.spacing.xl,
  },
  emptyStateTitle: {
    ...theme.typography.heading,
    color: theme.colors.text,
    marginTop: theme.spacing.lg,
    marginBottom: theme.spacing.sm,
  },
  emptyStateSubtitle: {
    ...theme.typography.body,
    color: theme.colors.textSecondary,
    textAlign: 'center',
  },
  // FAB Styles (Draggable)
  fabContainer: {
    position: 'absolute',
    width: 64,
    height: 64,
    zIndex: 1000,
  },
  fab: {
    width: 64,
    height: 64,
    borderRadius: theme.borderRadius.full,
    backgroundColor: theme.colors.accent,
    justifyContent: 'center',
    alignItems: 'center',
    ...theme.shadows.accent,
  },
  
  // Contribution Calendar Styles
  calendarContainer: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  calendarTitle: {
    ...theme.typography.subheading,
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: theme.spacing.md,
  },
  calendarScroll: {
    marginBottom: theme.spacing.sm,
  },
  calendar: {
    flexDirection: 'row',
    gap: 3,
  },
  calendarWeek: {
    flexDirection: 'column',
    gap: 3,
  },
  calendarDay: {
    width: 12,
    height: 12,
    backgroundColor: theme.colors.background,
    borderRadius: 2,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  calendarDayFilled: {
    backgroundColor: theme.colors.text,
    borderColor: theme.colors.text,
  },
  calendarLegend: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 4,
    marginTop: theme.spacing.sm,
  },
  legendText: {
    fontSize: 11,
    color: theme.colors.textSecondary,
  },
  legendBox: {
    width: 12,
    height: 12,
    borderRadius: 2,
  },
  legendBoxEmpty: {
    backgroundColor: theme.colors.background,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  legendBoxFilled: {
    backgroundColor: theme.colors.text,
  },
  
  // Modal Styles (Liquid Glass iOS 26 Style)
  modalOverlay: {
    flex: 1,
  },
  modalKeyboardView: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalTouchableOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContentWrapper: {
    borderRadius: theme.borderRadius.xl,
    overflow: 'hidden',
    width: SCREEN_WIDTH - (theme.spacing.md * 2),
    maxWidth: 500,
  },
  modalContent: {
    backgroundColor: 'rgba(26, 26, 26, 0.95)',
    backdropFilter: 'blur(40px)',
    borderRadius: theme.borderRadius.xl,
    padding: theme.spacing.lg,
    minHeight: 400,
    maxHeight: SCREEN_HEIGHT * 0.75,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  modalHandle: {
    width: 40,
    height: 4,
    backgroundColor: theme.colors.textTertiary,
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: theme.spacing.md,
    opacity: 0.4,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.lg,
  },
  modalTitle: {
    ...theme.typography.heading,
    fontSize: 24,
    fontWeight: '700',
    color: theme.colors.text,
  },
  modalInput: {
    flex: 1,
    ...theme.typography.body,
    fontSize: 16,
    color: theme.colors.text,
    textAlignVertical: 'top',
    marginBottom: theme.spacing.lg,
    lineHeight: 24,
  },
  modalActionsContainer: {
    backgroundColor: 'rgba(42, 42, 42, 0.6)',
    marginHorizontal: -theme.spacing.lg,
    marginBottom: -theme.spacing.lg,
    paddingHorizontal: theme.spacing.lg,
    paddingTop: theme.spacing.lg,
    paddingBottom: Platform.OS === 'ios' ? theme.spacing.xl : theme.spacing.lg,
    borderBottomLeftRadius: theme.borderRadius.xl,
    borderBottomRightRadius: theme.borderRadius.xl,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.05)',
  },
  modalActions: {
    flexDirection: 'row',
    gap: theme.spacing.md,
  },
  modalButton: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: theme.borderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
  },
  modalButtonCancel: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderColor: 'rgba(255, 255, 255, 0.15)',
  },
  modalButtonSave: {
    backgroundColor: theme.colors.text,
    borderColor: theme.colors.text,
  },
  modalButtonPressed: {
    opacity: 0.6,
    transform: [{ scale: 0.98 }],
  },
  modalButtonDisabled: {
    opacity: 0.3,
  },
  modalButtonTextCancel: {
    ...theme.typography.body,
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text,
  },
  modalButtonTextSave: {
    ...theme.typography.body,
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.background,
  },
});
