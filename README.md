# Skillink – Admin Dashboard

## Overview

Skillink Admin Dashboard is a web-based administration panel designed to manage and monitor the Skillink platform.

The dashboard provides administrators with an organized interface to manage platform data, users, companies, categories, and skills through integration with the backend API.

## Features

- **Authentication:** Secure admin login and token management.
- **Dashboard Overview:** Display platform statistics and analytics.
- **Users Management:** View, enable, and disable user accounts.
- **Companies Management:** Review, approve, reject, and update companies.
- **Categories Management:** Create, update, and delete categories.
- **Sub-Skills Management:**
  - Create new sub-skills.
  - Edit sub-skill information.
  - Control visibility status.
  - Manage display order.
  - Upload, replace, and delete sub-skill images.
- **Analytics:** Display platform statistics and data distributions.
- **Settings:** Manage dashboard settings.
- **Responsive Design:** Support desktop, tablet, and mobile screens.

## Technologies Used

- React
- Vite
- JavaScript
- Tailwind CSS / CSS
- React Router DOM
- TanStack React Query
- Axios
- Lucide React

## Project Structure

```text
src/
├── api/
│   ├── admin.api.js
│   ├── endpoints.js
│   └── http.js
├── components/
├── features/
├── pages/
├── hooks/
└── ...
```

## Installation

Clone the repository:

```bash
git clone YOUR_REPOSITORY_URL
```

Navigate to the project directory:

```bash
cd skillink-dashboard
```

Install dependencies:

```bash
npm install
```

## Environment Variables

Create a `.env` file in the project root:

```env
VITE_API_BASE_URL=https://skillink-backend-production-9dee2620.up.railway.app/api
```

Use the correct backend API URL configured for your environment.

## Run the Project

Start the development server:

```bash
npm run dev
```

Build the project:

```bash
npm run build
```

Preview the production build:

```bash
npm run preview
```

## Backend Integration

The dashboard communicates with the Skillink backend API using Axios.

API Documentation:

[Skillink Backend Swagger](https://skillink-backend-production-9dee2620.up.railway.app/api/docs)

The API layer centralizes:
- API endpoints.
- HTTP requests.
- Authentication tokens.
- Token refresh handling.
- File uploads using FormData.

## Development

This project is developed as part of the Skillink platform.

The dashboard is designed to simplify administrative tasks and provide centralized management of platform resources.

## License

This project is developed for educational and project purposes.