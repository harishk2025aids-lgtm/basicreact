# Student Management System

React + Vite frontend connected to the supplied Express/MongoDB backend.

## Features

- Add a student with name, email, age, role and optional profile image
- List all students
- Edit student details and optionally replace the profile image
- Delete a student
- Display Cloudinary profile images
- Axios handles all API requests
- Vite proxies `/api` requests to `http://localhost:5000`

## Project structure

```text
student-management-system/
├── backend/                 # Supplied Express backend (without private .env)
│   ├── config/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   └── server.js
├── frontend/
│   ├── src/
│   ├── package.json
│   └── vite.config.js
└── README.md
```

## 1. Configure the backend

Open a terminal in `backend` and create a `.env` file:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/user_api
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
```

Use your own MongoDB and Cloudinary credentials. Do not share or commit the `.env` file.

Install and start the backend:

```bash
npm install
npm start
```

The supplied backend package uses `nodemon` in its start script. If it is not installed, run `npm install --save-dev nodemon` once, or start with `node server.js`.

## 2. Start the React frontend

Open another terminal in `frontend`:

```bash
npm install
npm run dev
```

Open the Vite URL shown in the terminal (normally http://localhost:5173).

## API integration

The frontend uses these supplied endpoints:

| Action | Request |
|---|---|
| List students | `GET /api/users` |
| Get one student | `GET /api/users/:id` |
| Add student | `POST /api/users` |
| Update student | `PUT /api/users/:id` |
| Delete student | `DELETE /api/users/:id` |

For create and update, the frontend sends `multipart/form-data` with the image field named `image`. The browser/Axios supplies the multipart boundary automatically. The backend stores the image URL in `imageUrl`.

## Important backend note about delete

The supplied `checkRole` middleware on `DELETE /:id` checks `req.body.role === "admin"`. The frontend currently sends `{ role: "admin" }` in the DELETE request body because that is what this backend implementation requires. This is only the backend's current demo check; it is **not real authentication or authorization**. For a real deployment, protect the route using verified login/session or token-based authorization and derive the role from the authenticated user, not from a client-supplied body.

## Notes

- Profile image uploads are limited to 5 MB by the backend.
- MongoDB must be running and Cloudinary credentials must be valid for image upload.
- The frontend keeps the previous PulseWorks layout and visual style while changing the directory into a student manager.
