import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const port = Number(process.env.PORT) || 3000;

app.use(helmet());
app.use(morgan('dev'));
app.use(cors({
  origin: process.env.CORS_ORIGIN?.split(',') || ['http://localhost:5173'],
  credentials: true,
}));
app.use(express.json({ limit: '1mb' }));
app.use(express.static('public'));

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 1000,
});
app.use(limiter);

app.get('/', (req, res) => {
  res.send('Hello World!');
});

const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/fuji-plus-erp';
mongoose.connect(mongoUri)
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.log(err));

app.listen(port, () => {
  console.log(`Server is running on port: ${port}`);
});

import accounts from './routes/accounts';
import products from './routes/products';
import warehouses from './routes/warehouses';
import billOfMaterials from './routes/billOfMaterials';
import workOrders from './routes/workOrders';
import transactions from './routes/transactions';
import treasuries from './routes/treasuries';
import warehouseTypes from './routes/warehouseTypes';
import treasuryTypes from './routes/treasuryTypes';
import wallpapers from './routes/wallpapers';

app.use('/accounts', accounts);
app.use('/products', products);
app.use('/warehouses', warehouses);
app.use('/billOfMaterials', billOfMaterials);
app.use('/workOrders', workOrders);
app.use('/transactions', transactions);
app.use('/treasuries', treasuries);
app.use('/warehouseTypes', warehouseTypes);
app.use('/treasuryTypes', treasuryTypes);
app.use('/wallpapers', wallpapers);
