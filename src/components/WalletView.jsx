import React, { useMemo, useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  CheckCircle2,
  Coins,
  Download,
  Receipt,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';
import {
  buildLedgerCsv,
  getLedgerSummary,
  getMemberById,
  getMemberLedger,
} from '../engine/skillswap.js';
import { formatDateTime } from '../utils/formatters.js';

export default function WalletView({ state, onNotify }) {
  const [typeFilter, setTypeFilter] = useState('All');

  const member = getMemberById(state, state.currentMemberId);
  const summary = getLedgerSummary(state, state.currentMemberId);
  const allEntries = useMemo(
    () => getMemberLedger(state, state.currentMemberId),
    [state]
  );

  const visibleEntries = useMemo(() => {
    if (typeFilter === 'All') return allEntries;
    return allEntries.filter((e) => e.type === typeFilter);
  }, [allEntries, typeFilter]);

  const handleExportCsv = () => {
    const csv = buildLedgerCsv(state, state.currentMemberId);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const safeName = (member?.name || 'member').toLowerCase().replace(/\s+/g, '-');
    link.href = url;
    link.download = `skillswap-ledger-${safeName}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    onNotify('success', `Exported ${allEntries.length} ledger transaction(s) to CSV.`);
  };

  return (
    <div className="space-y-6">
      {/* Wallet Hero + Reconciliation Equation */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Credit Wallet • {member?.name}
            </p>
            <div className="mt-1 flex items-baseline gap-2.5">
              <span className="text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                {summary.balance}
              </span>
              <span className="text-base font-semibold text-amber-600 dark:text-amber-400">
                time credits available
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
              <ShieldCheck className="h-4 w-4" />
              Ledger Reconciled: {summary.startingCredits} {summary.netDelta >= 0 ? '+' : '−'}{' '}
              {Math.abs(summary.netDelta)} = {summary.balance}
            </span>
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <Download className="h-4 w-4" />
              Export CSV
            </button>
          </div>
        </div>

        {/* Stat Strip */}
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl border border-slate-100 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-800/50">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Starting Credits
            </p>
            <p className="mt-1 flex items-center gap-1.5 text-lg font-extrabold text-slate-900 dark:text-white">
              <Coins className="h-4 w-4 text-amber-500" />
              +{summary.startingCredits}
            </p>
          </div>
          <div className="rounded-xl border border-slate-100 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-800/50">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Spent on Bookings
            </p>
            <p className="mt-1 flex items-center gap-1.5 text-lg font-extrabold text-rose-600 dark:text-rose-400">
              <ArrowUpRight className="h-4 w-4" />
              -{summary.totalSpent}
            </p>
          </div>
          <div className="rounded-xl border border-slate-100 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-800/50">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Cancellation Refunds
            </p>
            <p className="mt-1 flex items-center gap-1.5 text-lg font-extrabold text-amber-600 dark:text-amber-400">
              <RotateCcw className="h-4 w-4" />
              +{summary.totalRefunded}
            </p>
          </div>
          <div className="rounded-xl border border-slate-100 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-800/50">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Mentor Earnings
            </p>
            <p className="mt-1 flex items-center gap-1.5 text-lg font-extrabold text-emerald-600 dark:text-emerald-400">
              <ArrowDownLeft className="h-4 w-4" />
              +{summary.totalEarned}
            </p>
          </div>
        </div>
      </section>

      {/* Complete Transaction Ledger */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-6 py-4 dark:border-slate-800">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Transaction Ledger ({allEntries.length})
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Every booking, refund, and mentor earning is recorded with its session reference.
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {['All', 'Booking', 'Refund', 'Earning'].map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTypeFilter(t)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  typeFilter === t
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        {visibleEntries.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-12 text-center">
            <Receipt className="h-10 w-10 text-slate-300 dark:text-slate-600" />
            <h3 className="mt-3 text-sm font-bold text-slate-900 dark:text-white">
              {allEntries.length === 0
                ? 'No transactions yet'
                : `No ${typeFilter.toLowerCase()} transactions`}
            </h3>
            <p className="mt-1 max-w-sm text-xs text-slate-500 dark:text-slate-400">
              {allEntries.length === 0
                ? `${member?.name} currently holds the 10 starting credits. Book a session or complete a teaching session to see ledger activity.`
                : 'Try selecting "All" to view the complete transaction history.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:bg-slate-800/60 dark:text-slate-400">
                <tr>
                  <th className="px-6 py-3">Type</th>
                  <th className="px-6 py-3">Session &amp; Booking ID</th>
                  <th className="px-6 py-3">Date &amp; Time</th>
                  <th className="px-6 py-3 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {visibleEntries.map((entry) => {
                  const typeStyle =
                    entry.type === 'Booking'
                      ? 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800'
                      : entry.type === 'Refund'
                      ? 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800'
                      : 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800';

                  return (
                    <tr
                      key={entry.id}
                      className="transition hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                    >
                      <td className="px-6 py-3.5 align-top">
                        <span
                          className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-bold ${typeStyle}`}
                        >
                          {entry.type}
                        </span>
                        <p className="mt-1 font-mono text-[11px] text-slate-400">{entry.id}</p>
                      </td>
                      <td className="px-6 py-3.5 align-top">
                        <p className="font-semibold text-slate-900 dark:text-white">
                          {entry.sessionTitle}
                        </p>
                        <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                          <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                            {entry.bookingId}
                          </span>
                          <span>{entry.note}</span>
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-6 py-3.5 align-top text-xs text-slate-600 dark:text-slate-400">
                        {formatDateTime(entry.date)}
                      </td>
                      <td
                        className={`whitespace-nowrap px-6 py-3.5 text-right align-top font-mono text-sm font-extrabold ${
                          entry.amount < 0
                            ? 'text-rose-600 dark:text-rose-400'
                            : entry.amount > 0
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-slate-500'
                        }`}
                      >
                        {entry.amount > 0 ? `+${entry.amount}` : entry.amount} cr
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 bg-slate-50/70 px-6 py-3 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-800/40 dark:text-slate-400">
          <span className="inline-flex items-center gap-1.5 font-medium">
            <CheckCircle2 className="h-4 w-4 text-emerald-500" />
            Credits are deducted on booking and reach mentors only when a session is marked Completed.
          </span>
          <span className="font-mono font-bold text-slate-800 dark:text-slate-200">
            Balance = {summary.startingCredits} + ({summary.netDelta}) = {summary.balance} cr
          </span>
        </div>
      </section>
    </div>
  );
}
