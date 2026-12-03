"use client";
import { gameDateDate } from "@/lib/DateFormat";
import { AmendmentEffect } from "@/server/api/dictionaryAmendments";
import { SavedGame, userUpdateSavedGame } from "@/server/api/game";
import {
  userRevealSolutions,
  userDismissAmendments,
} from "@/server/api/savedGames";
import { useEffect, useState } from "react";

export type SaveState = {
  date?: string;
  foundWords: string[];
  solutionsRevealedAt: Date | null;
  amendmentsDismissed: boolean;
  amendmentsDismissedAt: Date | null;
};

const isAmendmentsDismissed = (
  amendments: AmendmentEffect[] | undefined,
  amendmentsDismissedAt: Date | null,
) => {
  if (!amendments?.length) {
    return true;
  }
  if (!amendmentsDismissedAt) {
    return false;
  }
  return amendments.every((amendment) =>
    gameDateDate(amendmentsDismissedAt).isAfter(
      gameDateDate(amendment.appliedAt),
    ),
  );
};

const LEGACY_SAVE_STATE_LOCAL_STORAGE_KEY = "spelling-bee-save-state";
const getSaveStateLocalStorageKey = (date: string) =>
  `${LEGACY_SAVE_STATE_LOCAL_STORAGE_KEY}:${date}`;

const readLocalStorageSaveState = (key: string) => {
  const savedStateContent = localStorage.getItem(key);
  return savedStateContent
    ? (JSON.parse(savedStateContent) as SaveState)
    : null;
};

const getLocalStorageSaveState = (date: string) => {
  const saveState = readLocalStorageSaveState(
    getSaveStateLocalStorageKey(date),
  );
  if (saveState) {
    return saveState;
  }
  const legacySaveState = readLocalStorageSaveState(
    LEGACY_SAVE_STATE_LOCAL_STORAGE_KEY,
  );
  return legacySaveState?.date === date ? legacySaveState : null;
};

const setLocalStorageSaveState = (saveState: SaveState & { date: string }) => {
  localStorage.setItem(
    getSaveStateLocalStorageKey(saveState.date),
    JSON.stringify(saveState),
  );
};

const getEmptySaveState = (date: string): SaveState => ({
  date,
  foundWords: [],
  solutionsRevealedAt: null,
  amendmentsDismissed: true,
  amendmentsDismissedAt: null,
});

export const useSaveState = ({
  date,
  isLoggedIn,
  savedGame,
  amendments,
}: {
  date: string;
  isLoggedIn: boolean;
  savedGame: SavedGame | null;
  amendments?: AmendmentEffect[];
}) => {
  const isServerSaveState = isLoggedIn && savedGame !== null;
  const [gameState, setGameState] = useState<SaveState>(() => {
    if (isServerSaveState) {
      return {
        ...savedGame,
        amendmentsDismissed: isAmendmentsDismissed(
          amendments,
          savedGame.amendmentsDismissedAt,
        ),
      };
    }
    return getEmptySaveState(date);
  });

  // localStorage only exists in the browser, so guest progress is restored
  // after hydration to keep server and client markup identical.
  useEffect(() => {
    if (isServerSaveState) {
      return;
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reading localStorage during render would break hydration
    setGameState(getLocalStorageSaveState(date) ?? getEmptySaveState(date));
  }, [date, isServerSaveState]);

  const setFoundWords = async (foundWords: string[]) => {
    setGameState({ ...gameState, foundWords });
    if (isLoggedIn) {
      await userUpdateSavedGame(date, foundWords);
    } else {
      setLocalStorageSaveState({ ...gameState, date, foundWords });
    }
  };

  const setSolutionsRevealed = async () => {
    setGameState({ ...gameState, solutionsRevealedAt: new Date() });
    if (isLoggedIn) {
      await userRevealSolutions(date);
    } else {
      setLocalStorageSaveState({
        ...gameState,
        date,
        solutionsRevealedAt: new Date(),
      });
    }
  };

  const setAmendmentsDismissed = async () => {
    setGameState({
      ...gameState,
      amendmentsDismissed: true,
      amendmentsDismissedAt: new Date(),
    });
    if (isLoggedIn) {
      await userDismissAmendments(date);
    } else {
      setLocalStorageSaveState({
        ...gameState,
        date,
        amendmentsDismissed: true,
        amendmentsDismissedAt: new Date(),
      });
    }
  };

  return {
    ...gameState,
    setFoundWords,
    setSolutionsRevealed,
    setAmendmentsDismissed,
  } as const;
};
