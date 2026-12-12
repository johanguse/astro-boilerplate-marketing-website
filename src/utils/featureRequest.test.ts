import { describe, expect, it } from "vitest";
import { validateFeatureRequest } from "./featureRequest";

describe("validateFeatureRequest", () => {
  const validPayload = {
    title: "Slack webhook alerts on build failure",
    area: "Integrations",
    priority: "important",
    details:
      "We want instant notifications in our engineering channel whenever an edge build fails.",
    email: "dev@example.com",
    "cf-turnstile-response": "test-token",
  };

  it("accepts a valid feature request", () => {
    const result = validateFeatureRequest(validPayload);
    expect(result.success).toBe(true);
    expect(result.data?.area).toBe("Integrations");
    expect(result.data?.priority).toBe("important");
  });

  it("accepts omitted optional email", () => {
    const result = validateFeatureRequest({ ...validPayload, email: "" });
    expect(result.success).toBe(true);
    expect(result.data?.email).toBeUndefined();
  });

  it("rejects short titles and invalid areas", () => {
    expect(
      validateFeatureRequest({ ...validPayload, title: "Hi" }).success
    ).toBe(false);
    expect(
      validateFeatureRequest({ ...validPayload, area: "UnknownArea" }).success
    ).toBe(false);
  });

  it("rejects invalid emails and missing Turnstile tokens", () => {
    expect(
      validateFeatureRequest({ ...validPayload, email: "not-an-email" }).success
    ).toBe(false);
    expect(
      validateFeatureRequest({ ...validPayload, "cf-turnstile-response": "" })
        .success
    ).toBe(false);
  });
});
