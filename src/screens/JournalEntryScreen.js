import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  TextInput,
  StyleSheet,
  Pressable,
  Text,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../theme';
import { saveEntry, getEntry, deleteEntry } from '../storage';

export default function JournalEntryScreen({ route, navigation }) {
  const [content, setContent] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const entryId = route.params?.entryId;
  const textInputRef = useRef(null);

  useEffect(() => {
    if (entryId) {
      loadEntry();
      navigation.setOptions({
        title: 'Edit Entry',
        headerRight: () => (
          <Pressable
            onPress={handleDelete}
            style={styles.headerButton}
          >
            <Ionicons name="trash-outline" size={24} color={theme.colors.error} />
          </Pressable>
        ),
      });
    } else {
      // Auto-focus for new entries
      setTimeout(() => textInputRef.current?.focus(), 100);
    }
  }, [entryId]);

  const loadEntry = async () => {
    const entry = await getEntry(entryId);
    if (entry) {
      setContent(entry.content);
    }
  };

  const handleSave = async () => {
    if (!content.trim()) {
      Alert.alert('Empty Entry', 'Please write something before saving.');
      return;
    }

    setIsSaving(true);
    try {
      await saveEntry(content, entryId);
      navigation.goBack();
    } catch (error) {
      Alert.alert('Error', 'Failed to save entry. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = () => {
    Alert.alert(
      'Delete Entry',
      'Are you sure you want to delete this entry? This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await deleteEntry(entryId);
            navigation.goBack();
          },
        },
      ]
    );
  };

  const handleCancel = () => {
    if (content.trim() && !entryId) {
      Alert.alert(
        'Discard Entry?',
        'You have unsaved changes. Are you sure you want to go back?',
        [
          { text: 'Keep Editing', style: 'cancel' },
          { text: 'Discard', style: 'destructive', onPress: () => navigation.goBack() },
        ]
      );
    } else {
      navigation.goBack();
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
    >
      <View style={styles.editorContainer}>
        <TextInput
          ref={textInputRef}
          style={styles.textInput}
          value={content}
          onChangeText={setContent}
          placeholder="What's on your mind?"
          placeholderTextColor={theme.colors.textTertiary}
          multiline
          textAlignVertical="top"
          autoCorrect
          autoCapitalize="sentences"
        />
      </View>

      {/* Action Bar */}
      <View style={styles.actionBar}>
        <Pressable
          style={({ pressed }) => [
            styles.actionButton,
            styles.cancelButton,
            pressed && styles.actionButtonPressed,
          ]}
          onPress={handleCancel}
        >
          <Text style={styles.cancelButtonText}>Cancel</Text>
        </Pressable>

        <Pressable
          style={({ pressed }) => [
            styles.actionButton,
            styles.saveButton,
            pressed && styles.actionButtonPressed,
            (!content.trim() || isSaving) && styles.saveButtonDisabled,
          ]}
          onPress={handleSave}
          disabled={!content.trim() || isSaving}
        >
          <Ionicons 
            name="checkmark" 
            size={20} 
            color={theme.colors.background} 
            style={styles.saveIcon}
          />
          <Text style={styles.saveButtonText}>
            {isSaving ? 'Saving...' : 'Save'}
          </Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  editorContainer: {
    flex: 1,
    padding: theme.spacing.md,
  },
  textInput: {
    flex: 1,
    ...theme.typography.body,
    fontSize: 18,
    lineHeight: 28,
    color: theme.colors.text,
    padding: 0,
  },
  actionBar: {
    flexDirection: 'row',
    padding: theme.spacing.md,
    paddingBottom: Platform.OS === 'ios' ? theme.spacing.lg : theme.spacing.md,
    backgroundColor: theme.colors.surface,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
    gap: theme.spacing.sm,
  },
  actionButton: {
    flex: 1,
    height: 50,
    borderRadius: theme.borderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
  },
  actionButtonPressed: {
    transform: [{ scale: 0.98 }],
    opacity: 0.8,
  },
  cancelButton: {
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  cancelButtonText: {
    ...theme.typography.body,
    fontWeight: '600',
    color: theme.colors.text,
  },
  saveButton: {
    backgroundColor: theme.colors.accent,
    ...theme.shadows.medium,
  },
  saveButtonDisabled: {
    backgroundColor: theme.colors.surfaceHighlight,
    opacity: 0.5,
  },
  saveIcon: {
    marginRight: theme.spacing.xs,
  },
  saveButtonText: {
    ...theme.typography.body,
    fontWeight: '600',
    color: theme.colors.background,
  },
  headerButton: {
    padding: theme.spacing.sm,
  },
});
