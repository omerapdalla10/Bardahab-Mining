import { MongoMemoryServer } from "mongodb-memory-server";

export default async function globalSetup() {
  const mongod = await MongoMemoryServer.create();
  process.env.MONGODB_URI = mongod.getUri();
  process.env.CACHE_REFRESH_SECRET = "";
  process.env.NODE_ENV = "test";

  return async () => {
    await mongod.stop();
  };
}
