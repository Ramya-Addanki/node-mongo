// File: server.js
const express = require('express');
const { MongoClient, ObjectId } = require('mongodb');

const app = express();
app.use(express.json()); // Parse JSON request bodies

const url = "mongodb://127.0.0.1:27017/";
const client = new MongoClient(url);
let collection;

async function connectDB() {
  try {
    await client.connect();
    const db = client.db("mo");
    collection = db.collection("mon");
    console.log("Connected to MongoDB");
  } catch (err) {
    console.error(err);
  }
}


app.post('/users', async (req, res) => {
  try {
    const newUser = req.body; // { name, age, email }
    const result = await collection.insertOne(newUser);
    res.status(201).json({ insertedId: result.insertedId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


app.get('/users', async (req, res) => {
  try {
    const users = await collection.find({}).toArray();
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


app.get('/users/:id', async (req, res) => {
  try {
    const user = await collection.findOne({ _id: new ObjectId(req.params.id) });
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/users/:id', async (req, res) => {
  try {
    const updated = await collection.updateOne(
      { _id: new ObjectId(req.params.id) },
      { $set: req.body }
    );
    res.json({ matched: updated.matchedCount, modified: updated.modifiedCount });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


app.delete('/users/:id', async (req, res) => {
  try {
    const deleted = await collection.deleteOne({ _id: new ObjectId(req.params.id) });
    res.json({ deletedCount: deleted.deletedCount });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


app.get('/users/lookup', async (req, res) => {
  try {
    const result = await collection.aggregate([
      {
        $lookup: {
          from: "mon",          
          localField: "name",
          foreignField: "name",
          as: "matching_docs"
        }
      }
    ]).toArray();
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


connectDB().then(() => {
  app.listen(3000, () => {
    console.log("Server running on http://localhost:3000");
  });
});