import connectToDatabase from "@/lib/mongoose";
import Tag from "@/models/Tag";

export async function GET() {
  await connectToDatabase();

  const tags = await Tag.find().sort({ name: 1 });

  return Response.json(tags);
}

export async function POST(request) {
  await connectToDatabase();

  const body = await request.json();
  const { name, description } = body;

  if (!name) {
    return Response.json({ error: "Tag name is required" }, { status: 400 });
  }

  // Check if a tag with this name already exists before creating one.
  // This is our idempotency safeguard, no accidental duplicate tags.
  const existing = await Tag.findOne({ name: name.toLowerCase().trim() });

  if (existing) {
    return Response.json(
      { error: "A tag with this name already exists" },
      { status: 409 }
    );
  }

  const tag = await Tag.create({ name, description: description || "" });

  return Response.json(tag, { status: 201 });
}