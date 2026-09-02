import CustomerHeader from "@/components/customer/CustomerHeader";
import SalesAgent from "@/components/customer/sales-agent/SalesAgent";

export default function SalesAgentPage() {
  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 flex flex-col font-sans">
      <CustomerHeader />
      <main className="flex-1 max-w-5xl w-full mx-auto p-4 sm:p-6 md:p-8">
        <SalesAgent />
      </main>
    </div>
  );
}
