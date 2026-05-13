# Multi-Branch Recruitment & Applicant Tracking System (ATS)

This is a full-stack, comprehensive web application built for the **Web Development BSCS 6F & 8F Semester Project**. It provides a robust platform for managing the entire hiring pipeline, with dedicated interfaces for both Candidates and HR Administrators.

## 🚀 Features

### For Candidates
*   **Secure Authentication:** Registration and Login with JWT and encrypted passwords.
*   **Candidate Dashboard:** View applications and track interview status.
*   **Dynamic Profile:** Update personal details and upload a profile picture (stored via Cloudinary).
*   **Job Application:** Upload PDF Resumes and Cover Letters (PDF/DOCX) dynamically based on branch and department filtering.

### For HR & Administrators
*   **Branch Management:** Add and remove branch locations dynamically (e.g., Islamabad, Lahore, Karachi, Remote).
*   **Job Management:** Create, edit, and delete job postings with specified requirements, seats, and associated branches.
*   **Applicant Tracking:** 
    *   Review submitted Resumes and Cover Letters.
    *   Update applicant statuses (Under Review, Shortlisted, Rejected, Selected).
*   **Interview Scheduling:** Built-in modal to schedule interviews.
*   **Automated Email Notifications:** Sends automated emails via Gmail SMTP to candidates when they are shortlisted, rejected, or scheduled for an interview.

## 🛠️ Technology Stack
*   **Frontend:** React 19, TypeScript, Vite, Tailwind CSS, TanStack Router
*   **Backend:** Node.js, Express.js
*   **Database:** MongoDB (Mongoose)
*   **File Storage:** Cloudinary (Multer for parsing `multipart/form-data`)
*   **Authentication & Security:** JSON Web Tokens (JWT), bcryptjs
*   **Email Service:** NodeMailer (Gmail SMTP)

---

## ⚙️ Project Setup & Installation

### Prerequisites
*   Node.js (v18+ recommended)
*   MongoDB Atlas Account
*   Cloudinary Account
*   Gmail Account (with App Passwords enabled)

### 1. Clone the Repository
```bash
git clone <your-github-repo-url>
cd <your-repo-directory>
```

### 2. Backend Setup
Navigate to the `backend` folder, install dependencies, and configure the environment variables:
```bash
cd backend
npm install
```

Create a `.env` file in the `backend` directory and provide the following keys:
```env
# MongoDB Connection String
MONGO_URI=your_mongodb_atlas_connection_string

# JWT Secret for Session Management
JWT_SECRET=your_super_secret_jwt_key

# Cloudinary Setup for File Uploads
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Gmail SMTP for Email Automation
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_gmail_app_password
```

Start the backend development server:
```bash
npm run dev
```
*(The server should run on `http://localhost:5000`)*

### 3. Frontend Setup
Open a new terminal window, navigate to the project root, install dependencies, and start the Vite dev server:
```bash
# From the root directory (f:\Web-Project)
npm install
npm run dev
```
*(The frontend should be accessible at `http://localhost:8080` or `http://localhost:5173`)*

---

## 🌐 Live Deployment Link
*Replace this section with your live deployment links once deployed.*

*   **Frontend (e.g., Vercel / Render):** `[Insert Live Link Here]`
*   **Backend API (e.g., Render / Heroku):** `[Insert Live Link Here]`

---

## 👥 GitHub Contribution Policy (Important for Group Members)
As per the semester project guidelines:
*   Each group member **must** make individual commits using their personal GitHub account.
*   Use feature branches (`feature/login`, `feature/job-listing`) and merge via Pull Requests.
*   Commit messages must be meaningful and descriptive.
