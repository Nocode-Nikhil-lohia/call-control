import React from 'react';

const BrandMark = ({ size = 36, className = '', title }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 64 64"
    className={className}
    role={title ? 'img' : undefined}
    aria-label={title || undefined}
    aria-hidden={title ? undefined : 'true'}
  >
    <rect width="64" height="64" rx="16" fill="#059669" />
    <rect x="19" y="9" width="26" height="46" rx="8" fill="#07100D" />
    <rect x="22.5" y="15" width="19" height="30" rx="3.5" fill="#F0FDF4" />
    <circle cx="32" cy="49.5" r="1.7" fill="#A7F3D0" />
    <path
      d="M26.8 24.8c0-1.6 1.3-2.9 2.9-2.9h1.2c.5 0 .9.3 1 .8l.9 2.8c.1.5 0 .9-.4 1.2l-1.3 1c1 1.9 2.6 3.5 4.5 4.5l1-1.3c.3-.4.7-.5 1.2-.4l2.8.9c.5.2.8.6.8 1v1.2c0 1.6-1.3 2.9-2.9 2.9-6.4 0-11.7-5.3-11.7-11.7z"
      fill="#059669"
    />
    <path
      d="M46 13.5c3 1.8 5.2 4.9 5.7 8.6"
      fill="none"
      stroke="#A7F3D0"
      strokeWidth="2.4"
      strokeLinecap="round"
    />
  </svg>
);

export default BrandMark;
