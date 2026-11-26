use("librarydb");

db.createCollection("books", {
  validator: { $jsonSchema: {
    bsonType: "object",
    required: ["title", "author", "isbn", "totalCopies", "availableCopies"],
    properties: {
      title: { bsonType: "string" },
      author: { bsonType: "string" },
      isbn: { bsonType: "string" },
      totalCopies: { bsonType: "number", minimum: 0 },
      availableCopies: { bsonType: "number", minimum: 0 }
    }
  }}
});

db.createCollection("members", {
  validator: { $jsonSchema: {
    bsonType: "object",
    required: ["name", "email"],
    properties: {
      name: { bsonType: "string" },
      email: { bsonType: "string", pattern: "^.+@.+$" }
    }
  }}
});

db.createCollection("loans");
db.createCollection("audit_log");

db.books.createIndex({ isbn: 1 }, { unique: true });
db.members.createIndex({ email: 1 }, { unique: true });
db.loans.createIndex({ memberId: 1, status: 1 });

db.createView("available_books", "books", [
  { $match: { availableCopies: { $gt: 0 } } },
  { $project: { _id: 0, title: 1, author: 1, availableCopies: 1 } }
]);

db.createView("loan_details", "loans", [
  { $lookup: { from: "books", localField: "bookId", foreignField: "_id", as: "book" } },
  { $lookup: { from: "members", localField: "memberId", foreignField: "_id", as: "member" } },
  { $unwind: "$book" },
  { $unwind: "$member" },
  { $project: { _id: 1, status: 1, borrowedAt: 1, returnedAt: 1, bookTitle: "$book.title", memberName: "$member.name" } }
]);

db.books.insertMany([
  { title: "Database System Concepts", author: "Silberschatz", isbn: "111", totalCopies: 3, availableCopies: 3 },
  { title: "MongoDB: The Definitive Guide", author: "Shannon Bradshaw", isbn: "222", totalCopies: 2, availableCopies: 2 },
  { title: "Clean Code", author: "Robert Martin", isbn: "333", totalCopies: 2, availableCopies: 2 }
]);

db.members.insertMany([
  { name: "Kasun Perera", email: "kasun@mail.com" },
  { name: "Nimal Silva", email: "nimal@mail.com" }
]);

print("Setup complete");