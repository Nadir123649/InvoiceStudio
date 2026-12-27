import { expect, test } from "playwright/test";
import { emailError } from "./field-validation";

test("rejects Gmail names that cannot exist, so signup never waits for an email that cannot arrive", () => {
  for (const email of ["__ali@gmail.com", "ali_raza@gmail.com", "ali-raza@Gmail.com", "ali_raza@googlemail.com"]) {
    expect(emailError(email), email).toMatch(/Gmail addresses/);
  }
});

test("accepts real Gmail names and the same characters at other providers", () => {
  for (const email of ["ali.raza01@gmail.com", "ali+invoice_xd@gmail.com", "ali_raza@example.com", "ali-raza@mygmail.com"]) {
    expect(emailError(email), email).toBe("");
  }
});
