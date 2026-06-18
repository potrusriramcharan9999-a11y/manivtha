insert into public.school_college_transport_contract_m
(institution_name, institution_type, contact_person, contact_phone, route_name, pickup_area, drop_area, vehicle_type, vehicle_count, billing_cycle, monthly_amount, start_date, renewal_date, status, notes)
values
('Sri Vidya High School', 'School', 'Ramesh Kumar', '9876543210', 'Miyapur Morning Route', 'Miyapur', 'Kukatpally', 'Bus', 2, 'Monthly', 85000, current_date - interval '120 days', current_date + interval '6 days', 'Pending Renewal', 'Renewal discussion required this week.'),
('Narayana Junior College', 'College', 'Anitha Rao', '9123456780', 'Gachibowli Campus Route', 'Gachibowli', 'Madhapur', 'Tempo Traveller', 3, 'Quarterly', 125000, current_date - interval '210 days', current_date + interval '24 days', 'Active', 'Quarterly invoice cycle.'),
('Green Valley School', 'School', 'Mohammed Sameer', '9988776655', 'Airport Road Route', 'Shamshabad', 'Mehdipatnam', 'SUV', 4, 'Monthly', 98000, current_date - interval '330 days', current_date - interval '4 days', 'Pending Renewal', 'Contract already expired, priority follow-up.'),
('City Degree College', 'College', 'Kavitha Menon', '9090909090', 'Secunderabad Route', 'Secunderabad', 'Himayatnagar', 'Bus', 1, 'Half-Yearly', 76000, current_date - interval '60 days', current_date + interval '78 days', 'Active', 'Stable active contract.')
on conflict do nothing;

insert into public.payments
(contract_id, billing_cycle, amount, due_date, paid_date, payment_status, notes)
select id, billing_cycle, monthly_amount, current_date + interval '5 days', null, 'Due', 'Upcoming invoice'
from public.school_college_transport_contract_m
where institution_name in ('Sri Vidya High School', 'Narayana Junior College')
on conflict do nothing;

insert into public.payments
(contract_id, billing_cycle, amount, due_date, paid_date, payment_status, notes)
select id, billing_cycle, monthly_amount, current_date - interval '12 days', null, 'Overdue', 'Payment reminder needed'
from public.school_college_transport_contract_m
where institution_name = 'Green Valley School'
on conflict do nothing;

