import validateState from "./validate-state.mjs";
import validatePolicy from "./validate-policy.mjs";
import validateShell from "./validate-shell.mjs";
import validateContacts from "./validate-contacts.mjs";
import validateContactsRequest from "./validate-contacts-request.mjs";
import type { ContactsSnapshot } from "./generated-contacts";
import type { ContactsRequest } from "./generated-contacts-request";
export type { ContactsSnapshot } from "./generated-contacts";
export type { ContactsRequest } from "./generated-contacts-request";

export function parseContactsSnapshot(input: unknown): ContactsSnapshot {
  if (!validateContacts(input)) throw new Error("Invalid contacts snapshot");
  const value = input as ContactsSnapshot;
  if (
    new Set(value.contacts.map((contact) => contact.id)).size !==
    value.contacts.length
  )
    throw new Error("Duplicate contact ID");
  for (const contact of value.contacts) {
    checkContactId(contact.id);
    checkContactFields(contact);
    if (
      contact.handle.trim() !== contact.handle ||
      contact.displayName.trim() !== contact.displayName
    )
      throw new Error("Invalid contact text");
  }
  return value;
}

function checkContactId(id: string) {
  if (BigInt(id) > 9223372036854775807n) throw new Error("Invalid contact ID");
}
function checkContactFields(contact: {
  handle: string;
  displayName: string;
  notes: string;
}) {
  if (
    !contact.handle.trim() ||
    /[\u0000-\u001f\u007f-\u009f]/u.test(
      contact.handle + contact.displayName,
    ) ||
    /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f-\u009f]/u.test(contact.notes)
  )
    throw new Error("Invalid contact text");
}

export function parseContactsRequest(input: unknown): ContactsRequest {
  if (!validateContactsRequest(input))
    throw new Error("Invalid contacts request");
  const value = input as ContactsRequest;
  if (value.mutation.kind !== "delete") checkContactFields(value.mutation);
  if ("id" in value.mutation) checkContactId(value.mutation.id);
  return value;
}
import type { ShellSnapshot } from "./generated-shell";
export type { ShellSnapshot } from "./generated-shell";
import type { PolicySnapshot } from "./generated-policy";
export type { PolicySnapshot } from "./generated-policy";
export type { SimState } from "./generated-state";
export type { ActionIntent } from "./generated-action-intent";
import type { SimState } from "./generated-state";

export function parseSimState(input: unknown): SimState {
  if (!validateState(input))
    throw new Error("Invalid simulator state contract");
  return input as SimState;
}

export function parsePolicySnapshot(input: unknown): PolicySnapshot {
  if (!validatePolicy(input)) throw new Error("Invalid policy snapshot");
  const value = input as PolicySnapshot;
  if (new Set(value.capabilities.map((entry) => entry.capability)).size !== 7)
    throw new Error("Duplicate policy capability");
  return value;
}

export function parseShellSnapshot(input: unknown): ShellSnapshot {
  if (!validateShell(input)) throw new Error("Invalid shell snapshot");
  return input as ShellSnapshot;
}
