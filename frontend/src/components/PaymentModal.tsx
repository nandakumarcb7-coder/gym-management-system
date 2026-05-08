import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from './ui/dialog';
import { Button } from './ui/button';
import { Label } from './ui/label';
import { Input } from './ui/input';
import { api } from '../services/api';
import { useToast } from '../hooks/use-toast';
import { useOverdue } from '../contexts/OverdueContext';

interface PaymentModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  defaultMemberId?: string;
  defaultAmount?: string;
  onSuccess?: () => void;
}

export function PaymentModal({ isOpen, onOpenChange, defaultMemberId, defaultAmount, onSuccess }: PaymentModalProps) {
  const [members, setMembers] = useState<any[]>([]);
  const { toast } = useToast();
  const { refreshOverdue } = useOverdue();

  const [formData, setFormData] = useState({
    memberId: defaultMemberId || '',
    amount: defaultAmount || '',
    method: 'Cash'
  });

  useEffect(() => {
    if (isOpen) {
      setFormData(prev => ({
        ...prev,
        memberId: defaultMemberId || prev.memberId,
        amount: defaultAmount || prev.amount
      }));
      fetchMembers();
    }
  }, [isOpen, defaultMemberId, defaultAmount]);

  const fetchMembers = async () => {
    try {
      const response = await api.get('/members');
      if (response.data.success) {
        setMembers(response.data.data);
      }
    } catch (error) {
      console.error('Failed to fetch members for payment modal', error);
    }
  };

  const handleMarkPaid = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/fees/mark-paid', {
        memberId: parseInt(formData.memberId),
        amount: parseFloat(formData.amount),
        method: formData.method
      });
      toast({ title: 'Success', description: 'Payment recorded successfully' });
      onOpenChange(false);
      setFormData({ memberId: '', amount: '', method: 'Cash' });
      await refreshOverdue();
      if (onSuccess) onSuccess();
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to record payment', variant: 'destructive' });
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Record New Payment</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleMarkPaid} className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="f-member">Select Member</Label>
            <select 
              id="f-member"
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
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
            <Label htmlFor="f-amount">Amount (₹)</Label>
            <Input 
              id="f-amount" 
              type="number" 
              placeholder="0.00"
              value={formData.amount} 
              onChange={(e) => setFormData({...formData, amount: e.target.value})} 
              required 
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="f-method">Payment Method</Label>
            <select 
              id="f-method"
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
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
