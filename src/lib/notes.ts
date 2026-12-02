// Field Notes visible in this build (BUILD-SPEC §10.2). Release builds (production, or LB_RELEASE=1 locally) publish
// only notes Lindsay has approved. Preview and local builds also show the unapproved ones, labeled as drafts, so she
// can review them on a preview link before approving.
import { getCollection, type CollectionEntry } from "astro:content";

export type FieldNote = CollectionEntry<"fieldNotes">;

export const RELEASE = process.env.VERCEL_ENV === "production" || process.env.LB_RELEASE === "1";

export const isDraft = (note: FieldNote) => note.data.approved === null;

// Newest first; notes published on the same day keep their reading order
export async function getNotes() {
	const notes = await getCollection("fieldNotes", (note) => !RELEASE || !isDraft(note));
	return notes.sort((a, b) => b.data.published.getTime() - a.data.published.getTime() || a.data.order - b.data.order);
}
