import mongoose from 'mongoose';
import WarehouseType from './models/WarehouseType';
import dotenv from 'dotenv';

dotenv.config();

const warehouseTypes = [
  {
    name: 'مكونات خام'
  },
  {
    name: 'تصنيع'
  },
  {
    name: 'اختبار'
  },
  {
    name: 'مبيعات'
  }
];

const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/fuji-plus-erp';

const seedWarehouseTypes = async () => {
  await mongoose.connect(mongoUri);
  await WarehouseType.deleteMany({});
  await WarehouseType.insertMany(warehouseTypes);
  await mongoose.disconnect();
  console.log('Warehouse types seeded!');
};

seedWarehouseTypes();