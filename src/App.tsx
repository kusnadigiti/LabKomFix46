import React, { useState, useEffect } from 'react';
import { supabase, isSupabaseConfigured, createAdminClient } from '@/lib/supabase';
import { 
  LayoutDashboard, 
  Monitor, 
  Wrench, 
  FileText, 
  Settings, 
  Search, 
  Bell, 
  User,
  Plus,
  MoreVertical,
  AlertCircle,
  CheckCircle2,
  Clock,
  LogOut,
  Lock,
  Mail,
  Eye,
  EyeOff,
  Edit,
  Trash2,
  ArrowRightLeft,
  ArrowDownToLine,
  ArrowUpFromLine,
  Printer,
  Users,
  Shield,
  ArrowLeft,
  Download,
  Key
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

// --- Mock Data ---
const inventoryData = [
  { id: 'PC-001', name: 'PC Lab 1 - 01', type: 'Computer', specs: 'Core i5, 16GB RAM, 512GB SSD', location: 'Lab Komputer 1', status: 'Good', stock: 1 },
  { id: 'PC-002', name: 'PC Lab 1 - 02', type: 'Computer', specs: 'Core i5, 16GB RAM, 512GB SSD', location: 'Lab Komputer 1', status: 'Repair', stock: 1 },
  { id: 'MN-001', name: 'Monitor Dell 24"', type: 'Monitor', specs: '24 inch, 1080p, 60Hz', location: 'Lab Komputer 1', status: 'Good', stock: 5 },
  { id: 'PC-003', name: 'PC Lab 2 - 01', type: 'Computer', specs: 'Core i7, 32GB RAM, 1TB SSD', location: 'Lab Komputer 2', status: 'Good', stock: 1 },
  { id: 'NW-001', name: 'Switch Cisco 24 Port', type: 'Network', specs: 'Gigabit, Managed', location: 'Ruang Server', status: 'Broken', stock: 2 },
];

const repairTickets = [
  { id: 'TKT-1023', assetId: 'PC-002', issue: 'Blue screen saat booting', reporter: 'Budi Santoso', date: '2023-10-25', status: 'In Progress', priority: 'High' },
  { id: 'TKT-1024', assetId: 'NW-001', issue: 'Port 5-8 mati', reporter: 'Admin', date: '2023-10-26', status: 'Open', priority: 'Critical' },
  { id: 'TKT-1022', assetId: 'MN-002', issue: 'Layar bergaris', reporter: 'Siti Aminah', date: '2023-10-20', status: 'Resolved', priority: 'Medium' },
];

const transactionData = [
  { id: 'TRX-001', assetId: 'MN-001', type: 'Masuk', qty: 5, date: '2023-10-01', note: 'Pengadaan baru', user: 'Admin' },
  { id: 'TRX-002', assetId: 'NW-001', type: 'Keluar', qty: 1, date: '2023-10-05', note: 'Dipinjam lab 3', user: 'Admin' },
];

const chartData = [
  { name: 'Jan', repairs: 4 },
  { name: 'Feb', repairs: 3 },
  { name: 'Mar', repairs: 7 },
  { name: 'Apr', repairs: 2 },
  { name: 'May', repairs: 5 },
  { name: 'Jun', repairs: 8 },
];

const initialUsers = [
  { id: 'USR-001', name: 'Admin Utama', email: 'admin@kusnadi.info', role: 'admin' },
];

// --- Types ---
type UserRole = 'admin' | 'teknisi';
interface CurrentUser {
  username: string;
  name: string;
  role: UserRole;
}

// --- Components ---

function Sidebar({ activeTab, setActiveTab, currentUser, onLogout }: { activeTab: string, setActiveTab: (t: string) => void, currentUser: CurrentUser, onLogout: () => void }) {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['admin', 'teknisi'] },
    { id: 'inventory', label: 'Inventaris', icon: Monitor, roles: ['admin', 'teknisi'] },
    { id: 'transactions', label: 'Transaksi Aset', icon: ArrowRightLeft, roles: ['admin'] },
    { id: 'repair', label: 'Perbaikan', icon: Wrench, roles: ['admin', 'teknisi'] },
    { id: 'reports', label: 'Laporan', icon: FileText, roles: ['admin'] },
    { id: 'settings', label: 'Pengaturan', icon: Settings, roles: ['admin'] },
  ];

  const visibleNavItems = navItems.filter(item => item.roles.includes(currentUser.role));

  return (
    <div className="w-64 bg-slate-900 text-slate-300 flex flex-col h-screen fixed left-0 top-0 print:hidden">
      <div className="p-6 flex items-center gap-3 text-white">
        <div className="bg-blue-600 p-2 rounded-lg">
          <Wrench className="w-6 h-6" />
        </div>
        <span className="text-xl font-bold tracking-tight">LabKomFix</span>
      </div>
      
      <nav className="flex-1 px-4 py-4 space-y-1">
        {visibleNavItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={cn(
                "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors text-sm font-medium",
                isActive 
                  ? "bg-blue-600/10 text-blue-400" 
                  : "hover:bg-slate-800 hover:text-white"
              )}
            >
              <Icon className="w-5 h-5" />
              {item.label}
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-slate-800">
        <div className="flex items-center justify-between px-3 py-2">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center text-white">
              <User className="w-4 h-4" />
            </div>
            <div className="flex flex-col text-left">
              <span className="text-sm font-medium text-white">{currentUser.name}</span>
              <span className="text-xs text-slate-500 capitalize">{currentUser.role}</span>
            </div>
          </div>
          <button onClick={onLogout} className="text-slate-500 hover:text-red-400 transition-colors" title="Logout">
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}

function Topbar() {
  return (
    <header className="h-16 border-b border-slate-200 bg-white flex items-center justify-between px-8 sticky top-0 z-10 print:hidden">
      <div className="flex items-center gap-4 w-96">
        <div className="relative w-full">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <Input placeholder="Cari aset, tiket, atau pengguna..." className="pl-9 bg-slate-50 border-slate-200" />
        </div>
      </div>
      <div className="flex items-center gap-4">
        <button className="relative p-2 text-slate-400 hover:text-slate-600 transition-colors">
          <Bell className="w-5 h-5" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
        </button>
      </div>
    </header>
  );
}

function DashboardView({ inventory, tickets }: { inventory: any[], tickets: any[] }) {
  const totalAset = inventory.reduce((sum, item) => sum + (item.stock || 0), 0);
  const kondisiBaik = inventory.filter(i => i.status === 'Good').reduce((sum, item) => sum + (item.stock || 0), 0);
  const dalamPerbaikan = inventory.filter(i => i.status === 'Repair').reduce((sum, item) => sum + (item.stock || 0), 0);
  const rusakBerat = inventory.filter(i => i.status === 'Broken').reduce((sum, item) => sum + (item.stock || 0), 0);

  // Generate chart data for the last 6 months
  const getChartData = () => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Ags', 'Sep', 'Okt', 'Nov', 'Des'];
    const data = [];
    const today = new Date();
    
    for (let i = 5; i >= 0; i--) {
      const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
      const monthName = months[d.getMonth()];
      const year = d.getFullYear();
      
      const count = tickets.filter(t => {
        const tDate = new Date(t.date);
        return tDate.getMonth() === d.getMonth() && tDate.getFullYear() === year;
      }).length;
      
      data.push({ name: monthName, repairs: count });
    }
    return data;
  };

  const dynamicChartData = getChartData();
  const recentTickets = [...tickets].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 5);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">Dashboard</h2>
        <p className="text-slate-500">Ringkasan status inventaris dan perbaikan Lab Komputer.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6 flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center text-blue-600">
              <Monitor className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500">Total Aset</p>
              <h3 className="text-2xl font-bold text-slate-900">{totalAset}</h3>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6 flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500">Kondisi Baik</p>
              <h3 className="text-2xl font-bold text-slate-900">{kondisiBaik}</h3>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6 flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-amber-100 flex items-center justify-center text-amber-600">
              <Clock className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500">Dalam Perbaikan</p>
              <h3 className="text-2xl font-bold text-slate-900">{dalamPerbaikan}</h3>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6 flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center text-red-600">
              <AlertCircle className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500">Rusak Berat</p>
              <h3 className="text-2xl font-bold text-slate-900">{rusakBerat}</h3>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="col-span-2">
          <CardHeader>
            <CardTitle>Statistik Perbaikan</CardTitle>
            <CardDescription>Jumlah tiket perbaikan dalam 6 bulan terakhir</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={dynamicChartData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b' }} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b' }} dx={-10} />
                  <Tooltip cursor={{ fill: '#f1f5f9' }} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                  <Bar dataKey="repairs" fill="#2563eb" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Tiket Terbaru</CardTitle>
            <CardDescription>Status perbaikan terkini</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentTickets.length > 0 ? recentTickets.map(ticket => (
                <div key={ticket.id} className="flex items-start justify-between border-b border-slate-100 pb-4 last:border-0 last:pb-0">
                  <div>
                    <p className="font-medium text-sm text-slate-900">{ticket.assetId}</p>
                    <p className="text-xs text-slate-500 mt-0.5">{ticket.issue}</p>
                  </div>
                  <Badge variant={
                    ticket.status === 'Resolved' ? 'success' : 
                    ticket.status === 'In Progress' ? 'warning' : 'default'
                  }>
                    {ticket.status}
                  </Badge>
                </div>
              )) : (
                <p className="text-sm text-slate-500 text-center py-4">Belum ada tiket perbaikan.</p>
              )}
            </div>
            {recentTickets.length > 0 && (
              <Button variant="outline" className="w-full mt-4">Lihat Semua Tiket</Button>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function PaginationControls({
  currentPage,
  totalPages,
  totalItems,
  itemsPerPage,
  onPageChange
}: {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  itemsPerPage: number;
  onPageChange: (page: number) => void;
}) {
  if (totalItems === 0) return null;
  const start = (currentPage - 1) * itemsPerPage + 1;
  const end = Math.min(currentPage * itemsPerPage, totalItems);

  return (
    <div className="p-4 border-t border-slate-200 text-sm text-slate-500 flex items-center justify-between bg-white rounded-b-lg">
      <span>Menampilkan {start}-{end} dari {totalItems} data</span>
      <div className="flex gap-2">
        <Button
          variant="outline"
          size="sm"
          disabled={currentPage === 1}
          onClick={() => onPageChange(currentPage - 1)}
        >
          Sebelumnya
        </Button>
        <div className="flex items-center px-2 text-slate-700 font-medium">
          Halaman {currentPage} dari {totalPages}
        </div>
        <Button
          variant="outline"
          size="sm"
          disabled={currentPage === totalPages}
          onClick={() => onPageChange(currentPage + 1)}
        >
          Selanjutnya
        </Button>
      </div>
    </div>
  );
}

function InventoryView({ inventory, setInventory, currentUser }: { inventory: any[], setInventory: any, currentUser: CurrentUser }) {
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [newItem, setNewItem] = useState({ name: '', type: '', specs: '', location: '', status: 'Good', stock: 1 });
  
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editItem, setEditItem] = useState<any>(null);

  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<any>(null);

  const [selectedItems, setSelectedItems] = useState<string[]>([]);
  const [isMultiDeleteOpen, setIsMultiDeleteOpen] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;
  
  const filteredInventory = inventory.filter(item => 
    item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.type.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.location.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const totalPages = Math.ceil(filteredInventory.length / itemsPerPage);
  const paginatedInventory = filteredInventory.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery]);

  const handleAdd = async () => {
    const id = `${newItem.type === 'Computer' ? 'PC' : newItem.type === 'Monitor' ? 'MN' : 'NW'}-${String(inventory.length + 1).padStart(3, '0')}`;
    const item = { id, ...newItem };
    
    // Optimistic update
    const previousInventory = [...inventory];
    setInventory([...inventory, item]);
    setIsAddOpen(false);
    setNewItem({ name: '', type: '', specs: '', location: '', status: 'Good', stock: 1 });

    if (isSupabaseConfigured) {
      try {
        const { error } = await supabase.from('inventory').insert([item]);
        if (error) throw error;
      } catch (error: any) {
        console.error('Error adding inventory:', error);
        setInventory(previousInventory); // Revert
        alert(`Gagal menambahkan aset ke server: ${error.message}`);
      }
    }
  };

  const handleEdit = async () => {
    if (!editItem) return;
    
    const previousInventory = [...inventory];
    setInventory(inventory.map(item => item.id === editItem.id ? editItem : item));
    setIsEditOpen(false);
    
    if (isSupabaseConfigured) {
      try {
        const { error } = await supabase.from('inventory').update(editItem).eq('id', editItem.id);
        if (error) throw error;
      } catch (error: any) {
        console.error('Error updating inventory:', error);
        setInventory(previousInventory); // Revert
        alert(`Gagal memperbarui aset di server: ${error.message}`);
      }
    }
    setEditItem(null);
  };

  const handleDelete = async () => {
    if (!itemToDelete) return;
    
    const itemToRestore = itemToDelete;
    
    // Update local state immediately for better UX
    setInventory(prev => prev.filter(item => item.id !== itemToRestore.id));
    setSelectedItems(prev => prev.filter(id => id !== itemToRestore.id));
    setIsDeleteOpen(false);

    if (isSupabaseConfigured) {
      try {
        const { error } = await supabase.from('inventory').delete().eq('id', itemToRestore.id);
        if (error) throw error;
      } catch (error: any) {
        console.error('Error deleting from Supabase:', error);
        // Revert on error
        setInventory(prev => {
          if (prev.some(item => item.id === itemToRestore.id)) return prev;
          return [itemToRestore, ...prev];
        });
        alert(`Gagal menghapus data dari server: ${error.message}`);
      }
    }
    
    setItemToDelete(null);
  };

  const handleMultiDelete = async () => {
    if (selectedItems.length === 0) return;

    const itemsToRestore = inventory.filter(item => selectedItems.includes(item.id));
    const idsToDelete = [...selectedItems];

    // Update local state immediately
    setInventory(prev => prev.filter(item => !idsToDelete.includes(item.id)));
    setIsMultiDeleteOpen(false);

    if (isSupabaseConfigured) {
      try {
        const { error } = await supabase.from('inventory').delete().in('id', idsToDelete);
        if (error) throw error;
      } catch (error: any) {
        console.error('Error multi-deleting from Supabase:', error);
        // Revert on error
        setInventory(prev => {
          const restored = [...prev];
          itemsToRestore.forEach(item => {
            if (!restored.some(ri => ri.id === item.id)) {
              restored.push(item);
            }
          });
          return restored;
        });
        alert(`Gagal menghapus beberapa data dari server: ${error.message}`);
      }
    }
    
    setSelectedItems([]);
  };

  const toggleSelectAll = () => {
    if (selectedItems.length === inventory.length) {
      setSelectedItems([]);
    } else {
      setSelectedItems(inventory.map(item => item.id));
    }
  };

  const toggleSelectItem = (id: string) => {
    if (selectedItems.includes(id)) {
      setSelectedItems(selectedItems.filter(itemId => itemId !== id));
    } else {
      setSelectedItems([...selectedItems, id]);
    }
  };

  const isAdmin = currentUser.role === 'admin' || currentUser.role === 'teknisi';

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">Manajemen Inventaris</h2>
          <p className="text-slate-500">Kelola semua aset perangkat keras di laboratorium.</p>
        </div>
        {isAdmin && (
          <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2">
                <Plus className="w-4 h-4" />
                Tambah Aset
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Tambah Aset Baru</DialogTitle>
                <DialogDescription>Masukkan detail aset perangkat keras baru ke dalam sistem.</DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid gap-2">
                  <Label htmlFor="name">Nama Aset</Label>
                  <Input id="name" value={newItem.name} onChange={e => setNewItem({...newItem, name: e.target.value})} placeholder="Contoh: PC Lab 1 - 05" />
                </div>
                <div className="grid gap-2">
                  <Label>Kategori</Label>
                  <Select value={newItem.type} onValueChange={v => setNewItem({...newItem, type: v})}>
                    <SelectTrigger><SelectValue placeholder="Pilih kategori" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Computer">Computer</SelectItem>
                      <SelectItem value="Monitor">Monitor</SelectItem>
                      <SelectItem value="Network">Network</SelectItem>
                      <SelectItem value="Peripheral">Peripheral</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="specs">Spesifikasi</Label>
                  <Input id="specs" value={newItem.specs} onChange={e => setNewItem({...newItem, specs: e.target.value})} placeholder="Contoh: Core i5, 16GB RAM" />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="location">Lokasi</Label>
                  <Input id="location" value={newItem.location} onChange={e => setNewItem({...newItem, location: e.target.value})} placeholder="Contoh: Lab Komputer 1" />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="stock">Jumlah / Stok</Label>
                  <Input id="stock" type="number" min="1" value={newItem.stock} onChange={e => setNewItem({...newItem, stock: parseInt(e.target.value) || 0})} placeholder="Contoh: 1" />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsAddOpen(false)}>Batal</Button>
                <Button onClick={handleAdd}>Simpan Aset</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        )}
      </div>

      {/* Edit Modal */}
      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Aset</DialogTitle>
            <DialogDescription>Perbarui detail aset perangkat keras.</DialogDescription>
          </DialogHeader>
          {editItem && (
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="edit-name">Nama Aset</Label>
                <Input id="edit-name" value={editItem.name} onChange={e => setEditItem({...editItem, name: e.target.value})} />
              </div>
              <div className="grid gap-2">
                <Label>Kategori</Label>
                <Select value={editItem.type} onValueChange={v => setEditItem({...editItem, type: v})}>
                  <SelectTrigger><SelectValue placeholder="Pilih kategori" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Computer">Computer</SelectItem>
                    <SelectItem value="Monitor">Monitor</SelectItem>
                    <SelectItem value="Network">Network</SelectItem>
                    <SelectItem value="Peripheral">Peripheral</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="edit-specs">Spesifikasi</Label>
                <Input id="edit-specs" value={editItem.specs} onChange={e => setEditItem({...editItem, specs: e.target.value})} />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="edit-location">Lokasi</Label>
                <Input id="edit-location" value={editItem.location} onChange={e => setEditItem({...editItem, location: e.target.value})} />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="edit-stock">Jumlah / Stok</Label>
                <Input id="edit-stock" type="number" min="1" value={editItem.stock} onChange={e => setEditItem({...editItem, stock: parseInt(e.target.value) || 0})} />
              </div>
              <div className="grid gap-2">
                <Label>Status</Label>
                <Select value={editItem.status} onValueChange={v => setEditItem({...editItem, status: v})}>
                  <SelectTrigger><SelectValue placeholder="Pilih status" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Good">Baik</SelectItem>
                    <SelectItem value="Repair">Perbaikan</SelectItem>
                    <SelectItem value="Broken">Rusak</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditOpen(false)}>Batal</Button>
            <Button onClick={handleEdit}>Simpan Perubahan</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Modal */}
      <Dialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Hapus Aset</DialogTitle>
            <DialogDescription>
              Apakah Anda yakin ingin menghapus aset <strong>{itemToDelete?.name}</strong> ({itemToDelete?.id})? Tindakan ini tidak dapat dibatalkan.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDeleteOpen(false)}>Batal</Button>
            <Button variant="destructive" onClick={handleDelete}>Hapus Aset</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Multi Delete Modal */}
      <Dialog open={isMultiDeleteOpen} onOpenChange={setIsMultiDeleteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Hapus Beberapa Aset</DialogTitle>
            <DialogDescription>
              Apakah Anda yakin ingin menghapus <strong>{selectedItems.length}</strong> aset yang dipilih? Tindakan ini tidak dapat dibatalkan.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsMultiDeleteOpen(false)}>Batal</Button>
            <Button variant="destructive" onClick={handleMultiDelete}>Hapus Aset</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Card>
        <div className="p-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 flex-1">
            <div className="relative w-72">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <Input 
                placeholder="Cari ID atau nama aset..." 
                className="pl-9" 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <Button variant="outline">Filter</Button>
          </div>
          {selectedItems.length > 0 && (
            <Button 
              variant="destructive" 
              className="gap-2"
              onClick={() => setIsMultiDeleteOpen(true)}
            >
              <Trash2 className="w-4 h-4" />
              Hapus Terpilih ({selectedItems.length})
            </Button>
          )}
        </div>
        <Table>
          <TableHeader>
            <TableRow>
              {isAdmin && (
                <TableHead className="w-[40px]">
                  <Checkbox 
                    checked={selectedItems.length === inventory.length && inventory.length > 0}
                    onCheckedChange={toggleSelectAll}
                    aria-label="Select all"
                  />
                </TableHead>
              )}
              <TableHead className="w-[50px]">No.</TableHead>
              <TableHead>ID Aset</TableHead>
              <TableHead>Nama</TableHead>
              <TableHead>Kategori</TableHead>
              <TableHead>Spesifikasi</TableHead>
              <TableHead>Lokasi</TableHead>
              <TableHead>Stok</TableHead>
              <TableHead>Status</TableHead>
              {isAdmin && <TableHead className="text-right">Aksi</TableHead>}
            </TableRow>
          </TableHeader>
          <TableBody>
            {paginatedInventory.map((item: any, index: number) => (
              <TableRow key={item.id}>
                {isAdmin && (
                  <TableCell>
                    <Checkbox 
                      checked={selectedItems.includes(item.id)}
                      onCheckedChange={() => toggleSelectItem(item.id)}
                      aria-label={`Select ${item.name}`}
                    />
                  </TableCell>
                )}
                <TableCell>{(currentPage - 1) * itemsPerPage + index + 1}</TableCell>
                <TableCell className="font-medium">{item.id}</TableCell>
                <TableCell>{item.name}</TableCell>
                <TableCell>{item.type}</TableCell>
                <TableCell className="text-slate-500 truncate max-w-[200px]">{item.specs}</TableCell>
                <TableCell>{item.location}</TableCell>
                <TableCell>{item.stock ?? 0}</TableCell>
                <TableCell>
                  <Badge variant={
                    item.status === 'Good' ? 'success' : 
                    item.status === 'Repair' ? 'warning' : 'destructive'
                  }>
                    {item.status === 'Good' ? 'Baik' : item.status === 'Repair' ? 'Perbaikan' : 'Rusak'}
                  </Badge>
                </TableCell>
                {isAdmin && (
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-8 w-8 text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                        onClick={() => {
                          setEditItem(item);
                          setIsEditOpen(true);
                        }}
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-8 w-8 text-red-600 hover:text-red-700 hover:bg-red-50"
                        onClick={() => {
                          setItemToDelete(item);
                          setIsDeleteOpen(true);
                        }}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </TableCell>
                )}
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <PaginationControls 
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={filteredInventory.length}
          itemsPerPage={itemsPerPage}
          onPageChange={setCurrentPage}
        />
      </Card>
    </div>
  );
}

function RepairView({ tickets, setTickets, inventory, currentUser }: { tickets: any[], setTickets: any, inventory: any[], currentUser: CurrentUser }) {
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [newTicket, setNewTicket] = useState({ assetId: '', issue: '', priority: 'Medium' });
  const [activeTab, setActiveTab] = useState('all');

  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editTicket, setEditTicket] = useState<any>(null);

  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [ticketToDelete, setTicketToDelete] = useState<any>(null);

  const [selectedTickets, setSelectedTickets] = useState<string[]>([]);
  const [isMultiDeleteOpen, setIsMultiDeleteOpen] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  const isAdmin = currentUser.role === 'admin' || currentUser.role === 'teknisi';

  const handleAdd = async () => {
    const id = `TKT-${1000 + tickets.length + 1}`;
    const date = new Date().toISOString().split('T')[0];
    const ticket = { id, ...newTicket, reporter: currentUser.name, date, status: 'Open' };
    
    // Always update local state for immediate feedback
    const previousTickets = [...tickets];
    setTickets([ticket, ...tickets]);
    setIsAddOpen(false);
    setNewTicket({ assetId: '', issue: '', priority: 'Medium' });

    if (isSupabaseConfigured) {
      try {
        const { error } = await supabase.from('tickets').insert([ticket]);
        if (error) throw error;
      } catch (error: any) {
        console.error('Error adding ticket:', error);
        setTickets(previousTickets); // Revert
        alert(`Gagal menambahkan tiket ke server: ${error.message}`);
      }
    }
  };

  const handleStatusChange = async (ticketId: string, newStatus: string) => {
    if (isSupabaseConfigured) {
      await supabase.from('tickets').update({ status: newStatus }).eq('id', ticketId);
    }
    
    // Always update local state
    setTickets(tickets.map(t => t.id === ticketId ? { ...t, status: newStatus } : t));
  };

  const handleEditTicket = async () => {
    if (!editTicket) return;
    
    const previousTickets = [...tickets];
    setTickets(tickets.map(t => t.id === editTicket.id ? editTicket : t));
    setIsEditOpen(false);

    if (isSupabaseConfigured) {
      try {
        const { error } = await supabase.from('tickets').update(editTicket).eq('id', editTicket.id);
        if (error) throw error;
      } catch (error: any) {
        console.error('Error updating ticket:', error);
        setTickets(previousTickets); // Revert
        alert(`Gagal memperbarui tiket di server: ${error.message}`);
      }
    }
    setEditTicket(null);
  };

  const handleDeleteTicket = async () => {
    if (!ticketToDelete) return;
    
    const ticketToRestore = ticketToDelete;
    
    // Update local state immediately using functional update
    setTickets(prev => prev.filter(t => t.id !== ticketToRestore.id));
    setSelectedTickets(prev => prev.filter(id => id !== ticketToRestore.id));
    setIsDeleteOpen(false);

    if (isSupabaseConfigured) {
      try {
        const { error } = await supabase.from('tickets').delete().eq('id', ticketToRestore.id);
        if (error) throw error;
      } catch (error: any) {
        console.error('Error deleting ticket:', error);
        // Rollback
        setTickets(prev => {
          if (prev.some(t => t.id === ticketToRestore.id)) return prev;
          return [ticketToRestore, ...prev];
        });
        alert(`Gagal menghapus tiket dari server: ${error.message}`);
      }
    }
    
    setTicketToDelete(null);
  };

  const handleMultiDelete = async () => {
    if (selectedTickets.length === 0) return;

    const ticketsToRestore = tickets.filter(t => selectedTickets.includes(t.id));
    const idsToDelete = [...selectedTickets];

    // Update local state immediately using functional update
    setTickets(prev => prev.filter(t => !idsToDelete.includes(t.id)));
    setIsMultiDeleteOpen(false);

    if (isSupabaseConfigured) {
      try {
        const { error } = await supabase.from('tickets').delete().in('id', idsToDelete);
        if (error) throw error;
      } catch (error: any) {
        console.error('Error multi-deleting tickets:', error);
        // Rollback
        setTickets(prev => {
          const restored = [...prev];
          ticketsToRestore.forEach(t => {
            if (!restored.some(rt => rt.id === t.id)) {
              restored.push(t);
            }
          });
          return restored;
        });
        alert(`Gagal menghapus beberapa tiket dari server: ${error.message}`);
      }
    }
    
    setSelectedTickets([]);
  };

  const toggleSelectAll = () => {
    if (selectedTickets.length === filteredTickets.length) {
      setSelectedTickets([]);
    } else {
      setSelectedTickets(filteredTickets.map(t => t.id));
    }
  };

  const toggleSelectItem = (id: string) => {
    if (selectedTickets.includes(id)) {
      setSelectedTickets(selectedTickets.filter(ticketId => ticketId !== id));
    } else {
      setSelectedTickets([...selectedTickets, id]);
    }
  };

  const filteredTickets = tickets.filter(t => {
    const matchesSearch = 
      t.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.assetId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.issue.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.reporter.toLowerCase().includes(searchQuery.toLowerCase());

    if (!matchesSearch) return false;

    if (activeTab === 'all') return true;
    if (activeTab === 'open') return t.status === 'Open';
    if (activeTab === 'progress') return t.status === 'In Progress';
    if (activeTab === 'resolved') return t.status === 'Resolved';
    return true;
  });

  useEffect(() => {
    setCurrentPage(1);
  }, [activeTab, searchQuery]);

  const totalPages = Math.ceil(filteredTickets.length / itemsPerPage);
  const paginatedTickets = filteredTickets.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">Tiket Perbaikan</h2>
          <p className="text-slate-500">Lacak dan kelola laporan kerusakan perangkat.</p>
        </div>
        <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="w-4 h-4" />
              Buat Tiket
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Buat Tiket Perbaikan</DialogTitle>
              <DialogDescription>Laporkan kerusakan aset untuk segera ditindaklanjuti.</DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label>Pilih Aset</Label>
                <Select value={newTicket.assetId} onValueChange={v => setNewTicket({...newTicket, assetId: v})}>
                  <SelectTrigger><SelectValue placeholder="Pilih ID Aset" /></SelectTrigger>
                  <SelectContent>
                    {inventory.map(item => (
                      <SelectItem key={item.id} value={item.id}>{item.id} - {item.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="issue">Kendala / Kerusakan</Label>
                <Input id="issue" value={newTicket.issue} onChange={e => setNewTicket({...newTicket, issue: e.target.value})} placeholder="Jelaskan kerusakan yang terjadi..." />
              </div>
              <div className="grid gap-2">
                <Label>Prioritas</Label>
                <Select value={newTicket.priority} onValueChange={v => setNewTicket({...newTicket, priority: v})}>
                  <SelectTrigger><SelectValue placeholder="Pilih prioritas" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Low">Rendah</SelectItem>
                    <SelectItem value="Medium">Sedang</SelectItem>
                    <SelectItem value="High">Tinggi</SelectItem>
                    <SelectItem value="Critical">Kritis</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsAddOpen(false)}>Batal</Button>
              <Button onClick={handleAdd}>Kirim Laporan</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Edit Modal */}
      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Tiket Perbaikan</DialogTitle>
            <DialogDescription>Perbarui detail laporan kerusakan.</DialogDescription>
          </DialogHeader>
          {editTicket && (
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label>Pilih Aset</Label>
                <Select value={editTicket.assetId} onValueChange={v => setEditTicket({...editTicket, assetId: v})}>
                  <SelectTrigger><SelectValue placeholder="Pilih ID Aset" /></SelectTrigger>
                  <SelectContent>
                    {inventory.map(item => (
                      <SelectItem key={item.id} value={item.id}>{item.id} - {item.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="edit-issue">Kendala / Kerusakan</Label>
                <Input id="edit-issue" value={editTicket.issue} onChange={e => setEditTicket({...editTicket, issue: e.target.value})} />
              </div>
              <div className="grid gap-2">
                <Label>Prioritas</Label>
                <Select value={editTicket.priority} onValueChange={v => setEditTicket({...editTicket, priority: v})}>
                  <SelectTrigger><SelectValue placeholder="Pilih prioritas" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Low">Rendah</SelectItem>
                    <SelectItem value="Medium">Sedang</SelectItem>
                    <SelectItem value="High">Tinggi</SelectItem>
                    <SelectItem value="Critical">Kritis</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label>Status</Label>
                <Select value={editTicket.status} onValueChange={v => setEditTicket({...editTicket, status: v})}>
                  <SelectTrigger><SelectValue placeholder="Pilih status" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Open">Open</SelectItem>
                    <SelectItem value="In Progress">Proses</SelectItem>
                    <SelectItem value="Resolved">Selesai</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditOpen(false)}>Batal</Button>
            <Button onClick={handleEditTicket}>Simpan Perubahan</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Modal */}
      <Dialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Hapus Tiket</DialogTitle>
            <DialogDescription>
              Apakah Anda yakin ingin menghapus tiket <strong>{ticketToDelete?.id}</strong>? Tindakan ini tidak dapat dibatalkan.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDeleteOpen(false)}>Batal</Button>
            <Button variant="destructive" onClick={handleDeleteTicket}>Hapus Tiket</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Multi Delete Modal */}
      <Dialog open={isMultiDeleteOpen} onOpenChange={setIsMultiDeleteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Hapus Beberapa Tiket</DialogTitle>
            <DialogDescription>
              Apakah Anda yakin ingin menghapus <strong>{selectedTickets.length}</strong> tiket yang dipilih? Tindakan ini tidak dapat dibatalkan.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsMultiDeleteOpen(false)}>Batal</Button>
            <Button variant="destructive" onClick={handleMultiDelete}>Hapus Tiket</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full max-w-md grid-cols-4">
          <TabsTrigger value="all">Semua</TabsTrigger>
          <TabsTrigger value="open">Open</TabsTrigger>
          <TabsTrigger value="progress">Proses</TabsTrigger>
          <TabsTrigger value="resolved">Selesai</TabsTrigger>
        </TabsList>
        <TabsContent value={activeTab} className="mt-6">
          <Card>
            <div className="p-4 border-b border-slate-200 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2 flex-1">
                <div className="relative w-72">
                  <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <Input 
                    placeholder="Cari ID tiket atau aset..." 
                    className="pl-9" 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
              </div>
              {isAdmin && selectedTickets.length > 0 && (
                <Button 
                  variant="destructive" 
                  className="gap-2"
                  onClick={() => setIsMultiDeleteOpen(true)}
                >
                  <Trash2 className="w-4 h-4" />
                  Hapus Terpilih ({selectedTickets.length})
                </Button>
              )}
            </div>
            <Table>
              <TableHeader>
                <TableRow>
                  {isAdmin && (
                    <TableHead className="w-[40px]">
                      <Checkbox 
                        checked={selectedTickets.length === filteredTickets.length && filteredTickets.length > 0}
                        onCheckedChange={toggleSelectAll}
                        aria-label="Select all"
                      />
                    </TableHead>
                  )}
                  <TableHead className="w-[50px]">No.</TableHead>
                  <TableHead>ID Tiket</TableHead>
                  <TableHead>Aset</TableHead>
                  <TableHead>Kendala</TableHead>
                  <TableHead>Pelapor</TableHead>
                  <TableHead>Tanggal</TableHead>
                  <TableHead>Prioritas</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="w-[120px]">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredTickets.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={isAdmin ? 10 : 9} className="text-center py-8 text-slate-500">
                      Belum ada tiket perbaikan.
                    </TableCell>
                  </TableRow>
                ) : (
                  paginatedTickets.map((ticket: any, index: number) => (
                    <TableRow key={ticket.id}>
                      {isAdmin && (
                        <TableCell>
                          <Checkbox 
                            checked={selectedTickets.includes(ticket.id)}
                            onCheckedChange={() => toggleSelectItem(ticket.id)}
                            aria-label={`Select ${ticket.id}`}
                          />
                        </TableCell>
                      )}
                      <TableCell>{(currentPage - 1) * itemsPerPage + index + 1}</TableCell>
                      <TableCell className="font-medium">{ticket.id}</TableCell>
                      <TableCell>{ticket.assetId}</TableCell>
                      <TableCell>{ticket.issue}</TableCell>
                      <TableCell>{ticket.reporter}</TableCell>
                      <TableCell>{ticket.date}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className={
                          ticket.priority === 'Critical' ? 'text-red-600 border-red-200 bg-red-50' :
                          ticket.priority === 'High' ? 'text-amber-600 border-amber-200 bg-amber-50' :
                          'text-blue-600 border-blue-200 bg-blue-50'
                        }>
                          {ticket.priority}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant={
                          ticket.status === 'Resolved' ? 'success' : 
                          ticket.status === 'In Progress' ? 'warning' : 'default'
                        }>
                          {ticket.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          {currentUser.role === 'teknisi' && (
                            <Select value={ticket.status} onValueChange={(v) => handleStatusChange(ticket.id, v)}>
                              <SelectTrigger className="h-8 text-xs w-[100px]">
                                <SelectValue placeholder="Status" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="Open">Open</SelectItem>
                                <SelectItem value="In Progress">Proses</SelectItem>
                                <SelectItem value="Resolved">Selesai</SelectItem>
                              </SelectContent>
                            </Select>
                          )}
                          {isAdmin && (
                            <div className="flex justify-end gap-1">
                              <Button 
                                variant="ghost" 
                                size="icon" 
                                className="h-8 w-8 text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                                onClick={() => {
                                  setEditTicket(ticket);
                                  setIsEditOpen(true);
                                }}
                              >
                                <Edit className="w-4 h-4" />
                              </Button>
                              <Button 
                                variant="ghost" 
                                size="icon" 
                                className="h-8 w-8 text-red-600 hover:text-red-700 hover:bg-red-50"
                                onClick={() => {
                                  setTicketToDelete(ticket);
                                  setIsDeleteOpen(true);
                                }}
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </div>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function PlaceholderView({ title, description }: { title: string, description: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-24 text-center">
      <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mb-4">
        <Wrench className="w-8 h-8 text-slate-400" />
      </div>
      <h2 className="text-2xl font-bold text-slate-900 mb-2">{title}</h2>
      <p className="text-slate-500 max-w-md">{description}</p>
      <Button className="mt-6">Kembali ke Dashboard</Button>
    </div>
  );
}

function ReportView({ inventory, transactions, tickets, currentUser }: { inventory: any[], transactions: any[], tickets: any[], currentUser: CurrentUser }) {
  const [reportType, setReportType] = useState('inventory');
  const [isExporting, setIsExporting] = useState(false);

  const handleExportPDF = () => {
    setIsExporting(true);
    try {
      const doc = new jsPDF();
      const pageWidth = doc.internal.pageSize.getWidth();
      
      // Title
      doc.setFontSize(16);
      doc.setFont('helvetica', 'bold');
      const title = reportType === 'inventory' ? 'LAPORAN INVENTARIS ASET' : 
                    reportType === 'transactions' ? 'LAPORAN TRANSAKSI ASET' : 
                    'LAPORAN TIKET PERBAIKAN';
      doc.text(title, pageWidth / 2, 20, { align: 'center' });
      
      // Subtitle
      doc.setFontSize(10);
      doc.setFont('helvetica', 'normal');
      doc.text('LabKomFix - Sistem Manajemen Laboratorium Komputer', pageWidth / 2, 26, { align: 'center' });
      doc.text(`Tanggal Cetak: ${currentDate}`, pageWidth / 2, 32, { align: 'center' });

      // Table Data
      let head: string[][] = [];
      let body: any[][] = [];

      if (reportType === 'inventory') {
        head = [['No.', 'ID Aset', 'Nama', 'Kategori', 'Lokasi', 'Stok', 'Status']];
        body = inventory.map((item, index) => [
          index + 1,
          item.id,
          item.name,
          item.type,
          item.location,
          item.stock || 0,
          item.status === 'Good' ? 'Baik' : item.status === 'Repair' ? 'Perbaikan' : 'Rusak'
        ]);
      } else if (reportType === 'transactions') {
        head = [['No.', 'ID Transaksi', 'Tanggal', 'Jenis', 'Aset', 'Jumlah', 'Oleh']];
        body = transactions.map((trx, index) => {
          const asset = inventory.find(a => a.id === trx.assetId);
          return [
            index + 1,
            trx.id,
            trx.date,
            trx.type,
            asset ? `${asset.name} (${asset.id})` : trx.assetId,
            trx.qty,
            trx.user
          ];
        });
      } else if (reportType === 'repairs') {
        head = [['No.', 'ID Tiket', 'Tanggal', 'Aset', 'Kendala', 'Pelapor', 'Status']];
        body = tickets.map((ticket, index) => [
          index + 1,
          ticket.id,
          ticket.date,
          ticket.assetId,
          ticket.issue,
          ticket.reporter,
          ticket.status
        ]);
      }

      autoTable(doc, {
        startY: 40,
        head: head,
        body: body,
        theme: 'grid',
        headStyles: { fillColor: [37, 99, 235] }, // blue-600
        styles: { fontSize: 9 },
      });

      // Signature
      const finalY = (doc as any).lastAutoTable.finalY || 40;
      doc.setFontSize(10);
      doc.text('Mengetahui,', pageWidth - 40, finalY + 30, { align: 'center' });
      doc.setFont('helvetica', 'bold');
      doc.text(currentUser.name, pageWidth - 40, finalY + 55, { align: 'center' });
      doc.setLineWidth(0.5);
      doc.line(pageWidth - 65, finalY + 56, pageWidth - 15, finalY + 56);
      doc.setFont('helvetica', 'normal');
      doc.text(currentUser.role.charAt(0).toUpperCase() + currentUser.role.slice(1), pageWidth - 40, finalY + 62, { align: 'center' });

      doc.save(`Laporan_${reportType}_${new Date().toISOString().split('T')[0]}.pdf`);
    } catch (error) {
      console.error('Error generating PDF:', error);
      alert('Gagal membuat PDF');
    } finally {
      setIsExporting(false);
    }
  };

  const currentDate = new Date().toLocaleDateString('id-ID', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 print:hidden">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">Rekap Laporan</h2>
          <p className="text-slate-500">Cetak laporan inventaris, transaksi, dan perbaikan.</p>
        </div>
        <div className="flex items-center gap-4">
          <Select value={reportType} onValueChange={setReportType}>
            <SelectTrigger className="w-[200px]">
              <SelectValue placeholder="Pilih jenis laporan" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="inventory">Laporan Inventaris</SelectItem>
              <SelectItem value="transactions">Laporan Transaksi Aset</SelectItem>
              <SelectItem value="repairs">Laporan Perbaikan</SelectItem>
            </SelectContent>
          </Select>
          <Button onClick={handleExportPDF} className="gap-2" disabled={isExporting}>
            <Download className="w-4 h-4" />
            {isExporting ? 'Memproses...' : 'Unduh PDF'}
          </Button>
        </div>
      </div>

      <Card id="report-content" className="print:shadow-none print:border-none print:m-0 print:p-0 bg-white">
        <CardContent className="p-8 print:p-0">
          <div className="text-center mb-8">
            <h1 className="text-2xl font-bold uppercase">
              {reportType === 'inventory' && 'Laporan Inventaris Aset'}
              {reportType === 'transactions' && 'Laporan Transaksi Aset'}
              {reportType === 'repairs' && 'Laporan Tiket Perbaikan'}
            </h1>
            <p className="text-slate-500">LabKomFix - Sistem Manajemen Laboratorium Komputer</p>
            <p className="text-slate-500">Tanggal Cetak: {currentDate}</p>
          </div>

          <div className="mb-12">
            <Table className="print:text-xs">
              <TableHeader>
                {reportType === 'inventory' && (
                  <TableRow>
                    <TableHead className="w-[50px]">No.</TableHead>
                    <TableHead>ID Aset</TableHead>
                    <TableHead>Nama</TableHead>
                    <TableHead>Kategori</TableHead>
                    <TableHead>Lokasi</TableHead>
                    <TableHead>Stok</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                )}
                {reportType === 'transactions' && (
                  <TableRow>
                    <TableHead className="w-[50px]">No.</TableHead>
                    <TableHead>ID Transaksi</TableHead>
                    <TableHead>Tanggal</TableHead>
                    <TableHead>Jenis</TableHead>
                    <TableHead>Aset</TableHead>
                    <TableHead>Jumlah</TableHead>
                    <TableHead>Oleh</TableHead>
                  </TableRow>
                )}
                {reportType === 'repairs' && (
                  <TableRow>
                    <TableHead className="w-[50px]">No.</TableHead>
                    <TableHead>ID Tiket</TableHead>
                    <TableHead>Tanggal</TableHead>
                    <TableHead>Aset</TableHead>
                    <TableHead>Kendala</TableHead>
                    <TableHead>Pelapor</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                )}
              </TableHeader>
              <TableBody>
                {reportType === 'inventory' && inventory.map((item, index) => (
                  <TableRow key={item.id}>
                    <TableCell>{index + 1}</TableCell>
                    <TableCell>{item.id}</TableCell>
                    <TableCell>{item.name}</TableCell>
                    <TableCell>{item.type}</TableCell>
                    <TableCell>{item.location}</TableCell>
                    <TableCell>{item.stock || 0}</TableCell>
                    <TableCell>{item.status === 'Good' ? 'Baik' : item.status === 'Repair' ? 'Perbaikan' : 'Rusak'}</TableCell>
                  </TableRow>
                ))}
                {reportType === 'transactions' && transactions.map((trx, index) => {
                  const asset = inventory.find(a => a.id === trx.assetId);
                  return (
                    <TableRow key={trx.id}>
                      <TableCell>{index + 1}</TableCell>
                      <TableCell>{trx.id}</TableCell>
                      <TableCell>{trx.date}</TableCell>
                      <TableCell>{trx.type}</TableCell>
                      <TableCell>{asset ? `${asset.name} (${asset.id})` : trx.assetId}</TableCell>
                      <TableCell>{trx.qty}</TableCell>
                      <TableCell>{trx.user}</TableCell>
                    </TableRow>
                  )
                })}
                {reportType === 'repairs' && tickets.map((ticket, index) => (
                  <TableRow key={ticket.id}>
                    <TableCell>{index + 1}</TableCell>
                    <TableCell>{ticket.id}</TableCell>
                    <TableCell>{ticket.date}</TableCell>
                    <TableCell>{ticket.assetId}</TableCell>
                    <TableCell>{ticket.issue}</TableCell>
                    <TableCell>{ticket.reporter}</TableCell>
                    <TableCell>{ticket.status}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          <div className="flex justify-end mt-16 print:mt-24">
            <div className="text-center">
              <p className="mb-16">Mengetahui,</p>
              <p className="font-bold underline">{currentUser.name}</p>
              <p className="capitalize">{currentUser.role}</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function TransactionView({ inventory, setInventory, transactions, setTransactions, currentUser }: { inventory: any[], setInventory: any, transactions: any[], setTransactions: any, currentUser: CurrentUser }) {
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [newTrx, setNewTrx] = useState({ type: 'Masuk', assetId: '', qty: 1, note: '' });
  const [activeTab, setActiveTab] = useState('all');

  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editTrx, setEditTrx] = useState<any>(null);

  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [trxToDelete, setTrxToDelete] = useState<any>(null);

  const [selectedTransactions, setSelectedTransactions] = useState<string[]>([]);
  const [isMultiDeleteOpen, setIsMultiDeleteOpen] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  const isAdmin = currentUser.role === 'admin';

  const handleAddTransaction = async () => {
    const asset = inventory.find(a => a.id === newTrx.assetId);
    if (!asset) {
      alert('Pilih aset terlebih dahulu!');
      return;
    }
    if (newTrx.qty <= 0) {
      alert('Jumlah harus lebih dari 0!');
      return;
    }

    // Update inventory stock
    let newStock = asset.stock || 0;
    if (newTrx.type === 'Masuk') {
      newStock += newTrx.qty;
    } else {
      newStock -= newTrx.qty;
      if (newStock < 0) newStock = 0;
    }

    // Add transaction record
    const id = `TRX-${String(transactions.length + 1).padStart(3, '0')}`;
    const date = new Date().toISOString().split('T')[0];
    const transaction = { id, ...newTrx, date, user: currentUser.name };

    // Always update local state for immediate feedback and as fallback
    const previousInventory = [...inventory];
    const previousTransactions = [...transactions];
    
    setInventory(inventory.map(item => item.id === newTrx.assetId ? { ...item, stock: newStock } : item));
    setTransactions([transaction, ...transactions]);
    setIsAddOpen(false);
    setNewTrx({ type: 'Masuk', assetId: '', qty: 1, note: '' });

    if (isSupabaseConfigured) {
      try {
        const { error: invError } = await supabase.from('inventory').update({ stock: newStock }).eq('id', newTrx.assetId);
        if (invError) throw invError;
        
        const { error: trxError } = await supabase.from('transactions').insert([transaction]);
        if (trxError) throw trxError;
      } catch (error: any) {
        console.error('Error adding transaction:', error);
        setInventory(previousInventory); // Revert
        setTransactions(previousTransactions); // Revert
        alert(`Gagal menambahkan transaksi ke server: ${error.message}`);
      }
    }
  };

  const handleEditTransaction = async () => {
    if (!editTrx) return;
    const oldTrx = transactions.find(t => t.id === editTrx.id);
    if (!oldTrx) return;

    if (editTrx.qty <= 0) {
      alert('Jumlah harus lebih dari 0!');
      return;
    }

    const previousInventory = [...inventory];
    const previousTransactions = [...transactions];

    let updatedInventory = [...inventory];

    // Revert old transaction
    const oldAssetIndex = updatedInventory.findIndex(a => a.id === oldTrx.assetId);
    if (oldAssetIndex !== -1) {
      let stock = updatedInventory[oldAssetIndex].stock || 0;
      if (oldTrx.type === 'Masuk') stock -= oldTrx.qty;
      else stock += oldTrx.qty;
      updatedInventory[oldAssetIndex] = { ...updatedInventory[oldAssetIndex], stock: Math.max(0, stock) };
    }

    // Apply new transaction
    const newAssetIndex = updatedInventory.findIndex(a => a.id === editTrx.assetId);
    if (newAssetIndex !== -1) {
      let stock = updatedInventory[newAssetIndex].stock || 0;
      if (editTrx.type === 'Masuk') stock += editTrx.qty;
      else stock -= editTrx.qty;
      updatedInventory[newAssetIndex] = { ...updatedInventory[newAssetIndex], stock: Math.max(0, stock) };
    }

    // Always update local state
    setInventory(updatedInventory);
    setTransactions(transactions.map(t => t.id === editTrx.id ? editTrx : t));
    setIsEditOpen(false);

    if (isSupabaseConfigured) {
      try {
        // Update inventory for old and new asset if different
        if (oldTrx.assetId !== editTrx.assetId) {
          const oldAsset = updatedInventory.find(a => a.id === oldTrx.assetId);
          const newAsset = updatedInventory.find(a => a.id === editTrx.assetId);
          if (oldAsset) {
            const { error: oldInvError } = await supabase.from('inventory').update({ stock: oldAsset.stock }).eq('id', oldAsset.id);
            if (oldInvError) throw oldInvError;
          }
          if (newAsset) {
            const { error: newInvError } = await supabase.from('inventory').update({ stock: newAsset.stock }).eq('id', newAsset.id);
            if (newInvError) throw newInvError;
          }
        } else {
          const asset = updatedInventory.find(a => a.id === editTrx.assetId);
          if (asset) {
            const { error: invError } = await supabase.from('inventory').update({ stock: asset.stock }).eq('id', asset.id);
            if (invError) throw invError;
          }
        }
        const { error: trxError } = await supabase.from('transactions').update(editTrx).eq('id', editTrx.id);
        if (trxError) throw trxError;
      } catch (error: any) {
        console.error('Error updating transaction:', error);
        setInventory(previousInventory); // Revert
        setTransactions(previousTransactions); // Revert
        alert(`Gagal memperbarui transaksi di server: ${error.message}`);
      }
    }
    setEditTrx(null);
  };

  const handleDeleteTransaction = async () => {
    if (!trxToDelete) return;

    const trxToRestore = trxToDelete;
    
    // Revert stock locally
    let newStock = 0;
    setInventory(prev => {
      const updated = [...prev];
      const assetIndex = updated.findIndex(a => a.id === trxToRestore.assetId);
      if (assetIndex !== -1) {
        let stock = updated[assetIndex].stock || 0;
        if (trxToRestore.type === 'Masuk') stock -= trxToRestore.qty;
        else stock += trxToRestore.qty;
        newStock = Math.max(0, stock);
        updated[assetIndex] = { ...updated[assetIndex], stock: newStock };
      }
      return updated;
    });

    // Update local state immediately
    setTransactions(prev => prev.filter(t => t.id !== trxToRestore.id));
    setSelectedTransactions(prev => prev.filter(id => id !== trxToRestore.id));
    setIsDeleteOpen(false);

    if (isSupabaseConfigured) {
      try {
        const assetIndex = inventory.findIndex(a => a.id === trxToRestore.assetId);
        if (assetIndex !== -1) {
          const { error: invError } = await supabase.from('inventory').update({ stock: newStock }).eq('id', trxToRestore.assetId);
          if (invError) throw invError;
        }
        const { error: trxError } = await supabase.from('transactions').delete().eq('id', trxToRestore.id);
        if (trxError) throw trxError;
      } catch (error: any) {
        console.error('Error deleting transaction:', error);
        // Revert stock back
        setInventory(prev => {
          const updated = [...prev];
          const assetIndex = updated.findIndex(a => a.id === trxToRestore.assetId);
          if (assetIndex !== -1) {
            let stock = updated[assetIndex].stock || 0;
            if (trxToRestore.type === 'Masuk') stock += trxToRestore.qty;
            else stock -= trxToRestore.qty;
            updated[assetIndex] = { ...updated[assetIndex], stock: Math.max(0, stock) };
          }
          return updated;
        });
        setTransactions(prev => {
          if (prev.some(t => t.id === trxToRestore.id)) return prev;
          return [trxToRestore, ...prev];
        });
        alert(`Gagal menghapus transaksi dari server: ${error.message}`);
      }
    }
    
    setTrxToDelete(null);
  };

  const handleMultiDelete = async () => {
    if (selectedTransactions.length === 0) return;

    const trxsToRestore = transactions.filter(t => selectedTransactions.includes(t.id));
    const idsToDelete = [...selectedTransactions];
    
    // Update local state immediately
    setInventory(prev => {
      const updated = [...prev];
      trxsToRestore.forEach(trx => {
        const assetIndex = updated.findIndex(a => a.id === trx.assetId);
        if (assetIndex !== -1) {
          let stock = updated[assetIndex].stock || 0;
          if (trx.type === 'Masuk') stock -= trx.qty;
          else stock += trx.qty;
          updated[assetIndex] = { ...updated[assetIndex], stock: Math.max(0, stock) };
        }
      });
      return updated;
    });
    
    setTransactions(prev => prev.filter(t => !idsToDelete.includes(t.id)));
    setIsMultiDeleteOpen(false);

    if (isSupabaseConfigured) {
      try {
        // Update inventory for all affected assets
        // We need to calculate the final stock for each asset to update Supabase
        const assetStockMap = new Map<string, number>();
        trxsToRestore.forEach(trx => {
          const asset = inventory.find(a => a.id === trx.assetId);
          if (asset) {
            let currentStock = assetStockMap.has(asset.id) ? assetStockMap.get(asset.id)! : (asset.stock || 0);
            if (trx.type === 'Masuk') currentStock -= trx.qty;
            else currentStock += trx.qty;
            assetStockMap.set(asset.id, Math.max(0, currentStock));
          }
        });

        for (const [assetId, stock] of assetStockMap.entries()) {
          const { error: invError } = await supabase.from('inventory').update({ stock }).eq('id', assetId);
          if (invError) throw invError;
        }
        
        const { error: trxError } = await supabase.from('transactions').delete().in('id', idsToDelete);
        if (trxError) throw trxError;
      } catch (error: any) {
        console.error('Error multi-deleting transactions:', error);
        // Revert stock back
        setInventory(prev => {
          const updated = [...prev];
          trxsToRestore.forEach(trx => {
            const assetIndex = updated.findIndex(a => a.id === trx.assetId);
            if (assetIndex !== -1) {
              let stock = updated[assetIndex].stock || 0;
              if (trx.type === 'Masuk') stock += trx.qty;
              else stock -= trx.qty;
              updated[assetIndex] = { ...updated[assetIndex], stock: Math.max(0, stock) };
            }
          });
          return updated;
        });
        setTransactions(prev => {
          const restored = [...prev];
          trxsToRestore.forEach(t => {
            if (!restored.some(rt => rt.id === t.id)) {
              restored.push(t);
            }
          });
          return restored;
        });
        alert(`Gagal menghapus beberapa transaksi dari server: ${error.message}`);
      }
    }
    
    setSelectedTransactions([]);
  };

  const toggleSelectAll = () => {
    if (selectedTransactions.length === filteredTransactions.length) {
      setSelectedTransactions([]);
    } else {
      setSelectedTransactions(filteredTransactions.map(t => t.id));
    }
  };

  const toggleSelectItem = (id: string) => {
    if (selectedTransactions.includes(id)) {
      setSelectedTransactions(selectedTransactions.filter(trxId => trxId !== id));
    } else {
      setSelectedTransactions([...selectedTransactions, id]);
    }
  };

  const filteredTransactions = transactions.filter(t => {
    const asset = inventory.find(a => a.id === t.assetId);
    const assetName = asset ? asset.name : '';
    
    const matchesSearch = 
      t.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.assetId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      assetName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.user.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (t.note && t.note.toLowerCase().includes(searchQuery.toLowerCase()));

    if (!matchesSearch) return false;

    if (activeTab === 'all') return true;
    if (activeTab === 'masuk') return t.type === 'Masuk';
    if (activeTab === 'keluar') return t.type === 'Keluar';
    return true;
  });

  useEffect(() => {
    setCurrentPage(1);
  }, [activeTab, searchQuery]);

  const totalPages = Math.ceil(filteredTransactions.length / itemsPerPage);
  const paginatedTransactions = filteredTransactions.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">Transaksi Aset</h2>
          <p className="text-slate-500">Catat barang masuk dan barang keluar.</p>
        </div>
        <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="w-4 h-4" />
              Buat Transaksi
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Transaksi Baru</DialogTitle>
              <DialogDescription>Catat penambahan atau pengurangan stok aset.</DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label>Jenis Transaksi</Label>
                <Select value={newTrx.type} onValueChange={v => setNewTrx({...newTrx, type: v})}>
                  <SelectTrigger><SelectValue placeholder="Pilih jenis" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Masuk">Barang Masuk</SelectItem>
                    <SelectItem value="Keluar">Barang Keluar</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label>Pilih Aset</Label>
                <Select value={newTrx.assetId} onValueChange={v => setNewTrx({...newTrx, assetId: v})}>
                  <SelectTrigger><SelectValue placeholder="Pilih aset" /></SelectTrigger>
                  <SelectContent>
                    {inventory.map(item => (
                      <SelectItem key={item.id} value={item.id}>
                        {item.id} - {item.name} (Stok: {item.stock || 0})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="qty">Jumlah</Label>
                <Input id="qty" type="number" min="1" value={newTrx.qty} onChange={e => setNewTrx({...newTrx, qty: parseInt(e.target.value) || 0})} />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="note">Catatan</Label>
                <Input id="note" value={newTrx.note} onChange={e => setNewTrx({...newTrx, note: e.target.value})} placeholder="Contoh: Pengadaan baru / Dipinjam" />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsAddOpen(false)}>Batal</Button>
              <Button onClick={handleAddTransaction}>Simpan Transaksi</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Edit Modal */}
      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Transaksi</DialogTitle>
            <DialogDescription>Perbarui detail transaksi aset.</DialogDescription>
          </DialogHeader>
          {editTrx && (
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label>Jenis Transaksi</Label>
                <Select value={editTrx.type} onValueChange={v => setEditTrx({...editTrx, type: v})}>
                  <SelectTrigger><SelectValue placeholder="Pilih jenis" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Masuk">Barang Masuk</SelectItem>
                    <SelectItem value="Keluar">Barang Keluar</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label>Pilih Aset</Label>
                <Select value={editTrx.assetId} onValueChange={v => setEditTrx({...editTrx, assetId: v})}>
                  <SelectTrigger><SelectValue placeholder="Pilih aset" /></SelectTrigger>
                  <SelectContent>
                    {inventory.map(item => (
                      <SelectItem key={item.id} value={item.id}>
                        {item.id} - {item.name} (Stok: {item.stock || 0})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="edit-qty">Jumlah</Label>
                <Input id="edit-qty" type="number" min="1" value={editTrx.qty} onChange={e => setEditTrx({...editTrx, qty: parseInt(e.target.value) || 0})} />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="edit-note">Catatan</Label>
                <Input id="edit-note" value={editTrx.note} onChange={e => setEditTrx({...editTrx, note: e.target.value})} />
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditOpen(false)}>Batal</Button>
            <Button onClick={handleEditTransaction}>Simpan Perubahan</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Modal */}
      <Dialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Hapus Transaksi</DialogTitle>
            <DialogDescription>
              Apakah Anda yakin ingin menghapus transaksi <strong>{trxToDelete?.id}</strong>? Stok inventaris akan disesuaikan kembali. Tindakan ini tidak dapat dibatalkan.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDeleteOpen(false)}>Batal</Button>
            <Button variant="destructive" onClick={handleDeleteTransaction}>Hapus Transaksi</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Multi Delete Modal */}
      <Dialog open={isMultiDeleteOpen} onOpenChange={setIsMultiDeleteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Hapus Beberapa Transaksi</DialogTitle>
            <DialogDescription>
              Apakah Anda yakin ingin menghapus <strong>{selectedTransactions.length}</strong> transaksi yang dipilih? Stok inventaris akan disesuaikan kembali. Tindakan ini tidak dapat dibatalkan.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsMultiDeleteOpen(false)}>Batal</Button>
            <Button variant="destructive" onClick={handleMultiDelete}>Hapus Transaksi</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full max-w-md grid-cols-3">
          <TabsTrigger value="all">Semua</TabsTrigger>
          <TabsTrigger value="masuk">Barang Masuk</TabsTrigger>
          <TabsTrigger value="keluar">Barang Keluar</TabsTrigger>
        </TabsList>
        <TabsContent value={activeTab} className="mt-6">
          <Card>
            <div className="p-4 border-b border-slate-200 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2 flex-1">
                <div className="relative w-72">
                  <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <Input 
                    placeholder="Cari ID transaksi, aset, atau catatan..." 
                    className="pl-9" 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
              </div>
              {isAdmin && selectedTransactions.length > 0 && (
                <Button 
                  variant="destructive" 
                  className="gap-2"
                  onClick={() => setIsMultiDeleteOpen(true)}
                >
                  <Trash2 className="w-4 h-4" />
                  Hapus Terpilih ({selectedTransactions.length})
                </Button>
              )}
            </div>
            <Table>
              <TableHeader>
                <TableRow>
                  {isAdmin && (
                    <TableHead className="w-[40px]">
                      <Checkbox 
                        checked={selectedTransactions.length === filteredTransactions.length && filteredTransactions.length > 0}
                        onCheckedChange={toggleSelectAll}
                        aria-label="Select all"
                      />
                    </TableHead>
                  )}
                  <TableHead className="w-[50px]">No.</TableHead>
                  <TableHead>ID Transaksi</TableHead>
                  <TableHead>Tanggal</TableHead>
                  <TableHead>Jenis</TableHead>
                  <TableHead>Aset</TableHead>
                  <TableHead>Jumlah</TableHead>
                  <TableHead>Catatan</TableHead>
                  <TableHead>Oleh</TableHead>
                  {isAdmin && <TableHead className="text-right">Aksi</TableHead>}
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredTransactions.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={isAdmin ? 10 : 8} className="text-center py-8 text-slate-500">
                      Belum ada riwayat transaksi.
                    </TableCell>
                  </TableRow>
                ) : (
                  paginatedTransactions.map((trx: any, index: number) => {
                    const asset = inventory.find(a => a.id === trx.assetId);
                    return (
                      <TableRow key={trx.id}>
                        {isAdmin && (
                          <TableCell>
                            <Checkbox 
                              checked={selectedTransactions.includes(trx.id)}
                              onCheckedChange={() => toggleSelectItem(trx.id)}
                              aria-label={`Select ${trx.id}`}
                            />
                          </TableCell>
                        )}
                        <TableCell>{(currentPage - 1) * itemsPerPage + index + 1}</TableCell>
                        <TableCell className="font-medium">{trx.id}</TableCell>
                        <TableCell>{trx.date}</TableCell>
                        <TableCell>
                          <Badge variant={trx.type === 'Masuk' ? 'success' : 'destructive'} className="flex w-fit items-center gap-1">
                            {trx.type === 'Masuk' ? <ArrowDownToLine className="w-3 h-3" /> : <ArrowUpFromLine className="w-3 h-3" />}
                            {trx.type}
                          </Badge>
                        </TableCell>
                        <TableCell>{asset ? `${asset.name} (${asset.id})` : trx.assetId}</TableCell>
                        <TableCell className="font-semibold">{trx.qty}</TableCell>
                        <TableCell className="text-slate-500">{trx.note || '-'}</TableCell>
                        <TableCell>{trx.user}</TableCell>
                        {isAdmin && (
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-2">
                              <Button 
                                variant="ghost" 
                                size="icon" 
                                className="h-8 w-8 text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                                onClick={() => {
                                  setEditTrx(trx);
                                  setIsEditOpen(true);
                                }}
                              >
                                <Edit className="w-4 h-4" />
                              </Button>
                              <Button 
                                variant="ghost" 
                                size="icon" 
                                className="h-8 w-8 text-red-600 hover:text-red-700 hover:bg-red-50"
                                onClick={() => {
                                  setTrxToDelete(trx);
                                  setIsDeleteOpen(true);
                                }}
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </div>
                          </TableCell>
                        )}
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
            <PaginationControls 
              currentPage={currentPage}
              totalPages={totalPages}
              totalItems={filteredTransactions.length}
              itemsPerPage={itemsPerPage}
              onPageChange={setCurrentPage}
            />
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function SettingsView({ users, setUsers, currentUser }: { users: any[], setUsers: any, currentUser: CurrentUser }) {
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [newUser, setNewUser] = useState({ name: '', email: '', password: '', role: 'teknisi' });

  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editUser, setEditUser] = useState<any>(null);

  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState<any>(null);

  const [isResetPasswordOpen, setIsResetPasswordOpen] = useState(false);
  const [userToReset, setUserToReset] = useState<any>(null);
  const [newPassword, setNewPassword] = useState('');

  const [searchQuery, setSearchQuery] = useState('');

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  const filteredUsers = users.filter(u => 
    u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    u.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
    u.role.toLowerCase().includes(searchQuery.toLowerCase()) ||
    u.id.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const totalPages = Math.ceil(filteredUsers.length / itemsPerPage);
  const paginatedUsers = filteredUsers.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery]);

  const handleAddUser = async () => {
    if (!newUser.email || !newUser.password || !newUser.name) {
      alert('Mohon isi semua data termasuk password.');
      return;
    }

    try {
      // Use a non-persisting client to prevent logging out the current admin
      const adminClient = createAdminClient();
      
      // Create user in Supabase Auth
      const { data: authData, error: authError } = await adminClient.auth.signUp({
        email: newUser.email,
        password: newUser.password,
        options: {
          data: {
            name: newUser.name,
            role: newUser.role
          }
        }
      });

      if (authError) throw authError;

      // Check if user is created but needs confirmation
      if (authData.user && authData.session === null) {
        console.log('User created, but email confirmation might be required in Supabase settings.');
      }

      const id = `USR-${String(users.length + 1).padStart(3, '0')}`;
      const user = { 
        id, 
        name: newUser.name, 
        email: newUser.email, 
        role: newUser.role,
        auth_id: authData.user?.id 
      };
      
      if (isSupabaseConfigured) {
        const { error: insertError } = await supabase.from('users_data').insert([user]);
        if (insertError) throw insertError;
        // Optimistic UI update
        setUsers(prev => {
          if (prev.some(u => u.id === user.id)) return prev;
          return [...prev, user];
        });
      } else {
        setUsers([...users, user]);
      }
      
      alert('Pengguna berhasil dibuat!\n\nCatatan: Jika teknisi tidak bisa login, pastikan fitur "Confirm Email" sudah DIMATIKAN di dashboard Supabase (Authentication -> Providers -> Email).');
      setIsAddOpen(false);
      setNewUser({ name: '', email: '', password: '', role: 'teknisi' });
    } catch (err: any) {
      alert(`Gagal membuat pengguna: ${err.message}`);
    }
  };

  const handleEditUser = async () => {
    if (!editUser) return;
    
    if (isSupabaseConfigured) {
      await supabase.from('users_data').update(editUser).eq('id', editUser.id);
    }
    
    // Always update local state
    setUsers(users.map(u => u.id === editUser.id ? editUser : u));
    
    setIsEditOpen(false);
    setEditUser(null);
  };

  const handleDeleteUser = async () => {
    if (!userToDelete) return;
    
    const userToRestore = userToDelete;
    
    // Update local state immediately
    setUsers(prev => prev.filter(u => u.id !== userToRestore.id));
    setIsDeleteOpen(false);

    if (isSupabaseConfigured) {
      try {
        const { error } = await supabase.from('users_data').delete().eq('id', userToRestore.id);
        if (error) throw error;
      } catch (error: any) {
        console.error('Error deleting user:', error);
        setUsers(prev => {
          if (prev.some(u => u.id === userToRestore.id)) return prev;
          return [userToRestore, ...prev];
        });
        alert(`Gagal menghapus pengguna dari server: ${error.message}`);
      }
    }
    
    setUserToDelete(null);
  };

  const handleResetPassword = async () => {
    if (!userToReset) return;
    
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(userToReset.email);
      if (error) throw error;
      
      alert(`Link reset password telah berhasil dikirim ke email: ${userToReset.email}`);
      setIsResetPasswordOpen(false);
      setUserToReset(null);
    } catch (err: any) {
      alert(`Gagal mengirim link reset: ${err.message}`);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">Pengaturan Sistem</h2>
          <p className="text-slate-500">Kelola pengguna dan hak akses aplikasi.</p>
        </div>
        <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="w-4 h-4" />
              Tambah Pengguna
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Tambah Pengguna Baru</DialogTitle>
              <DialogDescription>Tambahkan akun admin atau teknisi baru.</DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="name">Nama Lengkap</Label>
                <Input id="name" value={newUser.name} onChange={e => setNewUser({...newUser, name: e.target.value})} placeholder="Contoh: Budi Santoso" />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" value={newUser.email} onChange={e => setNewUser({...newUser, email: e.target.value})} placeholder="Contoh: budi@labkom.com" />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="password">Password (Dibuat oleh Admin)</Label>
                <Input id="password" type="password" value={newUser.password} onChange={e => setNewUser({...newUser, password: e.target.value})} placeholder="••••••••" />
              </div>
              <div className="grid gap-2">
                <Label>Peran (Role)</Label>
                <Select value={newUser.role} onValueChange={v => setNewUser({...newUser, role: v})}>
                  <SelectTrigger><SelectValue placeholder="Pilih peran" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="admin">Admin</SelectItem>
                    <SelectItem value="teknisi">Teknisi</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsAddOpen(false)}>Batal</Button>
              <Button onClick={handleAddUser}>Simpan Pengguna</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Edit User Modal */}
      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Pengguna</DialogTitle>
            <DialogDescription>Perbarui informasi akun pengguna.</DialogDescription>
          </DialogHeader>
          {editUser && (
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="edit-name">Nama Lengkap</Label>
                <Input id="edit-name" value={editUser.name} onChange={e => setEditUser({...editUser, name: e.target.value})} />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="edit-email">Email</Label>
                <Input id="edit-email" type="email" value={editUser.email} onChange={e => setEditUser({...editUser, email: e.target.value})} />
              </div>
              <div className="grid gap-2">
                <Label>Peran (Role)</Label>
                <Select value={editUser.role} onValueChange={v => setEditUser({...editUser, role: v})}>
                  <SelectTrigger><SelectValue placeholder="Pilih peran" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="admin">Admin</SelectItem>
                    <SelectItem value="teknisi">Teknisi</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditOpen(false)}>Batal</Button>
            <Button onClick={handleEditUser}>Simpan Perubahan</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete User Modal */}
      <Dialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Hapus Pengguna</DialogTitle>
            <DialogDescription>
              Apakah Anda yakin ingin menghapus pengguna <strong>{userToDelete?.name}</strong>? Tindakan ini tidak dapat dibatalkan.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDeleteOpen(false)}>Batal</Button>
            <Button variant="destructive" onClick={handleDeleteUser}>Hapus Pengguna</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Reset Password Modal */}
      <Dialog open={isResetPasswordOpen} onOpenChange={setIsResetPasswordOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Kirim Link Reset Password</DialogTitle>
            <DialogDescription>
              Kirimkan link untuk mengatur ulang password ke email <strong>{userToReset?.email}</strong>.
              <br/><br/>
              <span className="text-amber-600 font-medium flex items-center gap-1">
                <AlertCircle className="w-4 h-4" />
                Catatan: Pengguna harus menggunakan email asli untuk menerima link ini.
              </span>
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="mt-4">
            <Button variant="outline" onClick={() => {
              setIsResetPasswordOpen(false);
              setUserToReset(null);
            }}>Batal</Button>
            <Button onClick={handleResetPassword}>Kirim Link Reset</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Card>
        <div className="p-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 flex-1">
            <div className="relative w-72">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <Input 
                placeholder="Cari nama atau email..." 
                className="pl-9" 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>
        </div>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>ID</TableHead>
              <TableHead>Nama Lengkap</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Peran</TableHead>
              <TableHead className="text-right">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredUsers.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-8 text-slate-500">
                  {searchQuery ? 'Pengguna tidak ditemukan.' : 'Belum ada data pengguna.'}
                </TableCell>
              </TableRow>
            ) : (
              paginatedUsers.map((user: any) => (
                <TableRow key={user.id}>
                  <TableCell className="font-medium">{user.id}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-600">
                        <User className="w-4 h-4" />
                      </div>
                      {user.name}
                    </div>
                  </TableCell>
                  <TableCell>{user.email}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className={user.role === 'admin' ? 'bg-purple-50 text-purple-700 border-purple-200' : 'bg-blue-50 text-blue-700 border-blue-200'}>
                      {user.role === 'admin' ? <Shield className="w-3 h-3 mr-1" /> : <Wrench className="w-3 h-3 mr-1" />}
                      <span className="capitalize">{user.role}</span>
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-8 w-8 text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                        onClick={() => {
                          setEditUser(user);
                          setIsEditOpen(true);
                        }}
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-8 w-8 text-amber-600 hover:text-amber-700 hover:bg-amber-50"
                        title="Reset Password"
                        onClick={() => {
                          setUserToReset(user);
                          setIsResetPasswordOpen(true);
                        }}
                      >
                        <Key className="w-4 h-4" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-8 w-8 text-red-600 hover:text-red-700 hover:bg-red-50"
                        title="Hapus Pengguna"
                        onClick={() => {
                          setUserToDelete(user);
                          setIsDeleteOpen(true);
                        }}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
        <PaginationControls 
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={filteredUsers.length}
          itemsPerPage={itemsPerPage}
          onPageChange={setCurrentPage}
        />
      </Card>
    </div>
  );
}

function LandingPageView({ inventory, onLoginClick }: { inventory: any[], onLoginClick: () => void }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  const filteredInventory = inventory.filter(item => 
    item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.type.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.status.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.id.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const totalPages = Math.ceil(filteredInventory.length / itemsPerPage);
  const paginatedInventory = filteredInventory.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  // Reset page to 1 when searching
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery]);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="bg-white border-b border-slate-200 px-8 py-4 flex justify-between items-center sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <div className="bg-blue-600 p-2 rounded-lg">
            <Monitor className="w-6 h-6 text-white" />
          </div>
          <span className="text-xl font-bold tracking-tight text-slate-900">LabKomFix Public</span>
        </div>
        <Button onClick={onLoginClick} className="gap-2">
          <Lock className="w-4 h-4" /> Login Sistem
        </Button>
      </header>
      
      <main className="flex-1 max-w-7xl w-full mx-auto py-12 px-8">
        <div className="mb-16 bg-white p-8 md:p-12 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row items-center gap-8">
          <div className="flex-1">
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">Tentang LabKomFix</h2>
            <p className="text-lg text-slate-600 leading-relaxed mb-6">
              LabKomFix adalah Sistem Manajemen Laboratorium Komputer terpadu yang dirancang untuk memudahkan pemantauan, pencatatan, dan pemeliharaan aset perangkat keras. Aplikasi ini memberikan transparansi informasi stok dan status peralatan laboratorium secara real-time, serta memfasilitasi pelaporan kerusakan dan riwayat transaksi aset secara efisien.
            </p>
            <div className="flex flex-wrap gap-4">
              <div className="flex items-center gap-2 text-slate-700 font-medium">
                <CheckCircle2 className="w-5 h-5 text-blue-600" />
                <span>Pemantauan Real-time</span>
              </div>
              <div className="flex items-center gap-2 text-slate-700 font-medium">
                <CheckCircle2 className="w-5 h-5 text-blue-600" />
                <span>Manajemen Aset</span>
              </div>
              <div className="flex items-center gap-2 text-slate-700 font-medium">
                <CheckCircle2 className="w-5 h-5 text-blue-600" />
                <span>Tiket Perbaikan</span>
              </div>
            </div>
          </div>
          <div className="hidden md:flex w-full md:w-1/3 justify-center">
            <div className="bg-blue-50 p-8 rounded-full">
              <Monitor className="w-32 h-32 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-slate-900 mb-4">Inventaris Laboratorium Komputer</h1>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto">
            Daftar aset perangkat keras yang tersedia di laboratorium secara real-time. 
            Gunakan fitur pencarian untuk menemukan status aset tertentu.
          </p>
        </div>

        <Card className="shadow-sm border-slate-200">
          <div className="p-4 border-b border-slate-200 flex items-center justify-between gap-4 bg-slate-50/50">
            <div className="relative w-full max-w-md">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <Input 
                placeholder="Cari nama aset, kategori, status, atau lokasi..." 
                className="pl-9 bg-white" 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <Badge variant="outline" className="px-3 py-1 text-sm bg-white">
              Total Aset: {filteredInventory.length}
            </Badge>
          </div>
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50/50 hover:bg-slate-50/50">
                <TableHead className="w-[50px]">No.</TableHead>
                <TableHead>ID Aset</TableHead>
                <TableHead>Nama Aset</TableHead>
                <TableHead>Kategori</TableHead>
                <TableHead>Spesifikasi</TableHead>
                <TableHead>Lokasi</TableHead>
                <TableHead>Stok</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredInventory.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-12 text-slate-500">
                    {searchQuery ? 'Aset tidak ditemukan.' : 'Belum ada data inventaris.'}
                  </TableCell>
                </TableRow>
              ) : (
                paginatedInventory.map((item: any, index: number) => (
                  <TableRow key={item.id}>
                    <TableCell>{(currentPage - 1) * itemsPerPage + index + 1}</TableCell>
                    <TableCell className="font-medium text-slate-600">{item.id}</TableCell>
                    <TableCell className="font-medium text-slate-900">{item.name}</TableCell>
                    <TableCell>{item.type}</TableCell>
                    <TableCell className="text-slate-500 truncate max-w-[200px]">{item.specs}</TableCell>
                    <TableCell>{item.location}</TableCell>
                    <TableCell className="font-semibold">{item.stock || 0}</TableCell>
                    <TableCell>
                      <Badge variant={item.status === 'Good' ? 'success' : item.status === 'Repair' ? 'warning' : 'destructive'}>
                        {item.status === 'Good' ? 'Baik' : item.status === 'Repair' ? 'Perbaikan' : 'Rusak'}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
          <PaginationControls 
            currentPage={currentPage}
            totalPages={totalPages}
            totalItems={filteredInventory.length}
            itemsPerPage={itemsPerPage}
            onPageChange={setCurrentPage}
          />
        </Card>
      </main>
      
      <footer className="bg-white border-t border-slate-200 py-6 text-center text-slate-500 text-sm">
        &copy; {new Date().getFullYear()} LabKomFix v1.0.0. Dibuat oleh TIM RPL SMKN46 Jakarta.
      </footer>
    </div>
  );
}

function LoginScreen({ onLogin, onBack }: { onLogin: (user: CurrentUser) => void, onBack: () => void }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSupabaseConfigured) {
      setError('Supabase belum dikonfigurasi. Silakan tambahkan VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY di menu Secrets.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (signInError) throw signInError;
    } catch (err: any) {
      setError(err.message || 'Terjadi kesalahan saat autentikasi');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
      <Card className="w-full max-w-md shadow-lg border-0">
        <CardHeader className="space-y-1 text-center pb-8 pt-8 relative">
          <Button 
            variant="ghost" 
            size="icon" 
            className="absolute left-4 top-4 text-slate-400 hover:text-slate-600"
            onClick={onBack}
            title="Kembali ke Beranda"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-sm">
            <Lock className="w-8 h-8 text-white" />
          </div>
          <CardTitle className="text-2xl font-bold tracking-tight">
            Masuk ke LabKomFix
          </CardTitle>
          <CardDescription>
            Masukkan kredensial Anda untuk mengakses sistem
          </CardDescription>
        </CardHeader>
        <form onSubmit={handleAuth}>
          <CardContent className="space-y-4">
            {!isSupabaseConfigured && (
              <div className="bg-amber-50 text-amber-700 text-sm p-3 rounded-md border border-amber-200 mb-4">
                <strong>Perhatian:</strong> Kredensial Supabase belum diatur. Buka menu <strong>Secrets</strong> di AI Studio dan tambahkan <code>VITE_SUPABASE_URL</code> serta <code>VITE_SUPABASE_ANON_KEY</code>.
              </div>
            )}
            {error && (
              <div className="bg-red-50 text-red-600 text-sm p-3 rounded-md border border-red-200">
                {error}
              </div>
            )}
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input 
                id="email" 
                type="email"
                placeholder="nama@email.com" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Input 
                  id="password" 
                  type={showPassword ? "text" : "password"} 
                  placeholder="••••••••" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent text-slate-500"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </Button>
              </div>
            </div>
          </CardContent>
          <CardFooter className="flex flex-col gap-3">
            <Button type="submit" className="w-full h-11 text-base" disabled={loading}>
              {loading ? 'Memproses...' : 'Masuk'}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}

export default function App() {
  const [viewMode, setViewMode] = useState<'landing' | 'login' | 'app'>('landing');
  const [currentUser, setCurrentUser] = useState<CurrentUser | null>(null);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [inventory, setInventory] = useState(() => {
    if (isSupabaseConfigured) return inventoryData;
    const saved = localStorage.getItem('labkomfix_inventory');
    return saved ? JSON.parse(saved) : inventoryData;
  });
  const [tickets, setTickets] = useState(() => {
    if (isSupabaseConfigured) return repairTickets;
    const saved = localStorage.getItem('labkomfix_tickets');
    return saved ? JSON.parse(saved) : repairTickets;
  });
  const [transactions, setTransactions] = useState(() => {
    if (isSupabaseConfigured) return transactionData;
    const saved = localStorage.getItem('labkomfix_transactions');
    return saved ? JSON.parse(saved) : transactionData;
  });
  const [users, setUsers] = useState(() => {
    if (isSupabaseConfigured) return initialUsers;
    const saved = localStorage.getItem('labkomfix_users');
    return saved ? JSON.parse(saved) : initialUsers;
  });

  // Persist to localStorage when not using Supabase
  useEffect(() => {
    if (!isSupabaseConfigured) {
      localStorage.setItem('labkomfix_inventory', JSON.stringify(inventory));
      localStorage.setItem('labkomfix_tickets', JSON.stringify(tickets));
      localStorage.setItem('labkomfix_transactions', JSON.stringify(transactions));
      localStorage.setItem('labkomfix_users', JSON.stringify(users));
    } else {
      // Clear localStorage if Supabase is configured to prevent stale data conflicts
      localStorage.removeItem('labkomfix_inventory');
      localStorage.removeItem('labkomfix_tickets');
      localStorage.removeItem('labkomfix_transactions');
      localStorage.removeItem('labkomfix_users');
    }
  }, [inventory, tickets, transactions, users]);

  const [authLoading, setAuthLoading] = useState(true);

  // Supabase Sync Logic
  useEffect(() => {
    if (!isSupabaseConfigured) return;

    const fetchAllData = async () => {
      try {
        const { data: inv } = await supabase.from('inventory').select('*').order('id');
        if (inv) setInventory(inv);

        const { data: tkt } = await supabase.from('tickets').select('*').order('date', { ascending: false });
        if (tkt) setTickets(tkt);

        const { data: trx } = await supabase.from('transactions').select('*').order('date', { ascending: false });
        if (trx) setTransactions(trx);

        const { data: usr, error: usrError } = await supabase.from('users_data').select('*');
        if (usrError) console.error('Error fetching users_data:', usrError);
        if (usr) setUsers(usr);
      } catch (error) {
        console.error('Error fetching data from Supabase:', error);
      }
    };

    fetchAllData();

    // Real-time subscriptions
    const inventoryChannel = supabase.channel('inventory-db-changes')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'inventory' }, payload => {
        setInventory(prev => {
          if (prev.some(item => item.id === payload.new.id)) return prev;
          return [...prev, payload.new];
        });
      })
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'inventory' }, payload => {
        setInventory(prev => prev.map(item => item.id === payload.new.id ? payload.new : item));
      })
      .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'inventory' }, payload => {
        setInventory(prev => prev.filter(item => item.id !== payload.old.id));
      })
      .subscribe();

    const ticketsChannel = supabase.channel('tickets-db-changes')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'tickets' }, payload => {
        setTickets(prev => {
          if (prev.some(t => t.id === payload.new.id)) return prev;
          return [payload.new, ...prev];
        });
      })
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'tickets' }, payload => {
        setTickets(prev => prev.map(t => t.id === payload.new.id ? payload.new : t));
      })
      .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'tickets' }, payload => {
        setTickets(prev => prev.filter(t => t.id !== payload.old.id));
      })
      .subscribe();

    const transactionsChannel = supabase.channel('transactions-db-changes')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'transactions' }, payload => {
        setTransactions(prev => {
          if (prev.some(t => t.id === payload.new.id)) return prev;
          return [payload.new, ...prev];
        });
      })
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'transactions' }, payload => {
        setTransactions(prev => prev.map(t => t.id === payload.new.id ? payload.new : t));
      })
      .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'transactions' }, payload => {
        setTransactions(prev => prev.filter(t => t.id !== payload.old.id));
      })
      .subscribe();

    const usersChannel = supabase.channel('users-db-changes')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'users_data' }, payload => {
        setUsers(prev => {
          if (prev.some(u => u.id === payload.new.id)) return prev;
          return [...prev, payload.new];
        });
      })
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'users_data' }, payload => {
        setUsers(prev => prev.map(u => u.id === payload.new.id ? payload.new : u));
      })
      .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'users_data' }, payload => {
        setUsers(prev => prev.filter(u => u.id !== payload.old.id));
      })
      .subscribe();

    return () => {
      inventoryChannel.unsubscribe();
      ticketsChannel.unsubscribe();
      transactionsChannel.unsubscribe();
      usersChannel.unsubscribe();
    };
  }, []);

  useEffect(() => {
    // Helper function to determine role and set user
    const handleSession = (session: any) => {
      if (session?.user) {
        const userEmail = session.user.email || '';
        // Force admin role for specific email
        const isSuperAdmin = userEmail === 'admin@kusnadi.info';
        
        // Use role from metadata if available, otherwise fallback
        const userRole = session.user.user_metadata?.role || 'teknisi';
        
        setCurrentUser({
          username: userEmail,
          name: session.user.user_metadata?.name || userEmail.split('@')[0] || 'User',
          role: isSuperAdmin ? 'admin' : userRole
        });
        setViewMode('app');
      } else {
        setCurrentUser(null);
        setViewMode(prev => prev === 'app' ? 'landing' : prev);
      }
    };

    // Check active sessions and sets the user
    supabase.auth.getSession().then(({ data: { session } }) => {
      handleSession(session);
      setAuthLoading(false);
    });

    // Listen for changes on auth state (logged in, signed out, etc.)
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      handleSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
  };

  if (authLoading) {
    return <div className="min-h-screen flex items-center justify-center bg-slate-50 text-slate-500">Memuat sesi...</div>;
  }

  if (viewMode === 'landing' && !currentUser) {
    return <LandingPageView inventory={inventory} onLoginClick={() => setViewMode('login')} />;
  }

  if (viewMode === 'login' && !currentUser) {
    return <LoginScreen onLogin={setCurrentUser} onBack={() => setViewMode('landing')} />;
  }

  return (
    <div className="min-h-screen bg-slate-50 font-sans">
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        currentUser={currentUser}
        onLogout={handleLogout}
      />
      
      <div className="ml-64 flex flex-col min-h-screen print:ml-0">
        <Topbar />
        
        <main className="flex-1 p-8 print:p-0">
          {activeTab === 'dashboard' && <DashboardView inventory={inventory} tickets={tickets} />}
          {activeTab === 'inventory' && <InventoryView inventory={inventory} setInventory={setInventory} currentUser={currentUser} />}
          {activeTab === 'transactions' && <TransactionView inventory={inventory} setInventory={setInventory} transactions={transactions} setTransactions={setTransactions} currentUser={currentUser} />}
          {activeTab === 'repair' && <RepairView tickets={tickets} setTickets={setTickets} inventory={inventory} currentUser={currentUser} />}
          {activeTab === 'reports' && <ReportView inventory={inventory} transactions={transactions} tickets={tickets} currentUser={currentUser} />}
          {activeTab === 'settings' && <SettingsView users={users} setUsers={setUsers} currentUser={currentUser} />}
        </main>
      </div>
    </div>
  );
}
