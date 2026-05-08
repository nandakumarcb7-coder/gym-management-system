import { useEffect, useState } from 'react';
import { api } from '@/services/api';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table';
import { Card, CardContent } from '../components/ui/card';
import { useToast } from '../hooks/use-toast';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogTrigger } from '../components/ui/dialog';
import { Label } from '../components/ui/label';
import { UserPlus, Edit2, Trash2, Dumbbell, Phone, Mail, User } from 'lucide-react';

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

  // Form State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTrainer, setEditingTrainer] = useState<any>(null);
  const [formData, setFormData] = useState({
    name: '',
    gender: 'Male',
    age: '',
    phone: '',
    email: '',
    specialty: '',
    profilePhoto: ''
  });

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
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to save trainer', variant: 'destructive' });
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
    setIsModalOpen(true);
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this trainer?')) {
      try {
        await api.delete(`/trainers/${id}`);
        setTrainers(trainers.filter(t => t.id !== id));
        toast({ title: 'Success', description: 'Trainer deleted' });
      } catch (error) {
        toast({ title: 'Error', description: 'Failed to delete trainer', variant: 'destructive' });
      }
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
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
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
                    value={formData.phone} 
                    onChange={(e) => setFormData({...formData, phone: e.target.value})} 
                    required 
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="t-email">Email</Label>
                  <Input 
                    id="t-email" 
                    type="email" 
                    value={formData.email} 
                    onChange={(e) => setFormData({...formData, email: e.target.value})} 
                  />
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
                <Button type="submit" className="w-full">
                  {editingTrainer ? 'Update Trainer' : 'Save Trainer'}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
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
                        <Button variant="ghost" size="icon" className="text-destructive" onClick={() => handleDelete(trainer.id)}>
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
    </div>
  );
}
