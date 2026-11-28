# Joineazy — Student, Group & Assignment Management System

> A role-based academic workspace for course management, group collaboration, assignment publishing, external file submission, and progress tracking.

**Tech stack:** React · Vite · Tailwind CSS · Node.js · Express.js · PostgreSQL · JWT

> **Implementation note:** This README describes the Task 2 design and intended workflows. Confirm the features, API routes, npm scripts, and deployment links against the actual repository before submitting. Screenshots must be captured from the running application.

## Contents

- [Overview](#overview)
- [Features](#features)
- [Task 2 requirements](#task-2-requirements)
- [UI/UX design decisions](#uiux-design-decisions)
- [Architecture](#architecture)
- [Component structure](#component-structure)
- [Database design](#database-design)
- [Authentication and submission rules](#authentication-and-submission-rules)
- [Local setup](#local-setup)
- [API reference](#api-reference)
- [Screenshots](#screenshots)
- [Testing](#testing)
- [Deployment](#deployment)
- [Demo accounts](#demo-accounts)
- [Engineering decisions and limitations](#engineering-decisions-and-limitations)

## Overview

Joineazy helps **students** access enrolled courses, view assignments, collaborate in groups, and acknowledge submissions. **Professors** manage courses, create individual or group assignments, and track completion and pending work.

The application combines a **React frontend**, **Express REST API**, and **PostgreSQL relational database**. Assignment files are uploaded through professor-provided **Dropbox File Request** or **OneDrive** links, while Joineazy stores assignment metadata and acknowledgment records.

### Objectives

- Streamline course and assignment access for students.
- Simplify assignment publishing and monitoring for professors.
- Support individual and group submissions with correct permissions.
- Show accurate completion status and progress across courses.
- Provide a responsive, accessible interface with clear feedback.

## Features

### Student portal

- JWT-based login and student registration.
- Dashboard of enrolled courses and course-specific assignments.
- Group membership, invitations, and leader information.
- Individual and group assignment details.
- Dropbox/OneDrive external submission links.
- Two-step acknowledgment for permitted students.
- Course-wise and overall progress indicators.

### Professor portal

- Role-protected login and courses taught.
- Course-level student counts and submission summaries.
- Create, edit, view, draft, and publish assignments.
- Target individual students or eligible groups.
- Configure external upload destinations.
- View submission status and filter by course, assignment, and status.
- Track acknowledgment timestamps and pending work.

## Task 2 requirements

| Module | Enhancement |
| --- | --- |
| **1.1 Authentication** | Validation, loading indicators, errors, JWT and role-based redirects |
| **1.2 Dashboards** | Student enrolled-course cards; professor teaching courses, student counts and analytics |
| **1.3 Assignment page** | Details, deadline, Individual/Group type, acknowledgment status and leader-only group confirmation |
| **1.4 Progress** | Progress bars, badges, checkmarks and subtle completion feedback |
| **2.1 Database** | Course, enrollment, professor, group, assignment and submission entities |
| **2.2 Relationships** | Foreign keys, eligibility, memberships and acknowledgment tracking |
| **3.1 Authentication API** | JWT protection, role-aware responses and authorization |
| **3.2 Professor flow** | Assignment CRUD, tracking, progress and status filters |
| **3.3 Student flow** | Individual acknowledgment and group-leader acknowledgment shared across members |

> Check each module against the deployed code before treating it as completed.

## UI/UX design decisions

The Task 2 interface follows a **minimal, professional academic SaaS design**. Decisions prioritize usability over decoration.

| Decision | Reason |
| --- | --- |
| **Inter font with clear hierarchy** | Improves readability on dense dashboards and forms |
| **Blue `#2563EB` primary actions** | Makes important actions easy to identify |
| **Off-white `#F8FAFC` canvas and white cards** | Separates content without visual clutter |
| **Dark `#111827` sidebar** | Creates consistent navigation and role context |
| **Responsive course-card grids** | Works on desktop, tablet, and mobile |
| **Inline validation and loading states** | Helps users understand authentication errors and pending requests |
| **Status badges and progress bars** | Makes pending and completed submissions immediately recognizable |
| **Subtle animations and focus states** | Provides feedback without distracting from tasks |
| **Consistent reusable components** | Maintains visual and behavioral consistency across both portals |

**Accessibility:** Use associated form labels, semantic elements, keyboard navigation, visible focus indicators, sufficient contrast, accessible dialogs and `prefers-reduced-motion` support.

**Visual restrictions:** No gradients, glassmorphism, decorative SVG illustrations, excessive shadows or fake statistics.

## Architecture

```mermaid
flowchart LR
    U[Student / Professor Browser] --> F[React + Vite + Tailwind UI]
    F -->|HTTPS / REST + JWT| B[Node.js + Express API]
    B --> A[Authentication and Role Middleware]
    A --> S[Course / Group / Assignment Services]
    S --> P[(PostgreSQL)]
    U -->|File upload via external request| D[Dropbox / OneDrive]
    B -->|Submission links and acknowledgment state| F
```

### Typical request flow

1. A user signs in through the React interface.
2. Express validates credentials and returns authentication information.
3. The frontend uses JWT-authenticated requests for permitted operations.
4. Backend middleware enforces role and resource ownership.
5. Services query or update PostgreSQL.
6. The API returns the current state for dashboards, assignments, and progress.

## Component structure

The following is a recommended logical organization; exact file paths may differ in the repository.

```text
joineazy/
├── frontend/
│   └── src/
│       ├── components/        # Forms, buttons, cards, badges, dialogs
│       ├── layouts/           # Student and professor layouts
│       ├── pages/
│       │   ├── auth/          # Login and registration
│       │   ├── student/       # Courses, assignments, group, progress
│       │   └── professor/     # Courses, assignment management, tracking
│       ├── services/          # Authenticated API client
│       ├── context/           # Authentication/shared state, if used
│       └── routes/            # Navigation and protected routes
├── backend/
│   ├── src/
│   │   ├── routes/
│   │   ├── controllers/
│   │   ├── services/
│   │   ├── middleware/
│   │   └── db/
│   └── migrations/           # If configured
├── docs/
│   └── screenshots/
└── README.md
```

```mermaid
flowchart TD
    R[React Router] --> L[Public Auth Layout]
    R --> SL[Protected Student Layout]
    R --> PL[Protected Professor Layout]
    L --> LF[Login / Registration Forms]
    SL --> SC[Student Courses / Assignments / Progress]
    PL --> PC[Professor Courses / Assignment Tracker]
    SC --> C[Shared UI Components]
    PC --> C
    LF --> API[API Client]
    SC --> API
    PC --> API
    API --> E[Express Backend]
```

## Database design

Because the project uses **PostgreSQL**, Task 2's requested "collections" are modeled as relational **tables and foreign keys**.

```mermaid
erDiagram
    USERS ||--o{ COURSE_ENROLLMENTS : enrolls
    COURSES ||--o{ COURSE_ENROLLMENTS : contains
    USERS ||--o{ COURSE_PROFESSORS : teaches
    COURSES ||--o{ COURSE_PROFESSORS : has
    COURSES ||--o{ ASSIGNMENTS : includes
    USERS ||--o{ GROUP_MEMBERS : joins
    GROUPS ||--o{ GROUP_MEMBERS : contains
    ASSIGNMENTS ||--o{ ASSIGNMENT_TARGETS : targets
    GROUPS o|--o{ ASSIGNMENT_TARGETS : group_target
    USERS o|--o{ ASSIGNMENT_TARGETS : individual_target
    ASSIGNMENT_TARGETS ||--o{ TARGET_STUDENTS : eligible_students
    USERS ||--o{ TARGET_STUDENTS : eligible_for
    ASSIGNMENT_TARGETS ||--o| GROUP_SUBMISSIONS : group_acknowledgment
    TARGET_STUDENTS ||--o| SUBMISSION_CONFIRMATIONS : individual_acknowledgment

    USERS {
        uuid id PK
        string email
        string role
    }
    COURSES {
        uuid id PK
        string course_code
        string title
    }
    COURSE_ENROLLMENTS {
        uuid course_id FK
        uuid student_id FK
    }
    COURSE_PROFESSORS {
        uuid course_id FK
        uuid professor_id FK
    }
    GROUPS {
        uuid id PK
        uuid leader_id FK
    }
    GROUP_MEMBERS {
        uuid group_id FK
        uuid student_id FK
    }
    ASSIGNMENTS {
        uuid id PK
        uuid course_id FK
        uuid professor_id FK
        string submission_type
    }
    ASSIGNMENT_TARGETS {
        uuid id PK
        uuid assignment_id FK
        uuid group_id FK
        uuid student_id FK
    }
    TARGET_STUDENTS {
        uuid id PK
        uuid target_id FK
        uuid student_id FK
    }
    GROUP_SUBMISSIONS {
        uuid id PK
        uuid target_id FK
        uuid submitted_by FK
        timestamp submitted_at
    }
    SUBMISSION_CONFIRMATIONS {
        uuid id PK
        uuid target_student_id FK
        timestamp confirmed_at
    }
```

**Key relationships:**

- Students enroll in courses through `course_enrollments`.
- Professors teach courses through `course_professors`.
- Assignments belong to courses and target eligible individuals or groups.
- Groups have members and a designated leader.
- Individual acknowledgments are tracked per eligible student.
- A group acknowledgment is recorded **once for the group assignment target**, then displayed to all eligible group members.

> This diagram represents the Task 2 target data model. Check table names, IDs, optional fields and constraints against actual SQL migrations before submission.

## Authentication and submission rules

### Authentication

- JWT is used for authenticated API access.
- Backend middleware validates the user's role and resource access.
- Student registration must not permit self-assigned professor/admin privileges.
- Students access enrolled courses and eligible assignments.
- Professors manage only courses and assignments they are authorized to teach.

### Individual assignments

An eligible student uploads files through the external link, returns to Joineazy, and completes the two-step acknowledgment. The backend stores the confirmation and timestamp.

### Group assignments

1. Eligible group members can view the assignment and its status.
2. **Only the authorized group leader** can acknowledge submission.
3. The leader completes the two-step confirmation.
4. Backend authorization is checked before recording the group acknowledgment.
5. A single group submission state is shown to all eligible members.
6. Professor tracking counts the group once, not each member as a separate submission.

```mermaid
flowchart TD
    A[Open Assignment] --> B[Open external upload link]
    B --> C[Upload file in Dropbox / OneDrive]
    C --> D[Return to Joineazy]
    D --> E{Submission type}
    E -->|Individual| F[Eligible student confirms in two steps]
    E -->|Group| G{Authorized group leader?}
    G -->|Yes| H[Leader confirms in two steps]
    G -->|No| I[View group status only]
    F --> J[(Individual confirmation)]
    H --> K[(Single group acknowledgment)]
    J --> L[Student progress and professor tracker update]
    K --> L
```

**Important:** An external Dropbox/OneDrive upload is **not automatically verified** merely because a link was opened or the student returned to Joineazy. Unless a real provider-side verification integration exists, completion means **student-acknowledged** or **group-leader-acknowledged**.

## Local setup

### Prerequisites

- Node.js and npm (versions compatible with the repository)
- PostgreSQL and pgAdmin or `psql`
- Git
- A valid local environment configuration

### 1. Clone the project

```bash
git clone <YOUR_GITHUB_REPOSITORY_URL>
cd <YOUR_REPOSITORY_FOLDER>
```

### 2. Create the PostgreSQL database

Create a database named `joineazy_db` using pgAdmin or SQL:

```sql
CREATE DATABASE joineazy_db;
```

### 3. Configure the backend

Create `backend/.env` with the variables your application actually reads. For example:

```dotenv
PORT=5000
DATABASE_URL=postgresql://postgres:YOUR_LOCAL_PASSWORD@localhost:5432/joineazy_db
JWT_SECRET=REPLACE_WITH_A_LONG_RANDOM_LOCAL_SECRET
FRONTEND_URL=http://localhost:5173
```

Do not commit `.env` files or real secrets.

Install backend packages:

```bash
cd backend
npm install
```

Run the repository's actual database migrations and demo seed scripts if they exist. Check `backend/package.json` before using any command such as `npm run db:migrate` or `npm run db:seed:demo`.

Start the backend:

```bash
npm run dev
```

### 4. Configure and start the frontend

Open a second terminal:

```bash
cd frontend
npm install
```

Create `frontend/.env` if required by the API client:

```dotenv
VITE_API_BASE_URL=http://localhost:5000/api
```

Check the actual frontend environment variable name in source code. Then run:

```bash
npm run dev
```

Open the local URL printed by Vite (often `http://localhost:5173`).

### 5. Verify the database

```sql
SELECT current_database(), current_user;

SELECT table_name
FROM information_schema.tables
WHERE table_schema = 'public'
ORDER BY table_name;
```

After course migrations are applied, verify course and enrollment data as well. If dashboard data is empty, check the backend's database connection, seed records, and course eligibility filters.

## API reference

The following lists **expected endpoint capabilities**, not guaranteed exact paths. Replace with the verified Express routes before final submission.

| Method | Example route | Purpose | Access |
| --- | --- | --- | --- |
| POST | `/api/auth/register` | Register student | Public |
| POST | `/api/auth/login` | Authenticate and return JWT/user | Public |
| GET | `/api/auth/me` | Get current user | Authenticated |
| GET | `/api/student/courses` | Enrolled courses | Student |
| GET | `/api/student/courses/:id` | Course assignments | Enrolled student |
| GET | `/api/admin/courses` | Courses taught | Professor |
| GET | `/api/admin/courses/:id` | Course detail and counts | Authorized professor |
| GET | `/api/assignments/:id` | Assignment details | Eligible user |
| POST | `/api/assignments` | Create assignment | Professor |
| PATCH | `/api/assignments/:id` | Edit assignment | Authorized professor |
| GET | `/api/student/progress` | Student progress | Student |
| GET | `/api/admin/assignments/:id/submissions` | Submission tracker | Authorized professor |

Confirm the actual acknowledgment and group API paths using the Express route files. Document request bodies, responses, and errors from the implementation rather than inventing an endpoint contract.

## Screenshots

Screenshots are required evidence of the Task 2 UI/UX workflow. Save **real application screenshots** in `docs/screenshots/` using these filenames:

```text
docs/
└── screenshots/
    ├── login.png
    ├── register.png
    ├── student-dashboard.png
    ├── professor-dashboard.png
    ├── course-assignments.png
    ├── assignment-details.png
    ├── group-confirmation.png
    ├── student-progress.png
    └── professor-tracker.png
```

### Login page

<!-- Uncomment after adding docs/screenshots/login.png -->
<!-- ![Login page](docs/screenshots/login-page.png) -->

### Student registration

<!-- ![Student registration](docs/screenshots/signup-page.png) -->

### Student dashboard — enrolled courses

<!-- ![Student dashboard](docs/screenshots/student-dashboard.png) -->

### Professor dashboard — teaching courses and analytics

<!-- ![Professor dashboard](docs/screenshots/professor-dashboard-page.png) -->

### Course assignments

<!-- ![Course assignments](docs/screenshots/courses-page.png) -->

### Assignment details

<!-- ![Assignment details](docs/screenshots/professor-dashboard-page.png) -->

### Group leader confirmation

<!-- ![Group confirmation](docs/screenshots/group-assign.png) -->

### Student progress

<!-- ![Student progress](docs/screenshots/dropbox-connection-page.png) -->

### Professor submission tracker

<!-- ![Professor tracker](docs/screenshots/submission-tracker.png) -->

**How to enable a screenshot:** After saving the image at its listed path, change:

```markdown
<!-- ![Student Dashboard](docs/screenshots/student-dashboard.png) -->
```

to:

```markdown
![Student Dashboard](docs/screenshots/student-dashboard.png)
```

GitHub will display the screenshot automatically. You can also embed a short, genuinely recorded UI-flow GIF using `![Assignment flow](docs/screenshots/assignment-flow.gif)`.

## Testing

Recommended acceptance checks:

- [ ] Student and professor login and correct role redirects.
- [ ] Registration validation, loading states and error messages.
- [ ] Unauthorized role access is blocked by backend middleware.
- [ ] Student dashboard lists enrolled courses only.
- [ ] Course cards open the correct assignment list.
- [ ] Professor dashboard lists assigned teaching courses with accurate counts.
- [ ] Professor can create, edit, publish and inspect assignments.
- [ ] Student sees correct assignment type, deadline and upload URL.
- [ ] Individual acknowledgment persists after refresh.
- [ ] Non-leader cannot acknowledge a group assignment.
- [ ] Group leader acknowledgment appears for all eligible members.
- [ ] Group completion is not counted multiple times.
- [ ] Progress bars and status badges use actual stored data.
- [ ] Login, dashboard and assignment pages work on mobile.
- [ ] Frontend build and available tests pass.

Do not check off a test until it has actually passed.

## Deployment

A typical architecture is:

- **Frontend:** Vercel or Netlify.
- **Backend:** Node.js-compatible hosting.
- **Database:** Managed PostgreSQL.
- **External uploads:** Dropbox / OneDrive File Requests.

Verify production environment variables, PostgreSQL SSL requirements, CORS, JWT secrets and client-side route refresh support before deployment. A deployed backend cannot access a database hosted on a developer's computer using `localhost`.

**Project links — replace before submission:**

- **GitHub repository:** `https://github.com/dharnish566/Assignment-Management-System/`
- **Live application:** `https://collabhub-mu.vercel.app/`
- **Demo video (optional):** `https://www.loom.com/share/c90e38e76fdf4ba1bafc1b6af51b3d11`

## Demo accounts

> For a development or isolated demonstration environment only. Do not use these credentials with real student data.

| Role | Email | Password |
| --- | --- | --- |
| Professor | `rajesh@joineazy.test` | `change-me-demo-seed` |
| Student | `kavin@joineazy.test` | `change-me-demo-seed` |

The accounts must be created by the project's demo seed before login. Group leader testing may require a separate seeded leader account.

### Suggested demo walkthrough

1. Sign in as Professor and open a teaching course.
2. Create or view a group assignment and show its Dropbox/OneDrive submission destination.
3. Open the submission tracker and pending status.
4. Sign in as an eligible group member to show their read-only acknowledgment state.
5. Sign in as the authorized group leader, complete an external sample upload, and acknowledge in two steps.
6. Verify the shared group status and updated professor tracking.
7. Demonstrate an individual assignment and course progress.
8. Show the mobile layout of login, dashboard and assignment details.

## Engineering decisions and limitations

- **PostgreSQL relational model:** Maintains referential integrity across courses, groups, assignments and submissions.
- **Modular React/Express architecture:** Separates interface, API validation, business logic and persistence.
- **Server-side authorization:** Role and eligibility restrictions are enforced beyond frontend controls.
- **Leader-only group acknowledgment:** Prevents conflicting group submission states.
- **External file uploads:** Avoids storing potentially large assignment files in the application database.
- **Acknowledgment is not provider verification:** Without authenticated Dropbox/OneDrive integration, uploads are not independently verified.
- **Course-aware data model:** Enables scalable dashboards and clear academic context.
- **Responsive UI:** Supports students and professors on desktop and mobile.

> **Before final submission:** Verify actual functionality, replace all `<...>` placeholders, check the API examples and npm scripts, and add genuine screenshots from your running application.
