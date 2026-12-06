export const DEFAULT_FINANCING = {
  rateMonthly: 1.49,
  downPaymentPercent: 20,
  defaultMonths: 48,
  installmentOptions: [12, 24, 36, 48, 60],
  fixedFee: 0,
  note: "",
};

export function parseInstallmentOptions(raw) {
  if (Array.isArray(raw)) {
    const clean = raw
      .map((n) => parseInt(n, 10))
      .filter((n) => Number.isInteger(n) && n >= 1 && n <= 120);
    const unique = Array.from(new Set(clean)).sort((a, b) => a - b);
    return unique.length > 0 ? unique : DEFAULT_FINANCING.installmentOptions;
  }

  const list = String(raw || "")
    .split(/[\s,;]+/)
    .map((item) => parseInt(item.replace(/\D/g, ""), 10))
    .filter((n) => Number.isInteger(n) && n >= 1 && n <= 120);
  const unique = Array.from(new Set(list)).sort((a, b) => a - b);
  return unique.length > 0 ? unique.slice(0, 12) : DEFAULT_FINANCING.installmentOptions;
}

function toSafeNumber(value, fallback, min = 0) {
  if (value === undefined || value === null || value === "") return fallback;
  const parsed = Number(String(value).replace(",", "."));
  return Number.isFinite(parsed) && parsed >= min ? parsed : fallback;
}

export function resolveStoreFinancing(store) {
  const installmentOptions = parseInstallmentOptions(store?.financingInstallmentOptions);
  const rawDefault = parseInt(store?.financingDefaultMonths, 10);
  const defaultMonths = installmentOptions.includes(rawDefault)
    ? rawDefault
    : installmentOptions[installmentOptions.length - 1];

  return {
    rateMonthly: toSafeNumber(store?.financingRateMonthly, DEFAULT_FINANCING.rateMonthly, 0),
    downPaymentPercent: Math.min(
      95,
      toSafeNumber(store?.financingDownPaymentPercent, DEFAULT_FINANCING.downPaymentPercent, 0)
    ),
    defaultMonths,
    installmentOptions,
    fixedFee: toSafeNumber(store?.financingFixedFee, DEFAULT_FINANCING.fixedFee, 0),
    note: String(store?.financingNote || "").trim(),
  };
}

export function calculateFinancingEstimate({
  vehiclePrice,
  downPayment,
  months,
  rateMonthly,
  fixedFee = 0,
}) {
  const price = Math.max(0, Number(vehiclePrice || 0));
  const entry = Math.max(0, Math.min(price, Number(downPayment || 0)));
  const baseFinanced = Math.max(0, price - entry);
  const fee = baseFinanced > 0 ? Math.max(0, Number(fixedFee || 0)) : 0;
  const financedAmount = baseFinanced + fee;
  const term = Math.max(1, parseInt(months, 10) || DEFAULT_FINANCING.defaultMonths);
  const monthlyRateDecimal = Math.max(0, Number(rateMonthly || 0)) / 100;

  let installment = 0;
  if (financedAmount > 0) {
    if (monthlyRateDecimal === 0) {
      installment = financedAmount / term;
    } else {
      installment =
        (financedAmount * monthlyRateDecimal) / (1 - Math.pow(1 + monthlyRateDecimal, -term));
    }
  }

  return {
    baseFinanced,
    financedAmount,
    installment,
    totalPayable: installment * term + entry,
    monthlyRateDecimal,
  };
}
