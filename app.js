import express from 'express';
import { supabase } from './data/supabase.js';
import { checkId, statuses } from './middleware/validation.js';
import { logger } from './middleware/logger.js';
import { notFound, errorHandler } from './middleware/errors.js';

const app = express();

app.use(logger);
app.use(express.json());

app.get('/', (req, res) => {
  res.json({ name: 'Mangalist API' });
});

app.get('/api/manga', async (req, res) => {
  const status = req.query.status;

  if (status !== undefined && !statuses.includes(status)) {
    return res.status(400).json({ error: 'Use Reading, Completed or Plan to read.' });
  }

  let query = supabase
    .from('manga')
    .select('*')
    .order('created_at')
    .order('id');

  if (status) {
    query = query.eq('status', status);
  }

  const { data, error } = await query;
  if (error) {
    throw error;
  }

  res.json(data);
});

app.get('/api/manga/:id', checkId, async (req, res) => {
  const { data, error } = await supabase
    .from('manga')
    .select('*')
    .eq('id', req.params.id);

  if (error) {
    throw error;
  }

  if (data.length === 0) {
    return res.status(404).json({
      error: 'Manga not found.'
    });
  }

  res.json(data[0]);
});

app.use(notFound);
app.use(errorHandler);

app.listen(3000, () => {
    console.log('Server started');
});
