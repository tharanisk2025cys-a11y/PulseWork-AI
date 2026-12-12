# PulseWorks AI – Secure Enterprise Workspace

**A role-based project and task management platform with AI-powered workspace intelligence and project-document question answering.**

PulseWorks AI brings administrators, project managers, and employees into one secure workspace. Teams can organize projects, assign work, track delivery progress, share project documents, and use AI features to understand task activity and retrieve information from uploaded documents.

<p align="center">
  <a href="https://pulse-work-ai-378v.vercel.app">Live Application</a> ·
  <a href="https://github.com/tharanisk2025cys-a11y/PulseWork-AI">GitHub Repository</a>
</p>

> The live application URL above is the Vercel URL supplied for this project. Confirm that it is the intended production deployment before publishing.

---

## Table of contents

- [Project overview](#project-overview)
- [Key capabilities](#key-capabilities)
- [User roles and permissions](#user-roles-and-permissions)
- [Application workflow](#application-workflow)
- [AI features and document RAG](#ai-features-and-document-rag)
- [Security](#security)
- [Screenshots](#screenshots)
- [Technology stack](#technology-stack)
- [Architecture](#architecture)
- [Run locally](#run-locally)
- [Environment variables](#environment-variables)
- [Testing](#testing)
- [Repository structure](#repository-structure)
- [Future improvements](#future-improvements)

## Project overview

In many teams, project information, task assignments, progress updates, and supporting documents are spread across different tools. This can make it difficult to understand ownership, identify delays, and find the information needed to complete work.

PulseWorks AI addresses this by providing a shared workspace where:

- Administrators manage the organization and monitor overall activity.
- Managers coordinate projects, assign tasks, and monitor employee progress.
- Employees view assigned work and submit progress updates.
- AI tools summarize task activity and help users ask questions about project information.
- Uploaded project documents can be indexed and searched through a retrieval-augmented generation (RAG) workflow.

## Key capabilities

### Project and task management
- Create and manage projects with descriptions, managers, priorities, statuses, and deadlines.
- Create tasks and assign them to team members.
- Track task status and completion percentage.
- Record employee progress updates.
- View project and task activity from role-specific dashboards.

### Team administration
- Add and manage team members.
- Assign Manager or Employee roles.
- View team directory information and member status.
- Apply role-based access to protected application features.

### AI workspace tools
- Generate project descriptions from project details.
- Generate task summaries and review task progress.
- Ask questions about project information.
- Upload supported project documents and ask questions about their contents through the Document Assistant.

## User roles and permissions

| Role | Main responsibilities |
|---|---|
| **Admin** | Manage team members, view organization-wide metrics, oversee projects and tasks, and access AI workspace tools. |
| **Manager** | Create and manage projects, assign tasks, and monitor employee task progress. |
| **Employee** | View assigned tasks, update progress, and follow project deadlines. |

Access is enforced by backend authentication and role authorization, not only by hiding frontend navigation items.

## Application workflow

1. **Sign in** – A user signs in to the workspace. The backend validates the credentials and establishes an authenticated session.
2. **Role-based workspace** – The application directs the user to the dashboard associated with their role.
3. **Organize the team** – An administrator creates manager and employee accounts.
4. **Create projects** – A manager or authorized administrator creates a project, adds its details, selects a project manager, and sets its priority and deadline.
5. **Assign tasks** – Tasks are created under projects and assigned to employees with clear priorities and due dates.
6. **Update progress** – Employees update task status and completion progress. Managers and administrators can monitor the latest updates.
7. **Use AI assistance** – Users can generate task summaries, ask project-related questions, and query uploaded documents through the available AI tools.

## AI features and document RAG

### Document Assistant – retrieval-augmented generation

The Document Assistant uses a RAG workflow to answer questions using relevant content from documents uploaded to a project.

1. A user uploads a supported PDF or DOCX document.
2. The backend extracts text using document parsing tools (PDF and DOCX extraction).
3. The extracted text is divided into smaller, overlapping chunks.
4. Each chunk is stored in the configured Pinecone index with metadata such as document and project identifiers.
5. When a user asks a question, the backend searches for semantically relevant chunks.
6. Retrieval is filtered by the authorized project context; an optional document identifier can narrow the search further.
7. The retrieved context is passed to the language model to generate a response grounded in the matching document content.

**Why RAG?** Instead of asking the language model to answer from general knowledge alone, the application retrieves relevant project-document passages and uses them as context for the response.

### Other AI capabilities

- **Project description generation:** creates a starting description from the project name and objective.
- **Task summaries:** produces a readable summary of task status and progress.
- **Ask About Projects:** supports natural-language questions about available project information.

AI output should be reviewed by the user and treated as assistance, not as a substitute for project-owner verification.

## Security

Security controls implemented in the application include:

- JWT-based authentication using an **HttpOnly cookie**.
- Password hashing with bcrypt.
- Backend-protected routes and role-based authorization.
- Project-context checks for document retrieval.
- Helmet security middleware.
- CORS configuration for the frontend origin.
- Environment variables for credentials and service keys.
- File upload handling through the configured upload/storage integration.

For production, use HTTPS, strong unique secrets, narrowly scoped CORS origins, secure cross-site cookie settings where frontend and backend use different domains, and appropriate file size/type validation. Never commit `.env` files, API keys, database credentials, or real user passwords.

## Screenshots

### Admin overview
Organization-wide metrics, task analytics, and workspace statistics.

![Admin overview](docs/screenshots/admin-overview.webp)

### Manager dashboard
Project and task totals with an employee task-progress view.

![Manager dashboard](docs/screenshots/manager-dashboard.webp)

### Employee dashboard
Assigned tasks, current statuses, deadlines, and progress information.

![Employee dashboard](docs/screenshots/employee-dashboard.webp)

### Team directory
Administrator interface for adding and managing workspace members.

![Team directory and add member](docs/screenshots/team-directory-add-member.webp)

### Project creation
Project form with AI-assisted description generation.

![Project creation](docs/screenshots/project-creation.webp)

### AI assistant
Task summaries, Document Assistant, and Ask About Projects entry points.

![AI assistant](docs/screenshots/admin-ai-assistant.webp)

## Technology stack

| Layer | Technologies |
|---|---|
| Frontend | React, Vite, Tailwind CSS, Axios |
| Backend | Node.js, Express |
| Database | MongoDB Atlas, Mongoose |
| Authentication | JWT, HttpOnly cookies, bcrypt |
| AI integration | OpenAI API |
| RAG / vector search | Pinecone |
| Document extraction | `pdf-parse`, `mammoth` |
| File storage | Cloudinary (where configured) |
| Testing | Jest, Supertest |

## Architecture

```text
                   ┌────────────────────────────┐
                   │       React + Vite         │
                   │ Admin / Manager / Employee │
                   └─────────────┬──────────────┘
                                 │ HTTPS / API
                                 ▼
                   ┌────────────────────────────┐
                   │       Express API          │
                   │ Auth · RBAC · Controllers  │
                   └───────┬──────────┬─────────┘
                           │          │
                 ┌─────────▼───┐  ┌───▼────────────────┐
                 │ MongoDB     │  │ AI / RAG services  │
                 │ Atlas       │  │ OpenAI + Pinecone  │
                 └─────────────┘  └────────────────────┘
                           │
                   ┌───────▼────────┐
                   │ File storage   │
                   │ Cloudinary*    │
                   └────────────────┘

       *Used for configured file-upload/storage workflows.
```

## Run locally

### Prerequisites

- Node.js and npm
- MongoDB Atlas account or a local MongoDB instance
- API credentials for the external services enabled in your environment

### 1. Clone the repository

```bash
git clone https://github.com/tharanisk2025cys-a11y/PulseWork-AI.git
cd PulseWork-AI
```

### 2. Install and start the frontend

The frontend is configured from the repository root:

```bash
npm install
npm run dev
```

### 3. Install and start the backend

Open a second terminal:

```bash
cd backend
npm install
```

Create `backend/.env` using the variable names required by your backend configuration. See [Environment variables](#environment-variables).

Start the backend:

```bash
npm start
```

## Environment variables

Create local environment files and configure the corresponding variables in your hosting providers. The exact names must match the application's current configuration.

Typical backend variables include:

```env
NODE_ENV=development
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_long_random_secret
CLIENT_URL=http://localhost:5173

OPENAI_API_KEY=your_openai_api_key
OPENAI_MODEL=your_configured_model

PINECONE_API_KEY=your_pinecone_api_key
PINECONE_INDEX_NAME=pulseworks-knowledge
PINECONE_INDEX_HOST=your_pinecone_index_host

CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
```

Frontend environment:

```env
VITE_API_URL=http://localhost:5000/api
```

Only add variables for integrations enabled in your deployment. Do not put secrets in frontend `VITE_` variables because they are exposed to the browser. Add `.env` files to `.gitignore`.

## Testing

Run the backend test suite from the backend directory:

```bash
npm test -- --ci
```

The basic API test suite checks the root response, health endpoint, and invalid-route handling. Add tests for authentication, role permissions, project/task operations, uploads, and AI/RAG endpoints as the application evolves.

## Repository structure

The main application is organized around separate frontend and backend responsibilities. Representative backend areas include:

```text
backend/
├── config/          # Database and external service configuration
├── controllers/     # API request handlers
├── middleware/      # Authentication and authorization
├── models/           # Mongoose data models
├── routes/           # Express API routes
├── services/         # AI and document RAG logic
├── tests/            # Backend tests
└── server.js         # Backend entry point
```

The frontend contains the React application, role-specific dashboards, shared components, and API integration.

## Future improvements

- Expand automated tests for authorization and core workflows.
- Add audit logs and richer activity history.
- Improve AI response evaluation and document-source references.
- Add notification and reminder workflows.
- Strengthen production monitoring, rate limiting, and operational security.

---

## Project links

- **Live application:** https://pulse-work-ai-378v.vercel.app
- **Source code:** https://github.com/tharanisk2025cys-a11y/PulseWork-AI

## Author

**PulseWorks AI** — Secure Enterprise Workspace
