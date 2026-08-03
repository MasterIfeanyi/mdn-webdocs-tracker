import connectToDatabase from "@/lib/mongoose";
import Link from "@/models/Link";
import Tag from "@/models/Tag";

export async function GET() {
    await connectToDatabase();

    const allTags = await Tag.find().sort({ name: 1 });
    const allLinks = await Link.find().populate("tags");

    // Build a grouped structure: one entry per tag, containing that
    // tag's description and only the non-archived links under it.
    // We deliberately skip the "archived" tag itself, it's an internal
    // admin concept, not something a recruiter needs to see as a category.

    // This will give us all the links that belong to a particular tag.
    // Translation
    //  - link 1
    //  - link 2
    //  - link 3
    const grouped = allTags
        .filter((tag) => tag.name !== "archived")
        .map((tag) => {
            const linksForTag = allLinks.filter((link) => {
                const tagNames = link.tags.map((t) => t.name);
                const hasThisTag = tagNames.includes(tag.name);
                const isArchived = tagNames.includes("archived");
                return hasThisTag && !isArchived;
            });

            return {
                name: tag.name,
                description: tag.description,
                links: linksForTag.map((link) => ({
                    _id: link._id,
                    url: link.url,
                })),
            };
        })
        // Don't show empty tag sections on the public page, no point
        // showing a "bugs" heading with zero links under it.
        .filter((tag) => tag.links.length > 0);

    return Response.json(grouped);
}