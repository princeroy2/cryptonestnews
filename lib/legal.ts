import legalData from "./data/legal.json";

export type LegalPageData = {
  title: string;
  intro: string;
  updated: string;
  sections: { heading: string; paragraphs: string[] }[];
};

export const legal = legalData as Record<
  "editorial-policy" | "privacy" | "terms" | "disclaimer",
  LegalPageData
>;
