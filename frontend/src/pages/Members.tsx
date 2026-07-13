import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '@/services/api';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table';
import { Card, CardContent } from '../components/ui/card';
import { useToast } from '../hooks/use-toast';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogTrigger } from '../components/ui/dialog';
import { Label } from '../components/ui/label';
import { Search, UserPlus, Filter, Edit2, Trash2, Loader2, AlertTriangle } from 'lucide-react';
import { Badge } from '../components/ui/badge';

const calculateExpiry = (joinDate: string, plan: string) => {
  const date = new Date(joinDate);
  if (isNaN(date.getTime())) return '';
  if (plan === 'Monthly') {
    date.setDate(date.getDate() + 30);
  } else if (plan === 'Quarterly') {
    date.setDate(date.getDate() + 120);
  } else if (plan === 'Yearly') {
    date.setDate(date.getDate() + 365);
  } else if (plan === 'Half Yearly') {
    date.setDate(date.getDate() + 180);
  }
  return date.toISOString().split('T')[0];
};

export function Members() {
  const [members, setMembers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('newest');
  const { toast } = useToast();

  // Validation & Form States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<any>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [phoneError, setPhoneError] = useState('');
  const [emailError, setEmailError] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    gender: 'Male',
    age: '',
    phone: '',
    email: '',
    address: '',
    plan: 'Monthly',
    monthlyAmount: '',
    joinDate: new Date().toISOString().split('T')[0],
    expiryDate: calculateExpiry(new Date().toISOString().split('T')[0], 'Monthly'),
    status: 'Active',
    registrationFee: '',
    isPaid: false
  });

  // Deletion Modal States
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [memberToDelete, setMemberToDelete] = useState<number | null>(null);

  useEffect(() => {
    fetchMembers();
  }, [search, sort]);

  const fetchMembers = async () => {
    try {
      const response = await api.get('/members', {
        params: { search, sort }
      });
      if (response.data.success) {
        setMembers(response.data.data);
      }
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to fetch members', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Final Validations
    if (formData.phone.length !== 10) {
      setPhoneError('Phone number must be exactly 10 digits');
      return;
    }
    if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      setEmailError('Enter a valid email address');
      return;
    }

    setIsSaving(true);
    const dataToSend = {
      ...formData,
      age: parseInt(formData.age),
      monthlyAmount: formData.monthlyAmount ? parseFloat(formData.monthlyAmount) : null,
      registrationFee: formData.registrationFee ? parseFloat(formData.registrationFee) : null,
      isPaid: formData.isPaid
    };
    try {
      if (editingMember) {
        await api.put(`/members/${editingMember.id}`, dataToSend);
        toast({ title: 'Success', description: 'Member updated successfully', variant: 'success' });
      } else {
        await api.post('/members', dataToSend);
        toast({ title: 'Success', description: 'Member added successfully', variant: 'success' });
      }
      setIsModalOpen(false);
      setEditingMember(null);
      resetForm();
      fetchMembers();
      window.dispatchEvent(new Event('gym-data-updated'));
    } catch (error: any) {
      const errMsg = error?.response?.data?.message || 'Failed to save member';
      toast({ title: 'Error', description: errMsg, variant: 'destructive' });
    } finally {
      setIsSaving(false);
    }
  };

  const handleEdit = (member: any) => {
    setEditingMember(member);
    setFormData({
      name: member.name,
      gender: member.gender,
      age: member.age.toString(),
      phone: member.phone,
      email: member.email || '',
      address: member.address || '',
      plan: member.plan,
      monthlyAmount: member.monthlyAmount !== null && member.monthlyAmount !== undefined ? member.monthlyAmount.toString() : '',
      joinDate: member.joinDate,
      expiryDate: member.expiryDate,
      status: member.status,
      registrationFee: member.registrationFee !== null && member.registrationFee !== undefined ? member.registrationFee.toString() : '',
      isPaid: false
    });
    setPhoneError('');
    setEmailError('');
    setIsModalOpen(true);
  };

  const handleDeleteClick = (id: number) => {
    setMemberToDelete(id);
    setIsDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    if (!memberToDelete) return;
    try {
      await api.delete(`/members/${memberToDelete}`);
      setMembers(members.filter(m => m.id !== memberToDelete));
      toast({ title: 'Deleted', description: 'Member deleted successfully', variant: 'destructive' });
      window.dispatchEvent(new Event('gym-data-updated'));
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to delete member', variant: 'destructive' });
    } finally {
      setIsDeleteModalOpen(false);
      setMemberToDelete(null);
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      gender: 'Male',
      age: '',
      phone: '',
      email: '',
      address: '',
      plan: 'Monthly',
      monthlyAmount: '',
      joinDate: new Date().toISOString().split('T')[0],
      expiryDate: calculateExpiry(new Date().toISOString().split('T')[0], 'Monthly'),
      status: 'Active',
      registrationFee: '',
      isPaid: false
    });
    setPhoneError('');
    setEmailError('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Members</h2>
          <p className="text-muted-foreground">Manage your gym members and their subscriptions.</p>
        </div>
        <Dialog open={isModalOpen} onOpenChange={(open) => {
          setIsModalOpen(open);
          if (!open) {
            setEditingMember(null);
            resetForm();
          }
        }}>
          <DialogTrigger asChild>
            <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
              <UserPlus className="mr-2 h-4 w-4" /> Add New Member
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px] max-h-[85vh] overflow-y-auto pr-6">
            <DialogHeader>
              <DialogTitle>{editingMember ? 'Edit Member' : 'Add New Member'}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2 col-span-2">
                  <Label htmlFor="name">Full Name</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="gender">Gender</Label>
                  <select
                    id="gender"
                    className="flex h-10 w-full rounded-[12px] border border-input bg-background px-3.5 py-2 text-sm transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/25 focus-visible:border-ring disabled:cursor-not-allowed disabled:opacity-50"
                    value={formData.gender}
                    onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                  >
                    <option>Male</option>
                    <option>Female</option>
                    <option>Other</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="age">Age</Label>
                  <Input
                    id="age"
                    type="number"
                    value={formData.age}
                    onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone</Label>
                  <Input
                    id="phone"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    value={formData.phone}
                    onChange={(e) => {
                      const value = e.target.value.replace(/\D/g, '');
                      if (value.length > 10) return;
                      setFormData({ ...formData, phone: value });
                      if (value.length !== 10) {
                        setPhoneError('Phone number must be exactly 10 digits');
                      } else {
                        setPhoneError('');
                      }
                    }}
                    required
                  />
                  {phoneError && <p className="text-xs text-destructive font-medium mt-1">{phoneError}</p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="status">Status</Label>
                  <select
                    id="status"
                    className="flex h-10 w-full rounded-[12px] border border-input bg-background px-3.5 py-2 text-sm transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/25 focus-visible:border-ring disabled:cursor-not-allowed disabled:opacity-50"
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  >
                    <option>Active</option>
                    <option>Expired</option>
                    <option>Inactive</option>
                  </select>
                </div>
                <div className="space-y-2 col-span-2">
                  <Label htmlFor="address">Address</Label>
                  <Input
                    id="address"
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  />
                </div>
                <div className="space-y-2 col-span-2">
                  <Label htmlFor="plan">Plan</Label>
                  <select
                    id="plan"
                    className="flex h-10 w-full rounded-[12px] border border-input bg-background px-3.5 py-2 text-sm transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/25 focus-visible:border-ring disabled:cursor-not-allowed disabled:opacity-50"
                    value={formData.plan}
                    onChange={(e) => {
                      const newPlan = e.target.value;
                      const expiry = calculateExpiry(formData.joinDate, newPlan);
                      setFormData({ ...formData, plan: newPlan, expiryDate: expiry });
                    }}
                  >
                    <option>Monthly</option>
                    <option>Quarterly</option>
                    <option>Half Yearly</option>
                    <option>Yearly</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="registrationFee">Registration Fee</Label>
                  <Input
                    id="registrationFee"
                    type="number"
                    placeholder="Optional"
                    value={formData.registrationFee}
                    onChange={(e) => setFormData({ ...formData, registrationFee: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="monthlyAmount">Amount ({formData.plan})</Label>
                  <Input
                    id="monthlyAmount"
                    type="number"
                    placeholder="Custom fee (optional)"
                    value={formData.monthlyAmount}
                    onChange={(e) => setFormData({ ...formData, monthlyAmount: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="joinDate">Join Date</Label>
                  <Input
                    id="joinDate"
                    type="date"
                    value={formData.joinDate}
                    onChange={(e) => {
                      const newJoinDate = e.target.value;
                      const expiry = calculateExpiry(newJoinDate, formData.plan);
                      setFormData({ ...formData, joinDate: newJoinDate, expiryDate: expiry });
                    }}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="expiryDate">Expiry Date</Label>
                  <Input
                    id="expiryDate"
                    type="date"
                    value={formData.expiryDate}
                    readOnly
                    className="bg-muted/50 cursor-not-allowed border-dashed focus-visible:ring-0"
                    required
                  />
                </div>
                {(!editingMember || (editingMember && editingMember.status === 'Inactive')) && (
                  <div className="flex items-center space-x-2 pt-4 col-span-2">
                    <input
                      type="checkbox"
                      id="isPaid"
                      className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary cursor-pointer"
                      checked={formData.isPaid}
                      onChange={(e) => setFormData({ ...formData, isPaid: e.target.checked })}
                    />
                    <Label htmlFor="isPaid" className="text-sm font-semibold cursor-pointer select-none">
                      Paid (Mark initial fee as paid)
                    </Label>
                  </div>
                )}
              </div>
              <DialogFooter>
                <Button type="submit" className="w-full" disabled={isSaving || !!phoneError || !!emailError}>
                  {isSaving ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving...
                    </>
                  ) : editingMember ? (
                    'Update Member'
                  ) : (
                    'Save Member'
                  )}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-card p-4 rounded-lg border shadow-sm">
        <div className="relative w-full md:w-96">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by name or phone..."
            className="pl-10"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex items-center gap-2 w-full md:w-auto">
          <Filter className="h-4 w-4 text-muted-foreground" />
          <select
            className="bg-transparent text-sm font-medium focus:outline-none"
            value={sort}
            onChange={(e) => setSort(e.target.value)}
          >
            <option value="newest">Sort by: Newest</option>
            <option value="name">Sort by: Name</option>
            <option value="joinDate">Sort by: Join Date</option>
            <option value="status">Sort by: Status</option>
          </select>
        </div>
      </div>

      {/* Desktop Table View */}
      <Card className="hidden md:block overflow-hidden">
        <CardContent className="p-0">
          <div className="max-h-[calc(100vh-280px)] overflow-y-auto">
            <Table>
              <TableHeader className="sticky top-0 bg-muted/80 backdrop-blur-md z-10 shadow-sm border-b">
                <TableRow>
                  <TableHead className="w-[80px] text-xs font-bold tracking-wider text-muted-foreground uppercase py-4 px-6 bg-transparent">ID</TableHead>
                  <TableHead className="text-xs font-bold tracking-wider text-muted-foreground uppercase py-4 px-6 bg-transparent">Member Details</TableHead>
                  <TableHead className="text-xs font-bold tracking-wider text-muted-foreground uppercase py-4 px-6 bg-transparent">Gender & Age</TableHead>
                  <TableHead className="text-xs font-bold tracking-wider text-muted-foreground uppercase py-4 px-6 bg-transparent">Contact</TableHead>
                  <TableHead className="text-xs font-bold tracking-wider text-muted-foreground uppercase py-4 px-6 bg-transparent">Plan</TableHead>
                  <TableHead className="text-xs font-bold tracking-wider text-muted-foreground uppercase py-4 px-6 bg-transparent">Status</TableHead>
                  <TableHead className="text-right text-xs font-bold tracking-wider text-muted-foreground uppercase py-4 px-6 bg-transparent">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-10 text-muted-foreground">
                      Loading members...
                    </TableCell>
                  </TableRow>
                ) : members.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-10 text-muted-foreground">
                      No members found.
                    </TableCell>
                  </TableRow>
                ) : (
                  members.map((member) => (
                    <TableRow key={member.id} className="hover:bg-muted/30">
                      <TableCell className="font-mono text-xs text-muted-foreground py-[18px] px-6">
                        {member.id.toString().padStart(4, '0')}
                      </TableCell>
                      <TableCell className="py-[18px] px-6">
                        <Link to={`/members/${member.id}`} className="font-medium text-primary hover:underline hover:text-blue-600 transition-colors">
                          {member.name}
                        </Link>
                        <div className="text-xs text-muted-foreground">Joined: {new Date(member.joinDate).toLocaleDateString()}</div>
                      </TableCell>
                      <TableCell className="py-[18px] px-6">
                        <div className="text-sm">{member.gender}, {member.age} yrs</div>
                      </TableCell>
                      <TableCell className="py-[18px] px-6">
                        <div className="text-sm font-medium">{member.phone}</div>
                        <div className="text-xs text-muted-foreground">{member.email || 'No email'}</div>
                      </TableCell>
                      <TableCell className="py-[18px] px-6">
                        <Badge variant="outline">{member.plan}</Badge>
                      </TableCell>
                      <TableCell className="py-[18px] px-6">
                        <Badge 
                          className={member.status === 'Active' 
                            ? 'bg-emerald-500 hover:bg-emerald-600 text-white border-transparent' 
                            : 'bg-destructive text-destructive-foreground hover:bg-destructive/90 border-transparent'}
                        >
                          {member.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right py-[18px] px-6">
                        <div className="flex justify-end gap-2">
                          <Button variant="ghost" size="icon" onClick={() => handleEdit(member)}>
                            <Edit2 className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive" onClick={() => handleDeleteClick(member.id)}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Mobile Card List View */}
      <div className="grid grid-cols-1 gap-6 md:hidden max-h-[calc(100vh-340px)] overflow-y-auto p-1 pb-4">
        {loading ? (
          <Card>
            <CardContent className="py-10 text-center text-muted-foreground">
              Loading members...
            </CardContent>
          </Card>
        ) : members.length === 0 ? (
          <Card>
            <CardContent className="py-10 text-center text-muted-foreground">
              No members found.
            </CardContent>
          </Card>
        ) : (
          members.map((member) => (
            <Card key={member.id} className="overflow-hidden border shadow-sm">
              <CardContent className="p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs text-muted-foreground">
                    {member.id.toString().padStart(4, '0')}
                  </span>
                  <Badge 
                    className={member.status === 'Active' 
                      ? 'bg-emerald-500 hover:bg-emerald-600 text-white border-transparent' 
                      : 'bg-destructive text-destructive-foreground hover:bg-destructive/90 border-transparent'}
                  >
                    {member.status}
                  </Badge>
                </div>

                <div>
                  <Link to={`/members/${member.id}`} className="font-bold text-lg text-primary hover:underline hover:text-blue-600 transition-colors block">
                    {member.name}
                  </Link>
                  <p className="text-xs text-muted-foreground mt-0.5">Joined: {new Date(member.joinDate).toLocaleDateString()}</p>
                </div>

                <div className="grid grid-cols-2 gap-2 text-sm pt-1.5 border-t border-dashed">
                  <div>
                    <span className="text-muted-foreground text-xs block">Gender & Age</span>
                    <span className="font-medium">{member.gender}, {member.age} yrs</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground text-xs block">Plan</span>
                    <Badge variant="outline" className="mt-0.5">{member.plan}</Badge>
                  </div>
                </div>

                <div className="space-y-1.5 pt-1.5 text-sm border-t border-dashed">
                  <div className="flex items-center text-muted-foreground">
                    <span className="text-xs w-16">Phone:</span>
                    <a href={`tel:${member.phone}`} className="text-primary hover:underline font-medium font-mono">{member.phone}</a>
                  </div>
                  <div className="flex items-center text-muted-foreground">
                    <span className="text-xs w-16">Email:</span>
                    {member.email ? (
                      <a href={`mailto:${member.email}`} className="text-primary hover:underline truncate max-w-[200px]">{member.email}</a>
                    ) : (
                      <span className="text-muted-foreground italic">No email</span>
                    )}
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-3 border-t">
                  <Button variant="outline" size="sm" onClick={() => handleEdit(member)}>
                    <Edit2 className="h-4 w-4 mr-1.5" /> Edit
                  </Button>
                  <Button variant="outline" size="sm" className="text-destructive hover:text-destructive hover:bg-destructive/5" onClick={() => handleDeleteClick(member.id)}>
                    <Trash2 className="h-4 w-4 mr-1.5" /> Delete
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Delete Confirmation Modal */}
      <Dialog open={isDeleteModalOpen} onOpenChange={setIsDeleteModalOpen}>
        <DialogContent className="sm:max-w-[420px] p-6 rounded-2xl border border-destructive/20 shadow-2xl">
          <div className="flex flex-col items-center justify-center text-center space-y-4">
            <div className="w-14 h-14 rounded-full bg-red-50 dark:bg-red-950/40 flex items-center justify-center text-red-500 dark:text-red-400 border border-red-100 dark:border-red-900/30 animate-pulse">
              <AlertTriangle className="h-7 w-7" />
            </div>
            <div className="space-y-2">
              <DialogHeader>
                <DialogTitle className="text-2xl font-bold tracking-tight text-foreground text-center">Delete Member</DialogTitle>
              </DialogHeader>
              <p className="text-sm text-muted-foreground leading-relaxed max-w-[320px] mx-auto">
                Are you sure you want to delete this member? This action is permanent and cannot be undone.
              </p>
            </div>
          </div>
          <DialogFooter className="flex flex-col sm:flex-row gap-2 mt-6 sm:justify-end w-full">
            <Button variant="outline" className="w-full sm:w-auto" onClick={() => setIsDeleteModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="destructive" className="w-full sm:w-auto bg-destructive hover:bg-destructive/90 transition-all font-semibold" onClick={confirmDelete}>
              Confirm Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
