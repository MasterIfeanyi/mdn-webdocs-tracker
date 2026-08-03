"use client";

import { useState, useEffect } from "react";

export default function LinkList() {
  const [links, setLinks] = useState([]);
  const [loading, setLoading] = useState(true);



  async function fetchLinks() {
    setLoading(true);
    const res = await fetch("/api/links");
    const data = await res.json();
    setLinks(data);
    setLoading(false);
  }

  useEffect(() => {
    fetchLinks();
  }, []);

  function isArchived(link) {
    return link.tags.some((tag) => tag.name === "archived");
  }

  if (loading) return <p>Loading links...</p>;

  if (links.length === 0) return <p>No links saved yet.</p>;

  return (
    <div>
      <h2>Saved Links</h2>
      <ul style={{ listStyle: "none", padding: 0 }}>
        {links.map((link) => (
          <li
            key={link._id}
            style={{
              border: "1px solid #ccc",
              padding: "12px",
              marginBottom: "12px",
            }}
          >
            <div style={{ marginBottom: "8px" }}>
              <a href={link.url} target="_blank" rel="noopener noreferrer">
                {link.url}
              </a>
            </div>

            <div style={{ marginBottom: "8px", display: "flex", flexWrap: "wrap", gap: "6px" }}>
              {link.tags.map((tag) => (
                <span
                  key={tag._id}
                  style={{
                    background: tag.name === "archived" ? "#e6c200" : "#000",
                    color: tag.name === "archived" ? "#000" : "#fff",
                    borderRadius: "12px",
                    padding: "2px 10px",
                    fontSize: "13px",
                  }}
                >
                  {tag.name}
                </span>
              ))}
            </div>

            <div style={{ display: "flex", gap: "8px" }}>
              <button type="button">Edit</button>
              <button type="button">
                {isArchived(link) ? "Un-archive" : "Archive"}
              </button>
              <button type="button">Delete</button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}