import { useEffect, useState } from 'react';
import { api } from '@/services/api';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table';
import { Card, CardContent } from '../components/ui/card';
import { useToast } from '../hooks/use-toast';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogTrigger } from '../components/ui/dialog';
import { Label } from '../components/ui/label';
import { UserPlus, Edit2, Trash2, Dumbbell, Phone, Mail, User, Loader2, AlertTriangle } from 'lucide-react';
import { Badge } from '../components/ui/badge';

// Simple Avatar replacement if component doesn't exist
const TrainerAvatar = ({ name, src }: { name: string, src?: string }) => (
  <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center overflow-hidden border">
    {src ? <img src={src} alt={name} className="h-full w-full object-cover" /> : <User className="h-5 w-5 text-primary" />}
  </div>
);

export function Trainers() {
  const [trainers, setTrainers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  // Form & Validation State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTrainer, setEditingTrainer] = useState<any>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [phoneError, setPhoneError] = useState('');
  const [emailError, setEmailError] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    gender: 'Male',
    age: '',
    phone: '',
    email: '',
    specialty: '',
    profilePhoto: ''
  });

  // Delete State
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [trainerToDelete, setTrainerToDelete] = useState<number | null>(null);

  useEffect(() => {
    fetchTrainers();
  }, []);

  const fetchTrainers = async () => {
    try {
      const response = await api.get('/trainers');
      if (response.data.success) {
        setTrainers(response.data.data);
      }
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to fetch trainers', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Final validations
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
      age: parseInt(formData.age)
    };
    try {
      if (editingTrainer) {
        await api.put(`/trainers/${editingTrainer.id}`, dataToSend);
        toast({ title: 'Success', description: 'Trainer updated successfully' });
      } else {
        await api.post('/trainers', dataToSend);
        toast({ title: 'Success', description: 'Trainer added successfully' });
      }
      setIsModalOpen(false);
      setEditingTrainer(null);
      resetForm();
      fetchTrainers();
    } catch (error: any) {
      const errMsg = error?.response?.data?.message || 'Failed to save trainer';
      toast({ title: 'Error', description: errMsg, variant: 'destructive' });
    } finally {
      setIsSaving(false);
    }
  };

  const handleEdit = (trainer: any) => {
    setEditingTrainer(trainer);
    setFormData({
      name: trainer.name,
      gender: trainer.gender,
      age: trainer.age.toString(),
      phone: trainer.phone,
      email: trainer.email || '',
      specialty: trainer.specialty || '',
      profilePhoto: trainer.profilePhoto || ''
    });
    setPhoneError('');
    setEmailError('');
    setIsModalOpen(true);
  };

  const handleDeleteClick = (id: number) => {
    setTrainerToDelete(id);
    setIsDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    if (!trainerToDelete) return;
    try {
      await api.delete(`/trainers/${trainerToDelete}`);
      setTrainers(trainers.filter(t => t.id !== trainerToDelete));
      toast({ title: 'Success', description: 'Trainer deleted successfully' });
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to delete trainer', variant: 'destructive' });
    } finally {
      setIsDeleteModalOpen(false);
      setTrainerToDelete(null);
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      gender: 'Male',
      age: '',
      phone: '',
      email: '',
      specialty: '',
      profilePhoto: ''
    });
    setPhoneError('');
    setEmailError('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Trainers</h2>
          <p className="text-muted-foreground">Manage your gym's professional coaching staff.</p>
        </div>
        <Dialog open={isModalOpen} onOpenChange={(open) => {
          setIsModalOpen(open);
          if (!open) {
            setEditingTrainer(null);
            resetForm();
          }
        }}>
          <DialogTrigger asChild>
            <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
              <UserPlus className="mr-2 h-4 w-4" /> Add New Trainer
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[450px]">
            <DialogHeader>
              <DialogTitle>{editingTrainer ? 'Edit Trainer' : 'Add New Trainer'}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2 col-span-2">
                  <Label htmlFor="t-name">Full Name</Label>
                  <Input 
                    id="t-name" 
                    value={formData.name} 
                    onChange={(e) => setFormData({...formData, name: e.target.value})} 
                    required 
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="t-gender">Gender</Label>
                  <select 
                    id="t-gender"
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                    value={formData.gender}
                    onChange={(e) => setFormData({...formData, gender: e.target.value})}
                  >
                    <option>Male</option>
                    <option>Female</option>
                    <option>Other</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="t-age">Age</Label>
                  <Input 
                    id="t-age" 
                    type="number" 
                    value={formData.age} 
                    onChange={(e) => setFormData({...formData, age: e.target.value})} 
                    required 
                  />
                </div>
                <div className="space-y-2 col-span-2">
                  <Label htmlFor="t-specialty">Specialty</Label>
                  <Input 
                    id="t-specialty" 
                    placeholder="e.g. Bodybuilding, Yoga, CrossFit"
                    value={formData.specialty} 
                    onChange={(e) => setFormData({...formData, specialty: e.target.value})} 
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="t-phone">Phone</Label>
                  <Input 
                    id="t-phone" 
                    inputMode="numeric"
                    pattern="[0-9]*"
                    placeholder="10-digit number"
                    value={formData.phone} 
                    onChange={(e) => {
                      const value = e.target.value.replace(/\D/g, '');
                      if (value.length > 10) return;
                      setFormData({...formData, phone: value});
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
                  <Label htmlFor="t-email">Email</Label>
                  <Input 
                    id="t-email" 
                    type="email" 
                    placeholder="trainer@example.com"
                    value={formData.email} 
                    onChange={(e) => {
                      const value = e.target.value;
                      setFormData({...formData, email: value});
                      if (value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
                        setEmailError('Enter a valid email address');
                      } else {
                        setEmailError('');
                      }
                    }} 
                  />
                  {emailError && <p className="text-xs text-destructive font-medium mt-1">{emailError}</p>}
                </div>
                <div className="space-y-2 col-span-2">
                  <Label htmlFor="t-photo">Profile Photo URL</Label>
                  <Input 
                    id="t-photo" 
                    placeholder="https://example.com/photo.jpg"
                    value={formData.profilePhoto} 
                    onChange={(e) => setFormData({...formData, profilePhoto: e.target.value})} 
                  />
                </div>
              </div>
              <DialogFooter>
                <Button type="submit" className="w-full" disabled={isSaving || !!phoneError || !!emailError}>
                  {isSaving ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving...
                    </>
                  ) : editingTrainer ? (
                    'Update Trainer'
                  ) : (
                    'Save Trainer'
                  )}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Desktop Table View */}
      <Card className="hidden md:block">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[100px]">ID</TableHead>
                <TableHead>Trainer</TableHead>
                <TableHead>Specialty</TableHead>
                <TableHead>Gender & Age</TableHead>
                <TableHead>Contact</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-10">Loading trainers...</TableCell>
                </TableRow>
              ) : trainers.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-10 text-muted-foreground">
                    <Dumbbell className="mx-auto h-10 w-10 mb-2 opacity-20" />
                    No trainers found.
                  </TableCell>
                </TableRow>
              ) : (
                trainers.map((trainer) => (
                  <TableRow key={trainer.id}>
                    <TableCell className="font-mono text-xs text-muted-foreground">
                      TR-{trainer.id.toString().padStart(3, '0')}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <TrainerAvatar name={trainer.name} src={trainer.profilePhoto} />
                        <div className="font-medium">{trainer.name}</div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm font-medium">{trainer.specialty || 'General Training'}</div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">{trainer.gender}, {trainer.age} yrs</div>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center text-xs">
                          <Phone className="h-3 w-3 mr-1 opacity-50" /> {trainer.phone}
                        </div>
                        {trainer.email && (
                          <div className="flex items-center text-xs">
                            <Mail className="h-3 w-3 mr-1 opacity-50" /> {trainer.email}
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button variant="ghost" size="icon" onClick={() => handleEdit(trainer)}>
                          <Edit2 className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="text-destructive" onClick={() => handleDeleteClick(trainer.id)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Mobile Card List View */}
      <div className="grid grid-cols-1 gap-4 md:hidden">
        {loading ? (
          <Card>
            <CardContent className="py-10 text-center text-muted-foreground">
              Loading trainers...
            </CardContent>
          </Card>
        ) : trainers.length === 0 ? (
          <Card>
            <CardContent className="py-10 text-center text-muted-foreground flex flex-col items-center justify-center">
              <Dumbbell className="h-10 w-10 mb-2 opacity-20" />
              No trainers found.
            </CardContent>
          </Card>
        ) : (
          trainers.map((trainer) => (
            <Card key={trainer.id} className="overflow-hidden border shadow-sm">
              <CardContent className="p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs text-muted-foreground">
                    TR-{trainer.id.toString().padStart(3, '0')}
                  </span>
                  <Badge variant="outline" className="bg-primary/5 text-primary border-primary/20">
                    {trainer.specialty || 'General Training'}
                  </Badge>
                </div>

                <div className="flex items-center gap-3">
                  <TrainerAvatar name={trainer.name} src={trainer.profilePhoto} />
                  <div>
                    <h4 className="font-bold text-lg text-primary">{trainer.name}</h4>
                    <p className="text-xs text-muted-foreground">{trainer.gender}, {trainer.age} yrs</p>
                  </div>
                </div>

                <div className="space-y-1.5 pt-3 border-t border-dashed text-sm">
                  <div className="flex items-center text-muted-foreground">
                    <span className="text-xs w-16">Phone:</span>
                    <a href={`tel:${trainer.phone}`} className="text-primary hover:underline font-medium font-mono">{trainer.phone}</a>
                  </div>
                  <div className="flex items-center text-muted-foreground">
                    <span className="text-xs w-16">Email:</span>
                    {trainer.email ? (
                      <a href={`mailto:${trainer.email}`} className="text-primary hover:underline truncate max-w-[200px]">{trainer.email}</a>
                    ) : (
                      <span className="text-muted-foreground italic">No email</span>
                    )}
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-3 border-t">
                  <Button variant="outline" size="sm" onClick={() => handleEdit(trainer)}>
                    <Edit2 className="h-4 w-4 mr-1.5" /> Edit
                  </Button>
                  <Button variant="outline" size="sm" className="text-destructive hover:text-destructive hover:bg-destructive/5" onClick={() => handleDeleteClick(trainer.id)}>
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
                <DialogTitle className="text-2xl font-bold tracking-tight text-foreground text-center">Delete Trainer</DialogTitle>
              </DialogHeader>
              <p className="text-sm text-muted-foreground leading-relaxed max-w-[320px] mx-auto">
                Are you sure you want to delete this trainer? This action is permanent and cannot be undone.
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
