import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { ArrowLeft, User, Phone, Mail, Calendar, CreditCard, Activity, CheckCircle2, AlertCircle } from 'lucide-react';
import { Badge } from '../components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table';
import { PaymentModal } from '../components/PaymentModal';

export function MemberDetails() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [member, setMember] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);

  useEffect(() => {
    fetchMemberDetails();
    const handleDataUpdate = () => fetchMemberDetails();
    window.addEventListener('gym-data-updated', handleDataUpdate);
    return () => window.removeEventListener('gym-data-updated', handleDataUpdate);
  }, [id]);

  const fetchMemberDetails = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/members/${id}/details`);
      if (response.data.success) {
        setMember(response.data.data);
      }
    } catch (error) {
      console.error('Failed to fetch member details', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="p-8 text-center text-muted-foreground">Loading member details...</div>;
  if (!member) return <div className="p-8 text-center text-destructive">Member not found</div>;

  const { financialSummary, dueHistory, payments } = member;

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-10">
      {/* Header section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="icon" onClick={() => navigate(-1)} className="flex-shrink-0">
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">{member.name}'s Profile</h2>
            <p className="text-sm text-muted-foreground">Comprehensive overview of member data and financial history.</p>
          </div>
        </div>
        <div className="w-full sm:w-auto">
          <Button className="w-full sm:w-auto bg-green-600 hover:bg-green-700 text-white" onClick={() => setPaymentModalOpen(true)}>
            <CreditCard className="mr-2 h-4 w-4" /> Record Payment
          </Button>
        </div>
      </div>

      <div className="grid gap-6 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
        {/* Personal Info */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center text-lg">
              <User className="mr-2 h-5 w-5 text-primary" /> Personal Info
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-y-4 text-sm">
              <div>
                <p className="text-muted-foreground text-xs">Name</p>
                <p className="font-medium truncate">{member.name}</p>
              </div>
              <div>
                <p className="text-muted-foreground text-xs">Gender & Age</p>
                <p className="font-medium">{member.gender}, {member.age} yrs</p>
              </div>
              <div className="col-span-2 flex items-center pt-2 border-t text-sm">
                <Phone className="mr-2 h-4 w-4 text-muted-foreground flex-shrink-0" />
                <a href={`tel:${member.phone}`} className="font-medium text-primary hover:underline font-mono">{member.phone}</a>
              </div>
              <div className="col-span-2 flex items-center pt-2 border-t text-sm overflow-hidden">
                <Mail className="mr-2 h-4 w-4 text-muted-foreground flex-shrink-0" />
                {member.email ? (
                  <a href={`mailto:${member.email}`} className="font-medium text-primary hover:underline truncate">{member.email}</a>
                ) : (
                  <span className="text-muted-foreground italic">N/A</span>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Subscription Info */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center text-lg">
              <Activity className="mr-2 h-5 w-5 text-primary" /> Subscription
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-y-4 text-sm">
              <div>
                <p className="text-muted-foreground text-xs">Status</p>
                <Badge variant={member.status === 'Active' ? 'default' : 'destructive'} className="mt-1">
                  {member.status}
                </Badge>
              </div>
              <div>
                <p className="text-muted-foreground text-xs">Plan</p>
                <Badge variant="outline" className="mt-1">{member.plan}</Badge>
              </div>
              <div>
                <p className="text-muted-foreground text-xs">Join Date</p>
                <div className="flex items-center font-medium mt-1">
                  <Calendar className="mr-1 h-3 w-3 opacity-50 flex-shrink-0" />
                  {new Date(member.joinDate).toLocaleDateString()}
                </div>
              </div>
              <div>
                <p className="text-muted-foreground text-xs">Next Due Date</p>
                <div className="flex items-center font-bold text-orange-600 mt-1">
                  <Calendar className="mr-1 h-3 w-3 opacity-50 flex-shrink-0" />
                  {new Date(member.nextDueDate).toLocaleDateString()}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Financial Summary */}
        <Card className={financialSummary.totalPending > 0 ? 'border-destructive/50 bg-destructive/5' : ''}>
          <CardHeader>
            <CardTitle className="flex items-center text-lg">
              <CreditCard className="mr-2 h-5 w-5 text-primary" /> Financial Summary
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <div className="flex justify-between items-center border-b pb-2">
                <p className="text-muted-foreground text-sm">Plan Amount</p>
                <p className="font-bold text-lg">₹{(financialSummary.planAmount || 0).toLocaleString()}</p>
              </div>
              <div className="flex justify-between items-center border-b pb-2">
                <p className="text-muted-foreground text-sm">Total Paid</p>
                <p className="font-bold text-lg text-green-600">₹{(financialSummary.totalPaid || 0).toLocaleString()}</p>
              </div>
              <div className="flex justify-between items-center border-b pb-2">
                <p className="text-muted-foreground text-sm">Remaining Due</p>
                <p className={`font-bold text-2xl ${financialSummary.totalPending > 0 ? 'text-destructive' : 'text-foreground'}`}>
                  ₹{(financialSummary.totalPending || 0).toLocaleString()}
                </p>
              </div>
              <div className="flex justify-between items-center">
                <p className="text-muted-foreground text-sm">Current Status</p>
                <Badge 
                  className={financialSummary.currentStatus === 'Paid' 
                    ? 'bg-green-500 text-white border-transparent' 
                    : financialSummary.currentStatus === 'Partially Paid' 
                      ? 'bg-yellow-500 text-white border-transparent' 
                      : 'bg-red-500 text-white border-transparent'}
                >
                  {financialSummary.currentStatus || 'N/A'}
                </Badge>
              </div>
              {financialSummary.cycleStart && financialSummary.cycleEnd && (
                <div className="flex justify-between items-center pt-2 border-t text-xs text-muted-foreground">
                  <span>Billing Cycle</span>
                  <span className="font-medium">{new Date(financialSummary.cycleStart).toLocaleDateString()} - {new Date(financialSummary.cycleEnd).toLocaleDateString()}</span>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Due History */}
      <Card>
        <CardHeader>
          <CardTitle>Due History</CardTitle>
          <CardDescription>Generated history matching expected billing cycles vs actual payments.</CardDescription>
        </CardHeader>
        <CardContent>
          {/* Desktop Table View */}
          <div className="hidden md:block">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Expected Date</TableHead>
                  <TableHead>Amount Expected</TableHead>
                  <TableHead>Amount Paid</TableHead>
                  <TableHead>Paid Date</TableHead>
                  <TableHead>Delay Days</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {dueHistory.map((due: any, index: number) => (
                  <TableRow key={index} className={due.status === 'Missed' ? 'bg-destructive/10' : ''}>
                    <TableCell className="font-medium">{new Date(due.expectedDate).toLocaleDateString()}</TableCell>
                    <TableCell>₹{due.amount.toLocaleString()}</TableCell>
                    <TableCell className="font-semibold text-green-600">₹{(due.amountPaid || 0).toLocaleString()}</TableCell>
                    <TableCell>
                      {due.paidDate ? new Date(due.paidDate).toLocaleDateString() : <span className="text-muted-foreground italic">N/A</span>}
                    </TableCell>
                    <TableCell>
                      {due.delayDays > 0 ? (
                        <span className="text-destructive font-medium">{due.delayDays} days</span>
                      ) : (
                        <span className="text-green-600">On time</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={due.status === 'Paid On Time' ? 'default' : 'outline'}
                        className={
                          due.status === 'Paid On Time' ? 'bg-green-100 text-green-700 border-green-200' :
                            due.status === 'Missed' ? 'bg-red-100 text-red-700 border-red-200' :
                              due.status === 'Paid Late' ? 'bg-orange-100 text-orange-700 border-orange-200' :
                                due.status === 'Partially Paid' ? 'bg-yellow-100 text-yellow-700 border-yellow-200' : ''
                        }
                      >
                        {due.status === 'Paid On Time' && <CheckCircle2 className="mr-1 h-3 w-3" />}
                        {(due.status === 'Missed' || due.status === 'Paid Late') && <AlertCircle className="mr-1 h-3 w-3" />}
                        {due.status}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
                {dueHistory.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-6 text-muted-foreground">No due history generated.</TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>

          {/* Mobile Card List View */}
          <div className="grid grid-cols-1 gap-4 md:hidden">
            {dueHistory.map((due: any, index: number) => (
              <div key={index} className={`p-4 border rounded-lg space-y-3 bg-card shadow-sm ${due.status === 'Missed' ? 'border-destructive/30 bg-destructive/5' : ''}`}>
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-xs text-foreground">
                    Expected: {new Date(due.expectedDate).toLocaleDateString()}
                  </span>
                  <Badge
                    variant={due.status === 'Paid On Time' ? 'default' : 'outline'}
                    className={
                      due.status === 'Paid On Time' ? 'bg-green-100 text-green-700 border-green-200 text-[10px]' :
                        due.status === 'Missed' ? 'bg-red-100 text-red-700 border-red-200 text-[10px]' :
                          due.status === 'Paid Late' ? 'bg-orange-100 text-orange-700 border-orange-200 text-[10px]' :
                            due.status === 'Partially Paid' ? 'bg-yellow-100 text-yellow-700 border-yellow-200 text-[10px]' : ''
                    }
                  >
                    {due.status}
                  </Badge>
                </div>

                <div className="space-y-1.5 pt-2 border-t border-dashed text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Amount Expected:</span>
                    <span className="font-semibold">₹{due.amount.toLocaleString()}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Amount Paid:</span>
                    <span className="font-semibold text-green-600">₹{(due.amountPaid || 0).toLocaleString()}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Paid Date:</span>
                    <span>
                      {due.paidDate ? new Date(due.paidDate).toLocaleDateString() : <span className="text-muted-foreground italic">N/A</span>}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Delay:</span>
                    <span>
                      {due.delayDays > 0 ? (
                        <span className="text-destructive font-semibold">{due.delayDays} days</span>
                      ) : (
                        <span className="text-green-600 font-semibold">On time</span>
                      )}
                    </span>
                  </div>
                </div>
              </div>
            ))}
            {dueHistory.length === 0 && (
              <div className="text-center py-6 text-muted-foreground text-sm">No due history generated.</div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Actual Payment Records */}
      <Card>
        <CardHeader>
          <CardTitle>Raw Payment Records</CardTitle>
          <CardDescription>All recorded payment transactions for this member.</CardDescription>
        </CardHeader>
        <CardContent>
          {/* Desktop Table View */}
          <div className="hidden md:block">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Payment Date</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Method</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {(payments || []).length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center py-6 text-muted-foreground">No payments recorded.</TableCell>
                  </TableRow>
                ) : (
                  payments.map((p: any) => (
                    <TableRow key={p.id}>
                      <TableCell className="font-medium">{new Date(p.date).toLocaleDateString()}</TableCell>
                      <TableCell className="font-bold text-green-600">₹{Number(p.amount).toLocaleString()}</TableCell>
                      <TableCell>{p.method}</TableCell>
                      <TableCell>
                        <Badge variant={p.status === 'Paid' ? 'default' : 'destructive'} className={p.status === 'Paid' ? 'bg-green-100 text-green-700 border-green-200' : ''}>
                          {p.status}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>

          {/* Mobile Card List View */}
          <div className="grid grid-cols-1 gap-4 md:hidden">
            {(payments || []).map((p: any) => (
              <div key={p.id} className="p-4 border rounded-lg space-y-3 bg-card shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-xs">
                    Date: {new Date(p.date).toLocaleDateString()}
                  </span>
                  <Badge variant={p.status === 'Paid' ? 'default' : 'destructive'} className={p.status === 'Paid' ? 'bg-green-100 text-green-700 border-green-200 text-[10px]' : ''}>
                    {p.status}
                  </Badge>
                </div>
                <div className="space-y-1.5 pt-2 border-t border-dashed text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Method:</span>
                    <span className="font-semibold">{p.method}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Amount:</span>
                    <span className="font-bold text-green-600">₹{Number(p.amount).toLocaleString()}</span>
                  </div>
                </div>
              </div>
            ))}
            {(payments || []).length === 0 && (
              <div className="text-center py-6 text-muted-foreground text-sm">No payments recorded.</div>
            )}
          </div>
        </CardContent>
      </Card>

      <PaymentModal
        isOpen={paymentModalOpen}
        onOpenChange={setPaymentModalOpen}
        defaultMemberId={id}
        onSuccess={fetchMemberDetails}
      />
    </div>
  );
}
