import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";
export const catalogState = sqliteTable("catalog_state", { key:text("key").primaryKey(), content:text("content").notNull(), revision:integer("revision").notNull().default(0), updatedAt:text("updated_at").notNull() });
export const editorOwner = sqliteTable("editor_owner", { id:integer("id").primaryKey(), userId:text("user_id").notNull() });
export const uploads = sqliteTable("uploads", { id:text("id").primaryKey(), objectKey:text("object_key").notNull(), kind:text("kind").notNull(), contentType:text("content_type").notNull(), filename:text("filename").notNull(), bytes:integer("bytes").notNull(), createdAt:text("created_at").notNull() });
