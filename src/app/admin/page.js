"use client";

import { useState, useEffect } from "react";
import TagInput from "@/components/TagInput";
import LinkList from "@/components/LinkList";

export default function AdminPage() {
  const [url, setUrl] = useState("");
  const [tags, setTags] = useState([]);
  const [existingTags, setExistingTags] = useState([]);
  const [status, setStatus] = useState("");

  useEffect(() => {
    fetchTags();
  }, []);

  async function fetchTags() {
    const res = await fetch("/api/tags");
    const data = await res.json();
    setExistingTags(data);
  }

  async function handleSubmit(e) {
    e.preventDefault();

    if (tags.length === 0) {
      setStatus("Add at least one tag");
      return;
    }

    setStatus("Saving...");

    const res = await fetch("/api/links", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url, tags }),
    });

    if (res.ok) {
      setStatus("Saved!");
      setUrl("");
      setTags([]);
      fetchTags(); // pick up any brand new tags we just created
    } else {
      const data = await res.json();
      setStatus(data.error || "Something went wrong");
    }
  }

  return (
    <main style={{ maxWidth: "600px", margin: "40px auto", padding: "0 20px" }}>
      <h1>Add Link</h1>
      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: "16px" }}>
          <label style={{ display: "block", marginBottom: "4px" }}>Link</label>
          <input
            type="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://github.com/..."
            required
            style={{ width: "100%", padding: "8px" }}
          />
        </div>

        <div style={{ marginBottom: "16px" }}>
          <label style={{ display: "block", marginBottom: "4px" }}>Tags</label>
          <TagInput tags={tags} setTags={setTags} existingTags={existingTags} />
        </div>

        <button type="submit" style={{ padding: "8px 16px" }}>
          Save
        </button>
      </form>

      {status && <p style={{ marginTop: "16px" }}>{status}</p>}

      <hr style={{ margin: "40px 0" }} />

      <LinkList />
    </main>
  );
}