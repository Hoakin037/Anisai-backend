import express from 'express';
import cors from 'cors';
import { initDatabase, pool } from './config/db';
import { PORT, HOST } from './config/env';
import rootRouter from './routes';

const app = express();

app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());

app.use('/api', rootRouter);

async function startServer() {
  try {
    const client = await pool.connect();
    console.log(' Подключено к psql');
    client.release();

    await initDatabase();

    app.listen(PORT, HOST, () => {
      console.log(`Сервер запущен на http://${HOST}:${PORT}`);
    });
  } catch (err) {
    console.error('Ошибка при запуске сервера:', err);
  }
}

startServer();