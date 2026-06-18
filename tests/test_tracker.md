# Manual Test Tracker

| ID | Module | Scenario | Expected Result | Status |
| --- | --- | --- | --- | --- |
| TC-01 | Health | Open GET `/health` | Returns status ok and project name | Pending |
| TC-02 | Entry Form | Submit valid contract | Record saved in Supabase and shown on dashboard | Pending |
| TC-03 | Entry Form | Submit without renewal date | Specific validation error appears | Pending |
| TC-04 | Entry Form | Renewal date before start date | Form/API rejects request | Pending |
| TC-05 | Dashboard | Search by billing cycle | Matching records shown | Pending |
| TC-06 | Dashboard | Filter Active status | Only active records shown | Pending |
| TC-07 | Detail API | GET by valid ID | Full record returned | Pending |
| TC-08 | Detail API | GET by invalid ID | 404 response returned | Pending |
| TC-09 | Expiry Engine | Renewal in 6 days | Alert level is critical | Pending |
| TC-10 | Expiry Engine | Renewal in 24 days | Alert level is warning | Pending |
| TC-11 | Expiry Engine | Renewal date passed | Alert level is expired | Pending |
| TC-12 | Payments | Mark Due as Paid | Payment status updates with paid date | Pending |
| TC-13 | Reports | Load summary | Charts show status and payment data | Pending |
| TC-14 | Mobile UI | Open at 375px width | Layout remains usable | Pending |
| TC-15 | Integration | Create, edit, archive contract | Full flow works end to end | Pending |

