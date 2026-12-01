import React, { createContext, useContext, useState, useEffect } from 'react';
import { householdService } from '../services';

export interface HouseholdMember {
  id: string;
  name: string;
  role: 'owner' | 'finance' | 'member';
  roleLabel: string;
  roleBadgeColor: 'warning' | 'info' | 'success';
  avatar: string;
}

export type HouseType = 'apartment' | 'townhouse' | 'villa';

export interface HouseholdContextType {
  familyName: string;
  houseType: HouseType;
  houseTypeLabel: string;
  floors: number;
  location: string;
  areas: string[];
  members: HouseholdMember[];
  inviteCode: string;
  displayFamilyGreeting: string;

  setFamilyName: (name: string) => void;
  setHouseType: (type: HouseType) => void;
  setFloors: (floors: number) => void;
  setLocation: (loc: string) => void;
  addArea: (area: string) => void;
  removeArea: (area: string) => void;
  addMember: (name: string, role: 'owner' | 'finance' | 'member', avatar: string) => void;
  updateMember: (id: string, updates: Partial<HouseholdMember>) => void;
  removeMember: (id: string) => void;
}

const HOUSE_TYPE_LABELS: Record<HouseType, string> = {
  apartment: 'Căn hộ',
  townhouse: 'Nhà phố',
  villa: 'Nhà riêng',
};

const ROLE_CONFIGS: Record<
  'owner' | 'finance' | 'member',
  { label: string; color: 'warning' | 'info' | 'success' }
> = {
  owner: { label: 'Quản lý chính', color: 'warning' },
  finance: { label: 'Quản lý chi tiêu', color: 'info' },
  member: { label: 'Thành viên', color: 'success' },
};

const HouseholdContext = createContext<HouseholdContextType | undefined>(undefined);

export const HouseholdProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [householdId, setHouseholdId] = useState<string>('hh-sample-01');
  const [familyName, setFamilyNameState] = useState('Nhà Mạnh');
  const [houseType, setHouseTypeState] = useState<HouseType>('townhouse');
  const [floors, setFloors] = useState<number>(2);
  const [location, setLocation] = useState<string>('Đà Nẵng');
  const [areas, setAreas] = useState<string[]>(['Phòng khách', 'Nhà bếp', 'Phòng ngủ']);
  const [inviteCode, setInviteCode] = useState<string>('HAMI26');

  const [members, setMembers] = useState<HouseholdMember[]>([
    {
      id: 'mem-1',
      name: 'Mạnh',
      role: 'owner',
      roleLabel: 'Quản lý chính',
      roleBadgeColor: 'warning',
      avatar: '👨',
    },
    {
      id: 'mem-2',
      name: 'Trang',
      role: 'finance',
      roleLabel: 'Quản lý chi tiêu',
      roleBadgeColor: 'info',
      avatar: '👩',
    },
    {
      id: 'mem-3',
      name: 'Bé An',
      role: 'member',
      roleLabel: 'Thành viên',
      roleBadgeColor: 'success',
      avatar: '👦',
    },
  ]);

  useEffect(() => {
    // Initial fetch from backend if available
    householdService.getCurrentHousehold()
      .then((data) => {
        if (data) {
          if (data.name) setFamilyNameState(data.name);
          if (data.housingType) setHouseTypeState(data.housingType as HouseType);
          if (data.areas && Array.isArray(data.areas)) setAreas(data.areas);
        }
      })
      .catch(() => {
        // Graceful offline fallback: keep default state
      });
  }, [householdId]);

  const setFamilyName = (name: string) => {
    setFamilyNameState(name);
    householdService.updateHousehold({ name }).catch(() => {});
  };

  const setHouseType = (type: HouseType) => {
    setHouseTypeState(type);
    householdService.updateHousehold({ housingType: type }).catch(() => {});
  };

  const addArea = (area: string) => {
    const trimmed = area.trim();
    if (trimmed && !areas.includes(trimmed)) {
      const nextAreas = [...areas, trimmed];
      setAreas(nextAreas);
      householdService.updateHousehold({ areas: nextAreas }).catch(() => {});
    }
  };

  const removeArea = (areaToRemove: string) => {
    const nextAreas = areas.filter((a) => a !== areaToRemove);
    setAreas(nextAreas);
    householdService.updateHousehold({ areas: nextAreas }).catch(() => {});
  };

  const addMember = (
    name: string,
    role: 'owner' | 'finance' | 'member',
    avatar: string
  ) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    const config = ROLE_CONFIGS[role];
    const newMember: HouseholdMember = {
      id: `mem-${Date.now()}`,
      name: trimmed,
      role,
      roleLabel: config.label,
      roleBadgeColor: config.color,
      avatar: avatar || '🧑',
    };
    setMembers((prev) => [...prev, newMember]);
    householdService.createInvitation(role === 'owner' ? 'finance' : role).catch(() => {});
  };

  const updateMember = (id: string, updates: Partial<HouseholdMember>) => {
    setMembers((prev) =>
      prev.map((m) => {
        if (m.id === id) {
          const updatedRole = updates.role ?? m.role;
          const config = ROLE_CONFIGS[updatedRole];
          return {
            ...m,
            ...updates,
            role: updatedRole,
            roleLabel: config.label,
            roleBadgeColor: config.color,
          };
        }
        return m;
      })
    );
    if (updates.role) {
      householdService.updateMember(id, { role: updates.role }).catch(() => {});
    }
  };

  const removeMember = (id: string) => {
    setMembers((prev) => prev.filter((m) => m.id !== id));
    householdService.removeMember(id).catch(() => {});
  };

  // Compute greeting name (e.g. "Nhà Tuấn" -> "gia đình Tuấn")
  const getGreetingName = () => {
    const trimmed = familyName.trim();
    if (!trimmed) return 'gia đình bạn';
    if (trimmed.toLowerCase().startsWith('nhà ')) {
      return `gia đình ${trimmed.slice(4).trim()}`;
    }
    return `gia đình ${trimmed}`;
  };

  return (
    <HouseholdContext.Provider
      value={{
        familyName,
        houseType,
        houseTypeLabel: HOUSE_TYPE_LABELS[houseType],
        floors,
        location,
        areas,
        members,
        inviteCode,
        displayFamilyGreeting: getGreetingName(),
        setFamilyName,
        setHouseType,
        setFloors,
        setLocation,
        addArea,
        removeArea,
        addMember,
        updateMember,
        removeMember,
      }}
    >
      {children}
    </HouseholdContext.Provider>
  );
};

export const useHousehold = (): HouseholdContextType => {
  const context = useContext(HouseholdContext);
  if (!context) {
    throw new Error('useHousehold must be used within a HouseholdProvider');
  }
  return context;
};
