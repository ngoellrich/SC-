export const fmt$ = (n: number) =>
  `$${Number(n).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export const fmtPPW = (n: number) => `$${Number(n).toFixed(3)}/W`;

export const genId = () => Math.random().toString(36).slice(2, 10);
