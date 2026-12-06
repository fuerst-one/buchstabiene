"use client";
import { WordVoteDialog } from "@/components/Game/WordSuggestions";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { WordVoteWithCount } from "@/server/admin/wordVotes";
import { type SetStateAction, type Dispatch, useState } from "react";

export const AmendmentList = ({
  label,
  wordVotes,
  selectedWords,
  onChangeSelectedWords,
  onAddWordVotes,
}: {
  label: string;
  wordVotes: WordVoteWithCount[];
  selectedWords: string[];
  onChangeSelectedWords: Dispatch<SetStateAction<string[]>>;
  onAddWordVotes: (words: string[]) => Promise<boolean | void>;
}) => {
  const [showSuggestionDialog, setShowSuggestionDialog] = useState(false);
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const filtered = wordVotes.filter(({ word }) =>
    word.toLowerCase().includes(query.trim().toLowerCase()),
  );
  const pages = Math.max(1, Math.ceil(filtered.length / 50));
  const currentPage = Math.min(page, pages);
  const visible = filtered.slice((currentPage - 1) * 50, currentPage * 50);
  const selected = new Set(selectedWords);

  return (
    <section className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-lg font-semibold">
          {label} ({wordVotes.length})
        </h3>
        <WordVoteDialog
          label={`Add ${label}`}
          submitLabel={`Create ${label}`}
          open={showSuggestionDialog}
          onOpenChange={setShowSuggestionDialog}
          onSubmit={async (words) => {
            await onAddWordVotes(words);
            setShowSuggestionDialog(false);
          }}
        />
      </div>
      <Input
        aria-label={`Search ${label.toLowerCase()}`}
        placeholder="Search words…"
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setPage(1);
        }}
      />
      <div className="divide-y divide-white/10 rounded-md border border-white/10 px-3">
        {visible.length ? (
          visible.map(({ word, count, users }) => (
            <Label
              htmlFor={`${label}-${word}`}
              key={word}
              className="flex cursor-pointer items-start gap-3 py-3"
            >
              <Checkbox
                id={`${label}-${word}`}
                className="mt-1"
                checked={selected.has(word)}
                onCheckedChange={() =>
                  onChangeSelectedWords((prev) =>
                    prev.includes(word)
                      ? prev.filter((w) => w !== word)
                      : [...prev, word],
                  )
                }
              />
              <span className="min-w-0 flex-1">
                <span className="block break-all font-medium">{word}</span>
                <span
                  className="block truncate text-xs text-muted-foreground"
                  title={users.join(", ")}
                >
                  {users.join(", ")}
                </span>
              </span>
              <span className="shrink-0 text-xs text-muted-foreground">
                {count} {count === 1 ? "vote" : "votes"}
              </span>
            </Label>
          ))
        ) : (
          <p className="py-6 text-sm text-muted-foreground">
            No {label.toLowerCase()} found.
          </p>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Button
          size="sm"
          variant="outline"
          disabled={!visible.length}
          onClick={() =>
            onChangeSelectedWords((prev) => [
              ...new Set([...prev, ...visible.map(({ word }) => word)]),
            ])
          }
        >
          Select page
        </Button>
        <Button
          size="sm"
          variant="ghost"
          disabled={!selectedWords.length}
          onClick={() => onChangeSelectedWords([])}
        >
          Clear selection ({selectedWords.length})
        </Button>
      </div>
      {pages > 1 && (
        <div className="flex items-center justify-between gap-2 text-sm">
          <Button
            size="sm"
            variant="outline"
            aria-label={`Previous ${label.toLowerCase()}`}
            disabled={currentPage === 1}
            onClick={() => setPage(currentPage - 1)}
          >
            Previous
          </Button>
          <span>
            {currentPage} / {pages}
          </span>
          <Button
            size="sm"
            variant="outline"
            aria-label={`Next ${label.toLowerCase()}`}
            disabled={currentPage === pages}
            onClick={() => setPage(currentPage + 1)}
          >
            Next
          </Button>
        </div>
      )}
    </section>
  );
};
