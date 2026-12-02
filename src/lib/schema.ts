// JSON-LD built from facts.yaml only; nobody edits it by hand (BUILD-SPEC §14, blueprint §23). Never add address,
// telephone, medicalSpecialty, areaServed, legalName, FAQPage, Review, AggregateRating or Physician.
import { price, type Facts, type PriceId } from "./facts";

type Node = Record<string, unknown>;

// With build.format "file", Astro reports paths like /index.html and /care.html; public URLs use clean paths
export const pageUrl = (pathname: string, site: URL | string) => new URL(pathname.replace(/\.html$/, "").replace(/\/index$/, "/"), site).href;

const iso = (date: Date) => date.toISOString().slice(0, 10);

export const graph = (nodes: Node[]) => ({ "@context": "https://schema.org", "@graph": nodes });

const ids = (facts: Facts) => ({
	org: `${facts.site}/#org`,
	website: `${facts.site}/#website`,
	lindsay: `${facts.site}/about#lindsay`,
});

// Instagram counts as the same entity only after the cleanup (decided Oct 2)
const sameAs = (facts: Facts) => (facts.instagram.sameAs && facts.instagram.url ? { sameAs: [facts.instagram.url] } : {});

export function website(facts: Facts): Node {
	return { "@type": "WebSite", "@id": ids(facts).website, url: `${facts.site}/`, name: facts.name, publisher: { "@id": ids(facts).org }, inLanguage: "en-US" };
}

// Each city is a Place inside its city, with no address until a host's written OK (§21)
export function organization(facts: Facts): Node {
	const cities = facts.cities.map((c) => c.name).join(" and ");
	return {
		"@type": "MedicalOrganization",
		"@id": ids(facts).org,
		name: facts.name,
		url: `${facts.site}/`,
		logo: `${facts.site}/logo.png`,
		email: facts.email,
		founder: { "@id": ids(facts).lindsay },
		location: facts.cities.map((city) => ({
			"@type": "Place",
			name: city.name,
			containedInPlace: { "@type": "City", name: `${city.locality}, ${city.region}` },
		})),
		description: `Gentle, attentive chiropractic care, tailored to you, in ${cities}. ${facts.brandLine}`,
		...sameAs(facts),
	};
}

// Licenses appear only once facts.yaml marks them active; only Georgia's board is named, since it's the one checked
export function person(facts: Facts, image: string): Node {
	return {
		"@type": "Person",
		"@id": ids(facts).lindsay,
		name: "Lindsay Brier",
		honorificSuffix: "D.C.",
		jobTitle: "Chiropractor",
		url: `${facts.site}/about`,
		image,
		worksFor: { "@id": ids(facts).org },
		knowsAbout: "Chiropractic",
		...(facts.school ? { alumniOf: { "@type": "CollegeOrUniversity", name: facts.school } } : {}),
		hasCredential: facts.licenses
			.filter((license) => license.active)
			.map((license) => ({
				"@type": "EducationalOccupationalCredential",
				credentialCategory: "license",
				name: `Chiropractic license, ${license.state}`,
				...(license.number ? { identifier: license.number } : {}),
				...(license.state === "Georgia"
					? { recognizedBy: { "@type": "GovernmentOrganization", name: "Georgia Board of Chiropractic Examiners" } }
					: {}),
			})),
		...sameAs(facts),
	};
}

// The first visit and its two prices. No $0 offer for the call until counsel rules (§23).
export function firstVisitService(facts: Facts): Node {
	const offer = (id: PriceId) => {
		const p = price(facts, id);
		return { "@type": "Offer", name: `${p.label}, ${p.minutes} minutes`, price: p.usd, priceCurrency: "USD" };
	};
	return {
		"@type": "Service",
		"@id": `${facts.site}/first-visit#service`,
		name: "First visit",
		serviceType: "Chiropractic care",
		provider: { "@id": ids(facts).org },
		offers: [offer("first-adult"), offer("first-child")],
	};
}

export function blogPosting(
	facts: Facts,
	note: { url: string; title: string; description: string; published: Date; reviewed: Date; sources: { title: string; url: string }[] },
): Node {
	return {
		"@type": "BlogPosting",
		"@id": `${note.url}#post`,
		headline: note.title,
		description: note.description,
		url: note.url,
		mainEntityOfPage: { "@id": `${note.url}#webpage` },
		author: { "@type": "Person", "@id": ids(facts).lindsay, name: "Lindsay Brier", honorificSuffix: "D.C.", url: `${facts.site}/about` },
		publisher: { "@type": "MedicalOrganization", "@id": ids(facts).org, name: facts.name, logo: `${facts.site}/logo.png` },
		datePublished: iso(note.published),
		dateModified: iso(note.reviewed),
		inLanguage: "en-US",
		...(note.sources.length > 0 ? { citation: note.sources.map((source) => ({ "@type": "CreativeWork", name: source.title, url: source.url })) } : {}),
	};
}

export function webPage(
	facts: Facts,
	page: { url: string; name: string; description: string; type?: "WebPage" | "AboutPage"; mainEntity?: string; lastReviewed?: Date },
): Node {
	return {
		"@type": page.type ?? "WebPage",
		"@id": `${page.url}#webpage`,
		url: page.url,
		name: page.name,
		description: page.description,
		isPartOf: { "@id": ids(facts).website },
		inLanguage: "en-US",
		...(page.mainEntity ? { mainEntity: { "@id": page.mainEntity } } : {}),
		...(page.lastReviewed ? { lastReviewed: iso(page.lastReviewed) } : {}),
	};
}

export function breadcrumbList(url: string, items: { label: string; href?: string }[], site: URL | string): Node {
	return {
		"@type": "BreadcrumbList",
		"@id": `${url}#breadcrumbs`,
		itemListElement: items.map((item, index) => ({
			"@type": "ListItem",
			position: index + 1,
			name: item.label,
			item: item.href ? pageUrl(item.href, site) : url,
		})),
	};
}

export const lindsayId = (facts: Facts) => ids(facts).lindsay;
