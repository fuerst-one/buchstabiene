import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { WordInput } from "./WordInput";

const letterSet = ["e", "a", "b", "c", "d", "f", "g"];

const renderWordInput = (onSubmit = vi.fn()) =>
  render(
    <WordInput
      letterSet={letterSet}
      message={null}
      isRevealed={false}
      onSubmit={onSubmit}
      onCancelMessage={vi.fn()}
    />,
  );

const letterButton = (letter: string) =>
  screen.getByRole("button", { name: letter });

const pressLetters = (letters: string) =>
  letters.split("").forEach((letter) => {
    fireEvent.pointerDown(letterButton(letter));
    fireEvent.pointerUp(letterButton(letter));
  });

describe("word input", () => {
  afterEach(cleanup);

  it("renders one hexagon button per letter with the main letter highlighted", () => {
    renderWordInput();
    letterSet.forEach((letter) => expect(letterButton(letter)).toBeTruthy());
    expect(letterButton("e").className).toContain("bg-yellow-400");
  });

  it("submits the letters typed by pressing the hexagon buttons", () => {
    const onSubmit = vi.fn();
    renderWordInput(onSubmit);
    pressLetters("bead");
    fireEvent.pointerDown(screen.getByRole("button", { name: "Eingabe" }));
    expect(onSubmit).toHaveBeenCalledWith("bead", expect.any(Function));
  });

  it("keeps the pressed state of a letter button while typing", () => {
    renderWordInput();
    fireEvent.pointerDown(letterButton("a"));
    fireEvent.keyDown(window, { key: "b" });
    expect(letterButton("a").className).toContain("scale-90");
  });
});
