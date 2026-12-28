import mongoose from "mongoose";

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  throw new Error("Please define MONGODB_URI in .env.local");
}

type MongooseConnection = Awaited<
  ReturnType<typeof mongoose.connect>
>;

interface MongooseCache {
  conn: MongooseConnection | null;
  promise: Promise<MongooseConnection> | null;
}

declare global {
  var _mongooseCache: MongooseCache | undefined;
}

const cached = global._mongooseCache ?? (global._mongooseCache = {
  conn: null,
  promise: null,
});

async function connectDB(): Promise<MongooseConnection> {
  if (cached.conn) {
    return cached.conn;
  }

  if (!cached.promise) {
    cached.promise = mongoose.connect(MONGODB_URI as string);
  }

  cached.conn = await cached.promise;

  return cached.conn;
}

export default connectDB;