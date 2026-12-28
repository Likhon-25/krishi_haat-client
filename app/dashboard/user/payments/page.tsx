import { mockData } from "@/components/dashboard/mockData";

const paymentStatusClass: Record<string, string> = {
  VALID: "bg-green-100 text-green-700",
  FAILED: "bg-red-100 text-red-700",
  CANCELLED: "bg-gray-100 text-gray-600",
};

export default function PaymentsPage() {
  return (
    <div>
      <h1 className="text-2xl font-bold tracking-tight text-navy sm:text-3xl">
        Payment History
      </h1>

      <div className="mt-6 hidden rounded-2xl border border-navy/10 bg-white md:block">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="bg-ghost text-xs font-semibold uppercase tracking-wider text-navy/50">
              <tr>
                <th className="px-5 py-4">Batch / Crop</th>
                <th className="px-5 py-4">Amount</th>
                <th className="px-5 py-4">Transaction ID</th>
                <th className="px-5 py-4">Method</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-navy/10">
              {mockData.payments.map((payment) => (
                <tr key={payment.id}>
                  <td className="px-5 py-4 font-semibold text-navy">
                    {payment.item}
                  </td>
                  <td className="px-5 py-4 font-semibold text-navy">
                    BDT {payment.amount.toLocaleString()}
                  </td>
                  <td className="px-5 py-4 text-navy/70">
                    {payment.transactionId}
                  </td>
                  <td className="px-5 py-4 text-navy/70">{payment.method}</td>
                  <td className="px-5 py-4">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${paymentStatusClass[payment.status]}`}
                    >
                      {payment.status}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-navy/70">{payment.date}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="mt-6 grid gap-4 md:hidden">
        {mockData.payments.map((payment) => (
          <div
            key={payment.id}
            className="rounded-2xl border border-navy/10 bg-white p-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="font-semibold text-navy">{payment.item}</p>
                <p className="mt-0.5 text-sm text-navy/65">
                  {payment.transactionId}
                </p>
              </div>
              <span
                className={`inline-flex shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ${paymentStatusClass[payment.status]}`}
              >
                {payment.status}
              </span>
            </div>

            <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-navy/10 pt-4 text-sm">
              <div>
                <dt className="text-xs text-navy/50">Amount</dt>
                <dd className="mt-0.5 font-semibold text-navy">
                  BDT {payment.amount.toLocaleString()}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-navy/50">Method</dt>
                <dd className="mt-0.5 font-semibold text-navy">
                  {payment.method}
                </dd>
              </div>
              <div className="col-span-2">
                <dt className="text-xs text-navy/50">Date</dt>
                <dd className="mt-0.5 font-semibold text-navy">
                  {payment.date}
                </dd>
              </div>
            </dl>
          </div>
        ))}
      </div>
    </div>
  );
}
