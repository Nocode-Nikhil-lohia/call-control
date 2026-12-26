import React from 'react';
import { ArrowUpRight } from 'lucide-react';

const Footer = ({ onOpenAbout }) => (
  <footer className="footer">
    <div className="footer-inner">
      <div className="footer-left">
        <span className="footer-dot" aria-hidden="true" />
        <span>Call Control · AI call center</span>
        <span className="footer-sep" aria-hidden="true">/</span>
        <span>Built with Vapi, Vobiz &amp; HubSpot</span>
      </div>
      <button type="button" className="footer-credit" onClick={onOpenAbout}>
        <span className="footer-credit-label">A portfolio project by</span>
        <strong>Nikhil Lohia</strong>
        <span className="footer-credit-cta">
          Read the case study
          <ArrowUpRight size={14} />
        </span>
      </button>
    </div>
  </footer>
);

export default Footer;
