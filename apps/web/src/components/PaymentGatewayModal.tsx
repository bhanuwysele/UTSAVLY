import React, { useState } from "react";
import {
  CheckCircle2,
  CreditCard,
  Landmark,
  ShieldCheck,
  Smartphone,
  Wallet,
} from "lucide-react";
import { PaymentTransaction } from "../types";
import { formatINR } from "../utils/format";
import { Modal } from "./ui/Modal";

interface PaymentGatewayModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle: string;
  amount: number;
  convenienceFee?: number;
  escrowNote?: string;
  onConfirmPayment: (method: PaymentTransaction["method"]) => void;
}

const METHODS: {
  id: PaymentTransaction["method"];
  label: string;
  sub: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    id: "UPI",
    label: "UPI (GPay / PhonePe / Paytm)",
    sub: "Instant QR or VPA collect",
    icon: Smartphone,
  },
  {
    id: "Card",
    label: "Credit / Debit Card",
    sub: "Visa, Mastercard, RuPay",
    icon: CreditCard,
  },
  {
    id: "NetBanking",
    label: "Net Banking",
    sub: "HDFC, ICICI, SBI, Axis",
    icon: Landmark,
  },
  {
    id: "Wallet",
    label: "UTSAVLY Wallet / Credits",
    sub: "Apply refund or gift balance",
    icon: Wallet,
  },
];

export const PaymentGatewayModal: React.FC<PaymentGatewayModalProps> = ({
  open,
  onClose,
  title,
  subtitle,
  amount,
  convenienceFee = 199,
  escrowNote = "Platform holds commission in escrow and settles vendor payout per event schedule.",
  onConfirmPayment,
}) => {
  const [method, setMethod] = useState<PaymentTransaction["method"]>("UPI");
  const [processing, setProcessing] = useState(false);
  const [done, setDone] = useState(false);

  const handlePay = () => {
    setProcessing(true);
    setTimeout(() => {
      setProcessing(false);
      setDone(true);
      onConfirmPayment(method);
      setTimeout(() => {
        setDone(false);
        onClose();
      }, 950);
    }, 550);
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Simulated Secure Checkout"
      subtitle="Prototype Payment Gateway (No real transaction is processed)"
      size="md"
    >
      {done ? (
        <div className="py-10 text-center space-y-3">
          <div className="w-12 h-12 rounded-full bg-shell/35 border border-wine/30 text-wine flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-7 h-7" />
          </div>
          <h4 className="font-serif-editorial text-xl font-semibold text-wine">
            Payment Recorded ({method} — Demo)
          </h4>
          <p className="text-xs text-muted">
            Simulated receipt & booking record added to your Customer Wallet.
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          <div className="p-4 rounded-2xl bg-white border border-shell space-y-2">
            <p className="text-sm font-semibold text-ink">{title}</p>
            <p className="text-xs text-muted">{subtitle}</p>
            <div className="pt-2 border-t border-shell/50 space-y-1 text-xs">
              <div className="flex justify-between text-soft">
                <span>Payable Amount</span>
                <span>{formatINR(amount)}</span>
              </div>
              <div className="flex justify-between text-soft">
                <span>Platform Convenience Fee</span>
                <span>{formatINR(convenienceFee)}</span>
              </div>
              <div className="flex justify-between text-sm font-bold text-wine pt-1">
                <span>Total Due (Simulated)</span>
                <span>{formatINR(amount + convenienceFee)}</span>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-muted">
              Choose Payment Method
            </p>
            {METHODS.map((m) => {
              const Icon = m.icon;
              const active = method === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMethod(m.id)}
                  className={`w-full p-3 rounded-xl border text-left flex items-center gap-3 transition-colors ${
                    active
                      ? "bg-shell/30 border-wine"
                      : "bg-white border-shell/70 hover:border-wine"
                  }`}
                >
                  <div className="w-9 h-9 rounded-xl bg-cream border border-shell flex items-center justify-center text-wine">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="flex-1">
                    <p className="text-xs font-semibold text-ink">{m.label}</p>
                    <p className="text-[11px] text-muted">{m.sub}</p>
                  </div>
                  <span
                    className={`w-4 h-4 rounded-full border-2 ${
                      active ? "border-wine bg-berry" : "border-shell"
                    }`}
                  />
                </button>
              );
            })}
          </div>

          <div className="flex items-start gap-2 text-[11px] text-soft bg-white border border-shell/70 p-3 rounded-xl">
            <ShieldCheck className="w-4 h-4 text-marigold shrink-0 mt-0.5" />
            <span>{escrowNote}</span>
          </div>

          <button
            type="button"
            disabled={processing}
            onClick={handlePay}
            className="w-full py-3 rounded-xl luxury-gradient-btn text-white text-sm font-semibold disabled:opacity-60 transition-all cursor-pointer"
          >
            {processing
              ? "Processing Simulated Gateway..."
              : `Simulate Payment ${formatINR(amount + convenienceFee)} via ${method}`}
          </button>
        </div>
      )}
    </Modal>
  );
};
