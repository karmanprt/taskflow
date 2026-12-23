require("dotenv").config();
const mongoose = require("mongoose");

async function migrate() {
  await mongoose.connect(process.env.MONGO_URI);

  // Use the raw collection, because "completed" is no longer in the schema
  const result = await mongoose.connection.collection("tasks").updateMany(
    { status: { $exists: false } },
    [
      {
        $set: {
          status: {
            $cond: [{ $eq: ["$completed", true] }, "done", "todo"],
          },
          priority: { $ifNull: ["$priority", "medium"] },
        },
      },
      { $unset: "completed" },
    ],
  );

  console.log(`Migrated ${result.modifiedCount} task(s)`);

  await mongoose.disconnect();
}

migrate().catch((err) => {
  console.error("Migration failed:", err.message);
  process.exit(1);
});