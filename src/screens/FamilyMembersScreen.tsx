import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  TextInput,
  Modal,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { FamilyService } from '../services/family.service';
import { useAuthStore, useFamilyStore } from '../store';
import { User } from '../types';

export const FamilyMembersScreen = () => {
  const { user } = useAuthStore();
  const { familyGroup, familyMembers, setFamilyGroup, setFamilyMembers } = useFamilyStore();
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showJoinModal, setShowJoinModal] = useState(false);
  const [groupName, setGroupName] = useState('');
  const [inviteCode, setInviteCode] = useState('');

  useEffect(() => {
    loadFamilyData();
  }, [user]);

  const loadFamilyData = async () => {
    if (!user) return;

    try {
      if (user.familyGroupId) {
        const group = await FamilyService.getFamilyGroup(user.familyGroupId);
        if (group) {
          setFamilyGroup(group);
          const members = await FamilyService.getFamilyMembers(group.id);
          setFamilyMembers(members);
        }
      }
    } catch (error: any) {
      console.error('Failed to load family data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateGroup = async () => {
    if (!groupName.trim()) {
      Alert.alert('Error', 'Please enter a group name');
      return;
    }

    try {
      const group = await FamilyService.createFamilyGroup(groupName, user!.uid);
      setFamilyGroup(group);
      setShowCreateModal(false);
      setGroupName('');
      Alert.alert(
        'Success',
        `Family group created! Share this invite code with family members: ${group.inviteCode}`
      );
      await loadFamilyData();
    } catch (error: any) {
      Alert.alert('Error', error.message);
    }
  };

  const handleJoinGroup = async () => {
    if (!inviteCode.trim()) {
      Alert.alert('Error', 'Please enter an invite code');
      return;
    }

    try {
      await FamilyService.joinFamilyGroup(user!.uid, inviteCode.toUpperCase());
      setShowJoinModal(false);
      setInviteCode('');
      Alert.alert('Success', 'Joined family group successfully!');
      await loadFamilyData();
    } catch (error: any) {
      Alert.alert('Error', error.message);
    }
  };

  const handleRemoveMember = async (memberId: string) => {
    if (!familyGroup) return;

    Alert.alert(
      'Remove Member',
      'Are you sure you want to remove this member?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: async () => {
            try {
              await FamilyService.removeMember(familyGroup.id, memberId, user!.uid);
              await loadFamilyData();
              Alert.alert('Success', 'Member removed');
            } catch (error: any) {
              Alert.alert('Error', error.message);
            }
          },
        },
      ]
    );
  };

  const renderMember = ({ item }: { item: User }) => {
    const isAdmin = item.uid === familyGroup?.adminId;
    const isCurrentUser = item.uid === user?.uid;

    return (
      <View style={styles.memberCard}>
        <View style={styles.memberInfo}>
          <View style={styles.avatar}>
            <Ionicons name="person" size={24} color="#6366f1" />
          </View>
          <View style={styles.memberDetails}>
            <Text style={styles.memberName}>
              {item.displayName || 'Unknown'}
              {isCurrentUser && ' (You)'}
            </Text>
            <Text style={styles.memberEmail}>{item.email}</Text>
            {isAdmin && (
              <View style={styles.adminBadge}>
                <Text style={styles.adminText}>Admin</Text>
              </View>
            )}
          </View>
        </View>

        {!isCurrentUser && user?.role === 'admin' && (
          <TouchableOpacity
            style={styles.removeButton}
            onPress={() => handleRemoveMember(item.uid)}
          >
            <Ionicons name="close-circle" size={24} color="#ef4444" />
          </TouchableOpacity>
        )}
      </View>
    );
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <Text>Loading...</Text>
      </View>
    );
  }

  if (!familyGroup) {
    return (
      <View style={styles.container}>
        <View style={styles.emptyContainer}>
          <Ionicons name="people-outline" size={80} color="#d1d5db" />
          <Text style={styles.emptyTitle}>No Family Group</Text>
          <Text style={styles.emptyText}>
            Create a family group or join an existing one to start tracking
          </Text>

          <TouchableOpacity
            style={styles.primaryButton}
            onPress={() => setShowCreateModal(true)}
          >
            <Text style={styles.primaryButtonText}>Create Family Group</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.secondaryButton}
            onPress={() => setShowJoinModal(true)}
          >
            <Text style={styles.secondaryButtonText}>Join with Code</Text>
          </TouchableOpacity>
        </View>

        {/* Create Group Modal */}
        <Modal visible={showCreateModal} transparent animationType="slide">
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>Create Family Group</Text>
              <TextInput
                style={styles.input}
                placeholder="Group Name (e.g., Smith Family)"
                value={groupName}
                onChangeText={setGroupName}
                placeholderTextColor="#999"
              />
              <TouchableOpacity
                style={styles.modalButton}
                onPress={handleCreateGroup}
              >
                <Text style={styles.modalButtonText}>Create</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.modalCancelButton}
                onPress={() => setShowCreateModal(false)}
              >
                <Text style={styles.modalCancelText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>

        {/* Join Group Modal */}
        <Modal visible={showJoinModal} transparent animationType="slide">
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>Join Family Group</Text>
              <TextInput
                style={styles.input}
                placeholder="Enter Invite Code"
                value={inviteCode}
                onChangeText={setInviteCode}
                autoCapitalize="characters"
                placeholderTextColor="#999"
              />
              <TouchableOpacity
                style={styles.modalButton}
                onPress={handleJoinGroup}
              >
                <Text style={styles.modalButtonText}>Join</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.modalCancelButton}
                onPress={() => setShowJoinModal(false)}
              >
                <Text style={styles.modalCancelText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.groupName}>{familyGroup.name}</Text>
        <Text style={styles.inviteCode}>Invite Code: {familyGroup.inviteCode}</Text>
      </View>

      <FlatList
        data={familyMembers}
        renderItem={renderMember}
        keyExtractor={(item) => item.uid}
        contentContainerStyle={styles.listContainer}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#374151',
    marginTop: 16,
  },
  emptyText: {
    fontSize: 16,
    color: '#6b7280',
    textAlign: 'center',
    marginTop: 8,
    marginBottom: 32,
  },
  primaryButton: {
    backgroundColor: '#6366f1',
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 32,
    marginBottom: 16,
    width: '100%',
  },
  primaryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
  secondaryButton: {
    backgroundColor: '#fff',
    borderWidth: 2,
    borderColor: '#6366f1',
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 32,
    width: '100%',
  },
  secondaryButtonText: {
    color: '#6366f1',
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
  header: {
    backgroundColor: '#fff',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  groupName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#374151',
  },
  inviteCode: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 4,
  },
  listContainer: {
    padding: 16,
  },
  memberCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  memberInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#eef2ff',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  memberDetails: {
    flex: 1,
  },
  memberName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
  },
  memberEmail: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 2,
  },
  adminBadge: {
    backgroundColor: '#fef3c7',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
    alignSelf: 'flex-start',
    marginTop: 4,
  },
  adminText: {
    fontSize: 12,
    color: '#92400e',
    fontWeight: '600',
  },
  removeButton: {
    padding: 8,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 24,
    width: '85%',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#374151',
    marginBottom: 16,
    textAlign: 'center',
  },
  input: {
    backgroundColor: '#f3f4f6',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    fontSize: 16,
  },
  modalButton: {
    backgroundColor: '#6366f1',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginBottom: 12,
  },
  modalButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  modalCancelButton: {
    padding: 12,
    alignItems: 'center',
  },
  modalCancelText: {
    color: '#6b7280',
    fontSize: 16,
  },
});
