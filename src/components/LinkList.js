"use client";

import { useQuery } from "@tanstack/react-query";

async function fetchLinks() {
  const res = await fetch("/api/links");
  if (!res.ok) {
    throw new Error("Failed to fetch links");
  }
  return res.json();
}

export default function LinkList() {
  const { data: links, isLoading, isError } = useQuery({
    queryKey: ["links"],
    queryFn: fetchLinks,
  });

  function isArchived(link) {
    return link.tags.some((tag) => tag.name === "archived");
  }

  if (isLoading) return <p>Loading links...</p>;
  if (isError) return <p>Something went wrong loading links.</p>;
  if (links.length === 0) return <p>No links saved yet.</p>;

return (
    <div>
      <h2>Saved Links</h2>
      <ul style={{ listStyle: "none", padding: 0 }}>
        {links.map((link) => (
          <li key={link._id} className="link-card">
            <a href={link.url} target="_blank" rel="noopener noreferrer">
              {link.url}
            </a>

            <div className="link-card-tags">
              {link.tags.map((tag) => (
                <span key={tag._id} className={`tag-chip ${tag.name === "archived" ? "archived" : ""}`}>
                  {tag.name}
                </span>
              ))}
            </div>

            <div className="link-card-actions">
              <button type="button" className="btn">Edit</button>
              <button type="button" className="btn">
                {isArchived(link) ? "Un-archive" : "Archive"}
              </button>
              <button type="button" className="btn">Delete</button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}