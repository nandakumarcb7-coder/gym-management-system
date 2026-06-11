import { useEffect, useState } from 'react';
import { api } from '../services/api';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { useToast } from '../hooks/use-toast';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Badge } from '../components/ui/badge';
import { 
  Download, 
  Users, 
  DollarSign, 
  AlertTriangle, 
  Loader2, 
  ArrowUpRight, 
  ArrowDownRight 
} from 'lucide-react';

// Reusable Date Filter Component
interface DateFilterProps {
  filter: string;
  startDate: string;
  endDate: string;
  onFilterChange: (val: string) => void;
  onStartDateChange: (val: string) => void;
  onEndDateChange: (val: string) => void;
}

function DateFilter({
  filter,
  startDate,
  endDate,
  onFilterChange,
  onStartDateChange,
  onEndDateChange
}: DateFilterProps) {
  return (
    <div className="flex flex-col sm:flex-row gap-3 items-end bg-card p-4 rounded-xl border shadow-sm w-full">
      <div className="space-y-1.5 flex-1 w-full">
        <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Date Period</label>
        <select
          value={filter}
          onChange={(e) => onFilterChange(e.target.value)}
          className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          <option value="today">Today</option>
          <option value="week">Last 7 Days</option>
          <option value="month">This Month</option>
          <option value="last-month">Last Month</option>
          <option value="custom">Custom Range</option>
        </select>
      </div>

      {filter === 'custom' && (
        <>
          <div className="space-y-1.5 flex-1 w-full">
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Start Date</label>
            <Input
              type="date"
              value={startDate}
              onChange={(e) => onStartDateChange(e.target.value)}
              className="w-full"
            />
          </div>
          <div className="space-y-1.5 flex-1 w-full">
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">End Date</label>
            <Input
              type="date"
              value={endDate}
              onChange={(e) => onEndDateChange(e.target.value)}
              className="w-full"
            />
          </div>
        </>
      )}
    </div>
  );
}

// Gorgeous Responsive SVG Area Chart
function CustomAreaChart({ data, xKey, yKey, color = '#2563eb' }: { data: any[]; xKey: string; yKey: string; color?: string }) {
  if (!data || data.length === 0) return <div className="h-48 flex items-center justify-center text-muted-foreground text-sm">No data for chart</div>;

  const maxVal = Math.max(...data.map(d => Number(d[yKey]) || 0), 10);
  const chartHeight = 160;
  const chartWidth = 500;
  const paddingLeft = 40;
  const paddingBottom = 25;
  const paddingRight = 10;
  const paddingTop = 10;

  const innerWidth = chartWidth - paddingLeft - paddingRight;
  const innerHeight = chartHeight - paddingTop - paddingBottom;

  // Generate points
  const points = data.map((d, index) => {
    const x = paddingLeft + (index / (data.length - 1 || 1)) * innerWidth;
    const y = chartHeight - paddingBottom - ((Number(d[yKey]) || 0) / maxVal) * innerHeight;
    return { x, y, label: d[xKey], value: d[yKey] };
  });

  const pathD = points.length > 0 
    ? `M ${points[0].x} ${points[0].y} ` + points.slice(1).map(p => `L ${p.x} ${p.y}`).join(' ')
    : '';

  const areaD = points.length > 0
    ? `${pathD} L ${points[points.length - 1].x} ${chartHeight - paddingBottom} L ${points[0].x} ${chartHeight - paddingBottom} Z`
    : '';

  return (
    <div className="w-full h-48 relative">
      <svg viewBox={`0 0 ${chartWidth} ${chartHeight}`} className="w-full h-full">
        <defs>
          <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity={0.25} />
            <stop offset="100%" stopColor={color} stopOpacity={0.0} />
          </linearGradient>
        </defs>

        {/* Grid lines */}
        {[0, 0.25, 0.5, 0.75, 1].map((r, i) => {
          const y = paddingTop + r * innerHeight;
          const gridVal = Math.round(maxVal * (1 - r));
          return (
            <g key={i}>
              <line 
                x1={paddingLeft} 
                y1={y} 
                x2={chartWidth - paddingRight} 
                y2={y} 
                stroke="hsl(var(--muted))" 
                strokeDasharray="4 4" 
                strokeWidth={1}
              />
              <text 
                x={paddingLeft - 8} 
                y={y + 4} 
                className="text-[12px] sm:text-[10px] fill-muted-foreground font-mono text-right" 
                textAnchor="end"
              >
                {gridVal >= 1000 ? `${(gridVal/1000).toFixed(1)}k` : gridVal}
              </text>
            </g>
          );
        })}

        {/* Area fill */}
        {areaD && <path d={areaD} fill="url(#areaGrad)" />}

        {/* Path line */}
        {pathD && <path d={pathD} fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />}

        {/* Interactive Dots & Tooltips */}
        {points.map((p, i) => (
          <g key={i} className="group cursor-pointer">
            <circle 
              cx={p.x} 
              cy={p.y} 
              r={4} 
              fill="hsl(var(--background))" 
              stroke={color} 
              strokeWidth={2} 
              className="transition-transform group-hover:scale-150" 
            />
            {/* Tooltip background & text */}
            <g className="opacity-0 group-hover:opacity-100 transition-opacity duration-150 pointer-events-none">
              <rect 
                x={p.x - 30} 
                y={p.y - 28} 
                width={60} 
                height={20} 
                rx={4} 
                fill="hsl(var(--card))" 
                stroke="hsl(var(--border))" 
                strokeWidth={1} 
              />
              <text 
                x={p.x} 
                y={p.y - 15} 
                className="text-[11px] sm:text-[9px] fill-foreground font-bold font-mono text-center" 
                textAnchor="middle"
              >
                {p.value}
              </text>
            </g>
            {/* X-axis labels */}
            <text 
              x={p.x} 
              y={chartHeight - 6} 
              className="text-[11px] sm:text-[9px] fill-muted-foreground font-medium text-center" 
              textAnchor="middle"
            >
              {p.label}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}

// Gorgeous Responsive SVG Bar Chart
function CustomBarChart({ data, xKey, yKey, color = '#10b981' }: { data: any[]; xKey: string; yKey: string; color?: string }) {
  if (!data || data.length === 0) return <div className="h-48 flex items-center justify-center text-muted-foreground text-sm">No data for chart</div>;

  const maxVal = Math.max(...data.map(d => Number(d[yKey]) || 0), 10);
  const chartHeight = 160;
  const chartWidth = 500;
  const paddingLeft = 40;
  const paddingBottom = 25;
  const paddingRight = 10;
  const paddingTop = 10;

  const innerWidth = chartWidth - paddingLeft - paddingRight;
  const innerHeight = chartHeight - paddingTop - paddingBottom;
  const barWidth = Math.max(10, (innerWidth / data.length) * 0.5);

  return (
    <div className="w-full h-48 relative">
      <svg viewBox={`0 0 ${chartWidth} ${chartHeight}`} className="w-full h-full">
        {/* Grid lines */}
        {[0, 0.25, 0.5, 0.75, 1].map((r, i) => {
          const y = paddingTop + r * innerHeight;
          const gridVal = Math.round(maxVal * (1 - r));
          return (
            <g key={i}>
              <line 
                x1={paddingLeft} 
                y1={y} 
                x2={chartWidth - paddingRight} 
                y2={y} 
                stroke="hsl(var(--muted))" 
                strokeDasharray="4 4" 
                strokeWidth={1}
              />
              <text 
                x={paddingLeft - 8} 
                y={y + 4} 
                className="text-[12px] sm:text-[10px] fill-muted-foreground font-mono text-right" 
                textAnchor="end"
              >
                {gridVal}
              </text>
            </g>
          );
        })}

        {/* Bars */}
        {data.map((d, index) => {
          const x = paddingLeft + (index / (data.length - 1 || 1)) * (innerWidth - barWidth);
          const val = Number(d[yKey]) || 0;
          const barHeight = (val / maxVal) * innerHeight;
          const y = chartHeight - paddingBottom - barHeight;

          return (
            <g key={index} className="group cursor-pointer">
              <rect
                x={x}
                y={y}
                width={barWidth}
                height={Math.max(barHeight, 2)}
                fill={color}
                opacity={0.85}
                rx={3}
                className="transition-all duration-300 group-hover:opacity-100 group-hover:fill-primary"
              />
              <text 
                x={x + barWidth / 2} 
                y={y - 6} 
                className="text-[11px] sm:text-[9px] fill-foreground font-bold font-mono opacity-0 group-hover:opacity-100 transition-opacity text-center" 
                textAnchor="middle"
              >
                {val}
              </text>
              <text 
                x={x + barWidth / 2} 
                y={chartHeight - 6} 
                className="text-[11px] sm:text-[9px] fill-muted-foreground font-medium text-center" 
                textAnchor="middle"
              >
                {d[xKey]}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export function Reports() {
  const [activeTab, setActiveTab] = useState<'joins' | 'fees' | 'overdue' | 'growth'>('growth');
  
  // Date states
  const [filter, setFilter] = useState('month');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  // Report states
  const [loading, setLoading] = useState(false);
  const [memberJoinsData, setMemberJoinsData] = useState<any>(null);
  const [feesData, setFeesData] = useState<any>(null);
  const [overdueData, setOverdueData] = useState<any>(null);
  const [growthData, setGrowthData] = useState<any>(null);

  const { toast } = useToast();

  useEffect(() => {
    fetchActiveReport();
  }, [activeTab, filter, startDate, endDate]);

  const fetchActiveReport = async () => {
    setLoading(true);
    try {
      const params = { filter, startDate, endDate };

      if (activeTab === 'joins') {
        const response = await api.get('/reports/member-joins', { params });
        if (response.data.success) setMemberJoinsData(response.data);
      } else if (activeTab === 'fees') {
        const response = await api.get('/reports/fees', { params });
        if (response.data.success) setFeesData(response.data);
      } else if (activeTab === 'overdue') {
        const response = await api.get('/reports/overdue');
        if (response.data.success) setOverdueData(response.data);
      } else if (activeTab === 'growth') {
        const response = await api.get('/reports/growth-analytics');
        if (response.data.success) setGrowthData(response.data);
      }
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error?.response?.data?.message || 'Failed to fetch report metrics',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  // CSV Export Utility
  const handleExportCSV = (reportType: string) => {
    let headers: string[] = [];
    let rows: string[][] = [];
    let filename = '';

    if (reportType === 'joins' && memberJoinsData?.data) {
      headers = ['Member ID', 'Name', 'Join Date', 'Plan', 'Status'];
      rows = memberJoinsData.data.map((m: any) => [
        `#${m.id}`,
        m.name,
        new Date(m.joinDate).toLocaleDateString(),
        m.plan,
        m.status
      ]);
      filename = `member_joins_report_${filter}_${new Date().toISOString().split('T')[0]}.csv`;
    } else if (reportType === 'fees' && feesData?.data) {
      headers = ['Payment ID', 'Member Name', 'Payment Date', 'Amount (INR)', 'Method', 'Status'];
      rows = feesData.data.map((p: any) => [
        `#${p.id}`,
        p.name,
        new Date(p.paymentDate).toLocaleDateString(),
        p.amount.toString(),
        p.method,
        p.status
      ]);
      filename = `fee_collection_report_${filter}_${new Date().toISOString().split('T')[0]}.csv`;
    } else if (reportType === 'overdue' && overdueData?.data) {
      headers = ['Member Name', 'Due Date', 'Delay Days', 'Pending Amount (INR)', 'Risk Level'];
      rows = overdueData.data.map((o: any) => [
        o.name,
        new Date(o.dueDate).toLocaleDateString(),
        o.delayDays.toString(),
        o.pendingAmount.toString(),
        o.riskLevel
      ]);
      filename = `overdue_payment_report_${new Date().toISOString().split('T')[0]}.csv`;
    }

    if (headers.length === 0 || rows.length === 0) {
      toast({ title: 'Info', description: 'No records available to export' });
      return;
    }

    const csvContent = 
      [headers.join(','), ...rows.map(e => e.map(val => `"${val.replace(/"/g, '""')}"`).join(','))].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-primary to-blue-600 bg-clip-text text-transparent">
            Admin Reports
          </h2>
          <p className="text-muted-foreground mt-1">
            Real-time analytics, growth tracking, overdue risks, and billing insights.
          </p>
        </div>

        {/* Tab switcher */}
        <div className="flex border rounded-lg p-1 bg-card shadow-sm self-start overflow-x-auto w-full md:w-auto scrollbar-none">
          {[
            { id: 'growth', label: 'Growth' },
            { id: 'joins', label: 'Joins' },
            { id: 'fees', label: 'Revenue' },
            { id: 'overdue', label: 'Overdue' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => {
                setActiveTab(tab.id as any);
                setFilter(tab.id === 'overdue' || tab.id === 'growth' ? 'month' : filter);
              }}
              className={`flex-1 md:flex-none px-4 py-2 text-sm font-semibold rounded-md transition-all whitespace-nowrap ${
                activeTab === tab.id
                  ? 'bg-primary text-primary-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Date controls for non-overdue/non-growth tabs */}
      {activeTab !== 'overdue' && activeTab !== 'growth' && (
        <DateFilter
          filter={filter}
          startDate={startDate}
          endDate={endDate}
          onFilterChange={setFilter}
          onStartDateChange={setStartDate}
          onEndDateChange={setEndDate}
        />
      )}

      {/* Main Reports Container */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 text-muted-foreground space-y-4">
          <Loader2 className="h-10 w-10 animate-spin text-primary" />
          <p className="font-medium">Aggregating database statistics...</p>
        </div>
      ) : (
        <>
          {/* TAB 1: GROWTH AND LOSS ANALYTICS */}
          {activeTab === 'growth' && growthData && (
            <div className="space-y-6">
              {/* Stats Row */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card className="border-l-4 border-l-blue-500 shadow-md">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-semibold uppercase tracking-wider text-muted-foreground flex justify-between">
                      Member Growth 
                      <Users className="h-4 w-4 text-blue-500" />
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-baseline space-x-2">
                      <div className="text-3xl font-extrabold tracking-tight">
                        {growthData.metrics.memberGrowthPct >= 0 ? '+' : ''}
                        {growthData.metrics.memberGrowthPct}%
                      </div>
                      <span className={`flex items-center text-xs font-semibold ${
                        growthData.metrics.memberGrowthPct >= 0 ? 'text-green-600' : 'text-red-500'
                      }`}>
                        {growthData.metrics.memberGrowthPct >= 0 ? <ArrowUpRight className="h-3 w-3 mr-0.5" /> : <ArrowDownRight className="h-3 w-3 mr-0.5" />}
                        vs last month
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-2">New signups rate changes.</p>
                  </CardContent>
                </Card>

                <Card className="border-l-4 border-l-green-500 shadow-md">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-semibold uppercase tracking-wider text-muted-foreground flex justify-between">
                      Revenue Change
                      <DollarSign className="h-4 w-4 text-green-500" />
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-baseline space-x-2">
                      <div className="text-3xl font-extrabold tracking-tight">
                        {growthData.metrics.revenueGrowthPct >= 0 ? '+' : ''}
                        {growthData.metrics.revenueGrowthPct}%
                      </div>
                      <span className={`flex items-center text-xs font-semibold ${
                        growthData.metrics.revenueGrowthPct >= 0 ? 'text-green-600' : 'text-red-500'
                      }`}>
                        {growthData.metrics.revenueGrowthPct >= 0 ? <ArrowUpRight className="h-3 w-3 mr-0.5" /> : <ArrowDownRight className="h-3 w-3 mr-0.5" />}
                        vs last month
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-2">Collected subscription payments changes.</p>
                  </CardContent>
                </Card>

                <Card className="border-l-4 border-l-red-500 shadow-md">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-semibold uppercase tracking-wider text-muted-foreground flex justify-between">
                      Membership Losses
                      <AlertTriangle className="h-4 w-4 text-red-500" />
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-baseline space-x-2">
                      <div className="text-3xl font-extrabold tracking-tight">
                        {growthData.metrics.memberLossPct}%
                      </div>
                      <span className="text-xs font-medium text-muted-foreground">
                        {growthData.metrics.expiredCount} currently expired
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-2">Expired members vs active registry ratio.</p>
                  </CardContent>
                </Card>
              </div>

              {/* Graphic Chart representation */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-md font-bold flex items-center">
                      <Users className="h-5 w-5 mr-2 text-primary" /> Member Joining Trend (6 months)
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="pt-2">
                    <CustomBarChart data={growthData.trends} xKey="month" yKey="members" color="#3b82f6" />
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-md font-bold flex items-center">
                      <DollarSign className="h-5 w-5 mr-2 text-green-500" /> Monthly Revenue Trend (6 months)
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="pt-2">
                    <CustomAreaChart data={growthData.trends} xKey="month" yKey="revenue" color="#10b981" />
                  </CardContent>
                </Card>
              </div>
            </div>
          )}

          {/* TAB 2: MEMBER JOINS REPORT */}
          {activeTab === 'joins' && memberJoinsData && (
            <div className="space-y-6">
              {/* Summary stats */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card className="bg-primary/5 border border-primary/20 shadow-sm">
                  <CardContent className="pt-6">
                    <div className="text-muted-foreground text-xs font-semibold uppercase tracking-wider">New Registrations</div>
                    <div className="text-3xl font-bold mt-1 text-primary">{memberJoinsData.summary.totalNew}</div>
                    <div className="text-xs text-muted-foreground mt-1">Within selected date filter</div>
                  </CardContent>
                </Card>
                <Card className="bg-green-500/5 border border-green-500/20 shadow-sm">
                  <CardContent className="pt-6">
                    <div className="text-muted-foreground text-xs font-semibold uppercase tracking-wider">Total Active Gym Registry</div>
                    <div className="text-3xl font-bold mt-1 text-green-600">{memberJoinsData.summary.active}</div>
                    <div className="text-xs text-muted-foreground mt-1">All registered members active currently</div>
                  </CardContent>
                </Card>
                <Card className="bg-red-500/5 border border-red-500/20 shadow-sm">
                  <CardContent className="pt-6">
                    <div className="text-muted-foreground text-xs font-semibold uppercase tracking-wider">Total Expired Registry</div>
                    <div className="text-3xl font-bold mt-1 text-red-500">{memberJoinsData.summary.expired}</div>
                    <div className="text-xs text-muted-foreground mt-1">Members whose plan expired</div>
                  </CardContent>
                </Card>
              </div>

              {/* Chart */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-md font-bold">New Joins Trend (6 Months)</CardTitle>
                </CardHeader>
                <CardContent className="pt-0">
                  <CustomBarChart data={memberJoinsData.trends} xKey="month" yKey="count" color="#2563eb" />
                </CardContent>
              </Card>

              {/* Table section */}
              <Card>
                <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <CardTitle className="text-md font-bold">Joined Member List</CardTitle>
                  <Button variant="outline" size="sm" onClick={() => handleExportCSV('joins')} className="w-full sm:w-auto">
                    <Download className="mr-2 h-4 w-4" /> Export Report (CSV)
                  </Button>
                </CardHeader>
                <CardContent className="p-0">
                  {/* Desktop Table View */}
                  <div className="hidden md:block">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="w-[100px]">ID</TableHead>
                          <TableHead>Member Name</TableHead>
                          <TableHead>Join Date</TableHead>
                          <TableHead>Plan</TableHead>
                          <TableHead className="text-right">Status</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {memberJoinsData.data.length === 0 ? (
                          <TableRow>
                            <TableCell colSpan={5} className="text-center py-10 text-muted-foreground">
                              No member signups in this date range.
                            </TableCell>
                          </TableRow>
                        ) : (
                          memberJoinsData.data.map((m: any) => (
                            <TableRow key={m.id}>
                              <TableCell className="font-mono text-xs text-muted-foreground">
                                #{m.id.toString().padStart(4, '0')}
                              </TableCell>
                              <TableCell className="font-semibold">{m.name}</TableCell>
                              <TableCell>{new Date(m.joinDate).toLocaleDateString()}</TableCell>
                              <TableCell><Badge variant="outline">{m.plan}</Badge></TableCell>
                              <TableCell className="text-right">
                                <Badge variant={m.status === 'Active' ? 'default' : 'destructive'}>
                                  {m.status}
                                </Badge>
                              </TableCell>
                            </TableRow>
                          ))
                        )}
                      </TableBody>
                    </Table>
                  </div>

                  {/* Mobile Card List View */}
                  <div className="grid grid-cols-1 gap-4 p-4 md:hidden">
                    {memberJoinsData.data.length === 0 ? (
                      <div className="text-center py-10 text-muted-foreground">
                        No member signups in this date range.
                      </div>
                    ) : (
                      memberJoinsData.data.map((m: any) => (
                        <div key={m.id} className="p-4 border rounded-lg space-y-3 bg-card shadow-sm">
                          <div className="flex items-center justify-between">
                            <span className="font-mono text-xs text-muted-foreground">
                              #{m.id.toString().padStart(4, '0')}
                            </span>
                            <Badge variant={m.status === 'Active' ? 'default' : 'destructive'}>
                              {m.status}
                            </Badge>
                          </div>
                          <div>
                            <p className="font-bold text-sm text-foreground">{m.name}</p>
                            <p className="text-xs text-muted-foreground mt-0.5">Joined: {new Date(m.joinDate).toLocaleDateString()}</p>
                          </div>
                          <div className="flex items-center justify-between pt-2 border-t text-xs">
                            <span className="text-muted-foreground">Plan:</span>
                            <Badge variant="outline">{m.plan}</Badge>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* TAB 3: FEE COLLECTION REPORT */}
          {activeTab === 'fees' && feesData && (
            <div className="space-y-6">
              {/* Summary stats */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card className="bg-green-500/5 border border-green-500/20 shadow-sm">
                  <CardContent className="pt-6">
                    <div className="text-muted-foreground text-xs font-semibold uppercase tracking-wider">Total Revenue Collected</div>
                    <div className="text-3xl font-bold mt-1 text-green-600">₹{feesData.summary.totalCollected.toLocaleString()}</div>
                    <div className="text-xs text-muted-foreground mt-1">Sum of payments within the period</div>
                  </CardContent>
                </Card>
                <Card className="bg-red-500/5 border border-red-500/20 shadow-sm">
                  <CardContent className="pt-6">
                    <div className="text-muted-foreground text-xs font-semibold uppercase tracking-wider">Total Pending Dues</div>
                    <div className="text-3xl font-bold mt-1 text-red-500">₹{feesData.summary.totalPending.toLocaleString()}</div>
                    <div className="text-xs text-muted-foreground mt-1">Pending payments calculated from active overdue members</div>
                  </CardContent>
                </Card>
              </div>

              {/* Chart */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-md font-bold">Monthly Revenue Trend (6 Months)</CardTitle>
                </CardHeader>
                <CardContent className="pt-0">
                  <CustomAreaChart data={feesData.trends} xKey="month" yKey="revenue" color="#10b981" />
                </CardContent>
              </Card>

              {/* Table section */}
              <Card>
                <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <CardTitle className="text-md font-bold">Billing Transactions</CardTitle>
                  <Button variant="outline" size="sm" onClick={() => handleExportCSV('fees')} className="w-full sm:w-auto">
                    <Download className="mr-2 h-4 w-4" /> Export Report (CSV)
                  </Button>
                </CardHeader>
                <CardContent className="p-0">
                  {/* Desktop Table View */}
                  <div className="hidden md:block">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="w-[100px]">ID</TableHead>
                          <TableHead>Member Name</TableHead>
                          <TableHead>Payment Date</TableHead>
                          <TableHead>Amount</TableHead>
                          <TableHead>Payment Method</TableHead>
                          <TableHead className="text-right">Status</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {feesData.data.length === 0 ? (
                          <TableRow>
                            <TableCell colSpan={6} className="text-center py-10 text-muted-foreground">
                              No payment transactions recorded in this date range.
                            </TableCell>
                          </TableRow>
                        ) : (
                          feesData.data.map((p: any) => (
                            <TableRow key={p.id}>
                              <TableCell className="font-mono text-xs text-muted-foreground">
                                #{p.id.toString().padStart(4, '0')}
                              </TableCell>
                              <TableCell className="font-semibold">{p.name}</TableCell>
                              <TableCell>{new Date(p.paymentDate).toLocaleDateString()}</TableCell>
                              <TableCell className="font-bold">₹{p.amount.toLocaleString()}</TableCell>
                              <TableCell>{p.method}</TableCell>
                              <TableCell className="text-right">
                                <Badge variant="default" className="bg-green-600 hover:bg-green-600 text-white">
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
                  <div className="grid grid-cols-1 gap-4 p-4 md:hidden">
                    {feesData.data.length === 0 ? (
                      <div className="text-center py-10 text-muted-foreground">
                        No payment transactions recorded in this date range.
                      </div>
                    ) : (
                      feesData.data.map((p: any) => (
                        <div key={p.id} className="p-4 border rounded-lg space-y-3 bg-card shadow-sm">
                          <div className="flex items-center justify-between">
                            <span className="font-mono text-xs text-muted-foreground">
                              #{p.id.toString().padStart(4, '0')}
                            </span>
                            <Badge variant="default" className="bg-green-600 hover:bg-green-600 text-white text-[10px]">
                              {p.status}
                            </Badge>
                          </div>
                          <div>
                            <p className="font-bold text-sm text-foreground">{p.name}</p>
                            <p className="text-xs text-muted-foreground mt-0.5">Date: {new Date(p.paymentDate).toLocaleDateString()}</p>
                          </div>
                          <div className="space-y-1.5 pt-2 border-t border-dashed text-xs">
                            <div className="flex items-center justify-between">
                              <span className="text-muted-foreground">Method:</span>
                              <span className="font-medium">{p.method}</span>
                            </div>
                            <div className="flex items-center justify-between">
                              <span className="text-muted-foreground">Amount:</span>
                              <span className="font-bold text-green-600">₹{p.amount.toLocaleString()}</span>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* TAB 4: DELAY / OVERDUE REPORT */}
          {activeTab === 'overdue' && overdueData && (
            <div className="space-y-6">
              {/* Summary stats */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card className="border-l-4 border-l-red-500 shadow-md">
                  <CardContent className="pt-6">
                    <div className="text-muted-foreground text-xs font-semibold uppercase tracking-wider flex justify-between">
                      Overdue Accounts
                      <AlertTriangle className="h-4 w-4 text-red-500" />
                    </div>
                    <div className="text-3xl font-extrabold mt-1 text-red-600">{overdueData.summary.count}</div>
                    <div className="text-xs text-muted-foreground mt-1">Gym members currently overdue</div>
                  </CardContent>
                </Card>
                <Card className="border-l-4 border-l-destructive shadow-sm">
                  <CardContent className="pt-6">
                    <div className="text-muted-foreground text-xs font-semibold uppercase tracking-wider">Total Pending Dues</div>
                    <div className="text-3xl font-extrabold mt-1 text-red-500">₹{overdueData.summary.totalPending.toLocaleString()}</div>
                    <div className="text-xs text-muted-foreground mt-1">Sum of outstanding balances</div>
                  </CardContent>
                </Card>
                <Card className="border-l-4 border-l-amber-500 shadow-sm">
                  <CardContent className="pt-6">
                    <div className="text-muted-foreground text-xs font-semibold uppercase tracking-wider">Average Payment Delay</div>
                    <div className="text-3xl font-extrabold mt-1 text-amber-500">{overdueData.summary.avgDelayDays} Days</div>
                    <div className="text-xs text-muted-foreground mt-1">Mean duration since original due date</div>
                  </CardContent>
                </Card>
              </div>

              {/* Table section */}
              <Card>
                <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <CardTitle className="text-md font-bold">Outstanding Receivables</CardTitle>
                  <Button variant="outline" size="sm" onClick={() => handleExportCSV('overdue')} className="w-full sm:w-auto">
                    <Download className="mr-2 h-4 w-4" /> Export Report (CSV)
                  </Button>
                </CardHeader>
                <CardContent className="p-0">
                  {/* Desktop Table View */}
                  <div className="hidden md:block">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Member Name</TableHead>
                          <TableHead>Original Due Date</TableHead>
                          <TableHead>Delay Days</TableHead>
                          <TableHead>Outstanding Balance</TableHead>
                          <TableHead className="text-right">Risk Level</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {overdueData.data.length === 0 ? (
                          <TableRow>
                            <TableCell colSpan={5} className="text-center py-10 text-muted-foreground">
                              Perfect! No overdue accounts detected.
                            </TableCell>
                          </TableRow>
                        ) : (
                          overdueData.data.map((o: any, idx: number) => (
                            <TableRow key={idx}>
                              <TableCell className="font-semibold">{o.name}</TableCell>
                              <TableCell>{new Date(o.dueDate).toLocaleDateString()}</TableCell>
                              <TableCell className="font-medium text-amber-600">{o.delayDays} Days Late</TableCell>
                              <TableCell className="font-bold text-destructive">₹{o.pendingAmount.toLocaleString()}</TableCell>
                              <TableCell className="text-right">
                                <Badge 
                                  variant="outline"
                                  className={
                                    o.riskLevel === 'High' 
                                      ? 'bg-red-50 text-red-700 border-red-200 font-bold'
                                      : o.riskLevel === 'Medium'
                                        ? 'bg-amber-50 text-amber-700 border-amber-200 font-bold'
                                        : 'bg-green-50 text-green-700 border-green-200 font-bold'
                                  }
                                >
                                  {o.riskLevel} Risk
                                </Badge>
                              </TableCell>
                            </TableRow>
                          ))
                        )}
                      </TableBody>
                    </Table>
                  </div>

                  {/* Mobile Card List View */}
                  <div className="grid grid-cols-1 gap-4 p-4 md:hidden">
                    {overdueData.data.length === 0 ? (
                      <div className="text-center py-10 text-muted-foreground">
                        Perfect! No overdue accounts detected.
                      </div>
                    ) : (
                      overdueData.data.map((o: any, idx: number) => (
                        <div key={idx} className="p-4 border rounded-lg space-y-3 bg-card shadow-sm">
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-sm text-foreground">
                              {o.name}
                            </span>
                            <Badge 
                              variant="outline"
                              className={
                                o.riskLevel === 'High' 
                                  ? 'bg-red-50 text-red-700 border-red-200 font-bold text-[10px]'
                                  : o.riskLevel === 'Medium'
                                    ? 'bg-amber-50 text-amber-700 border-amber-200 font-bold text-[10px]'
                                    : 'bg-green-50 text-green-700 border-green-200 font-bold text-[10px]'
                              }
                            >
                              {o.riskLevel} Risk
                            </Badge>
                          </div>
                          <div className="space-y-1.5 pt-2 border-t border-dashed text-xs">
                            <div className="flex items-center justify-between">
                              <span className="text-muted-foreground">Original Due:</span>
                              <span className="font-medium">{new Date(o.dueDate).toLocaleDateString()}</span>
                            </div>
                            <div className="flex items-center justify-between">
                              <span className="text-muted-foreground">Delay Days:</span>
                              <span className="font-medium text-amber-600">{o.delayDays} Days Late</span>
                            </div>
                            <div className="flex items-center justify-between">
                              <span className="text-muted-foreground">Outstanding:</span>
                              <span className="font-bold text-destructive">₹{o.pendingAmount.toLocaleString()}</span>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </>
      )}
    </div>
  );
}
