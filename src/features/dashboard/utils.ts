<<<<<<< HEAD
export const formatCurrency = (val: number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(val);
=======
export const toQuarterly = (m: number[]) => [
  m.slice(0, 3).reduce((a, b) => a + b, 0),
  m.slice(3, 6).reduce((a, b) => a + b, 0),
  m.slice(6, 9).reduce((a, b) => a + b, 0),
  m.slice(9, 12).reduce((a, b) => a + b, 0),
];
>>>>>>> origin/RA-7
