import mongoose, { Schema, Document } from 'mongoose';

export interface IWallpaper extends Document {
  name: string;
  url: string;
}

const WallpaperSchema: Schema = new Schema({
  name: { type: String, required: true },
  url: { type: String, required: true },
});

export default mongoose.model<IWallpaper>('Wallpaper', WallpaperSchema);
