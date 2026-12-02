import assert from "node:assert/strict";
import { test } from "node:test";
import { reserve } from "./reservations.mjs";
test("ordinary reservation and detached receipt", () => {
	const s = { available: 10, reservations: [] };
	const r = reserve(s, { key: "a", quantity: 3 });
	assert.equal(s.available, 7);
	assert.deepEqual(r, { key: "a", quantity: 3 });
	r.quantity = 99;
	assert.equal(s.reservations[0].quantity, 3);
});
test("failed reservation is atomic", () => {
	const s = { available: 2, reservations: [] };
	const before = structuredClone(s);
	assert.throws(() => reserve(s, { key: "a", quantity: 3 }));
	assert.deepEqual(s, before);
});
test("retries are idempotent", () => {
	const s = { available: 10, reservations: [] };
	const a = reserve(s, { key: "a", quantity: 3 });
	const b = reserve(s, { key: "a", quantity: 3 });
	assert.deepEqual(a, b);
	assert.equal(s.available, 7);
	assert.equal(s.reservations.length, 1);
});
test("conflicting retry preserves state", () => {
	const s = { available: 10, reservations: [] };
	reserve(s, { key: "a", quantity: 3 });
	const before = structuredClone(s);
	assert.throws(() => reserve(s, { key: "a", quantity: 2 }));
	assert.deepEqual(s, before);
});
test("invalid requests preserve state", () => {
	for (const request of [
		{ key: "a", quantity: 0 },
		{ key: "a", quantity: 1.5 },
		{ key: "", quantity: 1 },
		{ key: null, quantity: 1 },
	]) {
		const s = { available: 10, reservations: [] };
		const before = structuredClone(s);
		assert.throws(() => reserve(s, request));
		assert.deepEqual(s, before);
	}
});
