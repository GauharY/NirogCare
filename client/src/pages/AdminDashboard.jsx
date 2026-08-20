import { useEffect, useState } from 'react';
import axios from 'axios';
import { Building2, CheckCircle, LayoutDashboard, LogOut, Menu, Plus, RefreshCw, Search, Stethoscope, Trash2, Users, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { logoutUser } from '../services/logoutService';

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL, withCredentials: true });

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [activeView, setActiveView] = useState('overview');
  const [stats, setStats] = useState(null);
  const [hospitals, setHospitals] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [showHospitalForm, setShowHospitalForm] = useState(false);
  const [hospitalForm, setHospitalForm] = useState({ name: '', email: '', password: '', phone: '', address: '', licenseNumber: '', longitude: '', latitude: '' });

  const loadData = async () => {
    setLoading(true);
    try {
      const [statsResponse, hospitalResponse, doctorResponse] = await Promise.all([
        api.get('/api/admin/stats'),
        api.get('/api/admin/hospitals'),
        api.get('/api/admin/doctors'),
      ]);
      setStats(statsResponse.data);
      setHospitals(hospitalResponse.data?.hospitals || []);
      setDoctors(doctorResponse.data?.doctors || []);
    } catch (error) {
      console.error('Failed to load admin data', error);
      toast.error(error.response?.data?.message || 'Could not load admin data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, []);

  const runAction = async (request, successMessage) => {
    try {
      await request();
      toast.success(successMessage);
      await loadData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Action failed');
    }
  };

  const toggleVerification = (type, item) => runAction(
    () => api.patch(`/api/admin/${type}/${item._id}/verify`, { isVerified: !item.isVerified }),
    `${type === 'doctors' ? 'Doctor' : 'Hospital'} ${item.isVerified ? 'unverified' : 'verified'}`,
  );

  const removeItem = (type, item) => {
    if (!window.confirm(`Delete this ${type === 'doctors' ? 'doctor' : 'hospital'}?`)) return;
    runAction(() => api.delete(`/api/admin/${type}/${item._id}`), 'Deleted successfully');
  };

  const handleLogout = async () => {
    await logoutUser();
    navigate('/auth');
  };

  const handleHospitalSubmit = async (event) => {
    event.preventDefault();
    try {
      await api.post('/api/admin/hospitals', {
        ...hospitalForm,
        longitude: Number(hospitalForm.longitude),
        latitude: Number(hospitalForm.latitude),
      });
      toast.success('Hospital added successfully');
      setHospitalForm({ name: '', email: '', password: '', phone: '', address: '', licenseNumber: '', longitude: '', latitude: '' });
      setShowHospitalForm(false);
      await loadData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not add hospital');
    }
  };

  const navItems = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'hospitals', label: 'Hospitals', icon: Building2 },
    { id: 'doctors', label: 'Doctors', icon: Stethoscope },
  ];

  const visibleHospitals = hospitals.filter((hospital) => `${hospital.name} ${hospital.address}`.toLowerCase().includes(search.toLowerCase()));
  const visibleDoctors = doctors.filter((doctor) => `${doctor.userId?.name} ${doctor.specialization} ${doctor.hospitalId?.name}`.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      <header className="flex h-16 items-center justify-between border-b border-gray-800 bg-gray-900 px-5">
        <div className="flex items-center gap-3"><button onClick={() => setMobileMenu(!mobileMenu)} className="rounded-lg p-2 hover:bg-gray-800 md:hidden"><Menu size={20} /></button><div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-600 font-bold">N</div><span className="text-lg font-bold">NirogCare <span className="font-normal text-gray-400">Admin</span></span></div>
        <div className="flex items-center gap-2"><button onClick={loadData} title="Refresh data" className="rounded-lg p-2 text-gray-400 hover:bg-gray-800 hover:text-white"><RefreshCw size={18} /></button><button onClick={handleLogout} className="flex items-center gap-2 rounded-lg border border-gray-700 px-3 py-2 text-sm text-gray-300 hover:border-red-500 hover:text-red-400"><LogOut size={16} /> Logout</button></div>
      </header>
      <div className="flex">
        <aside className={`${mobileMenu ? 'block' : 'hidden'} absolute z-10 min-h-[calc(100vh-4rem)] w-64 border-r border-gray-800 bg-gray-900 p-4 md:static md:block`}>
          <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-gray-500">Administration</p>
          {navItems.map(({ id, label, icon: Icon }) => <button key={id} onClick={() => { setActiveView(id); setSearch(''); setMobileMenu(false); }} className={`mb-1 flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left text-sm ${activeView === id ? 'bg-emerald-500/15 text-emerald-400' : 'text-gray-400 hover:bg-gray-800 hover:text-white'}`}><Icon size={18} />{label}</button>)}
        </aside>
        <main className="min-w-0 flex-1 p-5 md:p-8">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4"><div><h1 className="text-3xl font-bold">{activeView === 'overview' ? 'Admin Dashboard' : activeView === 'hospitals' ? 'Hospital Management' : 'Doctor Management'}</h1><p className="mt-2 text-gray-400">Manage your healthcare network and access.</p></div><div className="flex items-center gap-3">{activeView === 'hospitals' && <button onClick={() => setShowHospitalForm(true)} className="flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-500"><Plus size={17} /> Add Hospital</button>}{activeView !== 'overview' && <div className="relative"><Search className="absolute left-3 top-3 text-gray-500" size={18} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder={`Search ${activeView}...`} className="rounded-lg border border-gray-700 bg-gray-900 py-2.5 pl-10 pr-4 text-sm text-white outline-none focus:border-emerald-500" /></div>}</div></div>
          {loading ? <div className="rounded-xl border border-gray-800 bg-gray-900 p-8 text-gray-400">Loading admin data...</div> : activeView === 'overview' ? <Overview stats={stats} hospitals={hospitals} doctors={doctors} /> : activeView === 'hospitals' ? <ResourceTable type="hospitals" items={visibleHospitals} onVerify={toggleVerification} onDelete={removeItem} /> : <ResourceTable type="doctors" items={visibleDoctors} onVerify={toggleVerification} onDelete={removeItem} />}
          {showHospitalForm && <HospitalForm values={hospitalForm} onChange={setHospitalForm} onSubmit={handleHospitalSubmit} onClose={() => setShowHospitalForm(false)} />}
        </main>
      </div>
    </div>
  );
};

const Overview = ({ stats, hospitals, doctors }) => <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"><Stat label="Total Users" value={stats?.users ?? 0} icon={Users} color="text-emerald-400" /><Stat label="Hospitals" value={stats?.hospitals ?? hospitals.length} icon={Building2} color="text-cyan-400" /><Stat label="Doctors" value={doctors.length} icon={Stethoscope} color="text-violet-400" /><Stat label="Patients" value={stats?.patients ?? 0} icon={Users} color="text-blue-400" /></div>;
const Stat = ({ label, value, icon: Icon, color }) => <div className="rounded-xl border border-gray-800 bg-gray-900 p-5"><Icon className={color} size={22} /><p className="mt-5 text-sm text-gray-400">{label}</p><p className={`mt-1 text-3xl font-semibold ${color}`}>{value}</p></div>;

const HospitalForm = ({ values, onChange, onSubmit, onClose }) => {
  const update = (field, value) => onChange((current) => ({ ...current, [field]: value }));
  const fields = [
    ['name', 'Hospital name', 'text'],
    ['email', 'Hospital admin email', 'email'],
    ['password', 'Temporary password', 'password'],
    ['phone', 'Phone number', 'tel'],
    ['address', 'Address', 'text'],
    ['licenseNumber', 'License number', 'text'],
    ['latitude', 'Latitude', 'number'],
    ['longitude', 'Longitude', 'number'],
  ];
  return <div className="fixed inset-0 z-20 flex items-center justify-center bg-black/70 p-4"><form onSubmit={onSubmit} className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-gray-700 bg-gray-900 p-6 shadow-2xl"><div className="mb-6 flex items-center justify-between"><div><h2 className="text-xl font-semibold">Add Hospital</h2><p className="mt-1 text-sm text-gray-400">Creates a hospital and its admin login.</p></div><button type="button" onClick={onClose} className="rounded-lg p-2 text-gray-400 hover:bg-gray-800 hover:text-white"><X size={20} /></button></div><div className="grid gap-4 sm:grid-cols-2">{fields.map(([field, label, type]) => <label key={field} className={`${field === 'address' ? 'sm:col-span-2' : ''} text-sm text-gray-300`}>{label}<input required type={type} step={type === 'number' ? 'any' : undefined} value={values[field]} onChange={(event) => update(field, event.target.value)} className="mt-1 w-full rounded-lg border border-gray-700 bg-gray-800 px-3 py-2.5 text-white outline-none focus:border-emerald-500" /></label>)}</div><div className="mt-6 flex justify-end gap-3"><button type="button" onClick={onClose} className="rounded-lg border border-gray-700 px-4 py-2.5 text-gray-300 hover:bg-gray-800">Cancel</button><button type="submit" className="rounded-lg bg-emerald-600 px-4 py-2.5 font-semibold hover:bg-emerald-500">Add Hospital</button></div></form></div>;
};

const ResourceTable = ({ type, items, onVerify, onDelete }) => <div className="overflow-hidden rounded-xl border border-gray-800 bg-gray-900"><div className="hidden grid-cols-[2fr_2fr_1fr_120px] gap-4 border-b border-gray-800 px-5 py-3 text-xs uppercase tracking-wider text-gray-500 md:grid"><span>{type === 'doctors' ? 'Doctor' : 'Hospital'}</span><span>{type === 'doctors' ? 'Hospital / Specialty' : 'Address'}</span><span>Status</span><span>Actions</span></div>{items.length === 0 ? <div className="p-10 text-center text-gray-500">No {type} found.</div> : items.map((item) => <div key={item._id} className="grid gap-3 border-b border-gray-800 p-5 last:border-0 md:grid-cols-[2fr_2fr_1fr_120px] md:items-center"><div><p className="font-medium">{type === 'doctors' ? item.userId?.name || 'Unnamed doctor' : item.name}</p><p className="text-sm text-gray-500">{type === 'doctors' ? item.userId?.email : item.phone}</p></div><div className="text-sm text-gray-400">{type === 'doctors' ? <><p>{item.specialization}</p><p>{item.hospitalId?.name || 'Unassigned'}</p></> : <p>{item.address}</p>}</div><div><span className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs ${item.isVerified ? 'bg-emerald-500/15 text-emerald-400' : 'bg-amber-500/15 text-amber-400'}`}>{item.isVerified && <CheckCircle size={12} />}{item.isVerified ? 'Verified' : 'Pending'}</span></div><div className="flex gap-2"><button onClick={() => onVerify(type, item)} title="Toggle verification" className="rounded-lg border border-gray-700 p-2 text-emerald-400 hover:bg-emerald-500/10"><CheckCircle size={16} /></button><button onClick={() => onDelete(type, item)} title="Delete" className="rounded-lg border border-gray-700 p-2 text-red-400 hover:bg-red-500/10"><Trash2 size={16} /></button></div></div>)}</div>;

export default AdminDashboard;
