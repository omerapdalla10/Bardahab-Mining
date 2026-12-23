import mongoose from "mongoose";

let connecting: Promise<typeof mongoose> | null = null;

export function getDbState(): "connected" | "connecting" | "disconnected" {
  switch (mongoose.connection.readyState) {
    case 1:
      return "connected";
    case 2:
      return "connecting";
    default:
      return "disconnected";
  }
}

export function connectDb(uri: string): Promise<typeof mongoose> {
  if (mongoose.connection.readyState === 1) {
    return Promise.resolve(mongoose);
  }
  if (!connecting) {
    connecting = mongoose.connect(uri, { maxPoolSize: 20 });
  }
  return connecting;
}
