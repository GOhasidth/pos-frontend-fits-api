import axios from "axios";

// We rely on the Vite proxy. baseURL remains empty to use relative paths.
const api = axios.create({ baseURL: "" });

// ---- Types
export type UiPeriod = "today" | "week" | "month" | "quarterly" | "yearly";
export type UiPeriodProducts = "today" | "yesterday" | "lastWeek" | "lastMonth" | "lastQuarter" | "lastYear";

export interface KPI { total: number; transactions: number; avgOrder: number; }
export interface TopProduct { name: string; units: number; revenue: number; }
export interface PaymentSlice { name: string; value: number; color?: string; }

// ---- Helpers: UI -> backend slugs
const periodSlug: Record<UiPeriod, string> = {
  today: "today",
  week: "last-week",
  month: "last-month",
  quarterly: "last-quarter",
  yearly: "last-year",
};

// ---- Sales KPIs (SalesController)
export async function getSalesSummary(period: UiPeriod): Promise<KPI> {
  const slug = periodSlug[period];
  const { data } = await api.get(`/sales/summary/${slug}`);
  return {
    total: Number(data.total ?? 0),
    transactions: Number(data.transactions ?? 0),
    avgOrder: Number(data.avgOrder ?? 0),
  };
}

// ---- Top products (TopProductsController)
export async function getTopProducts(period: UiPeriodProducts): Promise<TopProduct[]> {
  const { data } = await api.get(`/topProducts/${period}`);
  return data;
}

// ---- Payments mix (PaymentsController)
export async function getPaymentMethods(period: "today" | "lastWeek" | "lastMonth" | "lastQuarter" | "lastYear"): Promise<PaymentSlice[]> {
  const { data } = await api.get(`/payments/methods`, { params: { period } });
  return data;
}

// ---- Patterns (PatternsController)
export async function getBasketRules() {
  const { data } = await api.get(`/pattern/basket`);
  return data;
}
export async function getSequentialPatterns() {
  const { data } = await api.get(`/pattern/sequential`);
  return data;
}
export async function getJourney() {
  const { data } = await api.get(`/pattern/journey`);
  return data;
}

// ---- Predictions (ProductPredictionsController) 
// Note: controllers use both plural and singular route prefixes.
export async function getPredNextDay() {
  const { data } = await api.get(`/productPredictions/nextDay`);
  return data;
}
export async function getPredNextWeek() {
  const { data } = await api.get(`/productPredictions/nextWeek`);
  return data;
}
export async function getPredNextMonth() {
  const { data } = await api.get(`/productPrediction/nextMonth`);
  return data;
}
export async function getPredNextQuarter() {
  const { data } = await api.get(`/productPrediction/nextQuarter`);
  return data;
}
export async function getPredNextYear() {
  const { data } = await api.get(`/productPrediction/NextYear`); // capital N per controller
  return data;
}

// ---- Employees (EmployeesController)
export async function getEmployeePerformance(period: "today" | "lastWeek" | "lastMonth" | "lastQuarter" | "lastYear") {
  const { data } = await api.get(`/employees/performance`, { params: { period } });
  return data;
}
