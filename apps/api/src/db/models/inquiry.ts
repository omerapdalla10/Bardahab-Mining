import { Schema, model, type HydratedDocument } from "mongoose";
import { AREAS_OF_INTEREST, type AreaOfInterest } from "@bardahab/shared";

export type InquiryStatus = "New" | "In Progress" | "Closed" | "Spam";
export type EmailJobType = "desk" | "acknowledgement";
export type EmailJobState = "pending" | "sending" | "sent" | "failed";

export interface EmailJob {
  _id: Schema.Types.ObjectId;
  type: EmailJobType;
  to: string;
  state: EmailJobState;
  attempts: number;
  nextAttemptAt: Date;
  lastError?: string;
}

export interface InquiryNote {
  text: string;
  author: string;
  at: Date;
}

export interface InquiryDoc {
  reference: string;
  submissionId: string;
  receivedAt: Date;
  fullName: string;
  company: string | null;
  email: string | null;
  phone: string | null;
  area: AreaOfInterest;
  message: string;
  consent: { at: Date; policyVersion: number };
  spamCheck: "passed" | "failed" | "not_checked";
  status: InquiryStatus;
  assignedTo: string | null;
  notes: InquiryNote[];
  emailJobs: EmailJob[];
  closedAt: Date | null;
  anonymized: boolean;
}

const emailJobSchema = new Schema<EmailJob>({
  type: { type: String, enum: ["desk", "acknowledgement"], required: true },
  to: { type: String, required: true },
  state: {
    type: String,
    enum: ["pending", "sending", "sent", "failed"],
    required: true,
    default: "pending",
  },
  attempts: { type: Number, required: true, default: 0 },
  nextAttemptAt: { type: Date, required: true },
  lastError: { type: String },
});

const noteSchema = new Schema<InquiryNote>(
  {
    text: { type: String, required: true },
    author: { type: String, required: true },
    at: { type: Date, required: true, default: () => new Date() },
  },
  { _id: false },
);

const inquirySchema = new Schema<InquiryDoc>({
  reference: { type: String, required: true, unique: true },
  submissionId: { type: String, required: true, unique: true },
  receivedAt: { type: Date, required: true, default: () => new Date() },
  fullName: { type: String, required: true },
  company: { type: String, default: null },
  email: { type: String, default: null },
  phone: { type: String, default: null },
  area: { type: String, enum: AREAS_OF_INTEREST, required: true },
  message: { type: String, required: true },
  consent: {
    at: { type: Date, required: true },
    policyVersion: { type: Number, required: true, default: 1 },
  },
  spamCheck: { type: String, enum: ["passed", "failed", "not_checked"], required: true },
  status: { type: String, enum: ["New", "In Progress", "Closed", "Spam"], required: true, default: "New" },
  assignedTo: { type: String, default: null },
  notes: { type: [noteSchema], default: [] },
  emailJobs: { type: [emailJobSchema], default: [] },
  closedAt: { type: Date, default: null },
  anonymized: { type: Boolean, required: true, default: false },
});

inquirySchema.index({ status: 1, receivedAt: -1 });
inquirySchema.index({ area: 1, receivedAt: -1 });
inquirySchema.index({ email: 1 });
inquirySchema.index({ closedAt: 1 });
inquirySchema.index({ "emailJobs.state": 1, "emailJobs.nextAttemptAt": 1 });

// DAT-05: MongoDB-level validation rejects a record without an email or
// phone — the one check the API's own Zod/Mongoose layer cannot bypass.
inquirySchema.pre("validate", function validateContact() {
  if (!this.anonymized && !this.email && !this.phone) {
    throw new Error("An inquiry requires an email address or a phone number.");
  }
});

export const Inquiry = model<InquiryDoc>("Inquiry", inquirySchema, "inquiries");
export type InquiryHydrated = HydratedDocument<InquiryDoc>;
