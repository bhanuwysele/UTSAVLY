import React, { useMemo, useState } from "react";
import {
  ArrowDownLeft,
  Calendar,
  CheckCircle2,
  Clock,
  CreditCard,
  Eye,
  IndianRupee,
  Search,
  TrendingUp,
  Wallet,
  X,
  XCircle,
} from "lucide-react";
import { useApp } from "../../context/AppContext";
import { PaymentTransaction } from "../../types";
import { formatINR } from "../../utils/format";

type DatePreset = "all" | "today" | "7d" | "30d" | "month" | "year" | "custom";
type ChartGranularity = "daily" | "monthly" | "yearly";

export const RevenueEarningsPage: React.FC = () => {
  const { transactions, bookings } = useApp();

  const [datePreset, setDatePreset] = useState<DatePreset>("all");
  const [customStart, setCustomStart] = useState("");
  const [customEnd, setCustomEnd] = useState("");
  const [granularity, setGranularity] = useState<ChartGranularity>("monthly");

  const [activeTab, setActiveTab] = useState<"transactions" | "payouts">(
    "transactions",
  );
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<
    "all" | "Success" | "Pending" | "Failed" | "Refunded"
  >("all");
  const [viewingTx, setViewingTx] = useState<PaymentTransaction | null>(null);

  const dateFilteredTransactions = useMemo(() => {
    if (datePreset === "all") return transactions;
    const now = new Date();
    return transactions.filter((t) => {
      const txDate = new Date(t.date);
      if (Number.isNaN(txDate.getTime())) return true;
      if (datePreset === "today") {
        return txDate.toDateString() === now.toDateString();
      }
      if (datePreset === "7d") {
        const diff = (now.getTime() - txDate.getTime()) / (1000 * 60 * 60 * 24);
        return diff <= 7 && diff >= 0;
      }
      if (datePreset === "30d") {
        const diff = (now.getTime() - txDate.getTime()) / (1000 * 60 * 60 * 24);
        return diff <= 30 && diff >= 0;
      }
      if (datePreset === "month") {
        return (
          txDate.getMonth() === now.getMonth() &&
          txDate.getFullYear() === now.getFullYear()
        );
      }
      if (datePreset === "year") {
        return txDate.getFullYear() === now.getFullYear();
      }
      if (datePreset === "custom") {
        if (customStart && txDate < new Date(customStart)) return false;
        if (customEnd && txDate > new Date(customEnd)) return false;
        return true;
      }
      return true;
    });
  }, [transactions, datePreset, customStart, customEnd]);

  // Financial Calculations from actual records
  const totalBookingValue = useMemo(
    () => bookings.reduce((sum, b) => sum + b.totalAmount, 0),
    [bookings],
  );

  const successfulTxs = useMemo(
    () => dateFilteredTransactions.filter((t) => t.status === "Success"),
    [dateFilteredTransactions],
  );

  const refundedTxs = useMemo(
    () =>
      dateFilteredTransactions.filter(
        (t) => t.status === "Refunded" || t.type === "Refund",
      ),
    [dateFilteredTransactions],
  );

  const totalPlatformRevenue = useMemo(
    () =>
      successfulTxs.reduce(
        (sum, t) => sum + t.commissionHeld + t.convenienceFee,
        0,
      ),
    [successfulTxs],
  );

  const totalVendorPayouts = useMemo(
    () => successfulTxs.reduce((sum, t) => sum + t.vendorPayout, 0),
    [successfulTxs],
  );

  const totalRefunds = useMemo(
    () => refundedTxs.reduce((sum, t) => sum + t.amount, 0),
    [refundedTxs],
  );

  const netPlatformEarnings = totalPlatformRevenue;

  const summaryCards = [
    {
      label: "Total Platform Revenue",
      value: formatINR(totalPlatformRevenue),
      icon: IndianRupee,
      tone: "bg-rose-50 text-wine",
    },
    {
      label: "Total Booking Value",
      value: formatINR(totalBookingValue),
      icon: CreditCard,
      tone: "bg-blue-50 text-blue-700",
    },
    {
      label: "Successful Transactions",
      value: String(successfulTxs.length),
      icon: CheckCircle2,
      tone: "bg-emerald-50 text-emerald-700",
    },
    {
      label: "Pending Transactions",
      value: "0",
      icon: Clock,
      tone: "bg-amber-50 text-amber-700",
    },
    {
      label: "Failed Transactions",
      value: "0",
      icon: XCircle,
      tone: "bg-red-50 text-red-700",
    },
    {
      label: "Total Refunds",
      value: formatINR(totalRefunds),
      icon: ArrowDownLeft,
      tone: "bg-orange-50 text-orange-700",
    },
    {
      label: "Vendor Payouts",
      value: formatINR(totalVendorPayouts),
      icon: Wallet,
      tone: "bg-purple-50 text-purple-700",
    },
    {
      label: "Net Platform Earnings",
      value: formatINR(netPlatformEarnings),
      icon: TrendingUp,
      tone: "bg-emerald-50 text-emerald-800",
    },
  ];

  // Revenue Analytics Trend Bars
  const chartData = useMemo(() => {
    const buckets: Record<
      string,
      { label: string; revenue: number; count: number }
    > = {};
    dateFilteredTransactions.forEach((t) => {
      const d = new Date(t.date);
      const valid = !Number.isNaN(d.getTime());
      let key = t.date;
      if (valid) {
        if (granularity === "daily") {
          key = d.toISOString().split("T")[0];
        } else if (granularity === "monthly") {
          key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
        } else {
          key = String(d.getFullYear());
        }
      }
      if (!buckets[key]) buckets[key] = { label: key, revenue: 0, count: 0 };
      if (t.status === "Success") {
        buckets[key].revenue += t.commissionHeld + t.convenienceFee;
      }
      buckets[key].count += 1;
    });
    const list = Object.values(buckets).sort((a, b) =>
      a.label.localeCompare(b.label),
    );
    const maxRev = Math.max(...list.map((i) => i.revenue), 1);
    return list.map((i) => ({
      ...i,
      pct: Math.round((i.revenue / maxRev) * 100),
    }));
  }, [dateFilteredTransactions, granularity]);

  const filteredTransactions = useMemo(() => {
    const q = search.trim().toLowerCase();
    return dateFilteredTransactions.filter((t) => {
      if (statusFilter !== "all" && t.status !== statusFilter) return false;
      if (
        q &&
        !t.id.toLowerCase().includes(q) &&
        !t.referenceId.toLowerCase().includes(q) &&
        !t.title.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [dateFilteredTransactions, search, statusFilter]);

  const getBookingMeta = (refId: string) => {
    const b = bookings.find((bk) => bk.id === refId);
    return {
      customerName: b?.customerName ?? "—",
      vendorName: b?.vendorName ?? "—",
    };
  };

  return (
    <div className="space-y-6">
      {/* Date Filter Bar */}
      <div className="bg-white rounded-2xl border border-petal p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs font-semibold text-soft">
          <Calendar className="w-4 h-4 text-wine" />
          <span>Date Range:</span>
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { key: "all", label: "All Time" },
                { key: "today", label: "Today" },
                { key: "7d", label: "Last 7 Days" },
                { key: "30d", label: "Last 30 Days" },
                { key: "month", label: "This Month" },
                { key: "year", label: "This Year" },
                { key: "custom", label: "Custom" },
              ] as const
            ).map((p) => (
              <button
                key={p.key}
                type="button"
                onClick={() => setDatePreset(p.key)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                  datePreset === p.key
                    ? "bg-berry text-white"
                    : "bg-cream text-soft hover:bg-petal"
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        {datePreset === "custom" && (
          <div className="flex items-center gap-2 text-xs">
            <input
              type="date"
              value={customStart}
              onChange={(e) => setCustomStart(e.target.value)}
              className="px-2.5 py-1.5 rounded-xl border border-shell"
            />
            <span className="text-muted">to</span>
            <input
              type="date"
              value={customEnd}
              onChange={(e) => setCustomEnd(e.target.value)}
              className="px-2.5 py-1.5 rounded-xl border border-shell"
            />
          </div>
        )}
      </div>

      {/* 8 Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {summaryCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="bg-white rounded-2xl border border-petal p-4 flex items-center gap-3.5"
            >
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${card.tone}`}
              >
                <Icon className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-medium text-muted truncate">
                  {card.label}
                </p>
                <p className="text-lg font-bold text-ink mt-0.5 truncate">
                  {card.value}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Revenue Analytics */}
      <div className="bg-white rounded-2xl border border-petal p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-serif-editorial text-lg font-semibold text-ink">
              Revenue & Transaction Trends
            </h2>
            <p className="text-xs text-muted">
              Calculated from recorded platform commission and convenience fees.
            </p>
          </div>
          <div className="flex gap-1.5">
            {(["daily", "monthly", "yearly"] as const).map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => setGranularity(g)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold capitalize ${
                  granularity === g
                    ? "bg-berry text-white"
                    : "bg-cream text-soft hover:bg-petal"
                }`}
              >
                {g}
              </button>
            ))}
          </div>
        </div>

        {chartData.length === 0 ? (
          <p className="text-xs text-muted py-8 text-center">
            No transaction data available for the selected date range.
          </p>
        ) : (
          <div className="space-y-2.5">
            {chartData.map((item) => (
              <div
                key={item.label}
                className="grid grid-cols-[100px_1fr_120px] items-center gap-3 text-xs"
              >
                <span className="font-mono text-[11px] text-soft">
                  {item.label}
                </span>
                <div className="h-3 bg-cream rounded-full overflow-hidden">
                  <div
                    className="h-full bg-berry rounded-full transition-all"
                    style={{ width: `${Math.max(item.pct, 4)}%` }}
                  />
                </div>
                <span className="text-right font-semibold text-ink">
                  {formatINR(item.revenue)} ({item.count})
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Transactions & Vendor Payouts Tabs */}
      <div className="space-y-4">
        <div className="flex items-center gap-2 border-b border-petal">
          <button
            type="button"
            onClick={() => setActiveTab("transactions")}
            className={`px-4 py-2.5 text-xs font-semibold border-b-2 transition-colors ${
              activeTab === "transactions"
                ? "border-wine text-wine"
                : "border-transparent text-muted hover:text-ink"
            }`}
          >
            Transaction Management
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("payouts")}
            className={`px-4 py-2.5 text-xs font-semibold border-b-2 transition-colors ${
              activeTab === "payouts"
                ? "border-wine text-wine"
                : "border-transparent text-muted hover:text-ink"
            }`}
          >
            Vendor Payouts
          </button>
        </div>

        {activeTab === "transactions" ? (
          <div className="space-y-4">
            <div className="bg-white rounded-2xl border border-petal p-4 flex flex-wrap items-center gap-3">
              <div className="relative flex-1 min-w-[220px]">
                <Search className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search by Transaction ID or Booking ID..."
                  className="w-full pl-9 pr-3 py-2 rounded-xl border border-shell text-xs focus:outline-none focus:border-wine"
                />
              </div>
              <select
                value={statusFilter}
                onChange={(e) =>
                  setStatusFilter(e.target.value as typeof statusFilter)
                }
                className="px-3 py-2 rounded-xl border border-shell text-xs bg-white"
              >
                <option value="all">All Statuses</option>
                <option value="Success">Successful</option>
                <option value="Pending">Pending</option>
                <option value="Failed">Failed</option>
                <option value="Refunded">Refunded</option>
              </select>
            </div>

            <div className="bg-white rounded-2xl border border-petal overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-cream border-b border-petal text-[11px] font-bold uppercase tracking-wider text-muted">
                      <th className="py-3 px-4">Transaction ID</th>
                      <th className="py-3 px-4">Booking / Ref ID</th>
                      <th className="py-3 px-4">Customer / Vendor</th>
                      <th className="py-3 px-4">Amount</th>
                      <th className="py-3 px-4">Method</th>
                      <th className="py-3 px-4">Date</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4 text-right">Details</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-petal text-xs">
                    {filteredTransactions.length === 0 ? (
                      <tr>
                        <td colSpan={8} className="py-8 text-center text-muted">
                          No transactions match your filters.
                        </td>
                      </tr>
                    ) : (
                      filteredTransactions.map((t) => {
                        const meta = getBookingMeta(t.referenceId);
                        return (
                          <tr key={t.id} className="hover:bg-cream/60">
                            <td className="py-3 px-4 font-mono text-[11px] font-semibold text-ink">
                              {t.id}
                            </td>
                            <td className="py-3 px-4 font-mono text-[11px] text-soft">
                              {t.referenceId}
                            </td>
                            <td className="py-3 px-4">
                              <p className="font-medium text-ink">
                                {meta.customerName}
                              </p>
                              <p className="text-[11px] text-muted">
                                {meta.vendorName}
                              </p>
                            </td>
                            <td className="py-3 px-4 font-semibold text-ink">
                              {formatINR(t.amount)}
                            </td>
                            <td className="py-3 px-4 text-soft">{t.method}</td>
                            <td className="py-3 px-4 text-muted">{t.date}</td>
                            <td className="py-3 px-4">
                              <span
                                className={`inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                                  t.status === "Success"
                                    ? "bg-emerald-50 text-emerald-700"
                                    : "bg-orange-50 text-orange-700"
                                }`}
                              >
                                {t.status === "Success"
                                  ? "Successful"
                                  : t.status}
                              </span>
                            </td>
                            <td className="py-3 px-4 text-right">
                              <button
                                type="button"
                                onClick={() => setViewingTx(t)}
                                className="p-1.5 rounded-lg text-muted hover:bg-cream hover:text-wine"
                              >
                                <Eye className="w-4 h-4" />
                              </button>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-petal overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-cream border-b border-petal text-[11px] font-bold uppercase tracking-wider text-muted">
                    <th className="py-3 px-4">Vendor Name</th>
                    <th className="py-3 px-4">Related Booking ID</th>
                    <th className="py-3 px-4">Payout Amount</th>
                    <th className="py-3 px-4">Payout Status</th>
                    <th className="py-3 px-4">Payout Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-petal text-xs">
                  {successfulTxs.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-muted">
                        No vendor payout records available.
                      </td>
                    </tr>
                  ) : (
                    successfulTxs.map((t) => {
                      const meta = getBookingMeta(t.referenceId);
                      return (
                        <tr key={`pay-${t.id}`} className="hover:bg-cream/60">
                          <td className="py-3 px-4 font-semibold text-ink">
                            {meta.vendorName !== "—"
                              ? meta.vendorName
                              : t.title}
                          </td>
                          <td className="py-3 px-4 font-mono text-[11px] text-soft">
                            {t.referenceId}
                          </td>
                          <td className="py-3 px-4 font-semibold text-ink">
                            {formatINR(t.vendorPayout)}
                          </td>
                          <td className="py-3 px-4">
                            <span className="inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-800">
                              Pending
                            </span>
                          </td>
                          <td className="py-3 px-4 text-muted">{t.date}</td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Transaction Details Modal */}
      {viewingTx && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45">
          <div className="bg-white rounded-2xl border border-petal max-w-md w-full p-6 shadow-xl space-y-2.5 text-xs">
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-serif-editorial text-lg font-semibold text-ink">
                Transaction {viewingTx.id}
              </h3>
              <button
                type="button"
                onClick={() => setViewingTx(null)}
                className="p-1 rounded-lg text-muted hover:bg-cream"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p>
              <strong>Reference ID:</strong> {viewingTx.referenceId}
            </p>
            <p>
              <strong>Title:</strong> {viewingTx.title}
            </p>
            <p>
              <strong>Type:</strong> {viewingTx.type}
            </p>
            <p>
              <strong>Method:</strong> {viewingTx.method}
            </p>
            <p>
              <strong>Gross Amount:</strong> {formatINR(viewingTx.amount)}
            </p>
            <p>
              <strong>Platform Commission:</strong>{" "}
              {formatINR(viewingTx.commissionHeld)}
            </p>
            <p>
              <strong>Convenience Fee:</strong>{" "}
              {formatINR(viewingTx.convenienceFee)}
            </p>
            <p>
              <strong>Vendor Payout:</strong>{" "}
              {formatINR(viewingTx.vendorPayout)}
            </p>
            <p>
              <strong>Status:</strong> {viewingTx.status}
            </p>
            <p>
              <strong>Date:</strong> {viewingTx.date}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
