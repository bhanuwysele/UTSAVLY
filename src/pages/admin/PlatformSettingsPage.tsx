import React, { useState } from 'react';
import { Save } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const PlatformSettingsPage: React.FC = () => {
  const { platformConfig, updatePlatformConfig } = useApp();

  const [commDefault, setCommDefault] = useState(platformConfig.defaultCommissionPercent);
  const [commPremium, setCommPremium] = useState(platformConfig.premiumCommissionPercent);
  const [convFee, setConvFee] = useState(platformConfig.convenienceFeeFlat);
  const [urgentSurcharge, setUrgentSurcharge] = useState(platformConfig.urgentSurchargePercent);
  const [fullRefundDays, setFullRefundDays] = useState(platformConfig.fullRefundDaysBefore);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updatePlatformConfig({
      defaultCommissionPercent: Number(commDefault),
      premiumCommissionPercent: Number(commPremium),
      convenienceFeeFlat: Number(convFee),
      urgentSurchargePercent: Number(urgentSurcharge),
      fullRefundDaysBefore: Number(fullRefundDays),
    });
  };

  return (
    <form
      onSubmit={handleSave}
      className="bg-white rounded-2xl border border-[#EFE6DF] p-6 max-w-2xl space-y-5"
    >
      <div>
        <h2 className="font-serif-editorial text-lg font-semibold text-[#2C161D]">
          Platform Commission & Fee Settings
        </h2>
        <p className="text-xs text-[#6E5058] mt-0.5">
          Configure core UTSAVLY marketplace commission rates, convenience fees, and refund windows.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
        <div>
          <label className="block font-semibold text-[#4A2E35] mb-1">
            Default Commission (%)
          </label>
          <input
            type="number"
            min={0}
            max={50}
            value={commDefault}
            onChange={(e) => setCommDefault(Number(e.target.value))}
            className="w-full px-3 py-2 rounded-xl border border-[#E6D8CE]"
          />
        </div>
        <div>
          <label className="block font-semibold text-[#4A2E35] mb-1">
            Premium Vendor Commission (%)
          </label>
          <input
            type="number"
            min={0}
            max={50}
            value={commPremium}
            onChange={(e) => setCommPremium(Number(e.target.value))}
            className="w-full px-3 py-2 rounded-xl border border-[#E6D8CE]"
          />
        </div>
        <div>
          <label className="block font-semibold text-[#4A2E35] mb-1">
            Flat Convenience Fee (INR)
          </label>
          <input
            type="number"
            min={0}
            value={convFee}
            onChange={(e) => setConvFee(Number(e.target.value))}
            className="w-full px-3 py-2 rounded-xl border border-[#E6D8CE]"
          />
        </div>
        <div>
          <label className="block font-semibold text-[#4A2E35] mb-1">
            Urgent Booking Surcharge (%)
          </label>
          <input
            type="number"
            min={0}
            max={50}
            value={urgentSurcharge}
            onChange={(e) => setUrgentSurcharge(Number(e.target.value))}
            className="w-full px-3 py-2 rounded-xl border border-[#E6D8CE]"
          />
        </div>
        <div>
          <label className="block font-semibold text-[#4A2E35] mb-1">
            Full Refund Window (Days Before Event)
          </label>
          <input
            type="number"
            min={0}
            value={fullRefundDays}
            onChange={(e) => setFullRefundDays(Number(e.target.value))}
            className="w-full px-3 py-2 rounded-xl border border-[#E6D8CE]"
          />
        </div>
      </div>

      <div className="pt-2">
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#762C40] text-white text-xs font-semibold hover:bg-[#5E2232]"
        >
          <Save className="w-3.5 h-3.5" /> Save Settings
        </button>
      </div>
    </form>
  );
};
