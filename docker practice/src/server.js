require('dotenv').config();
const express = require('express');
const { randomUUID } = require('crypto');

const PORT = process.env.PORT || 3000;
const app = express();

app.use(express.json());

// In-memory item store (clears on restart)
const items = [];

app.get('/', (req, res) => {
  res.json({ message: 'Simple backend is running' });
});

app.get('/health', (req, res) => {
  res.json({ status: 'ok', uptime: process.uptime() });
});

app.get('/items', (req, res) => {
  const sorted = [...items].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  res.json(sorted);
});

app.post('/items', (req, res) => {
  const name = typeof req.body.name === 'string' ? req.body.name.trim() : '';
  if (!name) {
    return res.status(400).json({ error: 'name is required' });
  }

  const newItem = {
    id: randomUUID(),
    name,
    createdAt: new Date().toISOString()
  };
  items.push(newItem);
  res.status(201).json(newItem);
});

app.delete('/items/:id', (req, res) => {
  const idx = items.findIndex(item => item.id === req.params.id);
  if (idx === -1) {
    return res.status(404).json({ error: 'item not found' });
  }
  const [removed] = items.splice(idx, 1);
  res.json({ deleted: removed.id });
});

app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});
