import { describe, expect, it } from "vitest";
import { authErrorMessage, homeForRole, isUnconfirmed, loginForPath } from "@/lib/auth";
import { weightAt } from "@/components/landing/barbellTimeline";

describe("auth helpers", () => {
  it("sends each role to its own dashboard, and unknown roles to the member one", () => {
    expect(homeForRole("admin")).toBe("/admin-dashboard");
    expect(homeForRole("trainer")).toBe("/trainer-dashboard");
    expect(homeForRole("user")).toBe("/dashboard");
    expect(homeForRole(null)).toBe("/dashboard");
  });

  it("asks for sign-in on the page that matches the protected route", () => {
    expect(loginForPath("/manage-users")).toBe("/admin-login");
    expect(loginForPath("/set-price")).toBe("/trainer-login");
    expect(loginForPath("/rewards")).toBe("/user-login");
  });

  it("explains Supabase errors", () => {
    expect(authErrorMessage({ message: "Invalid login credentials" })).toMatch(/don't match/);
    expect(authErrorMessage({ message: "Failed to fetch" })).toMatch(/Can't reach the server/);
    expect(authErrorMessage({ code: "email_address_not_authorized" })).toMatch(/can't send email/);
    expect(authErrorMessage(new Error("Something specific"))).toBe("Something specific");
    expect(authErrorMessage(undefined)).toMatch(/Something went wrong/);
    expect(isUnconfirmed({ code: "email_not_confirmed" })).toBe(true);
  });
});

describe("barbell", () => {
  it("adds up like a real bar", () => {
    expect([0, 0.2, 0.36, 0.53, 0.75].map(weightAt)).toEqual([20, 70, 110, 140, 160]);
  });
});
