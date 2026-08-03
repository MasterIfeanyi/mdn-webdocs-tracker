"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import TagInput from "@/components/TagInput";
import LinkList from "@/components/LinkList";
import Link from "next/link";
import { useRouter } from "next/navigation";


async function fetchTags() {
    const res = await fetch("/api/tags");
    if (!res.ok) throw new Error("Failed to fetch tags");
    return res.json();
}

async function createLink({ url, tags }) {
    const res = await fetch("/api/links", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url, tags }),
    });

    if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Something went wrong");
    }

    return res.json();
}

export default function AdminPage() {
    const [url, setUrl] = useState("");
    const [tags, setTags] = useState([]);
    const [status, setStatus] = useState("");

    const queryClient = useQueryClient();

    const router = useRouter();

    async function handleLogout() {
        await fetch("/api/logout", { method: "POST" });
        router.push("/login");
    }


    const { data: existingTags = [] } = useQuery({
        queryKey: ["tags"],
        queryFn: fetchTags,
    });

    const mutation = useMutation({
        mutationFn: createLink,
        onSuccess: () => {
            setStatus("Saved!");
            setUrl("");
            setTags([]);
            // Tell React Query these two cached lists are now stale,
            // so it refetches them automatically. This is what makes
            // the LinkList below update itself without a page reload,
            // and what makes a newly created tag show up in TagInput
            // right away too.
            queryClient.invalidateQueries({ queryKey: ["links"] });
            queryClient.invalidateQueries({ queryKey: ["tags"] });
        },
        onError: (error) => {
            setStatus(error.message);
        },
    });

    function handleSubmit(e) {
        e.preventDefault();

        if (tags.length === 0) {
            setStatus("Add at least one tag");
            return;
        }

        setStatus("Saving...");
        mutation.mutate({ url, tags });
    }

    return (
        <main className="page">
            <div className="admin-nav">
                <Link href="/" target="_blank">View Public Page ↗</Link>
                <button type="button" className="btn" onClick={handleLogout}>
                    Log Out
                </button>
            </div>
            
            <h1>Add Link</h1>
            <form onSubmit={handleSubmit}>
                <div className="field">
                    <label>Link</label>
                    <input
                        type="url"
                        className="input"
                        value={url}
                        onChange={(e) => setUrl(e.target.value)}
                        placeholder="https://github.com/..."
                        required
                    />
                </div>

                <div className="field">
                    <label>Tags</label>
                    <TagInput tags={tags} setTags={setTags} existingTags={existingTags} />
                </div>

                <button type="submit" disabled={mutation.isPending} className="btn btn-primary">
                    {mutation.isPending ? "Saving..." : "Save"}
                </button>
            </form>

            {status && <p className="status-message">{status}</p>}

            <hr className="divider" />

            <LinkList />
        </main>
    );
}