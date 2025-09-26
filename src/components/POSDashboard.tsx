import React, { useEffect, useState } from "react";
import {
  getSalesSummary,
  getTopProducts,
  getPaymentMethods,
  getBasketRules,
  getSequentialPatterns,
  getJourney,
  getPredNextDay,
  getPredNextWeek,
  getPredNextMonth,
  getPredNextQuarter,
  getPredNextYear,
  getEmployeePerformance,
  type UiPeriod,
  type KPI,
  type TopProduct,
  type PaymentSlice,
} from "../services/api";

import {
  TrendingUp,
  Package,
  CreditCard,
  Network,
  LineChart as LineChartIcon,
  Users,
} from "lucide-react";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from "recharts";

// helper: UI period -> endpoints that want lastWeek/lastMonth/etc.
function toProductsPeriod(p: UiPeriod) {
  return p === "today"
    ? "today"
    : p === "week"
    ? "lastWeek"
    : p === "month"
    ? "lastMonth"
    : p === "quarterly"
    ? "lastQuarter"
    : "lastYear";
}
function toGenericPeriod(p: UiPeriod) {
  // for payments and employees
  return p === "today"
    ? "today"
    : p === "week"
    ? "lastWeek"
    : p === "month"
    ? "lastMonth"
    : p === "quarterly"
    ? "lastQuarter"
    : "lastYear";
}

type Tab = "dashboard" | "payments" | "patterns" | "predictions" | "employees";
type Horizon = "nextDay" | "nextWeek" | "nextMonth" | "nextQuarter" | "nextYear";

export default function POSDashboard() {
  const [period, setPeriod] = useState<UiPeriod>("month");
  const [tab, setTab] = useState<Tab>("dashboard");

  // KPIs + Top Products
  const [kpi, setKpi] = useState<KPI | null>(null);
  const [top, setTop] = useState<TopProduct[]>([]);
  const [loadingDash, setLoadingDash] = useState(false);
  const [dashError, setDashError] = useState<string | null>(null);

  // Payments
  const [payments, setPayments] = useState<PaymentSlice[]>([]);
  const [loadingPay, setLoadingPay] = useState(false);
  const [payError, setPayError] = useState<string | null>(null);

  // Patterns
  const [basket, setBasket] = useState<any[]>([]);
  const [sequential, setSequential] = useState<any[]>([]);
  const [journey, setJourney] = useState<any[]>([]);
  const [loadingPatterns, setLoadingPatterns] = useState(false);
  const [patternsError, setPatternsError] = useState<string | null>(null);

  // Predictions
  const [horizon, setHorizon] = useState<Horizon>("nextMonth");
  const [pred, setPred] = useState<any | null>(null);
  const [loadingPred, setLoadingPred] = useState(false);
  const [predError, setPredError] = useState<string | null>(null);

  // Employees
  const [emp, setEmp] = useState<any | null>(null);
  const [loadingEmp, setLoadingEmp] = useState(false);
  const [empError, setEmpError] = useState<string | null>(null);

  // ----- Effects -----

  // Dashboard (KPIs + Top products)
  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        setLoadingDash(true);
        setDashError(null);
        const [k, p] = await Promise.all([
          getSalesSummary(period),
          getTopProducts(toProductsPeriod(period)),
        ]);
        if (!alive) return;
        setKpi(k);
        setTop(p || []);
      } catch (e: any) {
        if (!alive) return;
        setDashError(e?.message ?? "Failed to load dashboard data");
      } finally {
        if (alive) setLoadingDash(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, [period]);

  // Payments
  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        setLoadingPay(true);
        setPayError(null);
        const data = await getPaymentMethods(toGenericPeriod(period));
        if (!alive) return;
        setPayments(data || []);
      } catch (e: any) {
        if (!alive) return;
        setPayError(e?.message ?? "Failed to load payment mix");
      } finally {
        if (alive) setLoadingPay(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, [period]);

  // Patterns (not period-based per your controllers)
  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        setLoadingPatterns(true);
        setPatternsError(null);
        const [b, s, j] = await Promise.all([
          getBasketRules(),
          getSequentialPatterns(),
          getJourney(),
        ]);
        if (!alive) return;
        setBasket(b || []);
        setSequential(s || []);
        setJourney(j || []);
      } catch (e: any) {
        if (!alive) return;
        setPatternsError(e?.message ?? "Failed to load patterns");
      } finally {
        if (alive) setLoadingPatterns(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  // Predictions
  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        setLoadingPred(true);
        setPredError(null);
        const data =
          horizon === "nextDay"
            ? await getPredNextDay()
            : horizon === "nextWeek"
            ? await getPredNextWeek()
            : horizon === "nextMonth"
            ? await getPredNextMonth()
            : horizon === "nextQuarter"
            ? await getPredNextQuarter()
            : await getPredNextYear();
        if (!alive) return;
        setPred(data);
      } catch (e: any) {
        if (!alive) return;
        setPredError(e?.message ?? "Failed to load predictions");
      } finally {
        if (alive) setLoadingPred(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, [horizon]);

  // Employees
  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        setLoadingEmp(true);
        setEmpError(null);
        const data = await getEmployeePerformance(toGenericPeriod(period));
        if (!alive) return;
        setEmp(data);
      } catch (e: any) {
        if (!alive) return;
        setEmpError(e?.message ?? "Failed to load employee performance");
      } finally {
        if (alive) setLoadingEmp(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, [period]);

  // ----- UI -----

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto space-y-5">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <h1 className="text-2xl font-bold">POS Dashboard</h1>
          <div className="flex items-center gap-3">
            <nav className="flex gap-1 bg-white rounded-xl shadow px-1 py-1">
              <TabButton label="Dashboard" active={tab === "dashboard"} onClick={() => setTab("dashboard")} />
              <TabButton label="Payments" active={tab === "payments"} onClick={() => setTab("payments")} />
              <TabButton label="Patterns" active={tab === "patterns"} onClick={() => setTab("patterns")} />
              <TabButton label="Predictions" active={tab === "predictions"} onClick={() => setTab("predictions")} />
              <TabButton label="Employees" active={tab === "employees"} onClick={() => setTab("employees")} />
            </nav>

            <select
              value={period}
              onChange={(e) => setPeriod(e.target.value as UiPeriod)}
              className="border rounded-lg px-3 py-2 bg-white"
              title="Reporting Period"
            >
              <option value="today">Today</option>
              <option value="week">Last Week</option>
              <option value="month">Last Month</option>
              <option value="quarterly">Last Quarter</option>
              <option value="yearly">Last Year</option>
            </select>
          </div>
        </div>

        {/* Content */}
        {tab === "dashboard" && (
          <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* KPI Card */}
            <Card>
              <CardHeader icon={<TrendingUp className="w-5 h-5" />} title="Total Sales" />
              <div className="text-3xl font-bold">
                {loadingDash ? "…" : dashError ? "—" : `$${(kpi?.total ?? 0).toLocaleString()}`}
              </div>
              <div className="text-sm text-gray-600 mt-2">
                Avg Order: ${kpi?.avgOrder?.toFixed?.(2) ?? "0.00"}
              </div>
              <div className="text-sm text-gray-600">
                Transactions: {kpi?.transactions?.toLocaleString?.() ?? 0}
              </div>
            </Card>

            {/* Top Products */}
            <Card className="md:col-span-2">
              <CardHeader icon={<Package className="w-5 h-5" />} title="Top Products" />
              {loadingDash ? (
                <Placeholder>Loading…</Placeholder>
              ) : dashError ? (
                <ErrorText>{dashError}</ErrorText>
              ) : (
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={top}>
                      <CartesianGrid vertical={false} />
                      <XAxis dataKey="name" />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="revenue" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </Card>
          </section>
        )}

        {tab === "payments" && (
          <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card className="md:col-span-1">
              <CardHeader icon={<CreditCard className="w-5 h-5" />} title="Payment Mix" />
              {loadingPay ? (
                <Placeholder>Loading…</Placeholder>
              ) : payError ? (
                <ErrorText>{payError}</ErrorText>
              ) : (
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={payments} dataKey="value" nameKey="name" outerRadius={110} label>
                        {payments.map((_, i) => (
                          <Cell key={i} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              )}
            </Card>

            <Card>
              <CardHeader icon={<LineChartIcon className="w-5 h-5" />} title="Raw Data" />
              {loadingPay ? (
                <Placeholder>Loading…</Placeholder>
              ) : payError ? (
                <ErrorText>{payError}</ErrorText>
              ) : (
                <pre className="text-xs bg-gray-50 p-3 rounded overflow-auto">
                  {JSON.stringify(payments, null, 2)}
                </pre>
              )}
            </Card>
          </section>
        )}

        {tab === "patterns" && (
          <section className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <Card className="lg:col-span-1">
              <CardHeader icon={<Network className="w-5 h-5" />} title="Market Basket Rules" />
              {loadingPatterns ? (
                <Placeholder>Loading…</Placeholder>
              ) : patternsError ? (
                <ErrorText>{patternsError}</ErrorText>
              ) : basket.length === 0 ? (
                <Placeholder>No rules</Placeholder>
              ) : (
                <div className="overflow-x-auto">
                  <table className="min-w-full text-sm">
                    <thead>
                      <tr className="text-left border-b">
                        <th className="py-2 pr-4">Rule</th>
                        <th className="py-2 pr-4">Support</th>
                        <th className="py-2 pr-4">Confidence</th>
                        <th className="py-2 pr-4">Lift</th>
                      </tr>
                    </thead>
                    <tbody>
                      {basket.map((r: any, i: number) => (
                        <tr key={i} className="border-b">
                          <td className="py-2 pr-4">{r.rule}</td>
                          <td className="py-2 pr-4">{r.support}</td>
                          <td className="py-2 pr-4">{r.confidence}</td>
                          <td className="py-2 pr-4">{r.lift}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </Card>

            <Card className="lg:col-span-1">
              <CardHeader icon={<Network className="w-5 h-5" />} title="Sequential Patterns" />
              {loadingPatterns ? (
                <Placeholder>Loading…</Placeholder>
              ) : patternsError ? (
                <ErrorText>{patternsError}</ErrorText>
              ) : (
                <ul className="list-disc pl-6 text-sm space-y-1">
                  {sequential.map((s: any, i: number) => (
                    <li key={i}>{Array.isArray(s) ? s.join(" → ") : JSON.stringify(s)}</li>
                  ))}
                </ul>
              )}
            </Card>

            <Card className="lg:col-span-1">
              <CardHeader icon={<Network className="w-5 h-5" />} title="Journey Funnel" />
              {loadingPatterns ? (
                <Placeholder>Loading…</Placeholder>
              ) : patternsError ? (
                <ErrorText>{patternsError}</ErrorText>
              ) : (
                <pre className="text-xs bg-gray-50 p-3 rounded overflow-auto">
                  {JSON.stringify(journey, null, 2)}
                </pre>
              )}
            </Card>
          </section>
        )}

        {tab === "predictions" && (
          <section className="space-y-3">
            <div className="flex items-center gap-3">
              <CardHeader icon={<LineChartIcon className="w-5 h-5" />} title="Product Predictions" />
              <select
                value={horizon}
                onChange={(e) => setHorizon(e.target.value as Horizon)}
                className="border rounded px-2 py-1 bg-white"
                title="Horizon"
              >
                <option value="nextDay">Next Day</option>
                <option value="nextWeek">Next Week</option>
                <option value="nextMonth">Next Month</option>
                <option value="nextQuarter">Next Quarter</option>
                <option value="nextYear">Next Year</option>
              </select>
            </div>
            <Card>
              {loadingPred ? (
                <Placeholder>Loading…</Placeholder>
              ) : predError ? (
                <ErrorText>{predError}</ErrorText>
              ) : (
                <pre className="text-xs bg-gray-50 p-3 rounded overflow-auto">
                  {JSON.stringify(pred, null, 2)}
                </pre>
              )}
            </Card>
          </section>
        )}

        {tab === "employees" && (
          <section className="space-y-3">
            <div className="flex items-center gap-3">
              <CardHeader icon={<Users className="w-5 h-5" />} title="Employee Performance" />
            </div>
            <Card>
              {loadingEmp ? (
                <Placeholder>Loading…</Placeholder>
              ) : empError ? (
                <ErrorText>{empError}</ErrorText>
              ) : (
                <pre className="text-xs bg-gray-50 p-3 rounded overflow-auto">
                  {JSON.stringify(emp, null, 2)}
                </pre>
              )}
            </Card>
          </section>
        )}
      </div>
    </div>
  );
}

/* ---------- Small presentational helpers ---------- */

function Card({
  children,
  className = "",
}: React.PropsWithChildren<{ className?: string }>) {
  return <div className={`bg-white rounded-2xl p-5 shadow ${className}`}>{children}</div>;
}

function CardHeader({
  icon,
  title,
}: {
  icon?: React.ReactNode;
  title: string;
}) {
  return (
    <div className="flex items-center gap-3 mb-3">
      {icon}
      <div className="font-semibold">{title}</div>
    </div>
  );
}

function Placeholder({ children }: React.PropsWithChildren) {
  return <div className="text-sm text-gray-500">{children}</div>;
}

function ErrorText({ children }: React.PropsWithChildren) {
  return <div className="text-sm text-red-600">{children}</div>;
}

function TabButton({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`px-3 py-1 rounded-lg text-sm ${
        active ? "bg-black text-white" : "text-gray-700 hover:bg-gray-100"
      }`}
    >
      {label}
    </button>
  );
}
