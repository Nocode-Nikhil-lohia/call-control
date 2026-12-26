import React from 'react';
import { statusTone } from '../utils/format';

const StatusBadge = ({ status, dot = true }) => (
  <span className={`status-badge status-badge--${statusTone(status)}`}>
    {dot && <span className="status-badge-dot" aria-hidden="true" />}
    {status || 'New'}
  </span>
);

export default StatusBadge;
