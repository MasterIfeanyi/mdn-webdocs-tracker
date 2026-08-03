"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import TagInput from "@/components/TagInput";

async function fetchLinks() {
    const res = await fetch("/api/links");
    if (!res.ok) throw new Error("Failed to fetch links");
    return res.json();
}

async function fetchTags() {
    const res = await fetch("/api/tags");
    if (!res.ok) throw new Error("Failed to fetch tags");
    return res.json();
}

async function updateLink({ id, url, tags }) {
    const res = await fetch(`/api/links/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url, tags }),
    });

    if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Something went wrong");
    }

    return res.json();
}

async function deleteLink(id) {
    const res = await fetch(`/api/links/${id}`, {
        method: "DELETE",
    });

    if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Something went wrong");
    }

    return res.json();
}

export default function LinkList() {
    const [editingId, setEditingId] = useState(null);
    const [editUrl, setEditUrl] = useState("");
    const [editTags, setEditTags] = useState([]);

    const queryClient = useQueryClient();

    const { data: links, isLoading, isError } = useQuery({
        queryKey: ["links"],
        queryFn: fetchLinks,
    });

    const { data: existingTags = [] } = useQuery({
        queryKey: ["tags"],
        queryFn: fetchTags,
    });

    const mutation = useMutation({
        mutationFn: updateLink,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["links"] });
            queryClient.invalidateQueries({ queryKey: ["tags"] });
            setEditingId(null);
        },
    });

    function isArchived(link) {
        return link.tags.some((tag) => tag.name === "archived");
    }

    const archiveMutation = useMutation({
        mutationFn: updateLink,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["links"] });
        },
    });

    function toggleArchive(link) {
        const archived = isArchived(link);

        const newTags = archived
            ? link.tags.filter((t) => t.name !== "archived").map((t) => ({ name: t.name, description: t.description, isNew: false }))
            : [...link.tags.map((t) => ({ name: t.name, description: t.description, isNew: false })), { name: "archived", description: "", isNew: false }];

        archiveMutation.mutate({ id: link._id, url: link.url, tags: newTags });
    }

    const deleteMutation = useMutation({
        mutationFn: deleteLink,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["links"] });
        },
    });

    function handleDelete(link) {
        const confirmed = window.confirm(
            `Delete this link?\n\n${link.url}\n\nThis cannot be undone.`
        );
        if (confirmed) {
            deleteMutation.mutate(link._id);
        }
    }

    function startEditing(link) {
        setEditingId(link._id);
        setEditUrl(link.url);
        // Reshape the tags into the same format TagInput expects,
        // {name, description, isNew}, matching what the Add Link form uses.
        // isNew is false here since these tags already exist in the database.
        setEditTags(
            link.tags.map((tag) => ({
                name: tag.name,
                description: tag.description,
                isNew: false,
            }))
        );
    }

    function cancelEditing() {
        setEditingId(null);
        setEditUrl("");
        setEditTags([]);
    }

    function handleUpdateSubmit(e, linkId) {
        e.preventDefault();
        mutation.mutate({ id: linkId, url: editUrl, tags: editTags });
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
                        {editingId === link._id ? (
                            <form onSubmit={(e) => handleUpdateSubmit(e, link._id)}>
                                <div className="field">
                                    <label>Link</label>
                                    <input
                                        type="url"
                                        className="input"
                                        value={editUrl}
                                        onChange={(e) => setEditUrl(e.target.value)}
                                        required
                                    />
                                </div>

                                <div className="field">
                                    <label>Tags</label>
                                    <TagInput
                                        tags={editTags}
                                        setTags={setEditTags}
                                        existingTags={existingTags}
                                    />
                                </div>

                                <div className="link-card-actions">
                                    <button type="submit" className="btn btn-primary" disabled={mutation.isPending}>
                                        {mutation.isPending ? "Saving..." : "Save"}
                                    </button>
                                    <button type="button" className="btn" onClick={cancelEditing}>
                                        Cancel
                                    </button>
                                </div>
                            </form>
                        ) : (
                            <>
                                <a href={link.url} target="_blank" rel="noopener noreferrer">
                                    {link.url}
                                </a>

                                <div className="link-card-tags">
                                    {link.tags.map((tag) => (
                                        <span
                                            key={tag._id}
                                            className={`tag-chip ${tag.name === "archived" ? "archived" : ""}`}
                                        >
                                            {tag.name}
                                        </span>
                                    ))}
                                </div>

                                <div className="link-card-actions">
                                    <button type="button" className="btn" onClick={() => startEditing(link)}>
                                        Edit
                                    </button>
                                    <button
                                        type="button"
                                        className="btn"
                                        onClick={() => toggleArchive(link)}
                                        disabled={archiveMutation.isPending}
                                    >
                                        {isArchived(link) ? "Un-archive" : "Archive"}
                                    </button>
                                    <button
                                        type="button"
                                        className="btn"
                                        onClick={() => handleDelete(link)}
                                        disabled={deleteMutation.isPending}
                                    >
                                        Delete
                                    </button>
                                </div>
                            </>
                        )}
                    </li>
                ))}
            </ul>
        </div>
    );
}