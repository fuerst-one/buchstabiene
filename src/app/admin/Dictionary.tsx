"use client";
import { useState } from "react";
import { getWordScore, isPangram } from "@/components/Game/utils";
import { capitalize, cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { userAddWordVotes } from "@/server/api/wordVotes";

export const Dictionary = ({ words }: { words: string[] }) => {
  const [selected, setSelected] = useState<string[]>([]);
  const [removed, setRemoved] = useState<string[]>([]);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const selectedSet = new Set(selected);
  const removedSet = new Set(removed);

  const addDownvotes = async () => {
    if (!selected.length || pending) return;
    setPending(true);
    setError("");
    setMessage("");
    try {
      await userAddWordVotes(selected, -1);
      setRemoved((prev) => [...prev, ...selected]);
      setSelected([]);
      setMessage("Downvotes added. Open Word review to create an amendment.");
    } catch {
      setError("Could not add downvotes. Please try again.");
    } finally {
      setPending(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-1 rounded-lg border border-white/10 p-2 sm:grid-cols-2">
        {words
          .filter((word) => !removedSet.has(word))
          .map((word) => (
            <button
              key={word}
              type="button"
              aria-pressed={selectedSet.has(word)}
              disabled={pending}
              onClick={() =>
                setSelected((prev) =>
                  prev.includes(word)
                    ? prev.filter((w) => w !== word)
                    : [...prev, word],
                )
              }
              className={cn(
                "flex min-h-11 items-center justify-between gap-2 rounded-md px-3 py-2 text-left text-sm hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-yellow-500",
                selectedSet.has(word) && "bg-yellow-500/20 text-yellow-200",
              )}
            >
              <span className={cn("break-all", isPangram(word) && "font-bold")}>
                {capitalize(word)}
              </span>
              <span className="shrink-0 text-xs text-muted-foreground">
                {getWordScore(word)} pts
              </span>
            </button>
          ))}
        {!words.length && (
          <p className="p-4 text-sm text-muted-foreground">
            No words match these filters.
          </p>
        )}
      </div>
      <div className="sticky bottom-4 space-y-3 rounded-lg border border-white/15 bg-background p-4 shadow-lg">
        <p className="text-sm text-muted-foreground">
          {selected.length} selected on this page
        </p>
        {selected.length > 0 && (
          <p className="max-h-24 overflow-y-auto break-words text-sm">
            {selected.join(", ")}
          </p>
        )}
        <div className="flex gap-2">
          <Button disabled={!selected.length || pending} onClick={addDownvotes}>
            {pending ? "Saving…" : "Add Downvotes"}
          </Button>
          <Button
            variant="ghost"
            disabled={!selected.length || pending}
            onClick={() => setSelected([])}
          >
            Clear selection
          </Button>
        </div>
        {error && (
          <p role="alert" className="text-sm text-red-400">
            {error}
          </p>
        )}
        {message && (
          <p role="status" className="text-sm text-green-400">
            {message}
          </p>
        )}
      </div>
    </div>
  );
};
