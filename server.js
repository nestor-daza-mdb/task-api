import express from 'express';
import { MongoClient } from 'mongodb';
import 'dotenv/config';

const app = express();
app.use(express.json());

const client = new MongoClient(process.env.MONGODB_URI);
let db;

client.connect().then(() => {
  db = client.db('tasks');
  console.log('Connected to MongoDB');
});

app.post('/tasks', async (req, res) => {
  const { title, priority = 'medium' } = req.body;
  const result = await db.collection('tasks').insertOne({
    title,
    priority,
    completed: false,
    createdAt: new Date()
  });
  res.json({ id: result.insertedId, title, priority });
});

app.get('/tasks', async (req, res) => {
  const { priority, completed } = req.query;
  const filter = {};
  if (priority) filter.priority = priority;
  if (completed !== undefined) filter.completed = completed === 'true';

  const tasks = await db.collection('tasks')
    .find(filter)
    .sort({ createdAt: -1 })
    .toArray();
  res.json(tasks);
});

app.patch('/tasks/:id', async (req, res) => {
  const { ObjectId } = await import('mongodb');
  const result = await db.collection('tasks').updateOne(
    { _id: new ObjectId(req.params.id) },
    { $set: req.body }
  );
  res.json({ modified: result.modifiedCount });
});

app.get('/health', (req, res) => {
  res.json({ status: 'healthy', timestamp: new Date() });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
