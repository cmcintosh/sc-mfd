import { test, expect } from "@playwright/test";

// Synthetic IPC fixture only. Persistence here belongs to the test process;
// storage/restart/transactions are separately exercised against real SQLite in Rust.
async function nativeContactsFixture(page, initial = []) {
  const fixture = {
    snapshot: {
      protocolVersion: 1,
      revision: 0,
      contacts: structuredClone(initial),
    },
    nextId: initial.length + 1,
    snapshotCalls: 0,
    mutations: [],
    failLoad: null,
    failMutation: null,
    beforeMutation: null,
  };
  await page.exposeBinding("contactsFixture", async (_, command, args) => {
    if (command === "contacts_snapshot") {
      fixture.snapshotCalls++;
      if (fixture.failLoad) return { error: fixture.failLoad };
      return { value: structuredClone(fixture.snapshot) };
    }
    if (command === "contacts_mutate") {
      fixture.mutations.push(structuredClone(args.request));
      if (fixture.beforeMutation) await fixture.beforeMutation();
      if (fixture.failMutation) {
        const error = fixture.failMutation;
        fixture.failMutation = null;
        return { error };
      }
      const { expectedRevision, mutation } = args.request;
      if (expectedRevision !== fixture.snapshot.revision)
        return { error: "contacts_conflict" };
      if (mutation.kind === "create") {
        const { kind: _, ...value } = mutation;
        fixture.snapshot.contacts.push({
          id: String(fixture.nextId++),
          ...value,
        });
      } else if (mutation.kind === "update") {
        const index = fixture.snapshot.contacts.findIndex(
          (item) => item.id === mutation.id,
        );
        if (index < 0) return { error: "contacts_not_found" };
        const { kind: _, ...value } = mutation;
        fixture.snapshot.contacts[index] = value;
      } else {
        fixture.snapshot.contacts = fixture.snapshot.contacts.filter(
          (item) => item.id !== mutation.id,
        );
      }
      fixture.snapshot.revision++;
      return { value: structuredClone(fixture.snapshot) };
    }
    return { error: "unsupported_fixture_command" };
  });
  await page.addInitScript(() => {
    window.__TAURI_INTERNALS__ = {
      invoke: async (command, args) => {
        if (command.startsWith("contacts_")) {
          const result = await window.contactsFixture(command, args);
          if (result.error) throw result.error;
          return result.value;
        }
        if (command === "sim_frame")
          return (
            await fetch(`/sim/v1/frame/${args.scenario}/${args.index}`)
          ).json();
        if (command === "policy_snapshot")
          return (await fetch("/sim/v1/network")).json();
        if (command === "overlay_status")
          return {
            protocolVersion: 1,
            revision: 0,
            available: false,
            mode: "hidden",
            animation: false,
            trayAvailable: false,
            shortcut: "off",
            leaseRemainingMs: 0,
            error: null,
          };
        throw "unsupported_fixture_command";
      },
    };
  });
  return fixture;
}
const panel = (page) => page.locator(".contacts-panel");
async function openContacts(page) {
  await page.goto("/");
  await page
    .getByText("Private contacts and standings", { exact: true })
    .click();
}
async function add(page, handle, standing, notes = "") {
  await page.getByRole("button", { name: "Add contact", exact: true }).click();
  await page.getByLabel("Player handle (unverified)").fill(handle);
  await page
    .getByRole("combobox", { name: "Personal standing", exact: true })
    .selectOption(standing);
  await page.getByLabel("Private notes (optional)").fill(notes);
  await page
    .getByRole("button", { name: "Save new contact", exact: true })
    .click();
  await expect(panel(page).getByRole("status")).toHaveText(
    "Personal standing saved on this PC.",
  );
}

test("browser contacts remain unavailable without storage or contact network requests", async ({
  page,
}) => {
  const requests = [];
  page.on("request", (request) => requests.push(request.url()));
  await openContacts(page);
  await expect(panel(page)).toContainText(
    "This browser preview does not read or store contacts",
  );
  await expect(panel(page).locator("input, textarea, button")).toHaveCount(0);
  await expect(panel(page)).toContainText("Unlisted");
  await expect(panel(page)).toContainText("explicitly saved neutral contact");
  expect(
    requests.every((url) => new URL(url).origin === "http://127.0.0.1:47832"),
  ).toBe(true);
  expect(
    requests.some((url) => new URL(url).pathname.includes("contact")),
  ).toBe(false);
});

test("native-like contact CRUD keeps duplicate identities separate and distinguishes Neutral from Unlisted", async ({
  page,
}) => {
  const fixture = await nativeContactsFixture(page);
  const destinations = [];
  page.on("request", (request) => destinations.push(request.url()));
  await page.goto("/");
  expect(fixture.snapshotCalls).toBe(0);
  await page
    .getByText("Private contacts and standings", { exact: true })
    .click();
  await expect(panel(page)).toContainText("0 / 500 contacts");
  await add(
    page,
    "SC-TEST-Nebula",
    "friendly",
    "<img src=https://private.invalid/secret onerror=alert(1)>",
  );
  await page
    .getByLabel("Display name (optional)")
    .fill("<script>synthetic only</script>");
  await page.getByRole("button", { name: "Save changes", exact: true }).click();
  await expect(panel(page).getByRole("status")).toHaveText(
    "Personal standing saved on this PC.",
  );
  await expect(panel(page).locator("script, img")).toHaveCount(0);
  await expect(panel(page).locator(".contact-row")).toContainText(
    "<script>synthetic only</script>",
  );
  await add(
    page,
    "SC-TEST-Nebula",
    "neutral",
    "Separate manually entered contact.",
  );
  expect(fixture.snapshot.contacts.map((contact) => contact.id)).toEqual([
    "1",
    "2",
  ]);
  await expect(panel(page)).toContainText("Duplicate handle: 1 other contact");
  await page.getByLabel("Search or check handle").fill("SC-TEST-Nebula");
  await page.getByLabel("Standing filter").selectOption("hostile");
  await expect(panel(page).locator(".contact-row")).toHaveCount(0);
  await expect(panel(page).locator(".contacts-lookup")).toContainText(
    "Local ID 1: + Friendly",
  );
  await expect(panel(page).locator(".contacts-lookup")).toContainText(
    "Local ID 2: = Neutral",
  );
  await expect(panel(page).locator(".contacts-lookup")).not.toContainText(
    "Unlisted",
  );
  await page.getByLabel("Search or check handle").fill("SC-TEST-Unlisted");
  await expect(panel(page).locator(".contacts-lookup")).toContainText(
    "Unlisted — no personal standing saved",
  );
  await page.getByLabel("Search or check handle").fill("");
  await page.getByLabel("Standing filter").selectOption("all");
  await panel(page)
    .locator(".contact-row")
    .filter({ hasText: "Local ID 1" })
    .click();
  await page.getByLabel("Player handle (unverified)").fill("SC-TEST-Renamed");
  await page
    .getByRole("combobox", { name: "Personal standing", exact: true })
    .selectOption("hostile");
  await page.getByRole("button", { name: "Save changes", exact: true }).click();
  await expect(panel(page).getByRole("status")).toHaveText(
    "Personal standing saved on this PC.",
  );
  expect(
    fixture.snapshot.contacts.map((contact) => [
      contact.id,
      contact.handle,
      contact.standing,
    ]),
  ).toEqual([
    ["1", "SC-TEST-Renamed", "hostile"],
    ["2", "SC-TEST-Nebula", "neutral"],
  ]);
  await page.reload();
  await page
    .getByText("Private contacts and standings", { exact: true })
    .click();
  await expect(panel(page).locator(".contact-row")).toHaveCount(2);
  await panel(page)
    .locator(".contact-row")
    .filter({ hasText: "Local ID 1" })
    .click();
  await expect(page.getByLabel("Private notes (optional)")).toHaveValue(
    "<img src=https://private.invalid/secret onerror=alert(1)>",
  );
  await page
    .getByRole("button", { name: "Delete contact", exact: true })
    .click();
  await page.getByRole("button", { name: "Keep contact", exact: true }).click();
  expect(fixture.snapshot.contacts).toHaveLength(2);
  await page
    .getByRole("button", { name: "Delete contact", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Confirm delete contact", exact: true })
    .click();
  await expect(panel(page).locator(".contact-row")).toHaveCount(1);
  expect(fixture.snapshot.contacts[0].id).toBe("2");
  await add(page, "SC-TEST-New", "friendly");
  expect(fixture.snapshot.contacts.map((contact) => contact.id)).toEqual([
    "2",
    "3",
  ]);
  expect(
    destinations.every(
      (url) => new URL(url).origin === "http://127.0.0.1:47832",
    ),
  ).toBe(true);
  expect(
    destinations.some(
      (url) => url.includes("private.invalid") || url.includes("SC-TEST"),
    ),
  ).toBe(false);
});

test("native-like contact failures redact unknown errors and preserve drafts through conflict reload", async ({
  page,
}) => {
  const fixture = await nativeContactsFixture(page);
  fixture.failLoad = "contacts_corrupt";
  await openContacts(page);
  await expect(panel(page).getByRole("alert")).toContainText(
    "has not been reset",
  );
  await expect(
    page.getByRole("button", { name: "Add contact", exact: true }),
  ).toBeDisabled();
  fixture.failLoad = null;
  await page
    .getByRole("button", { name: "Retry local contacts", exact: true })
    .click();
  await expect(
    page.getByRole("button", { name: "Add contact", exact: true }),
  ).toBeEnabled();
  await page.getByRole("button", { name: "Add contact", exact: true }).click();
  await page.getByLabel("Player handle (unverified)").fill("SC-TEST-Draft");
  await page
    .getByLabel("Private notes (optional)")
    .fill("Synthetic draft kept across failures.");
  fixture.failMutation =
    "SQL failure: C:/private-player-folder/contacts.db raw-note";
  await page
    .getByRole("button", { name: "Save new contact", exact: true })
    .click();
  await expect(panel(page).getByRole("alert")).toContainText(
    "Your draft has been kept",
  );
  await expect(panel(page)).not.toContainText("private-player-folder");
  await expect(page.getByLabel("Player handle (unverified)")).toHaveValue(
    "SC-TEST-Draft",
  );
  fixture.snapshot.revision++;
  await page
    .getByRole("button", { name: "Save new contact", exact: true })
    .click();
  await expect(panel(page).getByRole("alert")).toContainText(
    "Contacts changed since this list was loaded",
  );
  await expect(
    page.getByRole("button", { name: "Save new contact", exact: true }),
  ).toBeDisabled();
  const attempts = fixture.mutations.length;
  await page
    .getByRole("button", { name: "Reload contact list", exact: true })
    .click();
  await expect(page.getByLabel("Private notes (optional)")).toHaveValue(
    "Synthetic draft kept across failures.",
  );
  await expect(
    page.getByRole("button", { name: "Save new contact", exact: true }),
  ).toBeEnabled();
  expect(fixture.mutations).toHaveLength(attempts);
  expect(fixture.snapshot.contacts).toHaveLength(0);
  await page
    .getByRole("button", { name: "Save new contact", exact: true })
    .click();
  await expect(panel(page).getByRole("status")).toHaveText(
    "Personal standing saved on this PC.",
  );
  expect(fixture.snapshot.contacts[0].notes).toBe(
    "Synthetic draft kept across failures.",
  );
});

test("native-like private register fits desktop and phone, with bounded private fields and unsaved-draft guard", async ({
  page,
}) => {
  await nativeContactsFixture(page, [
    {
      id: "1",
      handle: "SC-TEST-Pathfinder",
      displayName: "Synthetic escort contact",
      standing: "friendly",
      notes: "Synthetic notes for local UI testing only.",
    },
    {
      id: "2",
      handle: "SC-TEST-Wayfarer",
      displayName: "Synthetic neutral contact",
      standing: "neutral",
      notes: "Manually entered, not identity verified.",
    },
    {
      id: "3",
      handle: "SC-TEST-Redline",
      displayName: "Synthetic caution contact",
      standing: "hostile",
      notes: "Private assessment for this fixture.",
    },
  ]);
  await openContacts(page);
  await expect(panel(page).locator(".contact-row")).toHaveCount(3);
  await panel(page)
    .locator(".contact-row")
    .filter({ hasText: "Local ID 1" })
    .click();
  for (const label of [
    "Player handle (unverified)",
    "Display name (optional)",
    "Private notes (optional)",
  ]) {
    await expect(page.getByLabel(label)).toHaveAttribute("spellcheck", "false");
    await expect(page.getByLabel(label)).toHaveAttribute("autocomplete", "off");
  }
  await expect(page.getByLabel("Player handle (unverified)")).toHaveAttribute(
    "maxlength",
    "80",
  );
  await expect(page.getByLabel("Display name (optional)")).toHaveAttribute(
    "maxlength",
    "100",
  );
  await expect(page.getByLabel("Private notes (optional)")).toHaveAttribute(
    "maxlength",
    "2000",
  );
  await page
    .getByLabel("Private notes (optional)")
    .fill("Unsaved synthetic edit.");
  await panel(page)
    .locator(".contact-row")
    .filter({ hasText: "Local ID 2" })
    .click();
  await expect(
    panel(page).getByRole("alertdialog", {
      name: "Discard unsaved contact draft",
    }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Keep editing", exact: true }).click();
  await expect(page.getByLabel("Private notes (optional)")).toHaveValue(
    "Unsaved synthetic edit.",
  );
  await panel(page).screenshot({
    path: ".validation/issue32-contacts-1280.png",
  });
  await page.setViewportSize({ width: 390, height: 844 });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  for (const label of [
    "Player handle (unverified)",
    "Personal standing",
    "Private notes (optional)",
  ]) {
    const control =
      label === "Personal standing"
        ? page.getByRole("combobox", { name: label, exact: true })
        : page.getByRole("textbox", { name: label, exact: true });
    const box = await control.boundingBox();
    expect(box.height).toBeGreaterThanOrEqual(44);
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(390);
  }
  await panel(page).screenshot({
    path: ".validation/issue32-contacts-390.png",
  });
});

test("discard confirmation blocks underlying mutations and in-flight saving keeps selection fixed", async ({
  page,
}) => {
  const fixture = await nativeContactsFixture(page, [
    {
      id: "1",
      handle: "SC-TEST-One",
      displayName: "",
      standing: "friendly",
      notes: "",
    },
    {
      id: "2",
      handle: "SC-TEST-Two",
      displayName: "",
      standing: "neutral",
      notes: "",
    },
  ]);
  await openContacts(page);
  await panel(page)
    .locator(".contact-row")
    .filter({ hasText: "Local ID 1" })
    .click();
  await page
    .getByLabel("Private notes (optional)")
    .fill("Unsaved synthetic note");
  await panel(page)
    .locator(".contact-row")
    .filter({ hasText: "Local ID 2" })
    .click();
  const discard = panel(page).getByRole("alertdialog", {
    name: "Discard unsaved contact draft",
  });
  await expect(discard).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Save changes", exact: true }),
  ).toBeDisabled();
  await expect(
    page.getByRole("button", { name: "Delete contact", exact: true }),
  ).toBeDisabled();
  // Keyboard/programmatic submission must also respect the active decision.
  await panel(page).locator("form").dispatchEvent("submit");
  expect(fixture.mutations).toHaveLength(0);
  await page.getByRole("button", { name: "Keep editing", exact: true }).click();
  let release;
  fixture.beforeMutation = () =>
    new Promise((resolve) => {
      release = resolve;
    });
  await page.getByRole("button", { name: "Save changes", exact: true }).click();
  await expect.poll(() => fixture.mutations.length).toBe(1);
  await expect(page.getByLabel("Private notes (optional)")).toBeDisabled();
  await expect(
    page.getByRole("button", { name: "Add contact", exact: true }),
  ).toBeDisabled();
  await expect(panel(page).locator(".contact-row").first()).toBeDisabled();
  release();
  await expect(panel(page).getByRole("status")).toHaveText(
    "Personal standing saved on this PC.",
  );
  await expect(panel(page).locator("h3")).toHaveText("Edit local contact 1");
  expect(fixture.snapshot.contacts[0].notes).toBe("Unsaved synthetic note");
  expect(fixture.snapshot.contacts[1].notes).toBe("");
});

test("a contact deleted elsewhere keeps the draft until explicitly saved as a new identity", async ({
  page,
}) => {
  const fixture = await nativeContactsFixture(page, [
    {
      id: "1",
      handle: "SC-TEST-Removed",
      displayName: "",
      standing: "neutral",
      notes: "",
    },
  ]);
  await openContacts(page);
  await panel(page).locator(".contact-row").click();
  await page
    .getByLabel("Private notes (optional)")
    .fill("Synthetic recovered draft");
  fixture.snapshot.contacts = [];
  fixture.snapshot.revision++;
  await page.getByRole("button", { name: "Save changes", exact: true }).click();
  await expect(panel(page).getByRole("alert")).toContainText(
    "Contacts changed since this list was loaded",
  );
  await page
    .getByRole("button", { name: "Reload contact list", exact: true })
    .click();
  await expect(panel(page)).toContainText(
    "This local ID is no longer in the current list",
  );
  await expect(
    page.getByRole("button", { name: "Save changes", exact: true }),
  ).toBeDisabled();
  await expect(page.getByLabel("Private notes (optional)")).toHaveValue(
    "Synthetic recovered draft",
  );
  expect(fixture.snapshot.contacts).toHaveLength(0);
  await page
    .getByRole("button", { name: "Save as new contact", exact: true })
    .click();
  await expect(panel(page).getByRole("status")).toHaveText(
    "Personal standing saved on this PC.",
  );
  expect(fixture.snapshot.contacts[0].id).toBe("2");
  expect(fixture.snapshot.contacts[0].notes).toBe("Synthetic recovered draft");
});
