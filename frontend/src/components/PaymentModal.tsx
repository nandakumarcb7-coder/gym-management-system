import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from './ui/dialog';
import { Button } from './ui/button';
import { Label } from './ui/label';
import { Input } from './ui/input';
import { api } from '../services/api';
import { useToast } from '../hooks/use-toast';
import { useOverdue } from '../contexts/OverdueContext';
import { AlertTriangle } from 'lucide-react';

interface PaymentModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  defaultMemberId?: string;
  defaultAmount?: string;
  onSuccess?: () => void;
}

export function PaymentModal({ isOpen, onOpenChange, defaultMemberId, defaultAmount, onSuccess }: PaymentModalProps) {
  const [members, setMembers] = useState<any[]>([]);
  const [dueMembers, setDueMembers] = useState<any[]>([]);
  const { toast } = useToast();
  const { refreshOverdue } = useOverdue();

  const [formData, setFormData] = useState({
    memberId: defaultMemberId || '',
    amount: defaultAmount || '',
    method: 'Cash'
  });

  const [showDoublePaymentConfirm, setShowDoublePaymentConfirm] = useState(false);
  const [selectedMemberObj, setSelectedMemberObj] = useState<any>(null);
  const [isDueMember, setIsDueMember] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setFormData({
        memberId: defaultMemberId || '',
        amount: defaultAmount || '',
        method: 'Cash'
      });
      setShowDoublePaymentConfirm(false);
      fetchMembersAndDues();
    }
  }, [isOpen, defaultMemberId, defaultAmount]);

  const fetchMembersAndDues = async () => {
    try {
      const [membersRes, duesRes] = await Promise.all([
        api.get('/members'),
        api.get('/fees/dues')
      ]);
      if (membersRes.data.success) {
        setMembers(membersRes.data.data);
      }
      if (duesRes.data.success) {
        setDueMembers(duesRes.data.data);
      }
    } catch (error) {
      console.error('Failed to fetch data for payment modal', error);
    }
  };

  // Track selected member details and dues
  useEffect(() => {
    if (formData.memberId) {
      const mId = parseInt(formData.memberId);
      const member = members.find(m => m.id === mId);
      setSelectedMemberObj(member);

      const dueMember = dueMembers.find(d => d.id === mId);
      if (dueMember) {
        setIsDueMember(true);
        // Only override if not already provided by defaultAmount
        if (!defaultAmount) {
          setFormData(prev => ({ ...prev, amount: dueMember.remainingDue.toString() }));
        }
      } else {
        // If not in the due list, check if they have already paid for the current cycle
        if (member && member.nextDueDate) {
          const nextDue = new Date(member.nextDueDate);
          const cycleStart = new Date(nextDue);
          cycleStart.setDate(cycleStart.getDate() - 28);
          
          const lastPayment = member.lastPaymentDate ? new Date(member.lastPaymentDate) : null;
          
          if (lastPayment && lastPayment >= cycleStart) {
            // They have already paid for the current cycle
            setIsDueMember(false);
            if (!defaultAmount) {
              setFormData(prev => ({ ...prev, amount: '' }));
            }
          } else {
            // They haven't paid yet for the current cycle, so they can pay normally without warning
            setIsDueMember(true);
            if (!defaultAmount) {
              const monthlyAmount = member.monthlyAmount || 1000;
              setFormData(prev => ({ ...prev, amount: monthlyAmount.toString() }));
            }
          }
        } else {
          setIsDueMember(false);
          if (!defaultAmount) {
            setFormData(prev => ({ ...prev, amount: '' }));
          }
        }
      }
    } else {
      setSelectedMemberObj(null);
      setIsDueMember(false);
    }
    setShowDoublePaymentConfirm(false);
  }, [formData.memberId, members, dueMembers, defaultAmount]);

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.memberId || !formData.amount) return;

    // Check if the member has already paid their full amount (i.e. not in due list)
    if (!isDueMember) {
      const confirmProceed = window.confirm(
        `${selectedMemberObj?.name || 'This member'} has already paid the full amount for the current cycle. Are you sure you want to record another payment?`
      );
      if (!confirmProceed) return;
    }

    submitPayment();
  };

  const submitPayment = async () => {
    try {
      await api.post('/fees/mark-paid', {
        memberId: parseInt(formData.memberId),
        amount: parseFloat(formData.amount),
        method: formData.method
      });
      toast({ title: 'Success', description: 'Payment recorded successfully', variant: 'success' });
      onOpenChange(false);
      setFormData({ memberId: '', amount: '', method: 'Cash' });
      setShowDoublePaymentConfirm(false);
      await refreshOverdue();
      window.dispatchEvent(new Event('gym-data-updated'));
      if (onSuccess) onSuccess();
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to record payment', variant: 'destructive' });
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px] max-h-[85vh] overflow-y-auto pr-6">
        <DialogHeader>
          <DialogTitle>Record New Payment</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleFormSubmit} className="space-y-4 py-4">
          {!isDueMember && formData.memberId && (
            <div className="flex items-start gap-3 p-3.5 rounded-lg bg-yellow-50 border border-yellow-200 text-yellow-800 dark:bg-yellow-950/30 dark:border-yellow-900/50 dark:text-yellow-400 text-sm">
              <AlertTriangle className="h-5 w-5 shrink-0 mt-0.5 text-yellow-600" />
              <div>
                <p className="font-semibold">Already Paid</p>
                <p className="text-xs mt-0.5">
                  {selectedMemberObj?.name || 'This member'} has already paid the full amount for the current cycle.
                </p>
              </div>
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="f-member">Select Member</Label>
            <select 
              id="f-member"
              className="flex h-10 w-full rounded-[12px] border border-input bg-background px-3.5 py-2 text-sm transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/25 focus-visible:border-ring"
              value={formData.memberId}
              onChange={(e) => setFormData({...formData, memberId: e.target.value})}
              required
              disabled={!!defaultMemberId}
            >
              <option value="">Select a member</option>
              {members.map(m => (
                <option key={m.id} value={m.id}>{m.name} ({m.phone})</option>
              ))}
            </select>
          </div>
          
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <Label htmlFor="f-amount">Amount (₹)</Label>
              {formData.memberId && (
                <span className={`text-xs font-semibold ${isDueMember ? 'text-orange-600' : 'text-green-600'}`}>
                  {isDueMember ? 'Pending Dues' : 'Fully Paid'}
                </span>
              )}
            </div>
            <Input 
              id="f-amount" 
              type="number" 
              placeholder="0.00"
              value={formData.amount} 
              onChange={(e) => setFormData({...formData, amount: e.target.value})} 
              required 
            />
            {isDueMember && (
              <p className="text-xs text-muted-foreground">
                Pre-filled with the outstanding balance.
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="f-method">Payment Method</Label>
            <select 
              id="f-method"
              className="flex h-10 w-full rounded-[12px] border border-input bg-background px-3.5 py-2 text-sm transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/25 focus-visible:border-ring"
              value={formData.method}
              onChange={(e) => setFormData({...formData, method: e.target.value})}
            >
              <option>Cash</option>
              <option>UPI / GPay</option>
              <option>Card</option>
              <option>Bank Transfer</option>
            </select>
          </div>

          <DialogFooter>
            <Button type="submit" className="w-full bg-green-600 hover:bg-green-700 text-white">
              Confirm Payment
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
