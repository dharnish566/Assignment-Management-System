# Joineazy demo data

The reusable demo seed creates a complete, interconnected dataset without truncating or deleting existing rows. It uses deterministic UUIDs in a separate range and identifies accounts by the `@joineazy.test` email domain.

## Configure and run

Set a development-only shared password in `backend/.env`:

```dotenv
NODE_ENV=development
DEMO_SEED_PASSWORD=choose-a-local-password
# Optional: a working test link. Without this, assignments use clearly labelled OneDrive demo placeholders.
TEST_ONEDRIVE_URL=https://onedrive.live.com/your-working-test-link
```

Then run:

```powershell
npm run db:migrate --workspace backend
npm run db:seed:demo --workspace backend
npm run db:verify:demo --workspace backend
```

`db:seed:demo` refuses to run when `NODE_ENV=production`, requires `DEMO_SEED_PASSWORD`, uses a transaction, parameterized SQL, bcrypt, and `ON CONFLICT` handling. It preserves unrelated users and application records. Re-running it is safe; existing demo account password hashes are not overwritten.

The API smoke checks in `db:verify:demo` expect the backend to be running at `http://localhost:4000`. Set `RUN_DEMO_API_VERIFY=false` when only database verification is desired.

## Accounts

All accounts use the configured `DEMO_SEED_PASSWORD`.

| Role | Name | Email | Student ID |
|---|---|---|---|
| ADMIN | Dr. Meena Kumar | meena@joineazy.test | — |
| ADMIN | Dr. Rajesh Sharma | rajesh@joineazy.test | — |
| STUDENT | Arun Kumar | arun@joineazy.test | STU001 |
| STUDENT | Priya S | priya@joineazy.test | STU002 |
| STUDENT | Kavin Raj | kavin@joineazy.test | STU003 |
| STUDENT | Rahul M | rahul@joineazy.test | STU004 |
| STUDENT | Divya R | divya@joineazy.test | STU005 |
| STUDENT | Sanjay K | sanjay@joineazy.test | STU006 |
| STUDENT | Nisha P | nisha@joineazy.test | STU007 |
| STUDENT | Harish S | harish@joineazy.test | STU008 |
| STUDENT | Anjali M | anjali@joineazy.test | STU009 |
| STUDENT | Vignesh R | vignesh@joineazy.test | STU010 |
| STUDENT | Keerthana S | keerthana@joineazy.test | STU011 |
| STUDENT | Naveen P | naveen@joineazy.test | STU012 |

## Groups and invitation history

- Code Titans: Arun Kumar (leader), Priya S, Kavin Raj.
- Tech Innovators: Rahul M (leader), Divya R, Sanjay K.
- Data Wizards: Nisha P (leader), Harish S, Anjali M.
- Cloud Masters: Vignesh R (leader), Keerthana S, Naveen P.

Each group has three active members. The seed also creates eight historical accepted invitations for non-leaders and four historical declined invitations. It does not create pending invitations for students who already belong to an active group.

## Assignment scenarios

Due times are Asia/Kolkata local time. `PUBLISHED` and `CLOSED` assignments receive immutable target snapshots; drafts deliberately receive no targets.

| ID | Assignment | Owner | Audience | Due | Status | Completion scenario |
|---|---|---|---|---|---|---|
| A01 | HTML Portfolio Website | Meena | All students | 2026-11-18 23:59 | PUBLISHED | 3 individual |
| A02 | Library Management System | Rajesh | G1, G2 | 2026-11-19 23:59 | PUBLISHED | 2 group submissions, 6 acknowledgments |
| A03 | React Task Manager | Meena | G3 | 2026-11-27 23:59 | PUBLISHED | 0 of 1 group submissions, 0 of 3 acknowledgments |
| A04 | JavaScript Fundamentals | Rajesh | All students | 2026-11-29 23:59 | PUBLISHED | 12 individual |
| A05 | PostgreSQL Schema Design | Meena | G4 | 2026-11-17 23:59 | PUBLISHED | 0 of 1 group submissions, 0 of 3 acknowledgments |
| A06 | REST API Development | Rajesh | G1, G3 | 2026-12-02 23:59 | PUBLISHED | 1 of 2 group submissions, 2 of 6 acknowledgments |
| A07 | Responsive Landing Page | Meena | All students | 2026-12-04 23:59 | PUBLISHED | 5 individual |
| A08 | Authentication System | Rajesh | G2 | 2026-11-20 23:59 | PUBLISHED | 1 of 1 late group submission, 2 of 3 acknowledgments |
| A09 | Docker Deployment | Meena | G1, G2, G4 | 2026-12-06 23:59 | PUBLISHED | 2 of 3 group submissions, 5 of 9 acknowledgments |
| A10 | Git and GitHub Workflow | Rajesh | All students | 2026-12-08 23:59 | DRAFT | No targets |
| A11 | Data Visualization | Meena | G2, G3 | 2026-11-16 23:59 | PUBLISHED | 0 of 2 group submissions, 0 of 6 acknowledgments |
| A12 | SQL Query Practice | Rajesh | All students | 2026-11-15 23:59 | PUBLISHED | 12 individual, mixed on-time/late |
| A13 | AWS S3 Integration | Meena | G4 | 2026-12-10 23:59 | PUBLISHED | 1 of 1 group submission, 3 of 3 acknowledgments |
| A14 | Node.js Middleware | Rajesh | All students | 2026-12-12 23:59 | PUBLISHED | 0 individual |
| A15 | JWT Authentication | Meena | G1 | 2026-11-19 23:59 | PUBLISHED | 1 of 1 group submission, 3 of 3 acknowledgments |
| A16 | Cloud Architecture Design | Rajesh | All students | 2026-12-15 23:59 | DRAFT | No targets |
| A17 | API Security Testing | Meena | G2, G4 | 2026-11-14 23:59 | CLOSED | 1 of 2 late group submissions, 2 of 6 acknowledgments |
| A18 | Python Programming | Rajesh | All students | 2026-11-13 23:59 | CLOSED | 8 individual, mixed on-time/late |
| A19 | Full Stack Mini Project | Meena | G1, G2, G3, G4 | 2026-12-18 23:59 | PUBLISHED | 3 of 4 group submissions, 9 of 12 acknowledgments |
| A20 | Final Project Documentation | Rajesh | All students | 2026-12-20 23:59 | PUBLISHED | 2 individual |

The resulting demo dataset contains 16 published, 2 draft, and 2 closed assignments; 104 assignment targets; 144 target-student snapshot rows; 74 individual confirmation rows; and 12 group-submission rows.

The requested brief also says “54 confirmed targets.” That total conflicts with the detailed scenarios: 74 individual confirmations plus 12 group submissions produce 86 completed target declarations. The seed preserves every per-assignment scenario, and verification reports this discrepancy rather than dropping valid completion records.

## Verification and portal checks

`db:verify:demo` checks account and group cardinality, status distribution, target and snapshot totals, per-assignment summaries, duplicate membership/confirmation invariants, foreign-key reachability, and agreement between direct SQL analytics and the backend analytics repository. With the API running, it also logs in as a student and professor and checks group membership, assignment visibility, progress, drafts, and nonzero analytics.

Demo rows are identifiable by the exact emails, group names, assignment titles, and deterministic UUID range used by the seed. They are local test data only; the OneDrive values are placeholders unless `TEST_ONEDRIVE_URL` is explicitly configured with a real development link. No upload is claimed or verified by this dataset.
