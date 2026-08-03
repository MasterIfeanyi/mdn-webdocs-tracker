"use client";

import { useState } from "react";

export default function TagSection({ name, description, links }) {
  const [isOpen, setIsOpen] = useState(true);

  return (
    <div className="tag-section">
      <button
        type="button"
        className="tag-section-header"
        onClick={() => setIsOpen(!isOpen)}
      >
        <span className={`caret ${isOpen ? "open" : ""}`}>▸</span>
        <span className="tag-section-name">{name}</span>
        <span className="tag-section-count">({links.length})</span>
      </button>

      {isOpen && (
        <div className="tag-section-body">
          {description && <p className="tag-section-description">{description}</p>}
          <ul className="tag-section-links">
            {links.map((link) => (
              <li key={link._id}>
                <a href={link.url} target="_blank" rel="noopener noreferrer">
                  {link.url}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}