import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from './ui/dialog';
import { Button } from './ui/button';
import { useOverdue } from '../contexts/OverdueContext';
import { AlertCircle, CreditCard, Eye } from 'lucide-react';
import { Badge } from './ui/badge';
import { useNavigate } from 'react-router-dom';
import { PaymentModal } from './PaymentModal';

export function OverdueModal() {
  const { overdueMembers, loading, totalPendingOverall } = useOverdue();
  const [isOpen, setIsOpen] = useState(false);
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [selectedMember, setSelectedMember] = useState<{ id: string, amount: string } | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && overdueMembers.length > 0) {
      const todayStr = new Date().toISOString().split('T')[0];
      const dismissedDate = localStorage.getItem('dismissedOverdueAlert');
      if (dismissedDate !== todayStr) {
        setIsOpen(true);
      }
    }
  }, [loading, overdueMembers]);

  const handleClose = () => {
    const todayStr = new Date().toISOString().split('T')[0];
    localStorage.setItem('dismissedOverdueAlert', todayStr);
    setIsOpen(false);
  };

  const handlePay = (member: any) => {
    setSelectedMember({ id: member.id.toString(), amount: member.totalPendingAmount.toString() });
    setPaymentModalOpen(true);
  };

  const handleViewDetails = (id: number) => {
    setIsOpen(false);
    navigate(`/members/${id}`);
  };

  if (overdueMembers.length === 0) return null;

  return (
    <>
      <Dialog open={isOpen} onOpenChange={handleClose}>
        <DialogContent className="sm:max-w-[600px] max-h-[80vh] flex flex-col">
          <DialogHeader>
            <DialogTitle className="flex items-center text-destructive text-xl">
              <AlertCircle className="mr-2 h-6 w-6" />
              Overdue Payments Alert
            </DialogTitle>
          </DialogHeader>
          
          <div className="bg-destructive/10 p-3 rounded-md mb-4 flex justify-between items-center border border-destructive/20">
            <div className="font-medium text-destructive">
              {overdueMembers.length} Members Overdue
            </div>
            <div className="font-bold text-destructive">
              Total Pending: ₹{totalPendingOverall.toLocaleString()}
            </div>
          </div>

          <div className="overflow-y-auto pr-2 custom-scrollbar flex-1">
            <div className="space-y-3">
              {overdueMembers.map((member) => (
                <div key={member.id} className="border p-4 rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-destructive/30 transition-colors">
                  <div>
                    <h4 className="font-bold">{member.name}</h4>
                    <p className="text-sm text-muted-foreground">{member.phone}</p>
                    <div className="mt-1 flex items-center gap-2 flex-wrap">
                      <span className="text-sm text-muted-foreground">Due: {new Date(member.nextDueDate).toLocaleDateString()}</span>
                      <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200">
                        {member.delayDays} days late
                      </Badge>
                    </div>
                  </div>
                  <div className="flex flex-col gap-2 min-w-[120px]">
                    <Button size="sm" variant="outline" className="w-full justify-start" onClick={() => handleViewDetails(member.id)}>
                      <Eye className="mr-2 h-4 w-4" /> View Details
                    </Button>
                    <Button size="sm" className="w-full justify-start bg-green-600 hover:bg-green-700 text-white" onClick={() => handlePay(member)}>
                      <CreditCard className="mr-2 h-4 w-4" /> Mark as Paid
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
          
          <DialogFooter className="mt-4">
            <Button variant="outline" onClick={handleClose}>Close for today</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <PaymentModal 
        isOpen={paymentModalOpen} 
        onOpenChange={setPaymentModalOpen} 
        defaultMemberId={selectedMember?.id}
        defaultAmount={selectedMember?.amount}
      />
    </>
  );
}
