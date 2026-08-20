# Hospital Appointment System

MedCare Plus is a clean, lightweight web application built for private hospitals to manage doctors, patients, and scheduling. It contains a React frontend, Node.js + Express backend, and a local MongoDB connection using Mongoose.

## Technologies Used

* **Frontend:** React + JavaScript, Vite (scaffolder), React Router DOM (v6)
* **Backend:** Node.js + Express.js, CORS, Dotenv, Mongoose
* **Database:** MongoDB Community Server (Local) & MongoDB Compass (GUI Client)
* **Styling:** Vanilla CSS (no frameworks)

---

## Project Structure

```text
itue301-exam-D25DIT102-C/
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   └── AppointmentCard.jsx
│   │   ├── pages/
│   │   │   ├── HomePage.jsx
│   │   │   ├── DoctorsPage.jsx
│   │   │   └── BookingPage.jsx
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   └── package.json
│
├── backend/
│   ├── models/
│   │   ├── Patient.js
│   │   ├── Doctor.js
│   │   └── Appointment.js
│   ├── server.js
│   ├── package.json
│   └── .env
│
├── .env.example
├── .gitignore
└── README.md
```

---

## Installation & Setup

### 1. Backend Setup

1. Open your terminal and navigate to the `backend/` folder:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file inside the `backend/` folder with the following contents:
   ```env
   MONGO_URI=mongodb://127.0.0.1:27017/hospital_db
   PORT=5000
   ```
4. Start the backend:
   ```bash
   npm start
   ```
   *The backend runs on `http://localhost:5000`.*

### 2. Frontend Setup

1. Open a new terminal and navigate to the `frontend/` folder:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the frontend development server:
   ```bash
   npm run dev
   ```
   *The frontend runs on `http://localhost:5173/` (or `5174` if `5173` is busy).*

---

## MongoDB Setup & Connection

1. Make sure your local MongoDB Server is installed and running on `mongodb://127.0.0.1:27017`.
2. Connect to MongoDB locally using MongoDB Compass.
3. Your backend automatically creates the database `hospital_db` and collections upon inserting documents.

---

## API Endpoints

### In-Memory Endpoints (Task 3)
* `GET /api/v1/doctors` - Retrieve list of available doctors.
* `GET /api/v1/appointments` - Retrieve list of scheduled appointments.
* `POST /api/v1/appointments` - Create a new appointment in memory.

### MongoDB Mongoose Endpoints (Task 5)
* `GET /api/v1/db/patients` - List all patients in MongoDB.
* `POST /api/v1/db/patients` - Create patient in MongoDB.
* `GET /api/v1/db/doctors` - List all doctors in MongoDB.
* `POST /api/v1/db/doctors` - Create doctor in MongoDB.
* `GET /api/v1/db/appointments` - List all populated appointments in MongoDB.
* `POST /api/v1/db/appointments` - Create appointment in MongoDB.

---

## Testing & Mongoose Validation

### 1. Create Patient (Valid)
* **Method:** `POST`
* **URL:** `http://localhost:5000/api/v1/db/patients`
* **Body (JSON):**
  ```json
  {
    "name": "Meet Thacker",
    "email": "meet@example.com",
    "phone": "9876543210",
    "bloodGroup": "A+",
    "age": 20
  }
  ```

### 2. Test Validation Error (Invalid Blood Group)
* **Method:** `POST`
* **URL:** `http://localhost:5000/api/v1/db/patients`
* **Body (JSON):**
  ```json
  {
    "name": "Test Patient",
    "email": "invalid@example.com",
    "bloodGroup": "X+",
    "age": 20
  }
  ```
* **Expected Response:**
  ```json
  {
    "success": false,
    "message": "Validation failed",
    "errors": [
      "Blood group is invalid"
    ]
  }
  ```
