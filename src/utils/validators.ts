export function isValidQuantity(qty: unknown): qty is number {
  return typeof qty === "number" && Number.isFinite(qty) && qty > 0 && qty <= 999;
}

export function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}
