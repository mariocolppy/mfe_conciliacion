export interface Transaction {
  id: string;
  date: string; // YYYY-MM-DD
  description: string;
  amount: number;
  type: "debit" | "credit";
  reconciled: boolean;
  selected?: boolean;
}

const descriptions = [
  "Transferencia De Terceros",
  "Deb. Autom. De Serv.",
  "Transf. Afip",
  "Imp. Cre. Ley 25413",
  "Ing. Brutos S/ Cred",
  "Imp. Deb. Ley 25413 Gral.",
  "Gto. Edicq Q30000907 Bol306819...",
  "Trf Inmed Proveed",
  "Comision Servicio De Cuenta",
  "Iva 030226",
  "Pago a Proveedores Varios",
  "Deposito Cheque 48hs",
  "Debito Directo Seguro",
];

function randomDate(start: Date, end: Date) {
  return new Date(
    start.getTime() + Math.random() * (end.getTime() - start.getTime()),
  )
    .toISOString()
    .split("T")[0];
}

export function generateDummyData(count: number = 1000): {
  bank: Transaction[];
  system: Transaction[];
} {
  const bank: Transaction[] = [];
  const system: Transaction[] = [];

  // Generate base matches (about 60% matches)
  const matchCount = Math.floor(count * 0.6);

  for (let i = 0; i < matchCount; i++) {
    const amount = Number((Math.random() * 500000 + 1000).toFixed(2));
    const date = randomDate(new Date(2026, 0, 1), new Date(2026, 2, 1));
    const desc = descriptions[Math.floor(Math.random() * descriptions.length)];
    const type = Math.random() > 0.5 ? "debit" : "credit";

    // Bank entry
    bank.push({
      id: `bank-${i}`,
      date,
      description: desc,
      amount,
      type,
      reconciled: false,
    });

    // System entry (exact match or slightly off date)
    // Sometimes description varies slightly
    system.push({
      id: `sys-${i}`,
      date,
      description: desc.toUpperCase(), // System usually has uppercase
      amount,
      type,
      reconciled: false,
    });
  }

  // Generate non-matches for Bank
  for (let i = matchCount; i < count; i++) {
    bank.push({
      id: `bank-${i}`,
      date: randomDate(new Date(2026, 0, 1), new Date(2026, 2, 1)),
      description:
        descriptions[Math.floor(Math.random() * descriptions.length)],
      amount: Number((Math.random() * 500000).toFixed(2)),
      type: Math.random() > 0.5 ? "debit" : "credit",
      reconciled: false,
    });
  }

  // Generate non-matches for System
  for (let i = matchCount; i < count; i++) {
    system.push({
      id: `sys-${i}`,
      date: randomDate(new Date(2026, 0, 1), new Date(2026, 2, 1)),
      description:
        descriptions[
          Math.floor(Math.random() * descriptions.length)
        ].toUpperCase(),
      amount: Number((Math.random() * 500000).toFixed(2)),
      type: Math.random() > 0.5 ? "debit" : "credit",
      reconciled: false,
    });
  }

  // Shuffle arrays
  return {
    bank: bank.toSorted(() => Math.random() - 0.5),
    system: system.toSorted(() => Math.random() - 0.5),
  };
}
