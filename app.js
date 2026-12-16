import express from 'express';
import { logger } from './middleware/logger.js';
import { notFound, errorHandler } from './middleware/errors.js';

const app = express();

app.use(logger);
app.use(express.json());

app.get('/', (req, res) => {
  res.json({ name: 'Mangalist API' });
});

app.use(notFound);
app.use(errorHandler);

app.listen(3000, () => {
    console.log('Server started');
});
