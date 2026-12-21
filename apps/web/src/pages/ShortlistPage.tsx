import { Link } from "react-router-dom";
import { useApp } from "../context/AppContext";
import { VendorCard } from "../components/VendorCard";
import { PageTransition } from "../components/ui/PageTransition";
export function ShortlistPage() {
  const { savedVendorIds, vendors, compareVendorIds } = useApp();
  const items = vendors.filter(
    (v) => v.verificationStatus === "approved" && savedVendorIds.includes(v.id),
  );
  return (
    <PageTransition>
      <div className="mx-auto max-w-6xl px-4 py-8 space-y-5 pb-44">
        <h1 className="font-serif-editorial text-3xl font-semibold">
          Saved vendors
        </h1>
        <p role="status">
          {items.length
            ? items.length +
              " saved in this browser. Compare up to three from the same service."
            : "Your shortlist is empty. Use the heart on a vendor to save it here."}
        </p>
        <div className="flex flex-wrap gap-4 text-wine font-semibold underline">
          <Link to="/explore">Find vendors</Link>
          {!!compareVendorIds.length && (
            <Link to="/compare">
              Compare selected ({compareVendorIds.length})
            </Link>
          )}
        </div>
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {items.map((v) => (
            <VendorCard key={v.id} vendor={v} />
          ))}
        </div>
      </div>
    </PageTransition>
  );
}
