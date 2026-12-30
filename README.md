# HireMatch — Job Portal & Applicant Tracking

HireMatch is a MERN-based job portal connecting candidates and recruiters. Its key feature, the **Skill Match Ring**, shows candidates their skill-match percentage and missing skills, while helping recruiters rank applicants by compatibility.

##  Features

- **Authentication:** JWT-based login and role-based access (Candidate / Recruiter).
- **Candidate Profiles:** Manage skills and experience.
- **Resume Uploads:** Candidates can upload, replace, download, and remove a private PDF, DOC, or DOCX resume (up to 5 MB).
- **Smart Job Search:** Filter by title, location, work mode, experience, CTC, and skills, with pagination.
- **Skill Match Ring:** View match scores and skill gaps.
- **Job Management:** Recruiters can post, edit, close, reopen, and archive jobs, with ownership checks. Archiving hides a job while preserving applicant records.
- **Applications:** Apply for jobs, prevent duplicate applications, and track application status.
- **In-app notifications:** Get bell alerts for jobs matching your profile skills, new applications, and application-stage updates. No email notifications are sent.
- **Recruiter Dashboard:** View and rank applicants by skill-match score.
- **Recruiter Account Settings:** Update recruiter details or delete the account. Deleting closes open jobs while preserving job and application history.
- **Applicant management:** Filter/search and sort candidates, track stage totals, and add private recruiter notes.
- **Interview coordination:** Recruiters can schedule or update online or in-person interviews with duration, a meeting link or address, and instructions. Scheduled interviews close automatically after their duration ends and cannot be rescheduled. Candidates see the details in My Applications, can download a calendar event with a 30-minute reminder, and can report scheduling conflicts with an optional preferred time. Recruiters can mark concerns as addressed.
- **Stage Management:** Server-side validation of application stage transitions.

##  Tech Stack

**MongoDB · Express.js · React · Node.js · JWT · Vite**

##  Getting Started

**Prerequisites:** Node.js 18+ and MongoDB (local or Atlas).

### 1. Backend

```bash
cd server
npm install
```

Configure `server/.env` with your MongoDB connection string (`MONGO_URI`) and required secrets.
Add your Cloudinary credentials to `server/.env` for resume uploads:

```env
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

Keep the API secret on the server; do not put it in the client or commit it to GitHub.

```bash
npm run seed
npm run dev
```

API: `http://localhost:4000`

### 2. Frontend

In a new terminal:

```bash
cd client
npm install
npm run dev
```

Frontend: `http://localhost:5173`

##  Demo Accounts

Both accounts use password `demo1234`.

| Role | Email |
|---|---|
| Candidate | `candidate@demo.com` |
| Recruiter | `recruiter@demo.com` |

Run the seed script before using these accounts.

##  API Overview

| Method | Endpoint | Access |
|---|---|---|
| POST | `/api/auth/register` | Public |
| POST | `/api/auth/login` | Public |
| GET | `/api/auth/me` | Authenticated user |
| PUT / DELETE | `/api/auth/me` | Recruiter |
| PATCH | `/api/auth/me/password` | Recruiter |
| GET / PUT | `/api/profile/me` | Candidate |
| POST | `/api/profile/resume` | Candidate |
| GET | `/api/profile/resume` | Candidate |
| DELETE | `/api/profile/resume` | Candidate |
| PUT | `/api/applications/:id/private-note` | Recruiter (own job applicants) |
| GET | `/api/jobs` | Public |
| GET | `/api/jobs/:id` | Public |
| POST | `/api/jobs` | Recruiter |
| PATCH | `/api/jobs/:id` | Job owner |
| PATCH | `/api/jobs/:id/close` | Job owner |
| PATCH | `/api/jobs/:id/reopen` | Job owner |
| DELETE | `/api/jobs/:id` | Job owner (archives job) |
| GET | `/api/jobs/mine` | Recruiter |
| GET | `/api/jobs/:id/applicants` | Job owner |
| POST | `/api/applications` | Candidate |
| GET | `/api/applications/me` | Candidate |
| PATCH | `/api/applications/:id/stage` | Job owner |
| PATCH | `/api/applications/:id/interview` | Job owner |
| POST | `/api/applications/:id/interview-concern` | Candidate (own scheduled interview) |
| PATCH | `/api/applications/:id/interview-concern/resolve` | Job owner |
| GET | `/api/notifications` | Authenticated user |
| PATCH | `/api/notifications/:id/read` | Notification owner |
| PATCH | `/api/notifications/read-all` | Authenticated user |

Job search supports `role`, `location`, `workMode`, `minExp`, `ctc`, `skills`, and `page`.

Resume files are stored as private authenticated assets in Cloudinary. Configure `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET` in `server/.env`; never expose the API secret to the client.

##  Roadmap

**Phase 2:** Admin panel, email notifications, recruiter notes, analytics, enhanced security (Helmet, rate limiting, sanitization), and deployment.