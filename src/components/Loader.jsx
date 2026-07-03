import React from 'react';
import Spinner from './ui/Spinner.jsx';
import './Loader.css';

/**
 * Full-screen loading overlay — used during heavy async operations.
 */
const Loader = ({ message = 'Loading…' }) => (
  <div className="loader-overlay" role="status" aria-label={message}>
    <div className="loader-box">
      <Spinner size="lg" color="primary" />
      <p className="loader-message">{message}</p>
    </div>
  </div>
);

export default Loader;
