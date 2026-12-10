# PatchPilot AI

### Intelligent AI-Powered Code Debugging Agent

PatchPilot AI is an AI-powered debugging assistant designed to help developers investigate GitHub issues, identify root causes, generate code patches, and validate proposed fixes.

Instead of manually navigating through large repositories to understand bugs, PatchPilot AI analyzes issue descriptions alongside relevant source code and provides structured debugging insights and proposed solutions.

The goal is to make debugging faster, more systematic, and easier to review while keeping developers in control of code changes.

---

## Key Features

### 1. GitHub Repository Integration
- Connect with GitHub repositories.
- Fetch repository information and issues.
- Retrieve repository file structures.
- Identify source files relevant to an issue.
- Access issue descriptions, titles, numbers, and URLs.

### 2. AI-Powered Issue Diagnosis
- Analyze GitHub issue descriptions.
- Examine relevant source-code files.
- Identify potential root causes.
- Generate structured diagnostic reports.
- Highlight affected files and supporting evidence.
- Provide recommended next steps.

### 3. Intelligent Patch Generation
- Generate proposed code modifications.
- Display complete updated file contents.
- Show code differences between original and updated files.
- Provide patch summaries for review.

### 4. Patch Validation
- Validate proposed patches against original source files.
- Check patch structure and file paths.
- Identify invalid or inconsistent changes.
- Display validation errors and warnings.

### 5. MongoDB Analysis Persistence
- Save completed analyses to MongoDB.
- Store repository and issue information.
- Persist diagnosis, patches, tests, and validation results when available.
- Retrieve analysis history.
- View individual saved analyses.

### 6. Analysis Dashboard
- View recent analyses.
- Track repositories and investigated issues.
- Check whether a proposed patch exists.
- Open saved analysis details.

### 7. Patch Review
- Preview proposed modifications.
- Inspect changes before accepting them.
- Keep developers in control of whether proposed changes are used.

---

## Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React 19, Vite |
| Styling | Tailwind CSS |
| Icons | Lucide React |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| AI Integration | OpenAI API |
| GitHub Integration | GitHub REST API |
| HTTP Client | Axios |
| Development | Nodemon |

---

## System Architecture

```text
                 Developer
                     |
                     v
             React Frontend
                     |
          +----------+----------+
          |                     |
          v                     v
     Dashboard             Issue Details
          |                     |
          +----------+----------+
                     |
                     v
              Express Backend
                     |
          +----------+----------+
          |          |          |
          v          v          v
       GitHub      OpenAI     MongoDB
        API         API       Database
          |          |          |
          v          v          v
     Repository   Diagnosis   Analysis
      & Issues    & Patches   Persistence
                     |
                     v
              Patch Validation
                     |
                     v
              Patch Preview
                     |
                     v
              Developer Review
```

---

## Project Workflow

1. Select a GitHub repository.
2. Retrieve its available issues.
3. Open an issue to investigate.
4. Fetch relevant source-code files.
5. Send the issue and source code for AI-powered diagnosis.
6. Generate a proposed patch.
7. Validate the generated patch.
8. Preview the proposed changes.
9. Save the analysis and its results to MongoDB.
10. Retrieve the saved analysis whenever required.

**Important:** PatchPilot AI is designed to propose and validate changes for developer review. It does not automatically modify the original GitHub repository.

---

## Project Structure

```text
PatchPilot-AI/
│
├── client/
│   ├── public/
│   └── src/
│       ├── components/
│       │   ├── Sidebar.jsx
│       │   └── PatchPreview.jsx
│       │
│       ├── pages/
│       │   ├── Dashboard.jsx
│       │   ├── Repositories.jsx
│       │   ├── IssueDetails.jsx
│       │   └── AnalysisDetails.jsx
│       │
│       ├── services/
│       │   ├── api.js
│       │   ├── github.jsx
│       │   └── analysis.js
│       │
│       ├── App.jsx
│       └── main.jsx
│
├── server/
│   ├── config/
│   │   └── db.js
│   │
│   ├── models/
│   │   └── Analysis.js
│   │
│   ├── routes/
│   │   ├── healthRoutes.js
│   │   ├── analysisRoutes.js
│   │   └── githubRoutes.js
│   │
│   ├── services/
│   │   ├── aiService.js
│   │   ├── patchService.js
│   │   └── validationService.js
│   │
│   ├── app.js
│   └── server.js
│
└── README.md
```

*The structure above describes the intended project organization. Keep only files and routes that actually exist in your local project.*

---

## Installation and Setup

### Prerequisites

Make sure you have installed:

- Node.js (LTS recommended)
- npm
- MongoDB Atlas account or local MongoDB instance
- OpenAI API key
- GitHub Personal Access Token

### 1. Clone the Repository

```bash
git clone https://github.com/Satvik046/PatchPilot-AI.git

cd PatchPilot-AI
```

### 2. Configure the Backend

```bash
cd server
npm install
```

Create a `.env` file inside the `server` directory:

```env
PORT=5000

MONGO_URI=your_mongodb_connection_string

OPENAI_API_KEY=your_openai_api_key

GITHUB_TOKEN=your_github_token

CLIENT_URL=http://localhost:5173
```

Replace the placeholder values with your actual credentials.

**Security:** Never commit `.env` files, API keys, database credentials, or GitHub tokens to GitHub.

### 3. Start the Backend

```bash
npm run dev
```

The backend should run at:

```text
http://localhost:5000
```

### 4. Configure the Frontend

Open another terminal:

```bash
cd client
npm install
```

### 5. Start the Frontend

```bash
npm run dev
```

The frontend should be available at:

```text
http://localhost:5173
```

---

## API Endpoints

The following table describes the intended API interface. Confirm the routes against the current backend implementation.

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | Check backend health |
| GET | `/api/github/...` | Access GitHub resources through the backend |
| POST | `/api/analyses` | Save an analysis |
| GET | `/api/analyses` | Retrieve saved analyses |
| GET | `/api/analyses/:id` | Retrieve one complete analysis |
| POST | `/api/ai/...` | AI diagnosis, if configured |
| POST | `/api/patch/...` | Patch generation, if configured |

---

## MongoDB Persistence

PatchPilot AI uses MongoDB to maintain analysis history.

An analysis can contain:

- Repository owner and name.
- GitHub issue number, title, description, and URL.
- AI-generated diagnosis.
- Generated patches.
- Test execution results, when available.
- Patch validation results.
- Creation and update timestamps.

Saved analyses can be retrieved through the analysis API and displayed in the frontend.

---

## Environment Variables

| Variable | Description |
|---|---|
| `PORT` | Backend server port |
| `MONGO_URI` | MongoDB connection string |
| `OPENAI_API_KEY` | OpenAI API authentication |
| `GITHUB_TOKEN` | GitHub API authentication |
| `CLIENT_URL` | Allowed frontend origin |

---

## Future Enhancements

- Improved AI-based source-code ranking.
- Multi-file patch generation.
- Automated test execution in an isolated environment.
- More comprehensive patch validation.
- Patch acceptance and rejection workflow.
- GitHub Pull Request creation after explicit developer approval.
- Analysis history filtering and search.
- Improved debugging reports and code-quality insights.

---

## Project Objective

PatchPilot AI aims to simplify software debugging by combining repository analysis, artificial intelligence, code understanding, patch generation, and validation into one workflow.

It helps developers move from understanding a reported issue to reviewing a proposed solution through a structured and transparent process.

---

## Author

**Satvik Yadav**

GitHub: [@Satvik046](https://github.com/Satvik046)

Project Repository: [PatchPilot AI](https://github.com/Satvik046/PatchPilot-AI)

---

*PatchPilot AI — Understand the bug. Generate the fix. Validate the solution.*