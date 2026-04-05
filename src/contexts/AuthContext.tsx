import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export type UserType = 'industry' | 'landowner' | 'admin';
export type ApprovalStatus = 'pending' | 'approved' | 'rejected';

export interface IndustryUser {
  id: string;
  type: 'industry';
  companyName: string;
  industryType: string;
  areaSqYard: number;
  email: string;
  contactNumber: string;
  status: ApprovalStatus;
  createdAt: string;
}

export interface LandownerUser {
  id: string;
  type: 'landowner';
  name: string;
  industrySqYard: number;
  greenLandSqYard: number;
  email: string;
  contactNumber: string;
  area: string;
  status: ApprovalStatus;
  createdAt: string;
}

export interface AdminUser {
  id: string;
  type: 'admin';
  name: string;
  email: string;
}

export type User = IndustryUser | LandownerUser | AdminUser;

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  registerIndustry: (data: Omit<IndustryUser, 'id' | 'status' | 'createdAt' | 'type'>) => Promise<boolean>;
  registerLandowner: (data: Omit<LandownerUser, 'id' | 'status' | 'createdAt' | 'type'>) => Promise<boolean>;
  approveUser: (userId: string) => void;
  rejectUser: (userId: string) => void;
  getAllUsers: () => User[];
  pendingUsers: (IndustryUser | LandownerUser)[];
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

// Simulated database
const STORAGE_KEY = 'carbon_credit_users';
const CURRENT_USER_KEY = 'carbon_credit_current_user';

const getStoredUsers = (): User[] => {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored) {
    const users = JSON.parse(stored);
    // Ensure existing seed users are present
    const hasExistingIndustry = users.some((u: User) => u.email?.toLowerCase() === 'tazeenamir969@gmail.com');
    const hasExistingLandowner = users.some((u: User) => u.email?.toLowerCase() === 'tazeen3@example.com');
    let updated = false;
    if (!hasExistingIndustry) {
      users.push({
        id: 'industry-existing-1',
        type: 'industry',
        companyName: 'Tech',
        industryType: 'Technology',
        areaSqYard: 2000,
        email: 'tazeenamir969@gmail.com',
        contactNumber: '1234567890',
        status: 'approved',
        createdAt: '2024-01-01T00:00:00.000Z',
      });
      updated = true;
    }
    if (!hasExistingLandowner) {
      users.push({
        id: 'landowner-existing-1',
        type: 'landowner',
        name: 'Crescent Landowner',
        industrySqYard: 1000,
        greenLandSqYard: 5000,
        email: 'tazeen3@example.com',
        contactNumber: '0987654321',
        area: 'Green Valley',
        status: 'approved',
        createdAt: '2024-01-01T00:00:00.000Z',
      });
      updated = true;
    }
    if (updated) localStorage.setItem(STORAGE_KEY, JSON.stringify(users));
    return users;
  }

  const initialUsers: User[] = [
    { id: 'admin-1', type: 'admin', name: 'Admin', email: 'admin@carboncredit.com' },
    {
      id: 'industry-existing-1',
      type: 'industry',
      companyName: 'Tech',
      industryType: 'Technology',
      areaSqYard: 2000,
      email: 'tazeenamir969@gmail.com',
      contactNumber: '1234567890',
      status: 'approved',
      createdAt: '2024-01-01T00:00:00.000Z',
    },
    {
      id: 'landowner-existing-1',
      type: 'landowner',
      name: 'Crescent Landowner',
      industrySqYard: 1000,
      greenLandSqYard: 5000,
      email: 'tazeen3@example.com',
      contactNumber: '0987654321',
      area: 'Green Valley',
      status: 'approved',
      createdAt: '2024-01-01T00:00:00.000Z',
    },
  ];
  localStorage.setItem(STORAGE_KEY, JSON.stringify(initialUsers));
  return initialUsers;
};

const saveUsers = (users: User[]) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(users));
};

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [users, setUsers] = useState<User[]>([]);

  useEffect(() => {
    const storedUsers = getStoredUsers();
    setUsers(storedUsers);
    const currentUserStr = localStorage.getItem(CURRENT_USER_KEY);
    if (currentUserStr) {
      const currentUser = JSON.parse(currentUserStr);
      const updatedUser = storedUsers.find((u) => u.id === currentUser.id);
      if (updatedUser) setUser(updatedUser);
    }
    setIsLoading(false);
  }, []);

  const login = async (email: string, _password: string): Promise<boolean> => {
    const foundUser = users.find((u) => u.email.toLowerCase() === email.toLowerCase());
    if (foundUser) {
      setUser(foundUser);
      localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(foundUser));
      return true;
    }
    return false;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem(CURRENT_USER_KEY);
    localStorage.removeItem('currentPortal');
  };

  const registerIndustry = async (
    data: Omit<IndustryUser, 'id' | 'status' | 'createdAt' | 'type'>
  ): Promise<boolean> => {
    const newUser: IndustryUser = {
      ...data,
      id: `industry-${Date.now()}`,
      type: 'industry',
      status: 'pending',
      createdAt: new Date().toISOString(),
    };
    const updatedUsers = [...users, newUser];
    setUsers(updatedUsers);
    saveUsers(updatedUsers);
    setUser(newUser);
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(newUser));
    return true;
  };

  const registerLandowner = async (
    data: Omit<LandownerUser, 'id' | 'status' | 'createdAt' | 'type'>
  ): Promise<boolean> => {
    const newUser: LandownerUser = {
      ...data,
      id: `landowner-${Date.now()}`,
      type: 'landowner',
      status: 'pending',
      createdAt: new Date().toISOString(),
    };
    const updatedUsers = [...users, newUser];
    setUsers(updatedUsers);
    saveUsers(updatedUsers);
    setUser(newUser);
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(newUser));
    return true;
  };

  const pendingUsers = users.filter(
    (u) =>
      (u.type === 'industry' || u.type === 'landowner') &&
      (u as IndustryUser | LandownerUser).status === 'pending'
  ) as (IndustryUser | LandownerUser)[];

  const approveUser = (userId: string) => {
    const updatedUsers = users.map((u) => {
      if (u.id === userId && (u.type === 'industry' || u.type === 'landowner')) {
        return { ...u, status: 'approved' as ApprovalStatus };
      }
      return u;
    });
    setUsers(updatedUsers);
    saveUsers(updatedUsers);
    if (user?.id === userId) {
      const updated = updatedUsers.find((u) => u.id === userId)!;
      setUser(updated);
      localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(updated));
    }
  };

  const rejectUser = (userId: string) => {
    const updatedUsers = users.map((u) => {
      if (u.id === userId && (u.type === 'industry' || u.type === 'landowner')) {
        return { ...u, status: 'rejected' as ApprovalStatus };
      }
      return u;
    });
    setUsers(updatedUsers);
    saveUsers(updatedUsers);
  };

  const getAllUsers = () => users;

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        login,
        logout,
        registerIndustry,
        registerLandowner,
        approveUser,
        rejectUser,
        getAllUsers,
        pendingUsers,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
