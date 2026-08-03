import connectToDatabase from "@/lib/mongoose";
import Link from "@/models/Link";
import Tag from "@/models/Tag";

export async function GET() {
  await connectToDatabase();
  const links = await Link.find().populate("tags").sort({ createdAt: -1 });
  return Response.json(links);
}

export async function POST(request) {
  await connectToDatabase();

  const body = await request.json();
  const { url, tags } = body;

  if (!url || !tags || tags.length === 0) {
    return Response.json(
      { error: "Link and at least one tag are required" },
      { status: 400 }
    );
  }

  // For each tag typed in, find it if it already exists,
  // otherwise create it. This is where the "only ask for a
  // description once" logic actually lives.
  const tagIds = [];
  for (const t of tags) {
    const name = t.name.toLowerCase().trim();
    let tag = await Tag.findOne({ name });

    if (!tag) {
      tag = await Tag.create({ name, description: t.description || "" });
    }

    tagIds.push(tag._id);
  }

  const link = await Link.create({ url, tags: tagIds });

  return Response.json(link, { status: 201 });
}