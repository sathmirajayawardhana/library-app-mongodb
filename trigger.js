const { MongoClient } = require("mongodb");

async function main() {
  const client = new MongoClient("mongodb://127.0.0.1:27017/?replicaSet=rs0");
  await client.connect();
  const db = client.db("librarydb");

  const stream = db.collection("loans").watch([], { fullDocument: "updateLookup" });
  console.log("Trigger running... waiting for changes");

  stream.on("change", async (change) => {
    let action = null;
    if (change.operationType === "insert") action = "BORROW";
    if (change.operationType === "update" && change.fullDocument && change.fullDocument.status === "returned") action = "RETURN";

    if (action) {
      await db.collection("audit_log").insertOne({
        action: action,
        loanId: change.fullDocument._id,
        memberId: change.fullDocument.memberId,
        bookId: change.fullDocument.bookId,
        time: new Date()
      });
      console.log(action + " logged for loan " + change.fullDocument._id);
    }
  });
}

main();