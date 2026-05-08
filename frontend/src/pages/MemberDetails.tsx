import React, { useEffect, useState } from 'react';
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

  if (loading) return <div className="p-8 text-center">Loading member details...</div>;
  if (!member) return <div className="p-8 text-center text-destructive">Member not found</div>;

  const { financialSummary, dueHistory, payments } = member;

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-10">
      <div className="flex items-center gap-4">
        <Button variant="outline" size="icon" onClick={() => navigate(-1)}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <h2 className="text-3xl font-bold tracking-tight">{member.name}'s Profile</h2>
          <p className="text-muted-foreground">Comprehensive overview of member data and financial history.</p>
        </div>
        <div className="ml-auto">
          <Button className="bg-green-600 hover:bg-green-700 text-white" onClick={() => setPaymentModalOpen(true)}>
            <CreditCard className="mr-2 h-4 w-4" /> Record Payment
          </Button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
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
                <p className="text-muted-foreground">Name</p>
                <p className="font-medium">{member.name}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Gender & Age</p>
                <p className="font-medium">{member.gender}, {member.age} yrs</p>
              </div>
              <div className="col-span-2 flex items-center">
                <Phone className="mr-2 h-4 w-4 text-muted-foreground" />
                <span className="font-medium">{member.phone}</span>
              </div>
              <div className="col-span-2 flex items-center">
                <Mail className="mr-2 h-4 w-4 text-muted-foreground" />
                <span className="font-medium">{member.email || 'N/A'}</span>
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
                <p className="text-muted-foreground">Status</p>
                <Badge variant={member.status === 'Active' ? 'default' : 'destructive'} className="mt-1">
                  {member.status}
                </Badge>
              </div>
              <div>
                <p className="text-muted-foreground">Plan</p>
                <Badge variant="outline" className="mt-1">{member.plan}</Badge>
              </div>
              <div>
                <p className="text-muted-foreground">Join Date</p>
                <div className="flex items-center font-medium mt-1">
                  <Calendar className="mr-1 h-3 w-3 opacity-50" />
                  {new Date(member.joinDate).toLocaleDateString()}
                </div>
              </div>
              <div>
                <p className="text-muted-foreground">Next Due Date</p>
                <div className="flex items-center font-bold text-orange-600 mt-1">
                  <Calendar className="mr-1 h-3 w-3 opacity-50" />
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
            <div className="space-y-4">
              <div className="flex justify-between items-center border-b pb-2">
                <p className="text-muted-foreground text-sm">Total Paid Amount</p>
                <p className="font-bold text-lg text-green-600">₹{financialSummary.totalPaid.toLocaleString()}</p>
              </div>
              <div className="flex justify-between items-center">
                <div>
                  <p className="text-muted-foreground text-sm">Total Pending</p>
                  {financialSummary.missedBillingCycles > 0 && (
                    <p className="text-xs text-destructive opacity-80">{financialSummary.missedBillingCycles} missed cycle(s)</p>
                  )}
                </div>
                <p className={`font-bold text-2xl ${financialSummary.totalPending > 0 ? 'text-destructive' : 'text-foreground'}`}>
                  ₹{financialSummary.totalPending.toLocaleString()}
                </p>
              </div>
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
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Expected Date</TableHead>
                <TableHead>Amount Expected</TableHead>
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
                        due.status === 'Paid Late' ? 'bg-orange-100 text-orange-700 border-orange-200' : ''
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
        </CardContent>
      </Card>

      {/* Actual Payment Records */}
      <Card>
        <CardHeader>
          <CardTitle>Raw Payment Records</CardTitle>
          <CardDescription>All recorded payment transactions for this member.</CardDescription>
        </CardHeader>
        <CardContent>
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
