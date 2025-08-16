export function asInt(v: any) {
  const n = Number(v);
  if (!Number.isFinite(n)) throw new Error("Invalid number");
  return n;
}
