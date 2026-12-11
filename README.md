# SkillProof – Practical Skills Assessment and Verification Platform

## Overview

SkillProof is a web-based platform designed to help organizations assess practical skills through real-world challenges. Candidates can complete challenges, submit evidence of their work, receive feedback from reviewers, and build portfolios showcasing their verified skills.

The platform connects three main user groups:

- **Organizations:** Create and manage practical skills challenges.
- **Candidates:** Discover challenges, submit completed work, and build portfolios.
- **Reviewers:** Evaluate submissions, award scores, and provide feedback.

## Key Features

- User registration and login.
- Role-based dashboards for candidates, organizations, and reviewers.
- Challenge creation and management.
- Challenge publication workflow with a publication fee.
- Candidate project submissions using project URLs and explanations.
- Reviewer scoring and feedback.
- Candidate portfolios displaying assessed work.
- M-Pesa Daraja sandbox payment integration for challenge publication.

## Technology Stack

**Frontend**
- React
- Vite
- Bootstrap 5
- Axios

**Backend**
- Python
- Django
- Django REST Framework
- Token authentication

**Database**
- SQLite for local development.
- PostgreSQL planned for production deployment.

**Payment Integration**
- Safaricom Daraja API (sandbox).

## Project Structure

```text
SkillProof/
├── backend/
│   ├── manage.py
│   ├── accounts/
│   ├── challenges/
│   ├── submissions/
│   └── payments/
│
├── frontend/
│   ├── src/
│   ├── public/
│   └── package.json
│
└── README.md
```

## Running the Project Locally

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd SkillProof
```

### 2. Start the Django backend

```powershell
cd backend
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver
```

The backend runs at:

`http://127.0.0.1:8000/`

### 3. Start the React frontend

Open a second terminal:

```powershell
cd frontend
npm install
npm run dev
```

Open the local frontend address displayed by Vite in the terminal.

## Application Workflow

1. An organization registers and creates a practical skills challenge.
2. The organization initiates the challenge publication process.
3. Candidates access published challenges and submit their work.
4. Reviewers assess candidate submissions and provide scores and feedback.
5. Candidates view their assessment results and build verified portfolios.

## API Endpoints

| Endpoint | Purpose |
|---|---|
| `/api/accounts/` | User accounts |
| `/api/challenges/` | Skills challenges |
| `/api/submissions/` | Candidate submissions |
| `/api/payments/` | Payment operations |

## Payment Integration

SkillProof incorporates Safaricom Daraja M-Pesa Express sandbox integration to support challenge publication payments.

**Note:** Sandbox payment testing is not equivalent to a confirmed live payment. Production payment credentials, callback configuration, and successful end-to-end payment verification are required before accepting real payments.

## Security

The application uses role-based access control, token authentication, and protected API endpoints. Environment variables are used for sensitive configuration and should not be committed to the repository.

## Project Status

The core registration, role-based dashboards, challenge management, submission, review, and portfolio workflows have been implemented and tested locally. Production deployment and final payment verification remain separate steps.

## Future Improvements

- Production M-Pesa payment verification.
- Enhanced reporting and analytics.
- Additional challenge categories and assessment tools.
- Further portfolio and organization features.

## Developer

**Joan Gicheru**

Final project – eMobilis Women in Tech Web Development Cohort 6.
