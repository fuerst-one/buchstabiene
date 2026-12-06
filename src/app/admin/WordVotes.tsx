"use client";
import { adminCreateDictionaryAmendment } from "@/server/api/dictionaryAmendments";
import { AmendmentList } from "./AmendmentList";
import type { WordVoteWithCount } from "@/server/admin/wordVotes";
import { userAddWordVotes } from "@/server/api/wordVotes";
import { useState } from "react";
import { Button } from "@/components/ui/button";

export const WordVotes = ({
  suggestions,
  downvotes,
}: {
  suggestions: WordVoteWithCount[];
  downvotes: WordVoteWithCount[];
}) => {
  const [selectedSuggestions, setSelectedSuggestions] = useState<string[]>([]);
  const [selectedDownvotes, setSelectedDownvotes] = useState<string[]>([]);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const count = selectedSuggestions.length + selectedDownvotes.length;

  const onCommit = async () => {
    if (!count || pending) return;
    setPending(true);
    setError("");
    setMessage("");
    try {
      await adminCreateDictionaryAmendment(
        selectedSuggestions,
        selectedDownvotes,
        "manual_action",
      );
      setSelectedSuggestions([]);
      setSelectedDownvotes([]);
      setMessage(
        "Amendment created. It will take effect when the dictionary update runs.",
      );
    } catch {
      setError(
        "Could not create the amendment. Your selection is saved; please try again.",
      );
    } finally {
      setPending(false);
    }
  };

  return (
    <div className="space-y-6">
      <fieldset disabled={pending} className="min-w-0 space-y-6">
        <AmendmentList
          label="Suggestions"
          wordVotes={suggestions}
          selectedWords={selectedSuggestions}
          onChangeSelectedWords={setSelectedSuggestions}
          onAddWordVotes={(words) => userAddWordVotes(words, 1)}
        />
        <AmendmentList
          label="Downvotes"
          wordVotes={downvotes}
          selectedWords={selectedDownvotes}
          onChangeSelectedWords={setSelectedDownvotes}
          onAddWordVotes={(words) => userAddWordVotes(words, -1)}
        />
      </fieldset>
      <div className="sticky bottom-4 rounded-lg border border-white/15 bg-background p-4 shadow-lg">
        <p className="mb-3 text-sm text-muted-foreground">
          {selectedSuggestions.length} to add · {selectedDownvotes.length} to
          remove
        </p>
        <Button
          className="w-full"
          disabled={!count || pending}
          onClick={onCommit}
        >
          {pending ? "Creating amendment…" : `Create Amendment (${count})`}
        </Button>
        {error && (
          <p role="alert" className="mt-3 text-sm text-red-400">
            {error}
          </p>
        )}
        {message && (
          <p role="status" className="mt-3 text-sm text-green-400">
            {message}
          </p>
        )}
      </div>
    </div>
  );
};
