import { isPangram } from "@/components/Game/utils";

export type DictionaryOptions = {
  query?: string;
  kind?: string;
  page?: number;
};

export function getDictionaryPage(
  words: string[],
  downvotes: string[],
  { query = "", kind = "all", page = 1 }: DictionaryOptions,
) {
  const excluded = new Set(downvotes);
  const search = query.trim().toLowerCase();
  const filtered = words.filter(
    (word) =>
      !excluded.has(word) &&
      word.toLowerCase().includes(search) &&
      (kind === "pangrams"
        ? isPangram(word)
        : kind === "other"
          ? !isPangram(word)
          : true),
  );
  const pageSize = 100;
  const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Number.isFinite(page)
    ? Math.max(1, Math.min(pages, Math.floor(page)))
    : 1;
  return {
    words: filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize),
    total: filtered.length,
    page: currentPage,
    pages,
  };
}
