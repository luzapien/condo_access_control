import { describe, expect, it } from "vitest";
import { cn } from "./utils";

describe("cn", () => {
  it("joins class names and drops falsy values", () => {
    const isActive = false;
    expect(cn("px-2", isActive && "hidden", undefined, null, "py-1")).toBe(
      "px-2 py-1",
    );
  });

  it("supports conditional object and array syntax", () => {
    expect(cn(["rounded", { "font-bold": true, italic: false }])).toBe(
      "rounded font-bold",
    );
  });

  it("lets later Tailwind classes override conflicting earlier ones", () => {
    expect(cn("p-2 text-red-500", "p-4", "text-blue-500")).toBe(
      "p-4 text-blue-500",
    );
  });
});
