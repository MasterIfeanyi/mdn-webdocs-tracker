"use client";

import { useQuery } from "@tanstack/react-query";
import TagSection from "@/components/TagSection";

async function fetchPublicData() {
  const res = await fetch("/api/public");
  if (!res.ok) throw new Error("Failed to fetch");
  return res.json();
}

export default function PublicPage() {
  const { data: groups, isLoading, isError } = useQuery({
    queryKey: ["public"],
    queryFn: fetchPublicData,
  });

  if (isLoading) return <main className="page"><p>Loading...</p></main>;
  if (isError) return <main className="page"><p>Something went wrong.</p></main>;

  return (
    <main className="page public-page">
      <h1>MDN web docs Contributions</h1>

      {groups.length === 0 ? (
        <p>Nothing to show yet.</p>
      ) : (
        groups.map((group) => (
          <TagSection
            key={group.name}
            name={group.name}
            description={group.description}
            links={group.links}
          />
        ))
      )}
    </main>
  );
}