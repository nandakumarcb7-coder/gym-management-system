import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Users, Dumbbell, Wallet, CircleAlert, Package, CheckCircle2, UserRoundPlus } from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table';
import { Badge } from '../components/ui/badge';
import { motion } from 'framer-motion';

function AnimatedIcon({ 
  value, 
  icon: Icon, 
  containerClass, 
  iconClass 
}: { 
  value: any; 
  icon: any; 
  containerClass: string; 
  iconClass: string; 
}) {
  return (
    <motion.div
      key={value}
      animate={{
        scale: [1, 1.25, 1],
      }}
      transition={{ duration: 0.5, type: 'spring', stiffness: 200 }}
      className={`w-[44px] h-[44px] rounded-[12px] flex items-center justify-center transition-all duration-300 group-hover:shadow-[0_4px_12px_rgba(0,0,0,0.06)] cursor-default flex-shrink-0 ${containerClass}`}
    >
      <Icon className={`h-5 w-5 transition-transform duration-300 ease-out group-hover:scale-[1.08] group-hover:rotate-[4deg] ${iconClass}`} />
    </motion.div>
  );
}

export function Dashboard() {
  const navigate = useNavigate();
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
    const interval = setInterval(fetchStats, 15000);
    const handleDataUpdate = () => fetchStats();
    window.addEventListener('gym-data-updated', handleDataUpdate);
    return () => {
      clearInterval(interval);
      window.removeEventListener('gym-data-updated', handleDataUpdate);
    };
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
      <motion.div 
        className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"
        variants={{
          hidden: { opacity: 0 },
          show: {
            opacity: 1,
            transition: {
              staggerChildren: 0.05
            }
          }
        }}
        initial="hidden"
        animate="show"
      >
        <motion.div
          variants={{
            hidden: { opacity: 0, y: 15 },
            show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 100 } }
          }}
        >
          <Card className="group hover:shadow-md transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Members</CardTitle>
              <AnimatedIcon value={stats.activeMembers} icon={Users} containerClass="bg-blue-50 dark:bg-blue-950/40" iconClass="text-blue-500 dark:text-blue-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.activeMembers}</div>
              <p className="text-xs text-muted-foreground mt-1">
                +{stats.newMembersThisMonth} new this month
              </p>
            </CardContent>
          </Card>
        </motion.div>
        
        <motion.div
          variants={{
            hidden: { opacity: 0, y: 15 },
            show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 100 } }
          }}
        >
          <Card className="group hover:shadow-md transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Fee Collected (Month)</CardTitle>
              <AnimatedIcon value={stats.feeCollectedThisMonth} icon={Wallet} containerClass="bg-emerald-50 dark:bg-emerald-950/40" iconClass="text-emerald-500 dark:text-emerald-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">₹{stats.feeCollectedThisMonth.toLocaleString()}</div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          variants={{
            hidden: { opacity: 0, y: 15 },
            show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 100 } }
          }}
          onClick={() => navigate('/fees', { state: { activeTab: 'due' } })}
        >
          <Card className="group hover:shadow-md transition-shadow cursor-pointer hover:border-destructive/30 transition-all duration-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-destructive">Pending Dues</CardTitle>
              <AnimatedIcon value={stats.pendingDues.amount} icon={CircleAlert} containerClass="bg-red-50 dark:bg-red-950/40" iconClass="text-red-500 dark:text-red-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-destructive">₹{stats.pendingDues.amount.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground mt-1">From {stats.pendingDues.count} members</p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          variants={{
            hidden: { opacity: 0, y: 15 },
            show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 100 } }
          }}
        >
          <Card className="group hover:shadow-md transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Trainers</CardTitle>
              <AnimatedIcon value={stats.totalTrainers} icon={Dumbbell} containerClass="bg-orange-50 dark:bg-orange-950/40" iconClass="text-orange-500 dark:text-orange-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalTrainers}</div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          variants={{
            hidden: { opacity: 0, y: 15 },
            show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 100 } }
          }}
        >
          <Card className="group hover:shadow-md transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Supplement Stock Value</CardTitle>
              <AnimatedIcon value={stats.supplementStockValue} icon={Package} containerClass="bg-violet-50 dark:bg-violet-950/40" iconClass="text-violet-500 dark:text-violet-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">₹{stats.supplementStockValue.toLocaleString()}</div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          variants={{
            hidden: { opacity: 0, y: 15 },
            show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 100 } }
          }}
        >
          <Card className="group hover:shadow-md transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">New Registrations</CardTitle>
              <AnimatedIcon value={stats.newMembersThisMonth} icon={UserRoundPlus} containerClass="bg-cyan-50 dark:bg-cyan-950/40" iconClass="text-cyan-500 dark:text-cyan-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.newMembersThisMonth}</div>
              <p className="text-xs text-muted-foreground mt-1">
                Joined this month {stats.registrationFeesCollectedThisMonth > 0 ? `(₹${stats.registrationFeesCollectedThisMonth.toLocaleString()} fees)` : ''}
              </p>
            </CardContent>
          </Card>
        </motion.div>
      </motion.div>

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
                      <TableCell className="text-right">
                        <div className="flex flex-col items-end">
                          <span className={`font-bold ${fee.type === 'Registration' ? 'text-blue-600 dark:text-blue-500' : 'text-green-600'}`}>
                            ₹{Number(fee.amount).toLocaleString()}
                          </span>
                          {fee.type === 'Registration' && (
                            <span className="text-[10px] font-medium text-blue-600 dark:text-blue-400">
                              (Registration Fee)
                            </span>
                          )}
                        </div>
                      </TableCell>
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
                  <div className="text-right flex flex-col items-end">
                    <span className={`font-bold text-sm ${fee.type === 'Registration' ? 'text-blue-600 dark:text-blue-500' : 'text-green-600'}`}>
                      ₹{Number(fee.amount).toLocaleString()}
                    </span>
                    {fee.type === 'Registration' && (
                      <span className="text-[9px] font-medium text-blue-600 dark:text-blue-400">
                        (Registration Fee)
                      </span>
                    )}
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
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
            <div className="space-y-1">
              <CardTitle className="text-destructive flex items-center">
                <CircleAlert className="mr-2 h-5 w-5" />
                Fee Due Members
              </CardTitle>
              <CardDescription>Members with outstanding balances.</CardDescription>
            </div>
            {stats.feeDueMembers.length > 0 && (
              <Button 
                variant="ghost" 
                size="sm" 
                className="text-xs text-muted-foreground hover:text-destructive hover:bg-destructive/5 transition-all duration-200"
                onClick={() => navigate('/fees', { state: { activeTab: 'due' } })}
              >
                View All
              </Button>
            )}
          </CardHeader>
          <CardContent>
            <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
              {stats.feeDueMembers.map((m: any) => (
                <div 
                  key={m.id} 
                  onClick={() => navigate('/fees', { state: { activeTab: 'due', highlightMemberId: m.id } })}
                  className="p-4 border rounded-lg bg-destructive/5 space-y-2 cursor-pointer hover:bg-destructive/10 hover:border-destructive/30 transition-all duration-200"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-semibold text-sm">{m.name}</p>
                      {m.isRegistrationPending && (
                        <p className="text-[10px] text-destructive font-semibold mt-0.5 animate-pulse">
                          Registration fee is pending and member is not active
                        </p>
                      )}
                      <p className="text-xs text-muted-foreground uppercase font-medium mt-0.5">
                        {m.isRegistrationPending ? 'Registration Fee' : m.plan}
                      </p>
                    </div>
                    <Badge 
                      className={m.status === 'Partially Paid' 
                        ? 'bg-yellow-500 text-white border-transparent text-xs' 
                        : 'bg-red-500 text-white border-transparent text-xs'}
                    >
                      {m.status}
                    </Badge>
                  </div>
                  <div className="grid grid-cols-3 gap-2 pt-2 border-t border-dashed text-xs">
                    <div>
                      <p className="text-muted-foreground">Total Fee</p>
                      <p className="font-bold">₹{(m.totalFee || 0).toLocaleString()}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Paid</p>
                      <p className="font-bold text-green-600">₹{(m.paidAmount || 0).toLocaleString()}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Remaining</p>
                      <p className="font-bold text-destructive">₹{(m.remainingDue || 0).toLocaleString()}</p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between pt-1 text-xs">
                    <span className="text-muted-foreground">Due: {new Date(m.nextDueDate).toLocaleDateString()}</span>
                    {m.daysLate > 0 && (
                      <Badge variant="outline" className={m.daysLate > 3 ? 'bg-red-100 text-red-700 border-red-200 text-[10px]' : 'bg-orange-100 text-orange-700 border-orange-200 text-[10px]'}>
                        {m.daysLate} days overdue
                      </Badge>
                    )}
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
