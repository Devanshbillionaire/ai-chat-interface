import React from 'react';
import './Spinner.css';

const Spinner = ({ size = 'md', color = 'primary' }) => {
  return (
    <div
      className={`spinner spinner--${size} spinner--${color}`}
      role="status"
      aria-label="Loading"
    >
      <span className="visually-hidden">Loading...</span>
    </div>
  );
};

export default Spinner;
