// Getters for the key facts (BUILD-SPEC §8). Pages read facts through these, never by retyping values.
import { getCollection, getEntry, type CollectionEntry } from "astro:content";

export type Facts = CollectionEntry<"facts">["data"];
export type PriceId = Facts["prices"][number]["id"];

export async function getFacts(): Promise<Facts> {
	const entry = await getEntry("facts", "practice");
	if (!entry) throw new Error('src/data/facts.yaml needs an entry with "id: practice"');
	return entry.data;
}

// calHandle stays empty. The public call link was removed; this only builds a URL if a handle is set again.
export const calUrl = (facts: Facts) => (facts.call.calHandle ? `https://cal.com/${facts.call.calHandle}/${facts.call.calEvent}` : null);

// A commitment line appears only once Lindsay has confirmed it (lead default 1)
export const confirmedCommitments = (facts: Facts) => facts.commitments.filter((commitment) => commitment.confirmed !== null);

export function price(facts: Facts, id: PriceId) {
	const found = facts.prices.find((p) => p.id === id);
	if (!found) throw new Error(`facts.yaml has no price "${id}"`);
	return found;
}

export const usd = (amount: number) => `$${amount}`;

const PRACTICE_EMAIL = "doctor@lindsaybrier.com";

// Split FAQ answer text so the practice email can be a mailto link without rendering raw YAML as HTML.
export function emailParts(text: string): { email: boolean; value: string }[] {
	const chunks = text.split(PRACTICE_EMAIL);
	const parts: { email: boolean; value: string }[] = [];
	chunks.forEach((chunk, index) => {
		if (chunk) parts.push({ email: false, value: chunk });
		if (index < chunks.length - 1) parts.push({ email: true, value: PRACTICE_EMAIL });
	});
	return parts;
}

// FAQ answers write {{price:<id>}}, {{minutes:<id>}} or {{payment}} so the numbers live only in facts.yaml
export function fillFacts(text: string, facts: Facts) {
	return text.replace(/\{\{(?:(price|minutes):([a-z-]+)|payment)\}\}/g, (_match, kind?: string, id?: string) => {
		if (!kind) return facts.payment;
		const p = price(facts, id as PriceId);
		return kind === "price" ? usd(p.usd) : String(p.minutes);
	});
}

export async function getFaq() {
	const facts = await getFacts();
	const entries = await getCollection("faq");
	return entries
		.sort((a, b) => a.data.order - b.data.order)
		.map((entry) => ({ id: entry.id, question: entry.data.question, answer: fillFacts(entry.data.answer, facts), home: entry.data.home }));
}
