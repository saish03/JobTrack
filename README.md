
# JobTrack – Job Application Tracker

A full-stack MERN application that helps users organize, manage, and track their job applications from one dashboard.

JobTrack allows users to record job opportunities, monitor application progress, manage follow-ups, and view application statistics.

## Features

### Dashboard
- View total job applications.
- Track active interviews.
- Monitor job offers.
- View application response rate.
- See recent applications.
- View upcoming follow-ups.

### Application Management
- Add new job applications.
- View all saved applications.
- Edit existing application details.
- Delete applications.
- Store company, role, location, job type, status, and notes.
- Save referral information, job URLs, and follow-up dates.

### Search, Filter and Sort
- Search applications by company or job role.
- Filter applications by status.
- Sort applications by different fields.
- Navigate through paginated application records.

### Application Status
Applications can have the following statuses:
- Saved
- Applied
- Interviewing
- Offer
- Rejected

### Backend
- RESTful API using Express.js.
- MongoDB database integration using Mongoose.
- Input validation.
- Centralized error handling.
- Pagination and filtering.
- Application statistics API.
- Automated API testing.

---

## Technologies Used

### Frontend
- React.js
- Vite
- JavaScript
- CSS
- Axios
- React Icons

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- dotenv
- CORS

### Testing
- Node.js Test Runner
- Supertest
- MongoDB Memory Server

---

## Project Structure

```text
JobTrack/
│
├── client/
│   ├── public/
│   ├── src/
│   │   ├── api/
│   │   │   └── applicationsApi.js
│   │   │
│   │   ├── components/
│   │   │   ├── ApplicationForm.jsx
│   │   │   └── ApplicationsList.jsx
│   │   │
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── main.jsx
│   │
│   └── package.json
│
├── server/
│   ├── config/
│   │   └── db.js
│   │
│   ├── controllers/
│   │   └── applicationController.js
│   │
│   ├── middleware/
│   │   └── errorHandler.js
│   │
│   ├── models/
│   │   └── Application.js
│   │
│   ├── routes/
│   │   └── applications.js
│   │
│   ├── tests/
│   │   ├── application.test.js
│   │   └── health.test.js
│   │
│   ├── app.js
│   ├── server.js
│   └── package.json
│
├── .gitignore
└── README.md
```

---

## Installation and Setup

### Prerequisites

Install the following before running the project:

- Node.js
- npm
- MongoDB Atlas account or local MongoDB installation
- Git

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

```bash
cd JobTrack
```

Replace `YOUR_GITHUB_REPOSITORY_URL` with your actual GitHub repository URL.

### 2. Backend Setup

Open a terminal:

```bash
cd server
npm install
```

### 3. Environment Variables

Create a `.env` file inside the `server` directory.

Add the following configuration:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
```

Replace `your_mongodb_connection_string` with your own MongoDB connection string.

**Important:** Never upload your `.env` file or expose your database credentials publicly.

### 4. Start the Backend

```bash
npm run dev
```

The backend will run at:

```text
http://localhost:5000
```

### 5. Frontend Setup

Open another terminal:

```bash
cd client
npm install
```

### 6. Start the Frontend

```bash
npm run dev
```

The frontend will run at:

```text
http://localhost:5173
```

Open the frontend URL in your browser.

---

## API Documentation

Base URL:

```text
http://localhost:5000/api
```

### Health Check

| Method | Endpoint | Description |
|---|---|---|
| GET | `/health` | Check API and database status |

### Applications API

| Method | Endpoint | Description |
|---|---|---|
| GET | `/applications` | Get all applications |
| GET | `/applications/:id` | Get application by ID |
| POST | `/applications` | Create an application |
| PUT | `/applications/:id` | Update an application |
| DELETE | `/applications/:id` | Delete an application |
| GET | `/applications/stats` | Get application statistics |

### Query Parameters

The applications endpoint supports:

| Parameter | Description |
|---|---|
| `search` | Search by company or role |
| `status` | Filter by application status |
| `sort` | Sort application records |
| `page` | Select page number |
| `limit` | Set records per page |

Example:

```text
GET /api/applications?page=1&limit=10&status=Applied
```

### Create Application Example

Request:

```http
POST /api/applications
Content-Type: application/json
```

Body:

```json
{
  "company": "Google",
  "role": "Software Developer Intern",
  "location": "Bangalore",
  "jobType": "Internship",
  "status": "Applied",
  "notes": "Applied through company website"
}
```

---

## Database

JobTrack uses MongoDB with Mongoose for database management.

The Application model stores:

- Company name
- Job role
- Location
- Job type
- Application status
- Applied date
- Follow-up date
- Notes
- Referral information
- Job URL
- Created and updated timestamps

---

## Automated Testing

The backend includes automated API tests using:

- Node.js built-in test runner
- Supertest
- MongoDB Memory Server

Run tests from the server directory:

```bash
npm test
```

### Current Test Results

**13 tests passed successfully.**

The tests cover:

1. Creating an application.
2. Retrieving all applications.
3. Retrieving an application by ID.
4. Updating an application.
5. Deleting an application.
6. Rejecting missing required fields.
7. Rejecting invalid application IDs.
8. Handling applications that do not exist.
9. Rejecting invalid application statuses.
10. Handling invalid pagination parameters.
11. Returning application statistics.
12. Checking API health.
13. Checking the welcome endpoint.

---

## Future Improvements

Potential future enhancements include:

- User authentication and authorization.
- Individual user dashboards.
- Email reminders for follow-ups.
- Advanced analytics and visual reports.
- Resume management.
- Job portal integrations.
- Cloud deployment.

---

## Project Purpose

JobTrack was developed as a full-stack web development project to demonstrate practical implementation of the MERN stack, REST API development, database integration, frontend-backend communication, application management, and automated testing.

---

## Author

Developed as a MERN Stack Software Development Project.
