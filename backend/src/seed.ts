import mongoose from 'mongoose';
import Wallpaper from './models/Wallpaper';
import dotenv from 'dotenv';

dotenv.config();

const wallpapers = [
  {
    name: 'Nature',
    url: 'https://images.unsplash.com/photo-1482192596544-9eb780fc7f66?q=80&w=1400&auto=format&fit=crop'
  },
  {
    name: 'Mountain',
    url: 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?q=80&w=1400&auto=format&fit=crop'
  },
  {
    name: 'Forest',
    url: 'https://images.unsplash.com/photo-1502082553048-f009c37129b9?q=80&w=1400&auto=format&fit=crop'
  }
];

const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/fuji-plus-erp';

const seedDB = async () => {
  await mongoose.connect(mongoUri);
  await Wallpaper.deleteMany({});
  await Wallpaper.insertMany(wallpapers);
  await mongoose.disconnect();
  console.log('Database seeded!');
};

seedDB();
