import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import 'dotenv/config';
import itemsRouter from './routes/item.route.js';

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json({ limit: '10mb' }));

app.use('/api/items', itemsRouter);

app.get('/health', (req, res) => res.json({ status: 'OK' }));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Server on port ${PORT}`);
});
