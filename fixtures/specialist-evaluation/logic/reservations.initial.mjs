export function reserve(inventory, { key, quantity }) {
	if (!Number.isInteger(quantity) || quantity <= 0) throw new Error("Invalid quantity");
	const receipt = { key, quantity };
	inventory.available -= quantity;
	if (inventory.available < 0) throw new Error("Insufficient inventory");
	inventory.reservations.push(receipt);
	return receipt;
}
