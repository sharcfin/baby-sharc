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
  it("is version 1.4 and has no em dashes", () => {
    const policy = read("src/content/privacy-policy.md");
    expect(policy).toContain("Version 1.4");
    expect(policy).not.toContain("\u2014");
  });
  it("says the calculator is meant for users in the United States", () => {
    const policy = read("src/content/privacy-policy.md");
    expect(policy).toContain("intended for users in the United States");
    expect(policy).toContain("we do not target them");
  });
});
