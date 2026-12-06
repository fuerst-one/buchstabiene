import { vi } from "vitest";

// Next.js enforces this boundary at build time. Unit tests execute server
// functions outside React's server renderer and still exercise authorization.
vi.mock("server-only", () => ({}));
