# API Specification

## Health

`GET /health`

Response:

```json
{
  "status": "ok",
  "project": "school-&-college-transport-contract-management-system"
}
```

## Contracts

`POST /api/school_college_transport_contract_m`

Required request fields:

- `institution_name`
- `institution_type`
- `contact_person`
- `contact_phone`
- `route_name`
- `pickup_area`
- `drop_area`
- `vehicle_type`
- `vehicle_count`
- `billing_cycle`
- `monthly_amount`
- `start_date`
- `renewal_date`
- `status`
- `notes`

`GET /api/school_college_transport_contract_m?status=Active&search=Monthly&page=1&limit=20`

Returns records sorted by `created_at DESC`, with pagination metadata.

`GET /api/school_college_transport_contract_m/:id`

Returns one complete contract record with calculated expiry status.

`PUT /api/school_college_transport_contract_m/:id`

Updates a complete contract record.

`PATCH /api/school_college_transport_contract_m/:id/status`

Allowed statuses:

- `Active`
- `Pending Renewal`
- `Completed`
- `Archived`

## Expiry Tracking and Alert Trigger Engine

`GET /api/alerts`

Business rules:

- Renewal date before today: `expired`
- Renewal date within 7 days: `critical`
- Renewal date within 30 days: `warning`
- Renewal date after 30 days: `healthy`
- Completed and Archived contracts do not trigger active renewal alerts

## Payments

`GET /api/payments`

`POST /api/payments`

Required fields:

- `contract_id`
- `billing_cycle`
- `amount`
- `due_date`
- `payment_status`

`PATCH /api/payments/:id/status`

Allowed payment statuses:

- `Due`
- `Paid`
- `Overdue`

## Reports

`GET /api/reports/summary`

Returns:

- total contracts
- active contracts
- total monthly revenue
- renewal alert count
- status distribution
- alert distribution
- payment summary

