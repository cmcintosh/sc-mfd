import {
  parseContactsRequest,
  parseContactsSnapshot,
  type ContactsRequest,
  type ContactsSnapshot,
} from "../../contracts/src/index";

export const nativeContacts = "__TAURI_INTERNALS__" in window;
const messages = {
  contacts_unavailable:
    "Contacts are unavailable. Your draft has been kept. Retry when the local store is available.",
  contacts_busy:
    "The local contacts store is busy. Your draft has been kept; retry in a moment.",
  contacts_corrupt:
    "The contacts store could not be validated. It has not been reset. Keep your draft and follow the recovery instructions below.",
  contacts_version:
    "This contacts store uses an unsupported version. It has not been changed. Use a compatible application version or follow the recovery instructions below.",
  contacts_read_only:
    "The contacts store cannot be written. Your draft has been kept. Check local folder permissions and free space, then retry.",
  contacts_conflict:
    "Contacts changed since this list was loaded. Your draft has been kept. Reload the list, review it, then explicitly save again.",
  contacts_invalid:
    "The contact was not accepted. Check the field limits and use a nonempty handle. Your draft has been kept.",
  contacts_full:
    "The local list has reached its 500-contact limit. Your draft has been kept. Remove a contact before adding another.",
  contacts_not_found:
    "That local contact no longer exists. Your draft has been kept. Reload the list before continuing.",
  contacts_store_changed:
    "The local contacts store changed or could not be validated. Your draft has been kept. Reload and review it before saving.",
  contacts_forbidden_surface:
    "Contacts are available only in the application's local controller window.",
} as const;
export type ContactsErrorCode = keyof typeof messages;
export class ContactsError extends Error {
  constructor(readonly code: ContactsErrorCode) {
    super(messages[code]);
  }
}
export function contactsError(error: unknown): ContactsError {
  if (error instanceof ContactsError) return error;
  if (typeof error === "string" && Object.hasOwn(messages, error))
    return new ContactsError(error as ContactsErrorCode);
  return new ContactsError("contacts_unavailable");
}
async function invokeContacts(
  command: "contacts_snapshot" | "contacts_mutate",
  request?: ContactsRequest,
): Promise<ContactsSnapshot> {
  if (!nativeContacts) throw new ContactsError("contacts_unavailable");
  try {
    const { invoke } = await import("@tauri-apps/api/core");
    return parseContactsSnapshot(
      await invoke(command, request ? { request } : undefined),
    );
  } catch (error) {
    throw contactsError(error);
  }
}
export const loadContacts = () => invokeContacts("contacts_snapshot");
export const mutateContacts = (request: ContactsRequest) =>
  invokeContacts("contacts_mutate", parseContactsRequest(request));
