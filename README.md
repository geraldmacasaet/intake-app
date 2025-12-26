# Intake Triage System

A full-stack application designed to capture, classify, and manage intake requests.

## The Process
1. **Intake Submission**: Users submit their name, email, urgency (1-5), and a description of their issue.
2. **Intelligent Triage**: The backend immediately processes the description through a heuristic classifier. The classifier normalizes the text (removing punctuation and casing) to match against a comprehensive keyword library.
3. **Automated Routing**: The requests are automatically categorized into **Billing**, **Technical Support**, **New Matter Project**, or **Other**.
4. **Admin Management**: Administrators use the Admin Queue page to view the queue, filter by category/status, sorted by date in descending order, and update intakes with internal triage notes.

## Setup & Installation

### Prerequisites
- **Node.js 22+**
- **npm** (comes with Node)

### 1. Backend Setup
```bash
cd server
npm install
# Copy the example environment file
cp .env.example .env
# The system uses SQLite (Better-SQLite3), no DB setup required.
npm start
```

### 2. Frontend Setup
```bash
cd client
npm install
npm run dev
```
Visit `http://localhost:5173` to view the app.

## Security & Admin Token
The Admin Queue is protected via a simple Header-based authentication.
- **Header Key**: `X-Admin-Token`
- **Configuration**: Set your token in `server/.env` under `ADMIN_TOKEN`.
- **Finding the Token**: Check the `server/.env.example` file (or your created `.env`). By default, it is set to `super-secret-admin-token`.
- **Usage**: In the web UI on Admin Queue tab, enter the token in the **Admin Authentication** field. You can toggle visibility with the 👁️ icon.

## Heuristic Classifier
The classifier (`server/utils/classifier.js`) is designed for to be simple:
- **Normalization**: Submissions are converted to lowercase and common punctuation (`!`, `?`, `.`, etc.) is stripped.
- **Keyword Library**:
    - **Billing**: invoice, payment, bill, charge, pricing, cost, refund, Stripe, etc.
    - **Technical Support**: login, password, error, access, connection, crash, malfunction, sync, etc.
    - **New Matter**: quote, new project, engagement, proposal, hire, startup, strategy, etc.

---

# AI Usage Appendix

## AI Tools Used
- **Antigravity (Google Deepmind)**: Primary agent for architecture, full-stack implementation, and UI design.
- **VS Code Extension**: Facilitated file editing and terminal management.

## High-impact Prompts
1. **Prompt goal**: Implement a robust Node.js backend with Zod validation.
   - **Received**: A clean Express server with ESM support and centralized error handling.
   - **Adjusted**: Adjusted the Zod schema to strictly enforce the 1-5 urgency range.
2. **Prompt goal**: Implement a frontend using Vanilla CSS only.
   - **Received**: A theme utilizing CSS variables.
   - **Adjusted**: Modified the urgency input from a standard range slider to an interactive "dot selection" UI.
3. **Prompt goal**: Implement a modal-based detail view for the Admin Queue.
   - **Received**: A modal with a blur-effect backdrop.
   - **Adjusted**: Added distinct "View" and "Edit" modes within the modal to separate reading from triage.

## One example where AI was wrong (The Prisma Conflict)
- **AI Suggestion**: Use Prisma with `better-sqlite3` for the database layer.
- **Issue**: The generated Prisma client (v7) encountered constructor-related errors when running in the specific Node 22 environment provided.
- **Detection**: Detected via immediate `500 Server Error` and `instanceof` check failures during POST requests.
- **Resolution**: Pivoted to raw `better-sqlite3` prepared statements. This increased performance and improved reliability by removing a complex abstraction layer that was failing in the environment.

## Verification Approach
- **Automated Tests**: Comprehensive API test suite using **Jest** and **Supertest** covering:
    1. **Create Intake (Happy Path)**: Verifies successful intake creation and automatic heuristic classification (e.g., "invoice" -> "billing").
    2. **Create Intake (Validation Fail)**: Ensures the API rejects invalid or missing data with appropriate error codes.
    3. **Protected Routes**: Confirms that admin routes require a valid `X-Admin-Token` and return `401 Unauthorized` otherwise.
    4. **Admin Queue**: Tests the admin queue functionality, including filtering and status updates.

  Run tests via `npm test` in the `server` directory.
- **Manual Verification**: Interactive walkthrough of the submission flow and the Admin dashboard (verifying filters and status updates).

## Time Breakdown (Estimate)
- **Setup/scaffolding**: 10 mins
- **Backend core**: 40 mins
- **Frontend core**: 20 mins
- **Tests**: 20 mins
- **Cleanup/README**: 5 mins