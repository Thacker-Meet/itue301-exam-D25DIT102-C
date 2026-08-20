import React from 'react';
import AppointmentCard from '../components/AppointmentCard';

const HomePage = () => {
  return (
    <div className="page-container">
      <div className="hero-section">
        <h1>Hospital Appointment System</h1>
        <p className="subtitle">
          Welcome to MedCare Plus. Plan, book, and manage your health consultations quickly and efficiently.
        </p>
      </div>

      <div className="section">
        <h2>Sample Appointment Verification</h2>
        <p className="section-desc">
          Below is a demonstration card rendering appointment props dynamically:
        </p>
        <div className="cards-grid">
          <AppointmentCard
            patientName="John"
            doctorName="Dr. Smith"
            date="2026-08-20"
            timeSlot="10:00 AM"
            status="confirmed"
          />
          <AppointmentCard
            patientName="Sarah Jenkins"
            doctorName="Dr. Priya Patel"
            date="2026-08-22"
            timeSlot="02:30 PM"
            status="pending"
          />
          <AppointmentCard
            patientName="Robert Downey"
            doctorName="Dr. Joseph Alvares"
            date="2026-08-18"
            timeSlot="11:30 AM"
            status="cancelled"
          />
        </div>
      </div>
    </div>
  );
};

export default HomePage;
