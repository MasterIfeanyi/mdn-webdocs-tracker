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
      <div className="tag-input-box">
        {tags.map((tag, index) => (
          <span key={index} className={`tag-chip ${tag.name === "archived" ? "archived" : ""}`}>
            {tag.name}
            <button type="button" onClick={() => removeTag(index)}>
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
        />
      </div>

      {tags.some((t) => t.isNew) && (
        <div style={{ marginTop: "8px" }}>
          {tags.map((tag, index) =>
            tag.isNew ? (
              <input
                key={index}
                type="text"
                className="input"
                placeholder={`Description for new tag "${tag.name}" (optional, only asked once)`}
                value={tag.description}
                onChange={(e) => updateDescription(index, e.target.value)}
                style={{ marginBottom: "4px" }}
              />
            ) : null
          )}
        </div>
      )}
    </div>
  );
}