import { Schema, model } from "mongoose";

export interface ProjectContent {
  title: string;
  status: string;
  summary: string;
  mediaId: string | null;
  date: string;
}

export interface ProjectDoc {
  draft: ProjectContent;
  published: ProjectContent | null;
  revision: number;
  updatedBy: string | null;
  updatedAt: Date;
  publishedAt: Date | null;
}

const projectContentSchema = new Schema<ProjectContent>(
  {
    title: { type: String, required: true },
    status: { type: String, required: true },
    summary: { type: String, required: true },
    mediaId: { type: String, default: null },
    date: { type: String, required: true },
  },
  { _id: false },
);

const projectSchema = new Schema<ProjectDoc>({
  draft: { type: projectContentSchema, required: true },
  published: { type: projectContentSchema, default: null },
  revision: { type: Number, required: true, default: 0 },
  updatedBy: { type: String, default: null },
  updatedAt: { type: Date, required: true, default: () => new Date() },
  publishedAt: { type: Date, default: null },
});

export const Project = model<ProjectDoc>("Project", projectSchema, "projects");
