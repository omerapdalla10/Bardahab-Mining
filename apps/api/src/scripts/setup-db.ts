import { connectDb } from "../db/connection.js";
import { applyInquiryValidation } from "../db/inquiry-validation.js";

// Run once per database with an account allowed to change collection rules.
await connectDb(process.env.MONGODB_URI ?? "mongodb://127.0.0.1:27017/bardahab");
await applyInquiryValidation();
console.log("Inquiry validation rules applied.");
process.exit(0);
