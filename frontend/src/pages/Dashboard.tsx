import { useEffect, useState } from 'react';
import { api } from '../services/api';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { Users, Dumbbell, CreditCard, AlertCircle, Package, CheckCircle2 } from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table';
import { Badge } from '../components/ui/badge';

export function Dashboard() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await api.get('/dashboard/summary');
        if (response.data.success) {
          setStats(response.data.data);
        }
      } catch (error) {
        console.error('Failed to fetch dashboard stats', error);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) return <div className="p-8">Loading dashboard...</div>;
  if (!stats) return <div className="p-8 text-destructive">Failed to load data</div>;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Dashboard</h2>
        <p className="text-muted-foreground">Overview of your gym's performance.</p>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Members</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.activeMembers}</div>
            <p className="text-xs text-muted-foreground">
              +{stats.newMembersThisMonth} new this month
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Fee Collected (Month)</CardTitle>
            <CreditCard className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹{stats.feeCollectedThisMonth.toLocaleString()}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-destructive">Pending Dues</CardTitle>
            <AlertCircle className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">₹{stats.pendingDues.amount.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">From {stats.pendingDues.count} members</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Trainers</CardTitle>
            <Dumbbell className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalTrainers}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Supplement Stock Value</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹{stats.supplementStockValue.toLocaleString()}</div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        {/* Recent Fees Table */}
        <Card className="col-span-4">
          <CardHeader>
            <CardTitle>Recent Fee Payments</CardTitle>
            <CardDescription>Latest 5 transactions recorded.</CardDescription>
          </CardHeader>
          <CardContent>
            {/* Desktop Table View */}
            <div className="hidden md:block">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Member</TableHead>
                    <TableHead>Plan</TableHead>
                    <TableHead>Method</TableHead>
                    <TableHead className="text-right">Amount</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {stats.recentFees.map((fee: any) => (
                    <TableRow key={fee.id}>
                      <TableCell className="font-medium">{fee.memberName}</TableCell>
                      <TableCell>{fee.plan}</TableCell>
                      <TableCell>{fee.paymentMethod}</TableCell>
                      <TableCell className="text-right font-bold text-green-600">₹{fee.amount}</TableCell>
                    </TableRow>
                  ))}
                  {stats.recentFees.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={4} className="text-center text-muted-foreground">No recent payments.</TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>

            {/* Mobile Card List View */}
            <div className="space-y-3 md:hidden">
              {stats.recentFees.map((fee: any) => (
                <div key={fee.id} className="p-3 border rounded-lg hover:bg-muted/50 transition-colors flex items-center justify-between">
                  <div className="space-y-1">
                    <p className="font-semibold text-sm">{fee.memberName}</p>
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <span className="bg-muted px-1.5 py-0.5 rounded">{fee.plan}</span>
                      <span>•</span>
                      <span>{fee.paymentMethod}</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="font-bold text-sm text-green-600">₹{fee.amount}</span>
                  </div>
                </div>
              ))}
              {stats.recentFees.length === 0 && (
                <p className="text-center text-sm text-muted-foreground py-4">No recent payments.</p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Fee Due Members */}
        <Card className="col-span-3">
          <CardHeader>
            <CardTitle className="text-destructive flex items-center">
              <AlertCircle className="mr-2 h-5 w-5" />
              Fee Due Members
            </CardTitle>
            <CardDescription>Members whose payment date has passed.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
              {stats.feeDueMembers.map((m: any) => (
                <div key={m.id} className="flex items-center justify-between p-3 border rounded-lg bg-destructive/5">
                  <div>
                    <p className="font-medium">{m.name}</p>
                    <p className="text-sm text-muted-foreground">{m.phone}</p>
                    <p className="text-xs font-medium text-muted-foreground uppercase">{m.plan}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-destructive">
                      Due: {new Date(m.nextDueDate).toLocaleDateString()}
                    </p>
                    <Badge 
                      variant="outline" 
                      className={`mt-1 ${m.daysLate > 3 ? 'bg-red-100 text-red-700 border-red-200' : 'bg-orange-100 text-orange-700 border-orange-200'}`}
                    >
                      {m.daysLate} days late
                    </Badge>
                  </div>
                </div>
              ))}
              {stats.feeDueMembers.length === 0 && (
                <div className="text-center text-muted-foreground p-8">
                  <CheckCircle2 className="h-8 w-8 mx-auto mb-2 opacity-20 text-green-500" />
                  All fees are up to date!
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
