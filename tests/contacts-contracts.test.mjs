import test from "node:test";
import assert from "node:assert/strict";
import {
  parseContactsSnapshot,
  parseContactsRequest,
} from "../packages/contracts/src/index.ts";
const contact = {
  id: "1",
  handle: "Synthetic",
  displayName: "",
  standing: "neutral",
  notes: "",
};
const request = {
  protocolVersion: 1,
  expectedRevision: 0,
  mutation: {
    kind: "create",
    handle: "Synthetic",
    displayName: "",
    standing: "neutral",
    notes: "",
  },
};
test("contacts contracts reject nonlocal fields, invalid IDs, text and confused versions", () => {
  assert.equal(
    parseContactsSnapshot({
      protocolVersion: 1,
      revision: 0,
      contacts: [contact],
    }).contacts[0].standing,
    "neutral",
  );
  for (const bad of [
    { protocolVersion: 2, revision: 0, contacts: [] },
    { protocolVersion: 1, revision: 0, contacts: [contact, contact] },
    {
      protocolVersion: 1,
      revision: 0,
      contacts: [{ ...contact, id: "9223372036854775808" }],
    },
    {
      protocolVersion: 1,
      revision: 0,
      contacts: [{ ...contact, handle: "  " }],
    },
    {
      protocolVersion: 1,
      revision: 0,
      contacts: [{ ...contact, notes: "\u0000" }],
    },
    {
      protocolVersion: 1,
      revision: 0,
      contacts: [{ ...contact, standing: "unlisted" }],
    },
    { protocolVersion: 1, revision: 0, contacts: [], path: "outside" },
  ])
    assert.throws(() => parseContactsSnapshot(bad));
  assert.equal(parseContactsRequest(request).mutation.kind, "create");
  for (const bad of [
    { ...request, expectedRevision: -1 },
    { ...request, recipient: "peer" },
    { ...request, mutation: { ...request.mutation, path: "outside" } },
    { ...request, mutation: { ...request.mutation, handle: "a".repeat(81) } },
    { ...request, mutation: { kind: "delete", id: "01" } },
    { ...request, mutation: { ...request.mutation, notes: "x".repeat(2001) } },
  ])
    assert.throws(() => parseContactsRequest(bad));
  const rich = {
    ...request,
    mutation: { ...request.mutation, notes: "😀".repeat(2000) },
  };
  assert.equal(parseContactsRequest(rich).mutation.notes, rich.mutation.notes);
});
