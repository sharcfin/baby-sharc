import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const read = (p: string) => readFileSync(path.resolve(__dirname, "../..", p), "utf8");

describe("published policy", () => {
  it("SECURITY.md matches the policy's reporting section word for word", () => {
    const policy = read("src/content/privacy-policy.md");
    const section = policy
      .slice(
        policy.indexOf("## Reporting a security issue"),
        policy.indexOf("## Changes to this policy"),
      )
      .trim();
    expect(read("SECURITY.md")).toBe(`# Security Policy\n\n${section}\n`);
  });
  it("is version 1.5, dated December 3, 2026, and has no em dashes", () => {
    const policy = read("src/content/privacy-policy.md");
    expect(policy).toContain("Version 1.5 · Effective December 3, 2026");
    expect(policy).not.toContain("\u2014");
  });
  it("has no bracketed placeholders", () => {
    const policy = read("src/content/privacy-policy.md");
    expect(policy).not.toMatch(/\[[A-Z][A-Z0-9 ]*(?:DATE|RETENTION|SAFEGUARD)[A-Z0-9 ']*\]/);
  });
  it("states the approved hosting, usage, error, and local data retention", () => {
    const policy = read("src/content/privacy-policy.md");
    expect(policy).toContain("- Hosting request logs: up to 90 days, under our hosting provider's standard log retention.");
    expect(policy).toContain("Detailed analytics data is kept for 90 days and daily summaries for a year.");
    expect(policy).toContain("kept only as long as needed to understand feature use and to diagnose and fix errors");
    expect(policy).toContain("- Your figures and settings: stored only in your browser; we never receive them. They stay until you reset the calculator or clear your browser storage.");
  });
  it("names the approved international transfer safeguards", () => {
    const policy = read("src/content/privacy-policy.md");
    expect(policy).toContain("the European Commission's Standard Contractual Clauses and the UK Addendum, as set out in Lovable's Data Processing Agreement");
  });
  it("says the calculator is meant for users in the United States", () => {
    const policy = read("src/content/privacy-policy.md");
    expect(policy).toContain("intended for users in the United States");
    expect(policy).toContain("we do not target them");
  });
});
