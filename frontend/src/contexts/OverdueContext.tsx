import { createContext, useContext, useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import { api } from '../services/api';
import { useAuth } from './AuthContext';

interface OverdueMember {
  id: number;
  name: string;
  phone: string;
  plan: string;
  nextDueDate: string;
  delayDays: number;
  missedBillingCycles: number;
  totalPendingAmount: number;
  overdueSinceDate: string;
}

interface OverdueContextType {
  overdueMembers: OverdueMember[];
  loading: boolean;
  refreshOverdue: () => Promise<void>;
  totalPendingOverall: number;
}

const OverdueContext = createContext<OverdueContextType | undefined>(undefined);

export function OverdueProvider({ children }: { children: ReactNode }) {
  const [overdueMembers, setOverdueMembers] = useState<OverdueMember[]>([]);
  const [loading, setLoading] = useState(true);
  const { token } = useAuth();

  const refreshOverdue = async () => {
    if (!token) return;
    try {
      setLoading(true);
      const response = await api.get('/members/overdue');
      if (response.data.success) {
        setOverdueMembers(response.data.data);
      }
    } catch (error) {
      console.error('Failed to fetch overdue members', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      refreshOverdue();
      const interval = setInterval(refreshOverdue, 60000 * 5); // 5 mins
      return () => clearInterval(interval);
    } else {
      setOverdueMembers([]);
    }
  }, [token]);

  const totalPendingOverall = overdueMembers.reduce((sum, member) => sum + member.totalPendingAmount, 0);

  return (
    <OverdueContext.Provider value={{ overdueMembers, loading, refreshOverdue, totalPendingOverall }}>
      {children}
    </OverdueContext.Provider>
  );
}

export function useOverdue() {
  const context = useContext(OverdueContext);
  if (context === undefined) {
    throw new Error('useOverdue must be used within an OverdueProvider');
  }
  return context;
}
