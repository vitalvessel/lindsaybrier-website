// Content collections (BUILD-SPEC §8, §10.1). A bad value in any file fails the build.
import { defineCollection } from "astro:content";
import { glob, file } from "astro/loaders";
import { z } from "astro/zod";

const date = z.coerce.date();
const uniqueIds = (items: { id: string }[]) => new Set(items.map((item) => item.id)).size === items.length;

const facts = defineCollection({
	loader: file("src/data/facts.yaml"),
	schema: z.object({
		hero: z.enum(["A", "B"]),
		name: z.literal("Lindsay Brier, D.C."),
		email: z.email(),
		site: z.url(),
		brandLine: z.string().min(1),
		booking: z.object({ url: z.url(), label: z.string().min(1) }),
		call: z.object({
			label: z.string().min(1),
			short: z.string().min(1),
			micro: z.string().min(1),
			calHandle: z.string().regex(/^[a-z0-9-]+$/i).nullable(),
			calEvent: z.string().regex(/^[a-z0-9-]+$/i),
		}),
		cohortForm: z.object({ calLink: z.string().regex(/^forms\/[\w-]+$/).nullable() }),
		licenses: z
			.array(
				z.object({
					state: z.string().min(1),
					number: z.string().nullable(),
					active: z.boolean().nullable(),
					lookupUrl: z.url().nullable().optional(),
					checked: date.optional(),
				}),
			)
			.min(1),
		inPracticeSince: z.number().int().min(1980).max(2100).nullable(),
		school: z.string().nullable(),
		gradYear: z.number().int().min(1960).max(2100).nullable(),
		previously: z.string().min(1),
		cities: z
			.array(
				z.object({
					name: z.string().min(1),
					locality: z.string().min(1),
					region: z.literal("GA"),
					days: z.string().nullable(),
				}),
			)
			.length(2),
		prices: z
			.array(
				z.object({
					id: z.enum(["first-adult", "adjust-adult", "adjust-adult-quick", "first-child", "adjust-child", "adjust-student"]),
					label: z.string().min(1),
					minutes: z.number().int().positive().nullable(), // null: Jane lists no length
					usd: z.number().int().positive(),
					checked: date,
				}),
			)
			.length(6)
			.refine(uniqueIds, "price ids must be unique"),
		payment: z.string().min(1),
		cancellation: z.string().min(1).nullable(),
		commitments: z
			.array(
				z.object({
					id: z.enum(["per-visit", "reassess", "take-home"]),
					text: z.string().min(1),
					confirmed: date.nullable(),
				}),
			)
			.length(3)
			.refine(uniqueIds, "commitment ids must be unique"),
		seen: z.array(z.string().min(1)),
		jane: z.object({ membersUrl: z.url().nullable() }),
		instagram: z.object({ url: z.url().nullable(), sameAs: z.boolean() }),
	}),
});

const faq = defineCollection({
	loader: file("src/data/faq.yaml"),
	schema: z.object({
		question: z.string().min(1),
		answer: z.string().min(1),
		order: z.number().int(),
		home: z.boolean().default(false),
	}),
});

const fieldNotes = defineCollection({
	loader: glob({ base: "./src/content/field-notes", pattern: "*.md" }),
	schema: z.object({
		title: z.string().min(1),
		description: z.string().max(160),
		pillar: z.enum(["/first-visit", "/care", "/care/gentle", "/families", "/women", "/philosophy"]),
		order: z.number().int(),
		published: date,
		reviewed: date,
		approved: date.nullable(), // Lindsay's approval; null = not published (§10.2)
		sources: z.array(z.object({ title: z.string().min(1), url: z.url() })).default([]),
	}),
});

const letter = defineCollection({
	loader: file("src/data/letter.yaml"),
	schema: z.object({
		title: z.string().min(1),
		salutation: z.string().min(1),
		signoff: z.string().min(1),
		signature: z.string().min(1),
		cards: z.array(z.array(z.string().min(1)).min(1)).length(5),
	}),
});

export const collections = { facts, faq, fieldNotes, letter };
