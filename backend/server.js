require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

// Import Schemas
const Patient = require('./models/Patient');
const Doctor = require('./models/Doctor');
const Appointment = require('./models/Appointment');

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS and JSON parsing
app.use(cors());
app.use(express.json());

// --------------------------------------------------
// REQUEST LOGGER MIDDLEWARE
// --------------------------------------------------
app.use((req, res, next) => {
  const timestamp = new Date().toISOString();
  console.log(`[${req.method}] ${req.path} [${timestamp}]`);
  next();
});

// --------------------------------------------------
// IN-MEMORY ARRAYS FOR TASK 3
// --------------------------------------------------
const doctors = [
  { id: "doc-1", name: "Dr. Arvind Sharma", email: "arvind@hospital.com", specialisation: "Cardiology", available: true },
  { id: "doc-2", name: "Dr. Priya Patel", email: "priya@hospital.com", specialisation: "Pediatrics", available: true },
  { id: "doc-3", name: "Dr. Joseph Alvares", email: "joseph@hospital.com", specialisation: "Dermatology", available: false }
];

const appointments = [
  {
    patientName: "John Doe",
    doctorName: "Dr. Arvind Sharma",
    date: "2026-08-25",
    timeSlot: "10:00 AM",
    status: "confirmed"
  },
  {
    patientName: "Jane Smith",
    doctorName: "Dr. Priya Patel",
    date: "2026-08-26",
    timeSlot: "02:00 PM",
    status: "pending"
  }
];

// --------------------------------------------------
// IN-MEMORY & MONGOOSE HYBRID ENDPOINTS
// --------------------------------------------------

// GET /api/v1/appointments - Return appointments from MongoDB (fallback to in-memory)
app.get('/api/v1/appointments', async (req, res, next) => {
  try {
    const dbAppointments = await Appointment.find()
      .populate('patientId')
      .populate('doctorId');
      
    if (dbAppointments && dbAppointments.length > 0) {
      // Map MongoDB documents to the flat structure expected by the frontend
      const formattedAppointments = dbAppointments.map(app => ({
        patientName: app.patientId ? app.patientId.name : 'Unknown Patient',
        doctorName: app.doctorId ? app.doctorId.name : 'Unknown Doctor',
        date: app.date,
        timeSlot: app.timeSlot,
        status: app.status || 'pending'
      }));
      
      return res.status(200).json({
        success: true,
        data: formattedAppointments
      });
    }

    // Fallback if DB is empty
    res.status(200).json({
      success: true,
      data: appointments
    });
  } catch (error) {
    console.error("Error fetching appointments from database:", error.message);
    res.status(200).json({
      success: true,
      data: appointments
    });
  }
});

// POST /api/v1/appointments - Create appointment in MongoDB (and sync in-memory)
app.post('/api/v1/appointments', async (req, res, next) => {
  const { patientName, doctorName, date, timeSlot } = req.body;

  if (!patientName || !doctorName || !date || !timeSlot) {
    return res.status(400).json({
      success: false,
      message: "Please provide patientName, doctorName, date, and timeSlot"
    });
  }

  try {
    // 1. Find or create a matching Patient in MongoDB
    let patient = await Patient.findOne({ name: patientName });
    if (!patient) {
      const emailSafe = `${patientName.toLowerCase().replace(/[^a-z0-9]/g, '')}@example.com`;
      patient = new Patient({
        name: patientName,
        email: emailSafe,
        phone: "9999999999",
        bloodGroup: "O+",
        age: 30
      });
      await patient.save();
    }

    // 2. Find matching Doctor in MongoDB
    let doctor = await Doctor.findOne({ name: doctorName });
    if (!doctor) {
      // If not found, use first doctor in DB or create a new one
      doctor = await Doctor.findOne();
      if (!doctor) {
        doctor = new Doctor({
          name: doctorName,
          email: "doctor@example.com",
          specialisation: "General Practitioner",
          available: true
        });
        await doctor.save();
      }
    }

    // 3. Save Appointment document in MongoDB
    const newDbAppointment = new Appointment({
      patientId: patient._id,
      doctorId: doctor._id,
      date,
      timeSlot,
      status: 'pending',
      reason: 'Booked via Web Frontend App'
    });
    await newDbAppointment.save();

    // 4. Sync to local in-memory array for safety
    const newInMemAppointment = {
      patientName,
      doctorName,
      date,
      timeSlot,
      status: 'pending'
    };
    appointments.push(newInMemAppointment);

    res.status(201).json({
      success: true,
      message: "Appointment created successfully in MongoDB!",
      data: newInMemAppointment
    });
  } catch (error) {
    console.error("Error saving appointment to database:", error.message);
    
    // Sync fallback in-memory on error
    const newInMemAppointment = {
      patientName,
      doctorName,
      date,
      timeSlot,
      status: 'pending'
    };
    appointments.push(newInMemAppointment);

    res.status(201).json({
      success: true,
      message: "Appointment created in memory (DB connection error)",
      data: newInMemAppointment
    });
  }
});

// GET /api/v1/doctors - Return doctors from MongoDB (fallback to in-memory)
app.get('/api/v1/doctors', async (req, res, next) => {
  try {
    const dbDoctors = await Doctor.find();
    if (dbDoctors && dbDoctors.length > 0) {
      return res.status(200).json({
        success: true,
        data: dbDoctors
      });
    }

    // Fallback if DB is empty
    res.status(200).json({
      success: true,
      data: doctors
    });
  } catch (error) {
    console.error("Error fetching doctors from database:", error.message);
    res.status(200).json({
      success: true,
      data: doctors
    });
  }
});


// --------------------------------------------------
// MONGODB MONGOOSE DEMONSTRATION ENDPOINTS (TASK 5)
// --------------------------------------------------

// POST /api/v1/db/patients - Create a new Patient in MongoDB
app.post('/api/v1/db/patients', async (req, res, next) => {
  try {
    const { name, email, phone, bloodGroup, age } = req.body;
    const newPatient = new Patient({ name, email, phone, bloodGroup, age });
    const savedPatient = await newPatient.save();
    res.status(201).json({
      success: true,
      message: "Patient created in database successfully",
      data: savedPatient
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(val => val.message);
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: messages
      });
    }
    // Duplicate email key error
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: ["Email already exists in database"]
      });
    }
    next(error);
  }
});

// GET /api/v1/db/patients - Retrieve all Patients from MongoDB
app.get('/api/v1/db/patients', async (req, res, next) => {
  try {
    const dbPatients = await Patient.find();
    res.status(200).json({
      success: true,
      data: dbPatients
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/v1/db/doctors - Create a new Doctor in MongoDB
app.post('/api/v1/db/doctors', async (req, res, next) => {
  try {
    const { name, email, specialisation, available } = req.body;
    const newDoctor = new Doctor({ name, email, specialisation, available });
    const savedDoctor = await newDoctor.save();
    res.status(201).json({
      success: true,
      message: "Doctor created in database successfully",
      data: savedDoctor
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(val => val.message);
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: messages
      });
    }
    next(error);
  }
});

// GET /api/v1/db/doctors - Retrieve all Doctors from MongoDB
app.get('/api/v1/db/doctors', async (req, res, next) => {
  try {
    const dbDoctors = await Doctor.find();
    res.status(200).json({
      success: true,
      data: dbDoctors
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/v1/db/appointments - Create a new Appointment in MongoDB
app.post('/api/v1/db/appointments', async (req, res, next) => {
  try {
    const { patientId, doctorId, date, timeSlot, status, reason } = req.body;
    
    // Validate that patient and doctor exist
    if (patientId && !mongoose.Types.ObjectId.isValid(patientId)) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: ["Invalid Patient ID format"]
      });
    }
    if (doctorId && !mongoose.Types.ObjectId.isValid(doctorId)) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: ["Invalid Doctor ID format"]
      });
    }

    const newAppointment = new Appointment({ patientId, doctorId, date, timeSlot, status, reason });
    const savedAppointment = await newAppointment.save();
    res.status(201).json({
      success: true,
      message: "Appointment created in database successfully",
      data: savedAppointment
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(val => val.message);
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: messages
      });
    }
    next(error);
  }
});

// GET /api/v1/db/appointments - Retrieve all Appointments from MongoDB
app.get('/api/v1/db/appointments', async (req, res, next) => {
  try {
    const dbAppointments = await Appointment.find()
      .populate('patientId')
      .populate('doctorId');
    res.status(200).json({
      success: true,
      data: dbAppointments
    });
  } catch (error) {
    next(error);
  }
});

// --------------------------------------------------
// GLOBAL ERROR-HANDLING MIDDLEWARE
// --------------------------------------------------
app.use((err, req, res, next) => {
  console.error("Unhandle Error logger:", err.message || err);
  res.status(500).json({
    success: false,
    message: "Internal server error"
  });
});

// --------------------------------------------------
// DATABASE CONNECTION AND STARTUP
// --------------------------------------------------
mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log("Connected to MongoDB successfully!");
    app.listen(PORT, () => {
      console.log(`Backend server is running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error("MongoDB connection failed:", err.message);
    console.log("Server starting without MongoDB database connection (Task 3 endpoints will still work)...");
    // Still start server even if DB connection fails so in-memory endpoints function
    app.listen(PORT, () => {
      console.log(`Backend server is running on http://localhost:${PORT}`);
    });
  });
