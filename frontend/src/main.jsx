import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  AlertTriangle,
  BarChart3,
  Bus,
  CalendarClock,
  CheckCircle2,
  FilePenLine,
  IndianRupee,
  LayoutDashboard,
  LockKeyhole,
  LogOut,
  MapPinned,
  RefreshCcw,
  Search,
  ShieldCheck,
  Sparkles,
  Users
} from 'lucide-react';
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import './styles.css';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';

const loginUsers = {
  admin: { password: 'admin123', role: 'Admin', name: 'Admin Manager' },
  staff: { password: 'staff123', role: 'Staff', name: 'Staff User' }
};

const emptyForm = {
  institution_name: '',
  institution_type: 'School',
  contact_person: '',
  contact_phone: '',
  route_name: '',
  pickup_area: '',
  drop_area: '',
  vehicle_type: 'Bus',
  vehicle_count: 1,
  billing_cycle: 'Monthly',
  monthly_amount: '',
  start_date: '',
  renewal_date: '',
  status: 'Active',
  notes: ''
};

const statusTabs = ['All', 'Active', 'Pending Renewal', 'Completed', 'Archived'];
const chartColors = ['#0f766e', '#2563eb', '#d97706', '#dc2626', '#64748b'];
const demoRecords = [
  {
    id: 'demo-1',
    institution_name: 'Sri Vidya High School',
    institution_type: 'School',
    contact_person: 'Ramesh Kumar',
    contact_phone: '9876543210',
    route_name: 'Miyapur Morning Route',
    pickup_area: 'Miyapur',
    drop_area: 'Kukatpally',
    vehicle_type: 'Bus',
    vehicle_count: 2,
    billing_cycle: 'Monthly',
    monthly_amount: 85000,
    start_date: '2026-01-12',
    renewal_date: '2026-06-20',
    status: 'Pending Renewal',
    notes: 'Renewal discussion required this week.',
    expiry: { daysRemaining: 6, alertLevel: 'critical', label: 'Renew within 7 days' }
  },
  {
    id: 'demo-2',
    institution_name: 'Narayana Junior College',
    institution_type: 'College',
    contact_person: 'Anitha Rao',
    contact_phone: '9123456780',
    route_name: 'Gachibowli Campus Route',
    pickup_area: 'Gachibowli',
    drop_area: 'Madhapur',
    vehicle_type: 'Tempo Traveller',
    vehicle_count: 3,
    billing_cycle: 'Quarterly',
    monthly_amount: 125000,
    start_date: '2025-11-18',
    renewal_date: '2026-07-08',
    status: 'Active',
    notes: 'Quarterly invoice cycle.',
    expiry: { daysRemaining: 24, alertLevel: 'warning', label: 'Renew within 30 days' }
  },
  {
    id: 'demo-3',
    institution_name: 'Green Valley School',
    institution_type: 'School',
    contact_person: 'Mohammed Sameer',
    contact_phone: '9988776655',
    route_name: 'Airport Road Route',
    pickup_area: 'Shamshabad',
    drop_area: 'Mehdipatnam',
    vehicle_type: 'SUV',
    vehicle_count: 4,
    billing_cycle: 'Monthly',
    monthly_amount: 98000,
    start_date: '2025-07-20',
    renewal_date: '2026-06-10',
    status: 'Pending Renewal',
    notes: 'Contract expired, priority follow-up.',
    expiry: { daysRemaining: -4, alertLevel: 'expired', label: 'Expired' }
  }
];

const demoPayments = [
  { id: 'pay-1', billing_cycle: 'Monthly', amount: 85000, due_date: '2026-06-19', payment_status: 'Due', contract: { institution_name: 'Sri Vidya High School', route_name: 'Miyapur Morning Route' } },
  { id: 'pay-2', billing_cycle: 'Quarterly', amount: 125000, due_date: '2026-06-28', payment_status: 'Paid', contract: { institution_name: 'Narayana Junior College', route_name: 'Gachibowli Campus Route' } },
  { id: 'pay-3', billing_cycle: 'Monthly', amount: 98000, due_date: '2026-06-02', payment_status: 'Overdue', contract: { institution_name: 'Green Valley School', route_name: 'Airport Road Route' } }
];

const demoSummary = {
  totalContracts: 3,
  activeContracts: 1,
  totalMonthlyRevenue: 308000,
  renewalAlerts: 3,
  statusDistribution: [{ name: 'Active', value: 1 }, { name: 'Pending Renewal', value: 2 }],
  alertDistribution: [{ name: 'critical', value: 1 }, { name: 'warning', value: 1 }, { name: 'expired', value: 1 }],
  paymentSummary: [{ name: 'Due', value: 85000 }, { name: 'Paid', value: 125000 }, { name: 'Overdue', value: 98000 }]
};

function savedOrDemo(key, fallback) {
  const saved = localStorage.getItem(key);
  return saved ? JSON.parse(saved) : fallback;
}

function saveLocal(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function getExpiryState(renewalDate, status) {
  if (!renewalDate || ['Completed', 'Archived'].includes(status)) {
    return { daysRemaining: null, alertLevel: 'none', label: 'No active alert' };
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const renewal = new Date(renewalDate);
  renewal.setHours(0, 0, 0, 0);
  const daysRemaining = Math.ceil((renewal - today) / 86400000);

  if (daysRemaining < 0) return { daysRemaining, alertLevel: 'expired', label: 'Expired' };
  if (daysRemaining <= 7) return { daysRemaining, alertLevel: 'critical', label: 'Renew within 7 days' };
  if (daysRemaining <= 30) return { daysRemaining, alertLevel: 'warning', label: 'Renew within 30 days' };
  return { daysRemaining, alertLevel: 'healthy', label: 'On track' };
}

function withExpiry(record) {
  return { ...record, expiry: getExpiryState(record.renewal_date, record.status) };
}

function buildSummary(records, payments) {
  const recordsWithExpiry = records.map(withExpiry);
  const totalMonthlyRevenue = recordsWithExpiry
    .filter((record) => ['Active', 'Pending Renewal'].includes(record.status))
    .reduce((sum, record) => sum + Number(record.monthly_amount || 0), 0);

  const statusDistribution = recordsWithExpiry.reduce((map, record) => {
    map[record.status] = (map[record.status] || 0) + 1;
    return map;
  }, {});

  const alertDistribution = recordsWithExpiry.reduce((map, record) => {
    map[record.expiry.alertLevel] = (map[record.expiry.alertLevel] || 0) + 1;
    return map;
  }, {});

  const paymentSummary = payments.reduce((map, payment) => {
    map[payment.payment_status] = (map[payment.payment_status] || 0) + Number(payment.amount || 0);
    return map;
  }, {});

  return {
    totalContracts: recordsWithExpiry.length,
    activeContracts: recordsWithExpiry.filter((record) => record.status === 'Active').length,
    totalMonthlyRevenue,
    renewalAlerts: recordsWithExpiry.filter((record) => ['expired', 'critical', 'warning'].includes(record.expiry.alertLevel)).length,
    statusDistribution: Object.entries(statusDistribution).map(([name, value]) => ({ name, value })),
    alertDistribution: Object.entries(alertDistribution).map(([name, value]) => ({ name, value })),
    paymentSummary: Object.entries(paymentSummary).map(([name, value]) => ({ name, value }))
  };
}

function filterRecords(records, status, search) {
  const term = search.trim().toLowerCase();
  return records
    .map(withExpiry)
    .filter((record) => status === 'All' || record.status === status)
    .filter((record) => {
      if (!term) return true;
      return [
        record.institution_name,
        record.billing_cycle,
        record.route_name,
        record.pickup_area,
        record.drop_area,
        record.contact_person,
        record.status
      ].some((value) => String(value || '').toLowerCase().includes(term));
    });
}

async function api(path, options = {}) {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 2500);
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    signal: controller.signal,
    ...options
  });
  window.clearTimeout(timer);
  try {
    const data = await response.json();
    if (!response.ok) throw data;
    return data;
  } catch (error) {
    if (!response.ok) throw error;
    throw new Error('Invalid API response');
  }
}

function currency(value) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(value || 0);
}

function App() {
  const [session, setSession] = useState(() => {
    const saved = localStorage.getItem('manivtha-session');
    return saved ? JSON.parse(saved) : null;
  });
  const [activeView, setActiveView] = useState('dashboard');
  const [allRecords, setAllRecords] = useState(() => savedOrDemo('manivtha-records', demoRecords));
  const [payments, setPayments] = useState(() => savedOrDemo('manivtha-payments', demoPayments));
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [errors, setErrors] = useState({});
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('All');
  const records = useMemo(() => filterRecords(allRecords, status, search), [allRecords, status, search]);
  const summary = useMemo(() => buildSummary(allRecords, payments), [allRecords, payments]);

  async function loadAll() {
    setLoading(true);
    try {
      const query = new URLSearchParams({ status: 'All', search: '', limit: '100' });
      const [contractData, paymentData, alertData] = await Promise.all([
        api(`/api/school_college_transport_contract_m?${query}`),
        api('/api/payments'),
        api('/api/alerts')
      ]);
      const liveRecords = contractData.records.map(withExpiry);
      setAllRecords(liveRecords);
      setPayments(paymentData);
      setAlerts(alertData.alerts);
      saveLocal('manivtha-records', liveRecords);
      saveLocal('manivtha-payments', paymentData);
    } catch (error) {
      const localRecords = savedOrDemo('manivtha-records', demoRecords).map(withExpiry);
      const localPayments = savedOrDemo('manivtha-payments', demoPayments);
      setAllRecords(localRecords);
      setPayments(localPayments);
      setAlerts(localRecords.filter((record) => ['expired', 'critical', 'warning'].includes(record.expiry.alertLevel)));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (session) loadAll();
  }, [session]);

  function handleLogin(credentials) {
    const account = loginUsers[credentials.username.toLowerCase()];
    if (!account || account.password !== credentials.password || account.role !== credentials.role) {
      return 'Invalid login. Try admin/admin123 or staff/staff123.';
    }
    const nextSession = { username: credentials.username, role: account.role, name: account.name };
    localStorage.setItem('manivtha-session', JSON.stringify(nextSession));
    setSession(nextSession);
    return '';
  }

  function logout() {
    localStorage.removeItem('manivtha-session');
    setSession(null);
    setActiveView('dashboard');
  }

  function validateLocal() {
    const nextErrors = {};
    for (const [key, value] of Object.entries(form)) {
      if (key !== 'notes' && (value === '' || value === null)) nextErrors[key] = 'Required';
    }
    if (form.contact_phone && !/^[6-9]\d{9}$/.test(form.contact_phone)) nextErrors.contact_phone = 'Enter a valid 10 digit mobile number';
    if (Number(form.vehicle_count) <= 0) nextErrors.vehicle_count = 'Must be greater than zero';
    if (Number(form.monthly_amount) <= 0) nextErrors.monthly_amount = 'Must be greater than zero';
    if (form.start_date && form.renewal_date && new Date(form.renewal_date) <= new Date(form.start_date)) {
      nextErrors.renewal_date = 'Renewal date must be after start date';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function submitForm(event) {
    event.preventDefault();
    if (!validateLocal()) return;

    try {
      const path = editingId ? `/api/school_college_transport_contract_m/${editingId}` : '/api/school_college_transport_contract_m';
      const savedRecord = await api(path, { method: editingId ? 'PUT' : 'POST', body: JSON.stringify(form) });
      const nextRecords = editingId
        ? allRecords.map((record) => (record.id === editingId ? withExpiry(savedRecord) : record))
        : [withExpiry(savedRecord), ...allRecords];
      setAllRecords(nextRecords);
      saveLocal('manivtha-records', nextRecords);
      setForm(emptyForm);
      setEditingId(null);
      setActiveView('dashboard');
    } catch (error) {
      if (error.errors) {
        setErrors(error.errors);
        return;
      }
      const localRecord = withExpiry({
        ...form,
        id: editingId || `local-${Date.now()}`,
        vehicle_count: Number(form.vehicle_count),
        monthly_amount: Number(form.monthly_amount)
      });
      const nextRecords = editingId
        ? allRecords.map((record) => (record.id === editingId ? localRecord : record))
        : [localRecord, ...allRecords];
      setAllRecords(nextRecords);
      saveLocal('manivtha-records', nextRecords);
      setForm(emptyForm);
      setEditingId(null);
      setActiveView('dashboard');
    }
  }

  function editRecord(record) {
    setForm({
      institution_name: record.institution_name || '',
      institution_type: record.institution_type || 'School',
      contact_person: record.contact_person || '',
      contact_phone: record.contact_phone || '',
      route_name: record.route_name || '',
      pickup_area: record.pickup_area || '',
      drop_area: record.drop_area || '',
      vehicle_type: record.vehicle_type || 'Bus',
      vehicle_count: record.vehicle_count || 1,
      billing_cycle: record.billing_cycle || 'Monthly',
      monthly_amount: record.monthly_amount || '',
      start_date: record.start_date || '',
      renewal_date: record.renewal_date || '',
      status: record.status || 'Active',
      notes: record.notes || ''
    });
    setEditingId(record.id);
    setActiveView('entry');
  }

  async function changeStatus(record, nextStatus) {
    if (session?.role !== 'Admin') {
      return;
    }
    if (!window.confirm(`Change status to ${nextStatus}?`)) return;
    const localUpdate = () => {
      const nextRecords = allRecords.map((item) => (item.id === record.id ? withExpiry({ ...item, status: nextStatus }) : item));
      setAllRecords(nextRecords);
      saveLocal('manivtha-records', nextRecords);
    };
    try {
      const updatedRecord = await api(`/api/school_college_transport_contract_m/${record.id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status: nextStatus })
      });
      const nextRecords = allRecords.map((item) => (item.id === record.id ? withExpiry(updatedRecord) : item));
      setAllRecords(nextRecords);
      saveLocal('manivtha-records', nextRecords);
    } catch (error) {
      localUpdate();
    }
  }

  async function markPayment(payment, nextStatus) {
    const payload = {
      payment_status: nextStatus,
      paid_date: nextStatus === 'Paid' ? new Date().toISOString().slice(0, 10) : null
    };
    const localUpdate = () => {
      const nextPayments = payments.map((item) => (item.id === payment.id ? { ...item, ...payload } : item));
      setPayments(nextPayments);
      saveLocal('manivtha-payments', nextPayments);
    };
    try {
      const updatedPayment = await api(`/api/payments/${payment.id}/status`, {
        method: 'PATCH',
        body: JSON.stringify(payload)
      });
      const nextPayments = payments.map((item) => (item.id === payment.id ? { ...item, ...updatedPayment } : item));
      setPayments(nextPayments);
      saveLocal('manivtha-payments', nextPayments);
    } catch (error) {
      localUpdate();
    }
  }

  const visibleRenewalPressure = useMemo(() => {
    return records.filter((record) => ['expired', 'critical', 'warning'].includes(record.expiry?.alertLevel));
  }, [records]);

  const topRoute = allRecords[0];
  const overduePaymentTotal = payments
    .filter((payment) => payment.payment_status === 'Overdue')
    .reduce((sum, payment) => sum + Number(payment.amount || 0), 0);

  if (!session) {
    return <LoginScreen onLogin={handleLogin} />;
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark"><Bus size={25} /></div>
          <div>
            <strong>Manivtha</strong>
            <span>Tours & Travels</span>
          </div>
        </div>

        <nav>
          <button className={activeView === 'dashboard' ? 'active' : ''} onClick={() => setActiveView('dashboard')}><LayoutDashboard size={18} />Dashboard</button>
          <button className={activeView === 'entry' ? 'active' : ''} onClick={() => setActiveView('entry')}><FilePenLine size={18} />Entry Form</button>
          <button className={activeView === 'payments' ? 'active' : ''} onClick={() => setActiveView('payments')}><IndianRupee size={18} />Billing</button>
          <button className={activeView === 'reports' ? 'active' : ''} onClick={() => setActiveView('reports')}><BarChart3 size={18} />Reports</button>
        </nav>

        <div className="sidebar-card">
          <Sparkles size={18} />
          <strong>Expiry engine active</strong>
          <span>{visibleRenewalPressure.length} renewal follow-up items</span>
        </div>
      </aside>

      <main>
        <header className="topbar">
          <div>
            <p className="eyebrow">School & College Transport Contract Management System</p>
            <h1>{viewTitle(activeView)}</h1>
          </div>
          <div className="topbar-actions">
            <div className="user-chip">
              <Users size={16} />
              <span>{session.name}</span>
              <strong>{session.role}</strong>
            </div>
            <button className="icon-button" onClick={() => loadAll()} title="Refresh live data"><RefreshCcw size={18} /></button>
            <button className="icon-button danger" onClick={logout} title="Logout"><LogOut size={18} /></button>
          </div>
        </header>

        {activeView === 'dashboard' && (
          <>
            <DashboardHero summary={summary} topRoute={topRoute} overduePaymentTotal={overduePaymentTotal} />
            <section className="stats-grid">
              <Stat icon={<ShieldCheck />} label="Active Contracts" value={summary?.activeContracts || 0} />
              <Stat icon={<IndianRupee />} label="Monthly Revenue" value={currency(summary?.totalMonthlyRevenue || 0)} />
              <Stat icon={<AlertTriangle />} label="Renewal Alerts" value={summary?.renewalAlerts || 0} tone="warn" />
              <Stat icon={<CheckCircle2 />} label="Total Contracts" value={summary?.totalContracts || 0} />
            </section>
            <Dashboard
              records={records}
              alerts={visibleRenewalPressure}
              loading={loading}
              search={search}
              status={status}
              userRole={session.role}
              setSearch={setSearch}
              setStatus={setStatus}
              onApply={(nextStatus, nextSearch) => { setStatus(nextStatus); setSearch(nextSearch); }}
              onEdit={editRecord}
              onStatus={changeStatus}
            />
          </>
        )}

        {activeView !== 'dashboard' && (
          <section className="stats-grid compact">
            <Stat icon={<ShieldCheck />} label="Active Contracts" value={summary?.activeContracts || 0} />
            <Stat icon={<IndianRupee />} label="Monthly Revenue" value={currency(summary?.totalMonthlyRevenue || 0)} />
            <Stat icon={<AlertTriangle />} label="Renewal Alerts" value={summary?.renewalAlerts || 0} tone="warn" />
            <Stat icon={<CheckCircle2 />} label="Total Contracts" value={summary?.totalContracts || 0} />
          </section>
        )}

        {activeView === 'entry' && (
          <EntryForm
            form={form}
            setForm={setForm}
            errors={errors}
            editingId={editingId}
            onSubmit={submitForm}
            onCancel={() => { setForm(emptyForm); setEditingId(null); setActiveView('dashboard'); }}
          />
        )}

        {activeView === 'payments' && <Payments payments={payments} onMark={markPayment} />}
        {activeView === 'reports' && <Reports summary={summary} alerts={alerts} />}
      </main>
    </div>
  );
}

function LoginScreen({ onLogin }) {
  const [credentials, setCredentials] = useState({ username: 'admin', password: 'admin123', role: 'Admin' });
  const [error, setError] = useState('');

  function submit(event) {
    event.preventDefault();
    const result = onLogin(credentials);
    setError(result);
  }

  return (
    <div className="login-page">
      <section className="login-showcase">
        <div className="login-brand">
          <div className="brand-mark"><Bus size={28} /></div>
          <div>
            <strong>Manivtha Tours & Travels</strong>
            <span>Institutional transport operations</span>
          </div>
        </div>
        <h1>Manage school and college transport contracts </h1>
        <div className="login-metrics">
          <div><strong>30 day</strong><span>renewal alerts</span></div>
          <div><strong>Live</strong><span>billing tracker</span></div>
          <div><strong>Role</strong><span>staff/admin access</span></div>
        </div>
      </section>

      <form className="login-card" onSubmit={submit}>
        <div className="login-icon"><LockKeyhole size={24} /></div>
        <h2>Staff Login</h2>

        <label>Role
          <select value={credentials.role} onChange={(e) => setCredentials({ ...credentials, role: e.target.value })}>
            <option>Admin</option>
            <option>Staff</option>
          </select>
        </label>
        <label>Username
          <input value={credentials.username} onChange={(e) => setCredentials({ ...credentials, username: e.target.value })} />
        </label>
        <label>Password
          <input type="password" value={credentials.password} onChange={(e) => setCredentials({ ...credentials, password: e.target.value })} />
        </label>
        {error && <small>{error}</small>}
        <button className="primary" type="submit">Login to Dashboard</button>
        <div className="login-help">
          <span>Admin: admin / admin123</span>
          <span>Staff: staff / staff123</span>
        </div>
      </form>
    </div>
  );
}

function viewTitle(view) {
  return {
    dashboard: 'Creative Operations Dashboard',
    entry: 'Contract Entry Form',
    payments: 'Payment & Billing Tracker',
    reports: 'Reports & Analytics'
  }[view];
}

function DashboardHero({ summary, topRoute, overduePaymentTotal }) {
  return (
    <section className="dashboard-hero">
      <div>
        <span className="hero-kicker"><Sparkles size={16} /> Live transport command center</span>

      </div>

    </section>
  );
}

function Stat({ icon, label, value, tone }) {
  return (
    <article className={`stat ${tone || ''}`}>
      <div>{icon}</div>
      <span>{label}</span>
      <strong>{value}</strong>
    </article>
  );
}

function Dashboard({ records, alerts, loading, search, status, userRole, setSearch, setStatus, onApply, onEdit, onStatus }) {
  return (
    <section className="dashboard-layout">
      <div className="content-panel">
        <div className="panel-toolbar">
          <div className="searchbox"><Search size={18} /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search institution, billing cycle, route" /></div>
          <div className="tabs">
            {statusTabs.map((tab) => <button key={tab} className={status === tab ? 'active' : ''} onClick={() => { setStatus(tab); onApply(tab, search); }}>{tab}</button>)}
          </div>
          <button className="primary" onClick={() => onApply(status, search)}>Apply</button>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Institution</th>
                <th>Route</th>
                <th>Billing Cycle</th>
                <th>Renewal Date</th>
                <th>Status</th>
                <th>Alert</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading && <tr><td colSpan="7" className="empty">Loading live Supabase data...</td></tr>}
              {!loading && records.length === 0 && <tr><td colSpan="7" className="empty">No contract records found.</td></tr>}
              {records.map((record) => (
                <tr key={record.id}>
                  <td><strong>{record.institution_name}</strong><span>{record.contact_person} - {record.contact_phone}</span></td>
                  <td>{record.route_name}<span>{record.pickup_area} to {record.drop_area}</span></td>
                  <td>{record.billing_cycle}<span>{currency(record.monthly_amount)}</span></td>
                  <td>{record.renewal_date}</td>
                  <td><span className={`badge ${record.status.toLowerCase().replaceAll(' ', '-')}`}>{record.status}</span></td>
                  <td><span className={`badge ${record.expiry?.alertLevel}`}>{record.expiry?.label}</span></td>
                  <td className="actions">
                    <button onClick={() => onEdit(record)}>Edit</button>
                    <button disabled={userRole !== 'Admin'} onClick={() => onStatus(record, record.status === 'Archived' ? 'Active' : 'Archived')}>{record.status === 'Archived' ? 'Restore' : 'Archive'}</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <aside className="insight-panel">
        <h2>Renewal Watch</h2>
        {alerts.length === 0 && <p className="empty">No urgent renewal alerts.</p>}
        {alerts.map((record) => (
          <div className="renewal-card" key={record.id}>
            <span className={`badge ${record.expiry.alertLevel}`}>{record.expiry.label}</span>
            <strong>{record.institution_name}</strong>
            <p>{record.route_name}</p>
            <div>{record.expiry.daysRemaining} day(s) remaining</div>
          </div>
        ))}
      </aside>
    </section>
  );
}

function EntryForm({ form, setForm, errors, editingId, onSubmit, onCancel }) {
  const setField = (field, value) => setForm((current) => ({ ...current, [field]: value }));
  return (
    <form className="content-panel form-grid" onSubmit={onSubmit}>
      <Field label="Institution Name" error={errors.institution_name}><input value={form.institution_name} onChange={(e) => setField('institution_name', e.target.value)} /></Field>
      <Field label="Institution Type" error={errors.institution_type}><select value={form.institution_type} onChange={(e) => setField('institution_type', e.target.value)}><option>School</option><option>College</option></select></Field>
      <Field label="Contact Person" error={errors.contact_person}><input value={form.contact_person} onChange={(e) => setField('contact_person', e.target.value)} /></Field>
      <Field label="Contact Phone" error={errors.contact_phone}><input value={form.contact_phone} onChange={(e) => setField('contact_phone', e.target.value)} /></Field>
      <Field label="Route Name" error={errors.route_name}><input value={form.route_name} onChange={(e) => setField('route_name', e.target.value)} /></Field>
      <Field label="Pickup Area" error={errors.pickup_area}><input value={form.pickup_area} onChange={(e) => setField('pickup_area', e.target.value)} /></Field>
      <Field label="Drop Area" error={errors.drop_area}><input value={form.drop_area} onChange={(e) => setField('drop_area', e.target.value)} /></Field>
      <Field label="Vehicle Type" error={errors.vehicle_type}><select value={form.vehicle_type} onChange={(e) => setField('vehicle_type', e.target.value)}><option>Sedan</option><option>SUV</option><option>Tempo Traveller</option><option>Bus</option></select></Field>
      <Field label="Vehicle Count" error={errors.vehicle_count}><input type="number" min="1" value={form.vehicle_count} onChange={(e) => setField('vehicle_count', e.target.value)} /></Field>
      <Field label="Billing Cycle" error={errors.billing_cycle}><select value={form.billing_cycle} onChange={(e) => setField('billing_cycle', e.target.value)}><option>Monthly</option><option>Quarterly</option><option>Half-Yearly</option><option>Yearly</option></select></Field>
      <Field label="Monthly Amount" error={errors.monthly_amount}><input type="number" min="1" value={form.monthly_amount} onChange={(e) => setField('monthly_amount', e.target.value)} /></Field>
      <Field label="Start Date" error={errors.start_date}><input type="date" value={form.start_date} onChange={(e) => setField('start_date', e.target.value)} /></Field>
      <Field label="Renewal Date" error={errors.renewal_date}><input type="date" value={form.renewal_date} onChange={(e) => setField('renewal_date', e.target.value)} /></Field>
      <Field label="Status" error={errors.status}><select value={form.status} onChange={(e) => setField('status', e.target.value)}><option>Active</option><option>Pending Renewal</option><option>Completed</option><option>Archived</option></select></Field>
      <label className="full">Notes<textarea value={form.notes} onChange={(e) => setField('notes', e.target.value)} /></label>
      <div className="form-actions full">
        <button type="submit" className="primary">{editingId ? 'Update Contract' : 'Save Contract'}</button>
        <button type="button" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}

function Field({ label, error, children }) {
  return <label>{label}{children}{error && <small>{error}</small>}</label>;
}

function Payments({ payments, onMark }) {
  return (
    <section className="content-panel">
      <div className="table-wrap">
        <table>
          <thead><tr><th>Institution</th><th>Billing Cycle</th><th>Amount</th><th>Due Date</th><th>Status</th><th>Action</th></tr></thead>
          <tbody>
            {payments.length === 0 && <tr><td colSpan="6" className="empty">No payments found.</td></tr>}
            {payments.map((payment) => (
              <tr key={payment.id}>
                <td><strong>{payment.contract?.institution_name || 'Contract'}</strong><span>{payment.contract?.route_name}</span></td>
                <td>{payment.billing_cycle}</td>
                <td>{currency(payment.amount)}</td>
                <td>{payment.due_date}</td>
                <td><span className={`badge ${payment.payment_status.toLowerCase()}`}>{payment.payment_status}</span></td>
                <td className="actions"><button onClick={() => onMark(payment, payment.payment_status === 'Paid' ? 'Due' : 'Paid')}>{payment.payment_status === 'Paid' ? 'Reopen' : 'Mark Paid'}</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function Reports({ summary, alerts }) {
  const statusData = summary?.statusDistribution || [];
  const paymentData = summary?.paymentSummary || [];
  return (
    <section className="report-grid">
      <article className="content-panel chart-panel">
        <h2>Contract Status</h2>
        <ResponsiveContainer width="100%" height={260}>
          <PieChart>
            <Pie data={statusData} dataKey="value" nameKey="name" outerRadius={92} label>
              {statusData.map((entry, index) => <Cell key={entry.name} fill={chartColors[index % chartColors.length]} />)}
            </Pie>
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
      </article>
      <article className="content-panel chart-panel">
        <h2>Payment Summary</h2>
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={paymentData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip formatter={(value) => currency(value)} />
            <Bar dataKey="value" fill="#0f766e" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </article>
      <article className="content-panel full-width">
        <h2>Expiry Tracking Output</h2>
        <div className="alert-list">
          {alerts.length === 0 && <p className="empty">No urgent renewal alerts.</p>}
          {alerts.map((alert) => (
            <div key={alert.id} className="alert-row">
              <span className={`badge ${alert.expiry.alertLevel}`}>{alert.expiry.label}</span>
              <strong>{alert.institution_name}</strong>
              <span>{alert.route_name}</span>
              <span>{alert.expiry.daysRemaining} day(s) remaining</span>
            </div>
          ))}
        </div>
      </article>
    </section>
  );
}

createRoot(document.getElementById('root')).render(<App />);
