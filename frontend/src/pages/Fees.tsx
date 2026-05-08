import { useEffect, useState } from 'react';
import { api } from '@/services/api';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { useToast } from '../hooks/use-toast';
import { CreditCard, Calendar, CheckCircle2, AlertCircle } from 'lucide-react';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { PaymentModal } from '../components/PaymentModal';

export function Fees() {
  const [payments, setPayments] = useState<any[]>([]);
  const [members, setMembers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [paymentsRes, membersRes] = await Promise.all([
        api.get('/fees'),
        api.get('/members')
      ]);
      setPayments(paymentsRes.data.data);
      setMembers(membersRes.data.data);
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to fetch data', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  const handlePaymentSuccess = () => {
    fetchData();
  };

  if (loading) return <div className="p-8 text-center">Loading payment records...</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Fees & Dues</h2>
          <p className="text-muted-foreground">Track member payments and pending dues.</p>
        </div>
        <Button className="bg-green-600 hover:bg-green-700 text-white" onClick={() => setIsModalOpen(true)}>
          <CreditCard className="mr-2 h-4 w-4" /> Mark as Paid
        </Button>
        <PaymentModal 
          isOpen={isModalOpen} 
          onOpenChange={setIsModalOpen} 
          onSuccess={handlePaymentSuccess} 
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Transactions</CardTitle>
          <CardDescription>A detailed history of gym fee collections.</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Member</TableHead>
                <TableHead>Phone Number</TableHead>
                <TableHead>Payment Date</TableHead>
                <TableHead>Next Due Date</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Amount</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {payments.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-10 text-muted-foreground">
                    <CreditCard className="mx-auto h-10 w-10 mb-2 opacity-20" />
                    No payment history found.
                  </TableCell>
                </TableRow>
              ) : (
                payments.map((payment) => (
                  <TableRow key={payment.id}>
                    <TableCell className="font-medium">
                      {payment.member?.name || 'Unknown Member'}
                    </TableCell>
                    <TableCell>{payment.member?.phone || 'N/A'}</TableCell>
                    <TableCell>
                      <div className="flex items-center text-sm">
                        <Calendar className="h-3 w-3 mr-2 opacity-50" />
                        {new Date(payment.date).toLocaleDateString()}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center text-sm font-medium text-orange-600">
                        <AlertCircle className="h-3 w-3 mr-2" />
                        {payment.nextDueDate ? new Date(payment.nextDueDate).toLocaleDateString() : 'N/A'}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge 
                        variant={payment.status === 'Paid' ? 'default' : 'destructive'}
                        className={payment.status === 'Paid' ? 'bg-green-100 text-green-700 border-green-200 hover:bg-green-100' : ''}
                      >
                        {payment.status === 'Paid' ? (
                          <CheckCircle2 className="h-3 w-3 mr-1" />
                        ) : (
                          <AlertCircle className="h-3 w-3 mr-1" />
                        )}
                        {payment.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right font-bold text-green-600">
                      ₹{Number(payment.amount).toLocaleString()}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
