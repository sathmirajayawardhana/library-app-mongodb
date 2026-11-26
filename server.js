const express = require("express");
const { MongoClient, ObjectId } = require("mongodb");

const app = express();
app.use(express.json());
app.use(express.static("public"));

const client = new MongoClient("mongodb://127.0.0.1:27017/?replicaSet=rs0");
let db;

app.get("/api/books", async (req, res) => {
  res.json(await db.collection("books").find().toArray());
});

app.get("/api/members", async (req, res) => {
  res.json(await db.collection("members").find().toArray());
});

app.get("/api/loans", async (req, res) => {
  res.json(await db.collection("loan_details").find().toArray());
});

app.get("/api/audit", async (req, res) => {
  res.json(await db.collection("audit_log").find().sort({ time: -1 }).limit(10).toArray());
});

// ADD MEMBER (schema validation + unique index demo)
app.post("/api/members", async (req, res) => {
  try {
    await db.collection("members").insertOne({
      name: req.body.name,
      email: req.body.email
    });
    res.json({ ok: true });
  } catch (e) {
    if (e.code === 11000) return res.status(400).json({ error: "Email already exists (unique index)" });
    if (e.code === 121) return res.status(400).json({ error: "Validation failed: check name and email format" });
    res.status(400).json({ error: e.message });
  }
});

// BORROW (transaction)
app.post("/api/borrow", async (req, res) => {
  const { memberId, bookId } = req.body;
  const session = client.startSession();
  try {
    await session.withTransaction(async () => {
      const r = await db.collection("books").updateOne(
        { _id: new ObjectId(bookId), availableCopies: { $gt: 0 } },
        { $inc: { availableCopies: -1 } },
        { session }
      );
      if (r.modifiedCount === 0) throw new Error("No copies available");

      await db.collection("loans").insertOne({
        memberId: new ObjectId(memberId),
        bookId: new ObjectId(bookId),
        borrowedAt: new Date(),
        returnedAt: null,
        status: "borrowed"
      }, { session });
    });
    res.json({ ok: true });
  } catch (e) {
    res.status(400).json({ error: e.message });
  } finally {
    await session.endSession();
  }
});

// RETURN (transaction)
app.post("/api/return", async (req, res) => {
  const { loanId } = req.body;
  const session = client.startSession();
  try {
    await session.withTransaction(async () => {
      const loan = await db.collection("loans").findOneAndUpdate(
        { _id: new ObjectId(loanId), status: "borrowed" },
        { $set: { status: "returned", returnedAt: new Date() } },
        { session, returnDocument: "before" }
      );
      if (!loan) throw new Error("Loan not found or already returned");

      await db.collection("books").updateOne(
        { _id: loan.bookId },
        { $inc: { availableCopies: 1 } },
        { session }
      );
    });
    res.json({ ok: true });
  } catch (e) {
    res.status(400).json({ error: e.message });
  } finally {
    await session.endSession();
  }
});

client.connect().then(() => {
  db = client.db("librarydb");
  app.listen(3000, () => console.log("Running on http://localhost:3000"));
});