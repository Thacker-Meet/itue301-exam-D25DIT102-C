import React, { useState, useEffect } from 'react';

const DoctorsPage = () => {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await fetch('http://localhost:5000/api/v1/doctors');
        
        if (!response.ok) {
          throw new Error(`Failed to fetch doctors: Status ${response.status}`);
        }
        
        const json = await response.ok ? await response.json() : null;
        if (json && json.success) {
          setDoctors(json.data);
        } else {
          throw new Error(json ? json.message : 'Unknown error from server');
        }
      } catch (err) {
        console.error(err);
        setError(err.message || 'Something went wrong while fetching doctors.');
      } finally {
        setLoading(false);
      }
    };

    fetchDoctors();
  }, []);

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>Our Specialized Doctors</h1>
        <p className="subtitle">Consult with our high-caliber medical practitioners.</p>
      </div>

      {loading && (
        <div className="loading-state">
          <div className="spinner"></div>
          <p>Loading doctors...</p>
        </div>
      )}

      {error && (
        <div className="error-state">
          <div className="error-icon">⚠️</div>
          <h3>Error Loading Data</h3>
          <p>{error}</p>
          <button className="btn-retry" onClick={() => window.location.reload()}>
            Retry Connection
          </button>
        </div>
      )}

      {!loading && !error && (
        <div className="doctors-list">
          {doctors.length === 0 ? (
            <p className="no-data">No doctors found.</p>
          ) : (
            doctors.map((doctor) => (
              <div key={doctor.id || doctor._id} className="doctor-card">
                <div className="doctor-avatar">🩺</div>
                <div className="doctor-info">
                  <h3>{doctor.name}</h3>
                  <p className="specialisation"><strong>Specialisation:</strong> {doctor.specialisation}</p>
                  <p className="availability">
                    <strong>Status: </strong>
                    <span className={doctor.available ? 'badge-available' : 'badge-unavailable'}>
                      {doctor.available ? 'Available' : 'Not Available'}
                    </span>
                  </p>
                  {doctor.email && <p className="email">📧 {doctor.email}</p>}
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};

export default DoctorsPage;
