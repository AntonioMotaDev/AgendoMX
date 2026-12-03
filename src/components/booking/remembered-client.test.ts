import { describe, expect, it } from "vitest";
import { parseRemembered } from "./remembered-client";

describe("parseRemembered", () => {
  it("reads what the wizard saved", () => {
    expect(parseRemembered(JSON.stringify({ name: "Ana", phone: "55 1234 5678", email: "" }))).toEqual({ name: "Ana", phone: "55 1234 5678", email: "" });
  });
  it("ignores missing, broken or foreign values", () => {
    expect(parseRemembered(null)).toBeNull();
    expect(parseRemembered("{oops")).toBeNull();
    expect(parseRemembered("42")).toBeNull();
    expect(parseRemembered(JSON.stringify({ name: 5, phone: ["x"] }))).toBeNull();
  });
  it("caps lengths like the form does", () => {
    const saved = parseRemembered(JSON.stringify({ name: "x".repeat(500), phone: "5", email: "" }));
    expect(saved?.name).toHaveLength(80);
  });
});
