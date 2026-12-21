import React, { useMemo, useState } from "react";
import {
  Calendar,
  CheckCircle2,
  MapPin,
  Package,
  Shirt,
  Truck,
} from "lucide-react";
import { useApp } from "../context/AppContext";
import { HYDERABAD_LOCALITIES } from "../data/brand";
import { RentalItem } from "../types";
import { formatINR } from "../utils/format";
import { SafeImage } from "../components/ui/SafeImage";
import { Modal } from "../components/ui/Modal";
import { PaymentGatewayModal } from "../components/PaymentGatewayModal";
import { PageTransition } from "../components/ui/PageTransition";

export const RentalsPage: React.FC = () => {
  const { rentalItems, rentalOrders, createRentalOrder } = useApp();

  const [kindTab, setKindTab] = useState<"equipment" | "outfit">("equipment");
  const [sizeFilter, setSizeFilter] = useState<string>("All");
  const [occasionFilter, setOccasionFilter] = useState<string>("All");

  const [activeItem, setActiveItem] = useState<RentalItem | null>(null);
  const [qty, setQty] = useState(1);
  const [days, setDays] = useState(2);
  const [selectedSize, setSelectedSize] = useState("M");
  const [deliveryLocation, setDeliveryLocation] = useState("Uppal, Hyderabad");
  const [startDate, setStartDate] = useState("2027-02-06");
  const [payOpen, setPayOpen] = useState(false);

  const visibleItems = useMemo(() => {
    return rentalItems.filter((item) => {
      if (item.kind !== kindTab) return false;
      if (kindTab === "outfit") {
        if (
          sizeFilter !== "All" &&
          item.sizes &&
          !item.sizes.includes(sizeFilter)
        )
          return false;
        if (
          occasionFilter !== "All" &&
          item.occasion &&
          !item.occasion.toLowerCase().includes(occasionFilter.toLowerCase())
        ) {
          return false;
        }
      }
      return true;
    });
  }, [rentalItems, kindTab, sizeFilter, occasionFilter]);

  const openOrderModal = (item: RentalItem) => {
    setActiveItem(item);
    setQty(1);
    setDays(2);
    setSelectedSize(item.sizes?.[0] || "Standard");
  };

  const rentalTotalFee = activeItem
    ? activeItem.pricePerDay * qty * days + activeItem.deliveryFee
    : 0;

  return (
    <PageTransition>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.16em] text-wine">
              Rental Marketplace
            </span>
            <h1 className="font-serif-editorial text-3xl sm:text-4xl font-semibold text-ink mt-1">
              Event Equipment, Couture & Jewellery Rentals
            </h1>
            <p className="text-sm text-soft mt-1 max-w-2xl">
              Select exact quantities, rental durations, outfit sizes, and
              Hyderabad delivery zones with transparent refundable damage
              deposits.
            </p>
          </div>

          <div className="inline-flex p-1 glass-card rounded-2xl">
            <button
              type="button"
              onClick={() => setKindTab("equipment")}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-colors ${
                kindTab === "equipment"
                  ? "luxury-gradient-btn text-cream"
                  : "text-soft"
              }`}
            >
              <Package className="w-4 h-4" />
              Equipment & Props
            </button>
            <button
              type="button"
              onClick={() => setKindTab("outfit")}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-colors ${
                kindTab === "outfit"
                  ? "luxury-gradient-btn text-cream"
                  : "text-soft"
              }`}
            >
              <Shirt className="w-4 h-4" />
              Outfits & Jewellery
            </button>
          </div>
        </div>

        {/* Outfit-specific filters */}
        {kindTab === "outfit" && (
          <div className="glass-card rounded-2xl p-4 flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-semibold text-muted">Size:</span>
              {["All", "XS", "S", "M", "L", "XL", "Free Size"].map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSizeFilter(s)}
                  className={`px-3 py-1 rounded-full text-xs font-semibold border ${
                    sizeFilter === s
                      ? "luxury-gradient-btn text-cream border-transparent"
                      : "bg-cream text-soft border-shell"
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-muted">
                Occasion:
              </span>
              <select
                value={occasionFilter}
                onChange={(e) => setOccasionFilter(e.target.value)}
                className="px-3 py-1.5 text-xs bg-cream border border-shell text-ink rounded-xl"
              >
                <option value="All" className="bg-white">
                  All Occasions
                </option>
                <option value="Wedding" className="bg-white">
                  Wedding
                </option>
                <option value="Sangeet" className="bg-white">
                  Sangeet
                </option>
                <option value="Haldi" className="bg-white">
                  Haldi
                </option>
              </select>
            </div>
          </div>
        )}

        {/* Inventory Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {visibleItems.map((item) => (
            <article
              key={item.id}
              className="glass-card rounded-2xl overflow-hidden flex flex-col justify-between hover:border-wine transition-all"
            >
              <div>
                <div className="aspect-[16/10] bg-deep relative overflow-hidden">
                  <SafeImage
                    src={item.image}
                    alt={item.name}
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute top-3 left-3 bg-deep/90 border border-marigold/40 text-cream text-[11px] font-medium px-2.5 py-0.5 rounded-full">
                    {item.categoryLabel}
                  </span>
                </div>
                <div className="p-5 space-y-2">
                  <p className="text-[11px] font-semibold text-wine">
                    {item.vendorName}
                  </p>
                  <h2 className="font-serif-editorial text-lg font-semibold text-ink">
                    {item.name}
                  </h2>
                  <p className="text-xs text-muted flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-wine" /> {item.locality}{" "}
                    · Stock: {item.availableQty} units
                  </p>
                  {item.sizes && (
                    <p className="text-xs text-soft">
                      Sizes: {item.sizes.join(", ")} · Color: {item.color}
                    </p>
                  )}
                  <div className="pt-2 flex flex-wrap gap-2 text-[11px] text-soft">
                    <span className="bg-cream border border-shell/80 px-2.5 py-1 rounded-full">
                      Deposit: {formatINR(item.damageDeposit)}
                    </span>
                    <span className="bg-cream border border-shell/80 px-2.5 py-1 rounded-full">
                      Delivery: {formatINR(item.deliveryFee)}
                    </span>
                    {item.setupIncluded && (
                      <span className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-2.5 py-1 rounded-full font-medium">
                        Setup Included
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="px-5 pb-5 pt-3 border-t border-shell/60 flex items-center justify-between">
                <div>
                  <span className="text-lg font-bold text-wine">
                    {formatINR(item.pricePerDay)}
                  </span>
                  <span className="text-xs text-muted"> / day</span>
                </div>
                <button
                  type="button"
                  onClick={() => openOrderModal(item)}
                  className="px-4 py-2 rounded-xl luxury-gradient-btn text-cream text-xs font-semibold"
                >
                  Configure & Rent
                </button>
              </div>
            </article>
          ))}
        </div>

        {/* Active Rental Orders */}
        <section className="glass-card rounded-3xl p-6 space-y-4">
          <h2 className="font-serif-editorial text-2xl font-semibold text-ink">
            My Rental Bookings ({rentalOrders.length})
          </h2>
          <div className="space-y-3">
            {rentalOrders.map((ord) => (
              <div
                key={ord.id}
                className="p-4 rounded-2xl bg-cream border border-shell flex flex-wrap items-center justify-between gap-3 text-xs"
              >
                <div>
                  <p className="text-sm font-semibold text-ink">
                    {ord.itemName}
                  </p>
                  <p className="text-muted mt-0.5">
                    Qty {ord.quantity} · {ord.days} day(s) starting{" "}
                    {ord.startDate} · Delivery to {ord.deliveryLocation}
                    {ord.selectedSize ? ` · Size ${ord.selectedSize}` : ""}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-wine text-sm">
                    {formatINR(ord.totalRentalFee)} (+
                    {formatINR(ord.depositHeld)} refundable deposit)
                  </p>
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
                    <CheckCircle2 className="w-3.5 h-3.5" /> {ord.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Configure Rental Modal */}
      <Modal
        open={Boolean(activeItem)}
        onClose={() => setActiveItem(null)}
        title={activeItem?.name}
        subtitle={`${activeItem?.vendorName} · Damage deposit refunded on return`}
      >
        {activeItem && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-medium text-soft mb-1">
                  Quantity
                </label>
                <input
                  type="number"
                  min={1}
                  max={activeItem.availableQty}
                  value={qty}
                  onChange={(e) => setQty(Math.max(1, Number(e.target.value)))}
                  className="w-full px-3 py-2 text-sm bg-cream border border-shell text-ink rounded-xl"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-soft mb-1">
                  Duration (Days)
                </label>
                <input
                  type="number"
                  min={1}
                  max={14}
                  value={days}
                  onChange={(e) => setDays(Math.max(1, Number(e.target.value)))}
                  className="w-full px-3 py-2 text-sm bg-cream border border-shell text-ink rounded-xl"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-soft mb-1 flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-wine" /> Start / Pick-up
                  Date
                </label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-cream border border-shell text-ink rounded-xl"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-soft mb-1 flex items-center gap-1">
                  <Truck className="w-3.5 h-3.5 text-wine" /> Delivery Locality
                </label>
                <select
                  value={deliveryLocation}
                  onChange={(e) => setDeliveryLocation(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-cream border border-shell text-ink rounded-xl"
                >
                  {HYDERABAD_LOCALITIES.map((l) => (
                    <option key={l} value={l} className="bg-white">
                      {l}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {activeItem.sizes && (
              <div>
                <label className="block text-xs font-medium text-soft mb-1.5">
                  Select Outfit Size
                </label>
                <div className="flex flex-wrap gap-2">
                  {activeItem.sizes.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setSelectedSize(s)}
                      className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold border ${
                        selectedSize === s
                          ? "luxury-gradient-btn text-cream border-transparent"
                          : "bg-cream border-shell text-soft"
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="p-4 rounded-xl bg-cream border border-shell space-y-1.5 text-xs text-soft">
              <div className="flex justify-between">
                <span>
                  Rental ({qty} × {days} days ×{" "}
                  {formatINR(activeItem.pricePerDay)})
                </span>
                <span className="font-semibold text-ink">
                  {formatINR(activeItem.pricePerDay * qty * days)}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Delivery & Installation</span>
                <span className="font-semibold text-ink">
                  {formatINR(activeItem.deliveryFee)}
                </span>
              </div>
              <div className="flex justify-between text-[#8A5A1A]">
                <span>Refundable Damage Deposit</span>
                <span className="font-semibold">
                  {formatINR(activeItem.damageDeposit)}
                </span>
              </div>
              <div className="flex justify-between text-sm font-bold text-wine pt-1.5 border-t border-shell/60">
                <span>Total Checkout (Simulated)</span>
                <span>
                  {formatINR(rentalTotalFee + activeItem.damageDeposit)}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setPayOpen(true)}
              className="w-full py-3 rounded-xl luxury-gradient-btn text-cream text-sm font-semibold"
            >
              Book Rental & Hold Deposit
            </button>
          </div>
        )}
      </Modal>

      <PaymentGatewayModal
        open={payOpen}
        onClose={() => setPayOpen(false)}
        title={activeItem?.name || "Rental Booking"}
        subtitle={`${qty} unit(s) for ${days} day(s) · ${deliveryLocation}`}
        amount={rentalTotalFee + (activeItem?.damageDeposit || 0)}
        onConfirmPayment={(method) => {
          if (!activeItem) return;
          createRentalOrder(
            {
              itemId: activeItem.id,
              itemName: activeItem.name,
              vendorName: activeItem.vendorName,
              quantity: qty,
              days,
              selectedSize: activeItem.sizes ? selectedSize : undefined,
              deliveryLocation,
              startDate,
              totalRentalFee: rentalTotalFee,
              depositHeld: activeItem.damageDeposit,
            },
            method,
          );
          setActiveItem(null);
        }}
      />
    </PageTransition>
  );
};
