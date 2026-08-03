import connectToDatabase from "@/lib/mongoose";
import Link from "@/models/Link";
import Tag from "@/models/Tag";

export async function PUT(request, { params }) {
  await connectToDatabase();

  const { id } = await params;
  const body = await request.json();
  const { url, tags } = body;

  if (!url || !tags || tags.length === 0) {
    return Response.json(
      { error: "Link and at least one tag are required" },
      { status: 400 }
    );
  }

  // Same "find or create" logic we used when creating a link,
  // reused here so editing can also introduce a brand new tag
  // if needed, without duplicating this logic in a second place.
  const tagIds = [];
  for (const t of tags) {
    const name = t.name.toLowerCase().trim();
    let tag = await Tag.findOne({ name });

    if (!tag) {
      tag = await Tag.create({ name, description: t.description || "" });
    }

    tagIds.push(tag._id);
  }

  const updatedLink = await Link.findByIdAndUpdate(
    id,
    { url, tags: tagIds },
    { new: true } // return the updated document, not the old one
  ).populate("tags");

  if (!updatedLink) {
    return Response.json({ error: "Link not found" }, { status: 404 });
  }

  return Response.json(updatedLink);
}

export async function DELETE(request, { params }) {
  await connectToDatabase();

  const { id } = await params;
  const deleted = await Link.findByIdAndDelete(id);

  if (!deleted) {
    return Response.json({ error: "Link not found" }, { status: 404 });
  }

  return Response.json({ message: "Deleted" });
}