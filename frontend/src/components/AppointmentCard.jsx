import React from 'react';

const AppointmentCard = ({ patientName, doctorName, date, timeSlot, status }) => {
  // Normalize status for safe CSS class mapping
  const normalizedStatus = status ? status.toLowerCase() : 'pending';

  return (
    <div className="appointment-card">
      <div className="card-header">
        <h3>Appointment Detail</h3>
        <span className={`status-badge status-${normalizedStatus}`}>
          {status}
        </span>
      </div>
      <div className="card-body">
        <p><strong>Patient:</strong> {patientName}</p>
        <p><strong>Doctor:</strong> {doctorName}</p>
        <p><strong>Date:</strong> {date}</p>
        <p><strong>Time:</strong> {timeSlot}</p>
      </div>
    </div>
  );
};

export default AppointmentCard;
