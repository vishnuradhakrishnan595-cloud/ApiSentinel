# ApiSentinel – API Monitoring Dashboard

ApiSentinel is a lightweight **API monitoring dashboard** built with Python, Flask, GraphQL, and JavaScript. It helps developers monitor API availability, track response times, check HTTP status codes, and view API monitoring history through a centralized dashboard.

## Features

- **API Management:** Register, edit, and delete API endpoints.
- **API Health Checks:** Monitor API availability and HTTP status codes.
- **Response Time Tracking:** Measure API response times.
- **Automated Monitoring:** Periodically check registered endpoints.
- **Monitoring History:** Review previous API check results.
- **Dashboard Analytics:** View API statistics and monitoring performance.
- **Settings:** Configure monitoring intervals and request timeouts.

## Tech Stack

| Category | Technologies |
|---|---|
| Frontend | HTML, Tailwind CSS, JavaScript |
| Backend | Python, Flask |
| API Architecture | GraphQL |
| GraphQL Library | Strawberry GraphQL |
| HTTP Requests | Requests |
| Data Visualization | Chart.js |
| Version Control | Git, GitHub |


## Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/vishnuradhakrishnan595-cloud/ApiSentinel.git
cd ApiSentinel
```

### 2. Setup Backend

```bash
cd backend
python -m venv venv
venv\Scripts\activate
python -m pip install -r requirements.txt
```

### 3. Run the Flask Server

```bash
python app.py
```

Backend URL:

`http://127.0.0.1:5000`

GraphQL Playground:

`http://127.0.0.1:5000/graphql`

### 4. Run the Frontend

Open `frontend/dashboard.html` using the VS Code Live Server extension.

## GraphQL Example

```graphql
query {
  dashboardStats {
    total
    up
    down
    unknown
    averageResponseTime
  }
}
```

## Learning Outcomes

- GraphQL queries and mutations.
- Python Flask backend development.
- Strawberry GraphQL integration.
- Frontend and GraphQL API integration.
- HTTP methods and status codes.
- API monitoring and response-time tracking.
- Background task scheduling.
- Git and GitHub workflow.

## Current Limitations

- Uses temporary in-memory storage.
- Monitoring history resets when the backend restarts.
- Background monitoring requires the Flask server to remain active.
- Not yet designed for production deployment.

## Future Improvements

- PostgreSQL or MySQL integration.
- User authentication.
- Email and real-time alerts.
- Advanced uptime analytics.
- Docker deployment.
- Production-ready monitoring infrastructure.

## Developer

**Vishnu Radhakrishnan Nair**

Full-Stack Developer | AI Engineer

- GitHub: [vishnuradhakrishnan595-cloud](https://github.com/vishnuradhakrishnan595-cloud)
- Repository: [ApiSentinel](https://github.com/vishnuradhakrishnan595-cloud/ApiSentinel)

---

If you find this project useful, consider giving the repository a star.
