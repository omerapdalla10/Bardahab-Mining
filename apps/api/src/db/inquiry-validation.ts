import mongoose from "mongoose";
import { AREAS_OF_INTEREST } from "@bardahab/shared";
import { Inquiry } from "./models/inquiry.js";

const text = { bsonType: "string", minLength: 1 };

/** DAT-05: rules MongoDB itself enforces, whatever code is writing. */
const validator = {
  $jsonSchema: {
    bsonType: "object",
    required: ["reference", "submissionId", "receivedAt", "fullName", "area", "message", "status", "consent"],
    properties: {
      reference: text,
      submissionId: text,
      receivedAt: { bsonType: "date" },
      fullName: text,
      area: { enum: [...AREAS_OF_INTEREST] },
      message: text,
      status: { enum: ["New", "In Progress", "Closed", "Spam"] },
      consent: { bsonType: "object", required: ["at"] },
    },
  },
  // A record needs a way to reply, unless it has been made anonymous.
  $or: [{ anonymized: true }, { email: { $type: "string" } }, { phone: { $type: "string" } }],
};

export async function applyInquiryValidation(): Promise<void> {
  // Fails if the collection already exists, which is fine.
  await Inquiry.createCollection().catch(() => {});
  await mongoose.connection.db!.command({ collMod: Inquiry.collection.collectionName, validator });
}
