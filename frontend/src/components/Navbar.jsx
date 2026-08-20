import React from 'react';
import { Link, useLocation } from 'react-router-dom';

const Navbar = () => {
  const location = useLocation();

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-logo">
          MedCare Plus
        </Link>
        <ul className="navbar-links">
          <li>
            <Link to="/" className={location.pathname === '/' ? 'active' : ''}>
              Home
            </Link>
          </li>
          <li>
            <Link to="/doctors" className={location.pathname === '/doctors' ? 'active' : ''}>
              Doctors
            </Link>
          </li>
          <li>
            <Link to="/booking" className={location.pathname === '/booking' ? 'active' : ''}>
              Booking
            </Link>
          </li>
        </ul>
      </div>
    </nav>
  );
};

export default Navbar;
