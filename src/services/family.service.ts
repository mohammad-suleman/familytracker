import { ref, set, get, push, update } from 'firebase/database';
import { database } from './firebase';
import { FamilyGroup, User } from '../types';

export class FamilyService {
  // Create a new family group
  static async createFamilyGroup(
    name: string,
    adminId: string
  ): Promise<FamilyGroup> {
    try {
      const groupRef = ref(database, 'familyGroups');
      const newGroupRef = push(groupRef);
      const groupId = newGroupRef.key!;

      // Generate invite code
      const inviteCode = Math.random().toString(36).substring(2, 10).toUpperCase();

      const familyGroup: FamilyGroup = {
        id: groupId,
        name,
        adminId,
        members: [adminId],
        createdAt: new Date().toISOString(),
        inviteCode,
      };

      await set(newGroupRef, familyGroup);

      // Update user's familyGroupId
      await update(ref(database, `users/${adminId}`), {
        familyGroupId: groupId,
        role: 'admin',
      });

      return familyGroup;
    } catch (error: any) {
      throw new Error(error.message || 'Failed to create family group');
    }
  }

  // Join family group with invite code
  static async joinFamilyGroup(
    userId: string,
    inviteCode: string
  ): Promise<FamilyGroup> {
    try {
      // Find family group by invite code
      const groupsRef = ref(database, 'familyGroups');
      const snapshot = await get(groupsRef);

      let targetGroup: FamilyGroup | null = null;
      let targetGroupRef: string | null = null;

      if (snapshot.exists()) {
        snapshot.forEach((child: any) => {
          const group = child.val() as FamilyGroup;
          if (group.inviteCode === inviteCode) {
            targetGroup = group;
            targetGroupRef = child.key;
          }
        });
      }

      if (!targetGroup || !targetGroupRef) {
        throw new Error('Invalid invite code');
      }

      // Check if user is already a member
      if (targetGroup.members.includes(userId)) {
        throw new Error('Already a member of this group');
      }

      // Add user to family group
      const updatedMembers = [...targetGroup.members, userId];
      await update(ref(database, `familyGroups/${targetGroupRef}`), {
        members: updatedMembers,
      });

      // Update user's familyGroupId
      await update(ref(database, `users/${userId}`), {
        familyGroupId: targetGroup.id,
        role: 'member',
      });

      return { ...targetGroup, members: updatedMembers };
    } catch (error: any) {
      throw new Error(error.message || 'Failed to join family group');
    }
  }

  // Get family group details
  static async getFamilyGroup(groupId: string): Promise<FamilyGroup | null> {
    try {
      const groupRef = ref(database, `familyGroups/${groupId}`);
      const snapshot = await get(groupRef);

      if (!snapshot.exists()) {
        return null;
      }

      return snapshot.val() as FamilyGroup;
    } catch (error: any) {
      throw new Error(error.message || 'Failed to get family group');
    }
  }

  // Get family members
  static async getFamilyMembers(groupId: string): Promise<User[]> {
    try {
      const group = await this.getFamilyGroup(groupId);

      if (!group) {
        return [];
      }

      const members: User[] = [];

      for (const memberId of group.members) {
        const userRef = ref(database, `users/${memberId}`);
        const snapshot = await get(userRef);

        if (snapshot.exists()) {
          members.push(snapshot.val() as User);
        }
      }

      return members;
    } catch (error: any) {
      throw new Error(error.message || 'Failed to get family members');
    }
  }

  // Remove member from family group
  static async removeMember(
    groupId: string,
    memberId: string,
    adminId: string
  ): Promise<void> {
    try {
      const group = await this.getFamilyGroup(groupId);

      if (!group) {
        throw new Error('Family group not found');
      }

      if (group.adminId !== adminId) {
        throw new Error('Only admin can remove members');
      }

      if (memberId === adminId) {
        throw new Error('Admin cannot remove themselves');
      }

      const updatedMembers = group.members.filter((id) => id !== memberId);

      await update(ref(database, `familyGroups/${groupId}`), {
        members: updatedMembers,
      });

      // Remove familyGroupId from user
      await update(ref(database, `users/${memberId}`), {
        familyGroupId: null,
        role: null,
      });
    } catch (error: any) {
      throw new Error(error.message || 'Failed to remove member');
    }
  }

  // Leave family group
  static async leaveFamilyGroup(
    groupId: string,
    userId: string
  ): Promise<void> {
    try {
      const group = await this.getFamilyGroup(groupId);

      if (!group) {
        throw new Error('Family group not found');
      }

      if (group.adminId === userId) {
        throw new Error(
          'Admin cannot leave. Transfer admin role or delete group first.'
        );
      }

      const updatedMembers = group.members.filter((id) => id !== userId);

      await update(ref(database, `familyGroups/${groupId}`), {
        members: updatedMembers,
      });

      // Remove familyGroupId from user
      await update(ref(database, `users/${userId}`), {
        familyGroupId: null,
        role: null,
      });
    } catch (error: any) {
      throw new Error(error.message || 'Failed to leave family group');
    }
  }

  // Transfer admin role
  static async transferAdmin(
    groupId: string,
    currentAdminId: string,
    newAdminId: string
  ): Promise<void> {
    try {
      const group = await this.getFamilyGroup(groupId);

      if (!group) {
        throw new Error('Family group not found');
      }

      if (group.adminId !== currentAdminId) {
        throw new Error('Only current admin can transfer admin role');
      }

      if (!group.members.includes(newAdminId)) {
        throw new Error('New admin must be a member of the group');
      }

      // Update group admin
      await update(ref(database, `familyGroups/${groupId}`), {
        adminId: newAdminId,
      });

      // Update user roles
      await update(ref(database, `users/${currentAdminId}`), {
        role: 'member',
      });

      await update(ref(database, `users/${newAdminId}`), {
        role: 'admin',
      });
    } catch (error: any) {
      throw new Error(error.message || 'Failed to transfer admin role');
    }
  }
}
