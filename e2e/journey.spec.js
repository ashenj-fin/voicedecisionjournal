import { test, expect } from "@playwright/test";
const ROOT = "/voicedecisionjournal/";
async function message(page, text) {
  await page.getByRole("textbox", { name: "Message", exact: true }).fill(text);
  await page.getByRole("button", { name: "Send reply", exact: true }).click();
}
async function arjun(page) {
  await page.goto(ROOT);
  await page.getByRole("button", { name: /Try Arjun/ }).click();
  await message(
    page,
    "Chaar hazaar ka loss hua. I want to win it back. Start a ten-minute break.",
  );
}
test("Arjun complete, correction, repeated save, refresh and evidence", async ({
  page,
}) => {
  await arjun(page);
  await message(page, "Five, not ten");
  await expect(page.getByLabel("Break duration (minutes)")).toHaveValue("5");
  await message(page, "save it");
  await expect(
    page.getByRole("heading", { name: "Your decision is saved" }),
  ).toBeVisible();
  await message(page, "save it");
  await expect(
    page.getByRole("status").filter({ hasText: "already saved" }),
  ).toBeVisible();
  await message(page, "Did I wait?");
  await expect(
    page.getByRole("status").filter({ hasText: "Load the sample trades" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Review sample trades" }).click();
  await expect(
    page.getByText(
      "The next trade opened at 10:05, 2 minutes before your planned break ended.",
    ),
  ).toBeVisible();
  await page.reload();
  await page.getByRole("button", { name: /My journal/ }).click();
  await expect(page.locator(".journal-entry")).toHaveCount(1);
  await page.locator(".journal-entry").click();
  await expect(
    page.getByText(
      "The next trade opened at 10:05, 2 minutes before your planned break ended.",
    ),
  ).toBeVisible();
});
test("Meera exact words and separate confirmed reflection survive refresh", async ({
  page,
}) => {
  await page.goto(ROOT);
  await page.getByRole("button", { name: /Try Meera/ }).click();
  const words =
    "Price gir gaya, but I’ll wait for the quarterly results. I want to see whether sales recover.";
  await message(page, words);
  await page
    .getByLabel("Your reason", { exact: true })
    .fill("I want to check sales recovery, not chase the price.");
  await page
    .getByRole("button", { name: "Save decision", exact: true })
    .click();
  await page.getByRole("button", { name: "Jump to results day" }).click();
  await message(page, "Why did I wait?");
  await expect(
    page.getByRole("status").filter({ hasText: words }),
  ).toBeVisible();
  await message(page, "Sales did not recover. I still chose to wait.");
  await message(page, "save it");
  await expect(page.getByRole("status").filter({hasText:"Reflection saved"})).toBeVisible();
  await page.reload();
  await page.getByRole("button", { name: /My journal/ }).click();
  await page.locator(".journal-entry").click();
  await expect(
    page.getByText("Sales did not recover. I still chose to wait."),
  ).toBeVisible();
  await expect(page.locator(".reason")).toContainText("not chase the price");
});
test("unscripted partial decision and photo persist; no overflowing layout", async ({
  page,
}) => {
  await page.goto(ROOT);
  await page.getByRole("button", { name: "Type instead" }).click();
  await message(page, "I will wait before buying a new laptop.");
  await expect(
    page.getByText(
      "What made you decide that? Speak or type your reason below.",
    ),
  ).toBeVisible();
  await message(page, "My emergency savings come first.");
  await page
    .locator("input[type=file]")
    .setInputFiles({
      name: "context.png",
      mimeType: "image/png",
      buffer: Buffer.from(
        "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jG1cAAAAASUVORK5CYII=",
        "base64",
      ),
    });
  await page
    .getByRole("button", { name: "Save decision", exact: true })
    .click();
  await expect(page.getByRole("heading", {name:"Your decision is saved"})).toBeVisible();
  await page.reload();
  await page.getByRole("button", { name: /My journal/ }).click();
  await page.locator(".journal-entry").click();
  await expect(page.getByAltText("context.png")).toBeVisible();
  await expect(page.locator(".reason")).toContainText("emergency savings");
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});
test("draft recovery and Hindi interface", async ({ page }) => {
  await arjun(page);
  await page.waitForTimeout(500);
  await page.reload();
  await page.getByRole("button", { name: "Resume your draft" }).click();
  await expect(page.getByLabel("Your reason", { exact: true })).toHaveValue(
    "I want to win it back.",
  );
  await page.getByLabel("Interface language").selectOption("hi");
  await expect(
    page.getByRole("button", { name: "निर्णय सहेजें", exact: true }),
  ).toBeVisible();
  expect(await page.locator("html").getAttribute("lang")).toBe("hi");
});

// Synthetic browser media exercises MediaRecorder/retry plumbing, not speech accuracy.
test("microphone denial preserves draft and typing remains usable", async ({ page }) => {
  await page.addInitScript(() => {
    navigator.mediaDevices.getUserMedia = async () => {
      throw new DOMException("Denied for test", "NotAllowedError");
    };
  });
  await arjun(page);
  await page.getByRole("button", { name: "Record reply", exact: true }).click();
  await expect(page.getByRole("alert")).toContainText(/Microphone access was denied|Recording needs a supported browser/);
  await expect(page.getByLabel("Your reason", { exact: true })).toHaveValue("I want to win it back.");
  await message(page, "save it");
  await expect(page.getByRole("heading", { name: "Your decision is saved" })).toBeVisible();
});
test("failed transcription retries captured audio once without losing prior fields", async ({ page }) => {
  await page.addInitScript(() => {
    navigator.mediaDevices.getUserMedia = async () => {
      const context = new AudioContext();
      const oscillator = context.createOscillator();
      const destination = context.createMediaStreamDestination();
      oscillator.connect(destination); oscillator.start();
      window.testAudioContext = context;
      await context.resume();
      return destination.stream;
    };
  });
  let calls = 0;
  await page.route("**/api/transcribe", async route => {
    calls++;
    await route.fulfill({status: calls === 1 ? 503 : 200, contentType: "application/json",
      body: JSON.stringify(calls === 1 ? {detail:"Temporary speech outage. Please retry."} : {text:"Five, not ten"})});
  });
  await arjun(page);
  test.skip(!(await page.evaluate(() => !!window.MediaRecorder && !!navigator.mediaDevices?.getUserMedia)), "This WebKit build lacks MediaRecorder; physical Safari voice testing is still required.");
  await page.getByRole("button", {name:"Record reply", exact:true}).click();
  await expect(page.getByRole("button", {name:"Stop recording", exact:true})).toBeVisible();
  await page.waitForTimeout(1000);
  await page.getByRole("button", {name:"Stop recording", exact:true}).click();
  await expect(page.getByRole("alert")).toContainText("Temporary speech outage");
  await page.getByRole("button", {name:"Retry transcription", exact:true}).click();
  await expect(page.getByLabel("Break duration (minutes)")).toHaveValue("5");
  await expect(page.getByLabel("Your reason", {exact:true})).toHaveValue("I want to win it back.");
  expect(calls).toBe(2);
});
