export function pctLabel(obtained: number, total: number): string {
  return ((obtained / total) * 100).toFixed(1) + "%"
}
