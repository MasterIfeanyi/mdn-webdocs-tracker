"use client";

import { useState } from "react";

export default function TagInput({ tags, setTags, existingTags }) {
  const [inputText, setInputText] = useState("");

  function isExistingTag(name) {
    return existingTags.some((t) => t.name === name.toLowerCase().trim());
  }

  function addTag() {
    const name = inputText.trim();
    if (!name) return;

    const alreadyAdded = tags.some(
      (t) => t.name.toLowerCase() === name.toLowerCase()
    );
    if (alreadyAdded) {
      setInputText("");
      return;
    }

    setTags([...tags, { name, description: "", isNew: !isExistingTag(name) }]);
    setInputText("");
  }

  function handleKeyDown(e) {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addTag();
    }
  }

  function removeTag(index) {
    setTags(tags.filter((_, i) => i !== index));
  }

  function updateDescription(index, description) {
    const updated = [...tags];
    updated[index] = { ...updated[index], description };
    setTags(updated);
  }

  return (
    <div>
      <div
        style={{
          border: "1px solid #ccc",
          padding: "8px",
          display: "flex",
          flexWrap: "wrap",
          gap: "8px",
        }}
      >
        {tags.map((tag, index) => (
          <span
            key={index}
            style={{
              background: "#000",
              color: "#fff",
              borderRadius: "16px",
              padding: "4px 10px",
              display: "inline-flex",
              alignItems: "center",
              gap: "6px",
            }}
          >
            {tag.name}
            <button
              type="button"
              onClick={() => removeTag(index)}
              style={{ background: "none", border: "none", color: "#fff", cursor: "pointer" }}
            >
              x
            </button>
          </span>
        ))}
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={addTag}
          placeholder="Add tag"
          style={{ border: "none", outline: "none", flex: 1, minWidth: "100px" }}
        />
      </div>

      {tags.some((t) => t.isNew) && (
        <div style={{ marginTop: "8px" }}>
          {tags.map((tag, index) =>
            tag.isNew ? (
              <input
                key={index}
                type="text"
                placeholder={`Description for new tag "${tag.name}" (optional, only asked once)`}
                value={tag.description}
                onChange={(e) => updateDescription(index, e.target.value)}
                style={{ width: "100%", padding: "6px", marginBottom: "4px" }}
              />
            ) : null
          )}
        </div>
      )}
    </div>
  );
}