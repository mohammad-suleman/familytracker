import { create } from 'zustand';
import { User, FamilyGroup, Location, Subscription } from '../types';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  setUser: (user: User | null) => void;
  setLoading: (loading: boolean) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthenticated: false,
  isLoading: true,
  setUser: (user) =>
    set({ user, isAuthenticated: !!user, isLoading: false }),
  setLoading: (loading) => set({ isLoading: loading }),
  logout: () => set({ user: null, isAuthenticated: false }),
}));

interface FamilyState {
  familyGroup: FamilyGroup | null;
  familyMembers: User[];
  memberLocations: Record<string, Location>;
  setFamilyGroup: (group: FamilyGroup | null) => void;
  setFamilyMembers: (members: User[]) => void;
  updateMemberLocation: (userId: string, location: Location) => void;
}

export const useFamilyStore = create<FamilyState>((set) => ({
  familyGroup: null,
  familyMembers: [],
  memberLocations: {},
  setFamilyGroup: (group) => set({ familyGroup: group }),
  setFamilyMembers: (members) => set({ familyMembers: members }),
  updateMemberLocation: (userId, location) =>
    set((state) => ({
      memberLocations: { ...state.memberLocations, [userId]: location },
    })),
}));

interface LocationState {
  currentLocation: Location | null;
  isTracking: boolean;
  setCurrentLocation: (location: Location) => void;
  setTracking: (tracking: boolean) => void;
}

export const useLocationStore = create<LocationState>((set) => ({
  currentLocation: null,
  isTracking: false,
  setCurrentLocation: (location) => set({ currentLocation: location }),
  setTracking: (tracking) => set({ isTracking: tracking }),
}));

interface SubscriptionState {
  subscription: Subscription | null;
  setSubscription: (subscription: Subscription | null) => void;
}

export const useSubscriptionStore = create<SubscriptionState>((set) => ({
  subscription: null,
  setSubscription: (subscription) => set({ subscription }),
}));
