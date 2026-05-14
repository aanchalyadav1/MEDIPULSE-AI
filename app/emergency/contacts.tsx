/**
 * Emergency Contacts Management Screen
 * Add, edit, and manage emergency contacts
 */

import React, { useEffect, useState } from 'react';
import { View, StyleSheet, ScrollView, FlatList } from 'react-native';
import { Text, FAB, useTheme, Dialog, Portal, TextInput, Button } from 'react-native-paper';
import { useRouter } from 'expo-router';
import { useSOSStore } from '../../store';
import { EmergencyContactCard } from '../../components';
import { ScreenHeader } from '../../components';

export default function EmergencyContactsScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { contacts, loading, error, fetchContacts, createContact, setAsPrimary, deleteContact } = useSOSStore();
  
  const [dialogVisible, setDialogVisible] = useState(false);
  const [editingContact, setEditingContact] = useState<any>(null);
  const [formData, setFormData] = useState({
    name: '',
    relationship: '',
    phone: '',
    email: '',
    priority: 1,
    location_sharing_enabled: false,
  });

  useEffect(() => {
    // TODO: Get actual user ID from auth
    const userId = 'user-id-placeholder';
    fetchContacts(userId);
  }, [fetchContacts]);

  const openAddDialog = () => {
    setEditingContact(null);
    setFormData({
      name: '',
      relationship: '',
      phone: '',
      email: '',
      priority: contacts.length + 1,
      location_sharing_enabled: false,
    });
    setDialogVisible(true);
  };

  const openEditDialog = (contact: any) => {
    setEditingContact(contact);
    setFormData({
      name: contact.name,
      relationship: contact.relationship,
      phone: contact.phone,
      email: contact.email || '',
      priority: contact.priority,
      location_sharing_enabled: contact.location_sharing_enabled,
    });
    setDialogVisible(true);
  };

  const handleSave = async () => {
    try {
      // TODO: Get actual user ID from auth
      const userId = 'user-id-placeholder';
      
      if (editingContact) {
        // Update contact
        await createContact(userId, { ...formData, dependent_id: editingContact.dependent_id });
      } else {
        // Create new contact
        await createContact(userId, formData);
      }
      
      setDialogVisible(false);
      fetchContacts(userId);
    } catch (error) {
      console.error('Failed to save contact:', error);
    }
  };

  const handleSetPrimary = async (contactId: string) => {
    try {
      const userId = 'user-id-placeholder';
      await setAsPrimary(contactId, userId);
      fetchContacts(userId);
    } catch (error) {
      console.error('Failed to set primary contact:', error);
    }
  };

  const handleDelete = async (contactId: string) => {
    try {
      await deleteContact(contactId);
      const userId = 'user-id-placeholder';
      fetchContacts(userId);
    } catch (error) {
      console.error('Failed to delete contact:', error);
    }
  };

  const renderContact = ({ item }: { item: any }) => (
    <EmergencyContactCard
      contact={item}
      onEdit={() => openEditDialog(item)}
      onSetPrimary={() => handleSetPrimary(item.id)}
      onDelete={() => handleDelete(item.id)}
    />
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <ScreenHeader title="Emergency Contacts" subtitle="Manage your emergency contacts" />

      <ScrollView style={styles.scrollView}>
        {loading ? (
          <Text style={styles.loadingText}>Loading...</Text>
        ) : error ? (
          <Text style={styles.errorText}>{error}</Text>
        ) : contacts.length === 0 ? (
          <View style={styles.emptyState}>
            <Text variant="bodyLarge" style={styles.emptyText}>
              No emergency contacts
            </Text>
            <Text variant="bodyMedium" style={styles.emptySubtext}>
              Add emergency contacts to receive SOS alerts
            </Text>
          </View>
        ) : (
          <FlatList
            data={contacts}
            renderItem={renderContact}
            keyExtractor={(item) => item.id}
            scrollEnabled={false}
          />
        )}
      </ScrollView>

      <FAB
        icon="plus"
        style={[styles.fab, { backgroundColor: theme.colors.primary }]}
        onPress={openAddDialog}
      />

      <Portal>
        <Dialog visible={dialogVisible} onDismiss={() => setDialogVisible(false)}>
          <Dialog.Title>
            {editingContact ? 'Edit Contact' : 'Add Contact'}
          </Dialog.Title>
          <Dialog.Content>
            <TextInput
              label="Name"
              value={formData.name}
              onChangeText={(text) => setFormData({ ...formData, name: text })}
              mode="outlined"
              style={styles.input}
            />
            <TextInput
              label="Relationship"
              value={formData.relationship}
              onChangeText={(text) => setFormData({ ...formData, relationship: text })}
              mode="outlined"
              style={styles.input}
            />
            <TextInput
              label="Phone"
              value={formData.phone}
              onChangeText={(text) => setFormData({ ...formData, phone: text })}
              mode="outlined"
              keyboardType="phone-pad"
              style={styles.input}
            />
            <TextInput
              label="Email (Optional)"
              value={formData.email}
              onChangeText={(text) => setFormData({ ...formData, email: text })}
              mode="outlined"
              keyboardType="email-address"
              style={styles.input}
            />
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setDialogVisible(false)}>Cancel</Button>
            <Button onPress={handleSave}>Save</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  loadingText: {
    textAlign: 'center',
    padding: 20,
    color: '#666',
  },
  errorText: {
    textAlign: 'center',
    padding: 20,
    color: '#f44336',
  },
  emptyState: {
    padding: 32,
    alignItems: 'center',
  },
  emptyText: {
    textAlign: 'center',
    marginBottom: 8,
  },
  emptySubtext: {
    textAlign: 'center',
    color: '#666',
  },
  fab: {
    position: 'absolute',
    right: 16,
    bottom: 16,
  },
  input: {
    marginBottom: 12,
  },
});
