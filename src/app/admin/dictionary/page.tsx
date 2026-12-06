import Link from "next/link";
import { adminGetDictionaryPage } from "@/server/api/adminDictionary";
import { Dictionary } from "../Dictionary";
import { Input } from "@/components/ui/input";
import { Button, buttonVariants } from "@/components/ui/button";

export default async function DictionaryPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; kind?: string; page?: string }>;
}) {
  const params = await searchParams;
  const query = typeof params.q === "string" ? params.q.slice(0, 64) : "";
  const kind =
    params.kind === "pangrams" || params.kind === "other" ? params.kind : "all";
  const result = await adminGetDictionaryPage({
    query,
    kind,
    page: Number(params.page ?? 1),
  });
  const pageHref = (page: number) =>
    `/admin/dictionary?${new URLSearchParams({ q: query, kind, page: String(page) })}`;
  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-semibold">Dictionary</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Browse words from the games. Select words to flag for removal.
        </p>
      </div>
      <form
        action="/admin/dictionary"
        className="flex flex-wrap items-end gap-3"
      >
        <label className="min-w-0 flex-1 space-y-2 text-sm">
          Search words
          <Input
            name="q"
            defaultValue={query}
            placeholder="e.g. biene"
            maxLength={64}
          />
        </label>
        <label className="space-y-2 text-sm">
          Word type
          <select
            name="kind"
            defaultValue={kind}
            className="block h-9 rounded-md border border-input bg-background px-2 text-sm"
          >
            <option value="all">All words</option>
            <option value="pangrams">Pangrams</option>
            <option value="other">Other words</option>
          </select>
        </label>
        <Button type="submit">Search</Button>
      </form>
      <p className="text-sm text-muted-foreground">
        {result.total.toLocaleString("en")} matching words · Page {result.page}{" "}
        of {result.pages}
      </p>
      <Dictionary
        key={`${query}-${kind}-${result.page}`}
        words={result.words}
      />
      <nav
        aria-label="Dictionary pages"
        className="flex items-center justify-between gap-2"
      >
        {result.page > 1 ? (
          <Link
            prefetch={false}
            href={pageHref(result.page - 1)}
            className={buttonVariants({ variant: "outline" })}
          >
            Previous
          </Link>
        ) : (
          <span />
        )}
        {result.page < result.pages && (
          <Link
            prefetch={false}
            href={pageHref(result.page + 1)}
            className={buttonVariants({ variant: "outline" })}
          >
            Next
          </Link>
        )}
      </nav>
      <p className="text-xs text-muted-foreground">
        Selections apply to this page. Downvoted words are hidden. The word list
        refreshes within a minute of game updates.
      </p>
    </div>
  );
}
