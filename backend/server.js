import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { createClient } from '@supabase/supabase-js';

const app = express();
const port = process.env.PORT || 5000;

if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
  console.warn('Supabase credentials are missing. Create backend/.env from .env.example.');
}

const supabase = createClient(
  process.env.SUPABASE_URL || 'https://example.supabase.co',
  process.env.SUPABASE_SERVICE_ROLE_KEY || 'missing-key',
  { auth: { persistSession: false } }
);

app.use(helmet());
app.use(cors({ origin: process.env.FRONTEND_ORIGIN || true }));
app.use(express.json());
app.use(morgan('dev'));

const CONTRACT_TABLE = 'school_college_transport_contract_m';

const requiredContractFields = [
  'institution_name',
  'institution_type',
  'contact_person',
  'contact_phone',
  'route_name',
  'pickup_area',
  'drop_area',
  'vehicle_type',
  'vehicle_count',
  'billing_cycle',
  'monthly_amount',
  'start_date',
  'renewal_date',
  'status'
];

function validateContract(payload) {
  const errors = {};
  for (const field of requiredContractFields) {
    if (payload[field] === undefined || payload[field] === null || payload[field] === '') {
      errors[field] = `${field.replaceAll('_', ' ')} is required`;
    }
  }

  if (payload.contact_phone && !/^[6-9]\d{9}$/.test(String(payload.contact_phone))) {
    errors.contact_phone = 'contact phone must be a valid 10 digit Indian mobile number';
  }
  if (Number(payload.vehicle_count) <= 0) {
    errors.vehicle_count = 'vehicle count must be greater than zero';
  }
  if (Number(payload.monthly_amount) <= 0) {
    errors.monthly_amount = 'monthly amount must be greater than zero';
  }
  if (payload.start_date && payload.renewal_date && new Date(payload.renewal_date) <= new Date(payload.start_date)) {
    errors.renewal_date = 'renewal date must be after start date';
  }

  return errors;
}

function normalizeContract(payload) {
  return {
    institution_name: payload.institution_name?.trim(),
    institution_type: payload.institution_type,
    contact_person: payload.contact_person?.trim(),
    contact_phone: payload.contact_phone?.trim(),
    route_name: payload.route_name?.trim(),
    pickup_area: payload.pickup_area?.trim(),
    drop_area: payload.drop_area?.trim(),
    vehicle_type: payload.vehicle_type,
    vehicle_count: Number(payload.vehicle_count),
    billing_cycle: payload.billing_cycle,
    monthly_amount: Number(payload.monthly_amount),
    start_date: payload.start_date,
    renewal_date: payload.renewal_date,
    status: payload.status,
    notes: payload.notes?.trim() || null
  };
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

app.get('/health', (req, res) => {
  res.json({ status: 'ok', project: 'school-&-college-transport-contract-management-system' });
});

app.post('/api/school_college_transport_contract_m', async (req, res) => {
  const errors = validateContract(req.body);
  if (Object.keys(errors).length) return res.status(400).json({ message: 'Validation failed', errors });

  const { data, error } = await supabase
    .from(CONTRACT_TABLE)
    .insert(normalizeContract(req.body))
    .select('*')
    .single();

  if (error) return res.status(500).json({ message: error.message });
  res.status(201).json(withExpiry(data));
});

app.get('/api/school_college_transport_contract_m', async (req, res) => {
  const page = Math.max(Number(req.query.page || 1), 1);
  const limit = Math.min(Math.max(Number(req.query.limit || 20), 1), 100);
  const from = (page - 1) * limit;
  const to = from + limit - 1;

  let query = supabase
    .from(CONTRACT_TABLE)
    .select('*', { count: 'exact' })
    .order('created_at', { ascending: false })
    .range(from, to);

  if (req.query.status && req.query.status !== 'All') query = query.eq('status', req.query.status);
  if (req.query.search) {
    query = query.or(`institution_name.ilike.%${req.query.search}%,billing_cycle.ilike.%${req.query.search}%,route_name.ilike.%${req.query.search}%`);
  }

  const { data, count, error } = await query;
  if (error) return res.status(500).json({ message: error.message });
  res.json({ records: data.map(withExpiry), page, limit, total: count || 0 });
});

app.get('/api/school_college_transport_contract_m/:id', async (req, res) => {
  const { data, error } = await supabase.from(CONTRACT_TABLE).select('*').eq('id', req.params.id).single();
  if (error) return res.status(404).json({ message: 'Contract not found' });
  res.json(withExpiry(data));
});

app.put('/api/school_college_transport_contract_m/:id', async (req, res) => {
  const errors = validateContract(req.body);
  if (Object.keys(errors).length) return res.status(400).json({ message: 'Validation failed', errors });

  const { data, error } = await supabase
    .from(CONTRACT_TABLE)
    .update(normalizeContract(req.body))
    .eq('id', req.params.id)
    .select('*')
    .single();

  if (error) return res.status(500).json({ message: error.message });
  res.json(withExpiry(data));
});

app.patch('/api/school_college_transport_contract_m/:id/status', async (req, res) => {
  const allowed = ['Active', 'Pending Renewal', 'Completed', 'Archived'];
  if (!allowed.includes(req.body.status)) return res.status(400).json({ message: 'Invalid status' });

  const { data, error } = await supabase
    .from(CONTRACT_TABLE)
    .update({ status: req.body.status })
    .eq('id', req.params.id)
    .select('*')
    .single();

  if (error) return res.status(500).json({ message: error.message });
  res.json(withExpiry(data));
});

app.get('/api/alerts', async (req, res) => {
  const { data, error } = await supabase.from(CONTRACT_TABLE).select('*').in('status', ['Active', 'Pending Renewal']);
  if (error) return res.status(500).json({ message: error.message });
  const alerts = data.map(withExpiry).filter((record) => ['expired', 'critical', 'warning'].includes(record.expiry.alertLevel));
  res.json({ alerts, total: alerts.length });
});

app.get('/api/payments', async (req, res) => {
  const { data, error } = await supabase
    .from('payments')
    .select('*, contract:school_college_transport_contract_m(institution_name, route_name)')
    .order('due_date', { ascending: true });

  if (error) return res.status(500).json({ message: error.message });
  res.json(data);
});

app.post('/api/payments', async (req, res) => {
  const required = ['contract_id', 'billing_cycle', 'amount', 'due_date', 'payment_status'];
  const missing = required.filter((field) => !req.body[field]);
  if (missing.length) return res.status(400).json({ message: `Missing fields: ${missing.join(', ')}` });

  const { data, error } = await supabase.from('payments').insert({
    contract_id: req.body.contract_id,
    billing_cycle: req.body.billing_cycle,
    amount: Number(req.body.amount),
    due_date: req.body.due_date,
    paid_date: req.body.paid_date || null,
    payment_status: req.body.payment_status,
    notes: req.body.notes || null
  }).select('*').single();

  if (error) return res.status(500).json({ message: error.message });
  res.status(201).json(data);
});

app.patch('/api/payments/:id/status', async (req, res) => {
  const allowed = ['Due', 'Paid', 'Overdue'];
  if (!allowed.includes(req.body.payment_status)) return res.status(400).json({ message: 'Invalid payment status' });

  const { data, error } = await supabase
    .from('payments')
    .update({ payment_status: req.body.payment_status, paid_date: req.body.paid_date || null })
    .eq('id', req.params.id)
    .select('*')
    .single();

  if (error) return res.status(500).json({ message: error.message });
  res.json(data);
});

app.get('/api/reports/summary', async (req, res) => {
  const [{ data: contracts, error: contractError }, { data: payments, error: paymentError }] = await Promise.all([
    supabase.from(CONTRACT_TABLE).select('*'),
    supabase.from('payments').select('*')
  ]);

  if (contractError || paymentError) {
    return res.status(500).json({ message: contractError?.message || paymentError?.message });
  }

  const records = contracts.map(withExpiry);
  const totalMonthlyRevenue = records
    .filter((record) => ['Active', 'Pending Renewal'].includes(record.status))
    .reduce((sum, record) => sum + Number(record.monthly_amount || 0), 0);

  const statusDistribution = records.reduce((map, record) => {
    map[record.status] = (map[record.status] || 0) + 1;
    return map;
  }, {});

  const alertDistribution = records.reduce((map, record) => {
    map[record.expiry.alertLevel] = (map[record.expiry.alertLevel] || 0) + 1;
    return map;
  }, {});

  const paymentSummary = payments.reduce((map, payment) => {
    map[payment.payment_status] = (map[payment.payment_status] || 0) + Number(payment.amount || 0);
    return map;
  }, {});

  res.json({
    totalContracts: records.length,
    activeContracts: records.filter((record) => record.status === 'Active').length,
    totalMonthlyRevenue,
    renewalAlerts: records.filter((record) => ['expired', 'critical', 'warning'].includes(record.expiry.alertLevel)).length,
    statusDistribution: Object.entries(statusDistribution).map(([name, value]) => ({ name, value })),
    alertDistribution: Object.entries(alertDistribution).map(([name, value]) => ({ name, value })),
    paymentSummary: Object.entries(paymentSummary).map(([name, value]) => ({ name, value }))
  });
});

app.use((req, res) => res.status(404).json({ message: 'Route not found' }));

app.listen(port, () => {
  console.log(`Manivtha transport contract API running on port ${port}`);
});

