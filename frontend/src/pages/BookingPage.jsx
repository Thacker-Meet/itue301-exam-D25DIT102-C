import React, { useState } from 'react';

const BookingPage = () => {
  // Use state to manage form fields (State 1)
  const [formData, setFormData] = useState({
    patientName: '',
    doctorName: '',
    date: '',
    timeSlot: '10:00 AM'
  });

  // Use state to display last submitted appointment details (State 2)
  const [submittedPatient, setSubmittedPatient] = useState('');
  const [submitMessage, setSubmitMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const doctorsList = [
    "Dr. Arvind Sharma",
    "Dr. Priya Patel",
    "Dr. Joseph Alvares"
  ];

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prevData) => ({
      ...prevData,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.patientName || !formData.doctorName || !formData.date || !formData.timeSlot) {
      setSubmitMessage('Please fill in all the required fields.');
      return;
    }

    try {
      setIsSubmitting(true);
      setSubmitMessage('');

      const response = await fetch('http://localhost:5000/api/v1/appointments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      });

      const result = await response.json();

      if (response.ok && result.success) {
        setSubmittedPatient(formData.patientName);
        setSubmitMessage(`Success: Appointment for ${formData.patientName} has been booked!`);
        // Reset form
        setFormData({
          patientName: '',
          doctorName: '',
          date: '',
          timeSlot: '10:00 AM'
        });
      } else {
        setSubmitMessage(`Failed to submit: ${result.message || 'Error occurred'}`);
      }
    } catch (err) {
      console.error(err);
      setSubmitMessage('Failed to connect to the backend server to save the appointment.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>Book an Appointment</h1>
        <p className="subtitle">Fill out the form below to secure a consultation slot.</p>
      </div>

      <div className="booking-layout">
        <div className="form-card">
          {/* Live Patient Name Preview */}
          <div className="patient-preview">
            <h3>Live Preview</h3>
            <p>
              Booking appointment for:{' '}
              <span className="live-name">
                {formData.patientName ? formData.patientName : '(Enter patient name below)'}
              </span>
            </p>
          </div>

          <form onSubmit={handleSubmit} className="booking-form">
            <div className="form-group">
              <label htmlFor="patientName">Patient Name <span className="req">*</span></label>
              <input
                type="text"
                id="patientName"
                name="patientName"
                placeholder="Enter patient full name"
                value={formData.patientName}
                onChange={handleInputChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="doctorName">Doctor <span className="req">*</span></label>
              <select
                id="doctorName"
                name="doctorName"
                value={formData.doctorName}
                onChange={handleInputChange}
                required
              >
                <option value="">-- Choose a Doctor --</option>
                {doctorsList.map((doc, idx) => (
                  <option key={idx} value={doc}>{doc}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="date">Appointment Date <span className="req">*</span></label>
              <input
                type="date"
                id="date"
                name="date"
                value={formData.date}
                onChange={handleInputChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="timeSlot">Preferred Time Slot <span className="req">*</span></label>
              <select
                id="timeSlot"
                name="timeSlot"
                value={formData.timeSlot}
                onChange={handleInputChange}
                required
              >
                <option value="09:00 AM">09:00 AM</option>
                <option value="10:00 AM">10:00 AM</option>
                <option value="11:00 AM">11:00 AM</option>
                <option value="02:00 PM">02:00 PM</option>
                <option value="03:00 PM">03:00 PM</option>
                <option value="04:00 PM">04:00 PM</option>
              </select>
            </div>

            <button type="submit" className="btn-submit" disabled={isSubmitting}>
              {isSubmitting ? 'Booking...' : 'Book Appointment'}
            </button>
          </form>

          {submitMessage && (
            <div className={`message-banner ${submitMessage.startsWith('Success') ? 'msg-success' : 'msg-error'}`}>
              {submitMessage}
            </div>
          )}

          {submittedPatient && (
            <div className="submitted-info">
              <p>📌 Last booking successfully created for: <strong>{submittedPatient}</strong></p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default BookingPage;
