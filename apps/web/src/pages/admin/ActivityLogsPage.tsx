import React, { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const ActivityLogsPage: React.FC = () => {
  const { auditLogs } = useApp();
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return auditLogs;
    return auditLogs.filter(
      (log) =>
        log.actor.toLowerCase().includes(q) ||
        log.action.toLowerCase().includes(q) ||
        log.target.toLowerCase().includes(q) ||
        log.reason.toLowerCase().includes(q)
    );
  }, [auditLogs, search]);

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-2xl border border-[#EFE6DF] p-4">
        <div className="relative max-w-md">
          <Search className="w-4 h-4 text-[#8D7178] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by admin, action, target, or details..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-[#E6D8CE] text-xs focus:outline-none focus:border-[#762C40]"
          />
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-[#EFE6DF] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#FAF6F2] border-b border-[#EFE6DF] text-[11px] font-bold uppercase tracking-wider text-[#6E5058]">
                <th className="py-3 px-4">Admin / Actor</th>
                <th className="py-3 px-4">Action Performed</th>
                <th className="py-3 px-4">Affected Record</th>
                <th className="py-3 px-4">Details</th>
                <th className="py-3 px-4 text-right">Date & Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F3ECE6] text-xs">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-[#6E5058]">
                    No activity logs match your search.
                  </td>
                </tr>
              ) : (
                filtered.map((log) => (
                  <tr key={log.id} className="hover:bg-[#FAF6F2]/60">
                    <td className="py-3 px-4 font-semibold text-[#2C161D]">{log.actor}</td>
                    <td className="py-3 px-4 text-[#762C40] font-medium">{log.action}</td>
                    <td className="py-3 px-4 font-mono text-[11px] text-[#4A2E35]">{log.target}</td>
                    <td className="py-3 px-4 text-[#6E5058] max-w-xs truncate">{log.reason}</td>
                    <td className="py-3 px-4 text-right text-[#8D7178]">{log.timestamp}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
