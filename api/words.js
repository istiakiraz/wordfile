import { MongoClient, ObjectId } from "mongodb";

let clientPromise;
async function getWords() {
  if (!process.env.MONGODB_URI) throw new Error("MONGODB_URI is not set");
  clientPromise ??= new MongoClient(process.env.MONGODB_URI).connect().catch((e) => {
    clientPromise = undefined;
    throw e;
  });
  return (await clientPromise).db("wortschmiede").collection("words");
}

export default async function handler(req, res) {
  try {
    const password = process.env.APP_PASSWORD;
    if (req.method !== "GET" && password && req.headers["x-app-password"] !== encodeURIComponent(password))
      return res.status(401).json({ error: "Wrong password" });

    const words = await getWords();
    const { id } = req.query;

    if (req.method === "GET")
      return res.json(await words.find().sort({ createdAt: -1 }).toArray());

    if (req.method !== "POST" && !ObjectId.isValid(id))
      return res.status(400).json({ error: "Invalid id" });

    if (req.method === "DELETE") {
      await words.deleteOne({ _id: new ObjectId(id) });
      return res.json({ ok: true });
    }

    if (req.method === "POST" || req.method === "PUT") {
      const article = String(req.body?.article ?? "");
      const german = String(req.body?.german ?? "").trim();
      const english = String(req.body?.english ?? "").trim();
      if (!["", "der", "die", "das"].includes(article) || !german || !english)
        return res.status(400).json({ error: "German word and English meaning are required" });

      const duplicate = await words.findOne({ article, german });
      if (duplicate && String(duplicate._id) !== id)
        return res.status(409).json({ error: "This word is already added" });

      const data = { article, german, english };
      if (req.method === "POST") await words.insertOne({ ...data, createdAt: new Date() });
      else await words.updateOne({ _id: new ObjectId(id) }, { $set: data });
      return res.json({ ok: true });
    }

    return res.status(405).json({ error: "Method not allowed" });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: "Database error. Check MONGODB_URI and Atlas network access." });
  }
}
