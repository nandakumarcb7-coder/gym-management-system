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
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [paymentsRes] = await Promise.all([
        api.get('/fees'),
      ]);
      setPayments(paymentsRes.data.data);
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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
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
          {/* Desktop Table View */}
          <div className="hidden md:block">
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
          </div>

          {/* Mobile Card List View */}
          <div className="grid grid-cols-1 gap-4 p-4 md:hidden">
            {payments.length === 0 ? (
              <div className="py-10 text-center text-muted-foreground flex flex-col items-center justify-center">
                <CreditCard className="h-10 w-10 mb-2 opacity-20" />
                No payment history found.
              </div>
            ) : (
              payments.map((payment) => (
                <div key={payment.id} className="p-4 border rounded-lg hover:bg-muted/50 transition-colors space-y-3 bg-card shadow-sm">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-foreground">
                      {payment.member?.name || 'Unknown Member'}
                    </span>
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
                  </div>

                  <div className="space-y-1.5 pt-2 border-t border-dashed text-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Phone:</span>
                      <a href={`tel:${payment.member?.phone}`} className="font-mono text-primary hover:underline">{payment.member?.phone || 'N/A'}</a>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Paid Date:</span>
                      <span className="font-medium flex items-center">
                        <Calendar className="h-3 w-3 mr-1 opacity-50" />
                        {new Date(payment.date).toLocaleDateString()}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Next Due:</span>
                      <span className="font-bold flex items-center text-orange-600">
                        <AlertCircle className="h-3 w-3 mr-1" />
                        {payment.nextDueDate ? new Date(payment.nextDueDate).toLocaleDateString() : 'N/A'}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t">
                    <span className="text-muted-foreground text-xs">Amount:</span>
                    <span className="font-bold text-sm text-green-600">₹{Number(payment.amount).toLocaleString()}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
