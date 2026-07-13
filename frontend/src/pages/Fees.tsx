import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { api } from '@/services/api';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { useToast } from '../hooks/use-toast';
import { CreditCard, Calendar, CheckCircle2, AlertCircle, Phone, Coins, Filter } from 'lucide-react';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { PaymentModal } from '../components/PaymentModal';

export function Fees() {
  const location = useLocation();
  const [payments, setPayments] = useState<any[]>([]);
  const [dueMembers, setDueMembers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const [activeTab, setActiveTab] = useState<'paid' | 'due'>('paid');
  const [highlightedId, setHighlightedId] = useState<number | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMemberId, setModalMemberId] = useState<string | undefined>(undefined);
  const [modalAmount, setModalAmount] = useState<string | undefined>(undefined);
  const [selectedMonth, setSelectedMonth] = useState<string>('All');

  useEffect(() => {
    fetchData();
    const handleDataUpdate = () => fetchData();
    window.addEventListener('gym-data-updated', handleDataUpdate);
    return () => window.removeEventListener('gym-data-updated', handleDataUpdate);
  }, []);

  useEffect(() => {
    if (!loading && location.state) {
      const stateObj = location.state as any;
      if (stateObj.activeTab) {
        setActiveTab(stateObj.activeTab);
      }
      if (stateObj.highlightMemberId) {
        const memberId = Number(stateObj.highlightMemberId);
        setHighlightedId(memberId);
        
        // Wait for tab switch and rendering
        setTimeout(() => {
          const element = document.getElementById(`due-member-${memberId}`) || document.getElementById(`due-member-mobile-${memberId}`);
          if (element) {
            element.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }
        }, 150);

        // Remove the highlight after 3 seconds
        const timer = setTimeout(() => {
          setHighlightedId(null);
        }, 3000);
        return () => clearTimeout(timer);
      }
    }
  }, [loading, location.state]);

  const fetchData = async () => {
    try {
      if (payments.length === 0 && dueMembers.length === 0) {
        setLoading(true);
      }
      const [paymentsRes, duesRes] = await Promise.all([
        api.get('/fees'),
        api.get('/fees/dues')
      ]);
      setPayments(paymentsRes.data.data);
      setDueMembers(duesRes.data.data);
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to fetch data', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  const handlePaymentSuccess = () => {
    fetchData();
  };

  const handleMarkPaidForMember = (memberId: number, amount: number) => {
    setModalMemberId(memberId.toString());
    setModalAmount(amount.toString());
    setIsModalOpen(true);
  };

  const getMonthYearString = (dateStr: string) => {
    if (!dateStr) return 'Unknown';
    const date = new Date(dateStr);
    return date.toLocaleString('default', { month: 'long', year: 'numeric' });
  };

  const formatDate = (dateStr: string) => {
    if (!dateStr) return 'N/A';
    return new Date(dateStr).toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  // Group payments by Month
  const monthsList: string[] = [];
  const paymentsByMonth: Record<string, any[]> = {};
  
  payments.forEach(p => {
    const month = getMonthYearString(p.date);
    if (!paymentsByMonth[month]) {
      paymentsByMonth[month] = [];
      monthsList.push(month);
    }
    paymentsByMonth[month].push(p);
  });

  if (loading && payments.length === 0 && dueMembers.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] space-y-4">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
        <p className="text-muted-foreground text-sm font-medium animate-pulse">Loading payment records...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Fees & Dues</h2>
          <p className="text-muted-foreground">Track member payments and pending dues.</p>
        </div>
        <Button className="bg-green-600 hover:bg-green-700 text-white" onClick={() => {
          setModalMemberId(undefined);
          setModalAmount(undefined);
          setIsModalOpen(true);
        }}>
          <CreditCard className="mr-2 h-4 w-4" /> Mark as Paid
        </Button>
      </div>

      {/* Tabs Controller */}
      <div className="flex border-b border-muted">
        <button
          onClick={() => setActiveTab('paid')}
          className={`flex items-center gap-2 px-6 py-3 font-semibold text-sm border-b-2 transition-all ${
            activeTab === 'paid'
              ? 'border-green-600 text-green-700 dark:text-green-500'
              : 'border-transparent text-muted-foreground hover:text-foreground hover:border-muted'
          }`}
        >
          <CheckCircle2 className="h-4 w-4" /> Fee (Paid)
          <Badge className="ml-1 bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300 pointer-events-none">
            {payments.length}
          </Badge>
        </button>
        <button
          onClick={() => setActiveTab('due')}
          className={`flex items-center gap-2 px-6 py-3 font-semibold text-sm border-b-2 transition-all ${
            activeTab === 'due'
              ? 'border-red-500 text-red-600 dark:text-red-400'
              : 'border-transparent text-muted-foreground hover:text-foreground hover:border-muted'
          }`}
        >
          <AlertCircle className="h-4 w-4" /> Due List
          <Badge variant="destructive" className="ml-1 pointer-events-none">
            {dueMembers.length}
          </Badge>
        </button>
      </div>

      {/* Tab Contents: PAID (FEE) */}
      {activeTab === 'paid' && (
        <Card className="shadow-md border border-muted">
          <CardHeader className="flex flex-col md:flex-row md:items-center justify-between pb-4 space-y-2 md:space-y-0">
            <div>
              <CardTitle className="text-xl flex items-center gap-2">
                <Coins className="h-5 w-5 text-green-600" />
                Recent Transactions
              </CardTitle>
              <CardDescription>A detailed history of gym fee collections grouped by month.</CardDescription>
            </div>
            
            {/* Monthly Filter */}
            {monthsList.length > 0 && (
              <div className="flex items-center gap-2">
                <Filter className="h-4 w-4 text-muted-foreground" />
                <select
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(e.target.value)}
                  className="flex h-9 w-[180px] rounded-md border border-input bg-transparent px-3 py-1 text-xs shadow-sm focus:outline-none focus:ring-1 focus:ring-ring"
                >
                  <option value="All">All Months</option>
                  {monthsList.map(m => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                </select>
              </div>
            )}
          </CardHeader>
          
          <CardContent className="p-0">
            {payments.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                <CreditCard className="mx-auto h-12 w-12 mb-3 opacity-20" />
                No payment history found.
              </div>
            ) : (
              <div className="divide-y divide-muted">
                {monthsList
                  .filter(month => selectedMonth === 'All' || month === selectedMonth)
                  .map(month => (
                    <div key={month} className="space-y-2 p-4 md:p-6 bg-muted/10">
                      <h3 className="text-md font-bold text-muted-foreground border-l-4 border-green-500 pl-2 mb-4">
                        {month}
                      </h3>
                      
                      {/* Desktop Table View */}
                      <div className="hidden md:block overflow-hidden border rounded-lg bg-card">
                        <Table>
                          <TableHeader className="bg-muted/50">
                            <TableRow>
                              <TableHead className="w-[100px]">Member ID</TableHead>
                              <TableHead>Name</TableHead>
                              <TableHead>Contact Number</TableHead>
                              <TableHead>Payment Date</TableHead>
                              <TableHead>Payment Method</TableHead>
                              <TableHead>Status</TableHead>
                              <TableHead className="text-right">Fee Amount</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {paymentsByMonth[month].map((payment) => {
                              const isPartial = payment.status === 'Partially Paid' || (payment.expectedAmount && Number(payment.amount) < Number(payment.expectedAmount));
                              return (
                                <TableRow key={payment.id} className="hover:bg-muted/50">
                                  <TableCell className="font-semibold text-muted-foreground">
                                    #{payment.member?.id || 'N/A'}
                                  </TableCell>
                                  <TableCell className="font-medium text-foreground">
                                    {payment.member?.name || 'Unknown Member'}
                                  </TableCell>
                                  <TableCell className="font-mono text-xs">
                                    {payment.member?.phone || 'N/A'}
                                  </TableCell>
                                  <TableCell>
                                    <div className="flex items-center text-xs">
                                      <Calendar className="h-3.5 w-3.5 mr-1.5 text-muted-foreground" />
                                      {formatDate(payment.date)}
                                    </div>
                                  </TableCell>
                                  <TableCell>
                                    <Badge variant="outline" className="text-xs">
                                      {payment.method}
                                    </Badge>
                                  </TableCell>
                                  <TableCell>
                                    <Badge 
                                      className={payment.status === 'Paid' 
                                        ? 'bg-emerald-500 hover:bg-emerald-600 text-white border-transparent text-xs' 
                                        : 'bg-yellow-500 hover:bg-yellow-600 text-white border-transparent text-xs'}
                                    >
                                      {payment.status || 'Paid'}
                                    </Badge>
                                  </TableCell>
                                  <TableCell className={`text-right font-bold ${isPartial ? 'text-yellow-600 dark:text-yellow-500' : (payment.type === 'Registration' ? 'text-blue-600 dark:text-blue-500' : 'text-green-600')}`}>
                                    <div className="flex flex-col items-end">
                                      <span>₹{Number(payment.amount).toLocaleString()}</span>
                                      {isPartial && <span className="text-[10px] font-medium text-yellow-600 dark:text-yellow-400">(Partial Payment)</span>}
                                      {payment.type === 'Registration' && <span className="text-[10px] font-medium text-blue-600 dark:text-blue-400">(Registration Fee)</span>}
                                    </div>
                                  </TableCell>
                                </TableRow>
                              );
                            })}
                          </TableBody>
                        </Table>
                      </div>

                      {/* Mobile Card List View */}
                      <div className="grid grid-cols-1 gap-3 md:hidden">
                        {paymentsByMonth[month].map((payment) => {
                          const isPartial = payment.status === 'Partially Paid' || (payment.expectedAmount && Number(payment.amount) < Number(payment.expectedAmount));
                          return (
                            <div key={payment.id} className="p-4 border rounded-lg bg-card shadow-sm space-y-2">
                              <div className="flex items-center justify-between border-b pb-1.5">
                                <span className="font-bold text-foreground">
                                  {payment.member?.name || 'Unknown Member'}
                                </span>
                                <div className="text-right">
                                  <span className={`font-bold ${isPartial ? 'text-yellow-600 dark:text-yellow-500' : (payment.type === 'Registration' ? 'text-blue-600 dark:text-blue-500' : 'text-green-600')}`}>
                                    ₹{Number(payment.amount).toLocaleString()}
                                  </span>
                                  {isPartial && <span className="text-[9px] block text-yellow-600 dark:text-yellow-400 font-medium">(Partial Payment)</span>}
                                  {payment.type === 'Registration' && <span className="text-[9px] block text-blue-600 dark:text-blue-400 font-medium">(Registration Fee)</span>}
                                </div>
                              </div>
                              <div className="grid grid-cols-2 gap-y-1.5 text-xs">
                                <span className="text-muted-foreground">Member ID:</span>
                                <span className="font-semibold text-right">#{payment.member?.id || 'N/A'}</span>
                                
                                <span className="text-muted-foreground">Contact:</span>
                                <span className="font-mono text-right">{payment.member?.phone || 'N/A'}</span>

                                <span className="text-muted-foreground">Paid Date:</span>
                                <span className="font-medium text-right flex items-center justify-end">
                                  <Calendar className="h-3 w-3 mr-1 text-muted-foreground" />
                                  {formatDate(payment.date)}
                                </span>

                                <span className="text-muted-foreground">Method:</span>
                                <span className="text-right">
                                  <Badge variant="outline" className="text-[10px] py-0 px-1.5">
                                    {payment.method}
                                  </Badge>
                                </span>

                                <span className="text-muted-foreground">Status:</span>
                                <span className="text-right">
                                  <Badge 
                                    className={payment.status === 'Paid' 
                                      ? 'bg-emerald-500 hover:bg-emerald-600 text-white border-transparent text-[10px] py-0 px-1.5' 
                                      : 'bg-yellow-500 hover:bg-yellow-600 text-white border-transparent text-[10px] py-0 px-1.5'}
                                  >
                                    {payment.status || 'Paid'}
                                  </Badge>
                                </span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))
                }
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Tab Contents: DUE LIST */}
      {activeTab === 'due' && (
        <Card className="shadow-md border border-muted">
          <CardHeader>
            <CardTitle className="text-xl flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-red-500" />
              Outstanding Dues
            </CardTitle>
            <CardDescription>Gym members with overdue fee schedules that need to be collected.</CardDescription>
          </CardHeader>
          
          <CardContent className="p-0">
            {dueMembers.length === 0 ? (
              <div className="text-center py-16 text-muted-foreground">
                <CheckCircle2 className="mx-auto h-12 w-12 mb-3 text-green-500 opacity-45 animate-pulse" />
                Fantastic! All members have cleared their dues.
              </div>
            ) : (
              <>
                {/* Desktop Table View */}
                <div className="hidden md:block overflow-hidden border rounded-lg mx-6 mb-6">
                  <Table>
                    <TableHeader className="bg-muted/50">
                      <TableRow>
                        <TableHead className="w-[100px]">Member ID</TableHead>
                        <TableHead>Name</TableHead>
                        <TableHead>Plan</TableHead>
                        <TableHead>Due Date</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Due Amount</TableHead>
                        <TableHead className="text-center w-[150px]">Action</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {dueMembers.map((member) => (
                        <TableRow 
                          key={member.id} 
                          id={`due-member-${member.id}`}
                          className={`transition-colors duration-500 hover:bg-muted/50 ${
                            highlightedId === member.id ? 'bg-red-50 dark:bg-red-950/30' : ''
                          }`}
                        >
                          <TableCell className="font-semibold text-muted-foreground">
                            #{member.id}
                          </TableCell>
                          <TableCell className="font-bold text-foreground">
                            <div>{member.name}</div>
                            {member.isRegistrationPending && (
                              <div className="text-[10px] text-destructive font-semibold mt-0.5 animate-pulse">
                                Registration fee is pending and member is not active
                              </div>
                            )}
                          </TableCell>
                          <TableCell>
                            <Badge variant={member.isRegistrationPending ? 'destructive' : 'secondary'}>
                              {member.isRegistrationPending ? 'Registration Fee' : member.plan}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center text-xs font-semibold text-orange-600">
                              <Calendar className="h-3.5 w-3.5 mr-1.5" />
                              {formatDate(member.nextDueDate)}
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge 
                              className={member.status === 'Partially Paid' 
                                ? 'bg-yellow-500 text-white border-transparent text-xs' 
                                : 'bg-red-500 text-white border-transparent text-xs'}
                            >
                              {member.status || 'Unpaid'}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right font-bold text-red-600">
                            ₹{Number(member.remainingDue || 0).toLocaleString()}
                          </TableCell>
                          <TableCell className="text-center">
                            <Button 
                              size="sm" 
                              className="bg-green-600 hover:bg-green-700 text-white font-medium text-xs px-3 h-8"
                              onClick={() => handleMarkPaidForMember(member.id, member.remainingDue || member.totalFee)}
                            >
                              <CreditCard className="mr-1 h-3 w-3" /> Mark Paid
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>

                {/* Mobile Card List View */}
                <div className="grid grid-cols-1 gap-4 p-4 md:hidden">
                  {dueMembers.map((member) => (
                    <div 
                      key={member.id} 
                      id={`due-member-mobile-${member.id}`}
                      className={`p-4 border rounded-lg bg-card shadow-sm space-y-3 transition-all duration-500 ${
                        highlightedId === member.id 
                          ? 'border-destructive bg-destructive/10 dark:bg-destructive/20 shadow-md scale-[1.02]' 
                          : 'border-destructive/20'
                      }`}
                    >
                      <div className="flex items-center justify-between border-b pb-1.5 border-dashed">
                        <div>
                          <span className="font-bold text-foreground block">{member.name}</span>
                          {member.isRegistrationPending && (
                            <span className="text-[10px] text-destructive font-semibold block mt-0.5 animate-pulse">
                              Registration fee is pending and member is not active
                            </span>
                          )}
                          <span className="text-[10px] text-muted-foreground font-semibold">#{member.id}</span>
                        </div>
                        <Badge 
                          className={member.status === 'Partially Paid' 
                            ? 'bg-yellow-500 text-white border-transparent text-xs' 
                            : 'bg-red-500 text-white border-transparent text-xs'}
                        >
                          {member.status || 'Unpaid'}
                        </Badge>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-y-1.5 text-xs">
                        <span className="text-muted-foreground">Plan:</span>
                        <span className="text-right font-semibold">
                          {member.isRegistrationPending ? (
                            <Badge variant="destructive" className="py-0 px-1.5 text-[10px]">Registration Fee</Badge>
                          ) : (
                            member.plan
                          )}
                        </span>

                        <span className="text-muted-foreground">Due Date:</span>
                        <span className="font-bold text-right text-orange-600 flex items-center justify-end">
                          <Calendar className="h-3 w-3 mr-1" />
                          {formatDate(member.nextDueDate)}
                        </span>

                        <span className="text-muted-foreground">Due Amount:</span>
                        <span className="text-right font-bold text-red-600">₹{Number(member.remainingDue || 0).toLocaleString()}</span>
                      </div>

                      <div className="pt-2 border-t flex justify-end">
                        <Button 
                          size="sm" 
                          className="w-full bg-green-600 hover:bg-green-700 text-white text-xs h-9"
                          onClick={() => handleMarkPaidForMember(member.id, member.remainingDue || member.totalFee)}
                        >
                          <CreditCard className="mr-1.5 h-3.5 w-3.5" /> Mark as Paid
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </CardContent>
        </Card>
      )}

      {/* Payment Confirmation Modal */}
      <PaymentModal 
        isOpen={isModalOpen} 
        onOpenChange={(open) => {
          setIsModalOpen(open);
          if (!open) {
            setModalMemberId(undefined);
            setModalAmount(undefined);
          }
        }} 
        defaultMemberId={modalMemberId}
        defaultAmount={modalAmount}
        onSuccess={handlePaymentSuccess} 
      />
    </div>
  );
}

