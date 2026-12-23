"use client";

import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  CircleCheckBig,
  CircleX,
  CreditCard,
  Loader2,
  ReceiptText,
  X,
} from "lucide-react";
import { toast } from "react-toastify";
import { apiFetch } from "@/lib/api";

type PickupRequest = {
  _id: string;
  requestNumber: string;
  items: { categoryName: string; actualKg: number | null }[];
  areaName: string;
  status: string;
  paymentStatus: string;
  finalFee: number | null;
};

type Payment = {
  _id: string;
  requestNumber: string;
  transactionId: string;
  amount: number;
  currency: string;
  method: string;
  status: string;
  createdAt: string;
};

const paymentStyles: Record<string, string> = {
  PENDING: "bg-[#FEF3C7] text-[#92400E]",
  PAID: "bg-[#DCFCE7] text-[#166534]",
  FAILED: "bg-[#FEE2E2] text-[#991B1B]",
  CANCELLED: "bg-[#FEE2E2] text-[#991B1B]",
};

const PaymentsContent = () => {
  const searchParams = useSearchParams();
  const result = searchParams.get("result");
  const [requests, setRequests] = useState<PickupRequest[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [payingId, setPayingId] = useState("");
  const [details, setDetails] = useState<Payment | null>(null);
  const toastShown = useRef(false);

  useEffect(() => {
    if (toastShown.current || !result) return;
    toastShown.current = true;
    if (result === "success") toast.success("Payment successful. Thank you!");
    if (result === "failed") toast.error("Payment failed. You can try again.");
    if (result === "cancelled")
      toast.warning("Payment cancelled. You can pay whenever you are ready.");
  }, [result]);

  const loadData = useCallback(async () => {
    try {
      const [requestRes, paymentRes] = await Promise.all([
        apiFetch("/api/customer/requests?status=AWAITING_PAYMENT"),
        apiFetch("/api/customer/payments"),
      ]);
      const requestData = await requestRes.json();
      const paymentData = await paymentRes.json();
      if (!requestRes.ok) throw new Error(requestData.message || "Failed");
      if (!paymentRes.ok) throw new Error(paymentData.message || "Failed");
      setRequests(requestData);
      setPayments(paymentData);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load payments");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let ignore = false;
    Promise.all([
      apiFetch("/api/customer/requests?status=AWAITING_PAYMENT").then(
        async (res) => {
          const data = await res.json();
          if (!res.ok) throw new Error(data.message || "Failed");
          return data;
        },
      ),
      apiFetch("/api/customer/payments").then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || "Failed");
        return data;
      }),
    ])
      .then(([requestData, paymentData]) => {
        if (ignore) return;
        setRequests(requestData);
        setPayments(paymentData);
      })
      .catch((err) => {
        if (!ignore) {
          setError(
            err instanceof Error ? err.message : "Failed to load payments",
          );
        }
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });
    return () => {
      ignore = true;
    };
  }, []);

  const handlePay = async (request: PickupRequest) => {
    setPayingId(request._id);
    setError("");
    try {
      const res = await apiFetch("/api/customer/payments/init", {
        method: "POST",
        body: JSON.stringify({ requestId: request._id }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Payment failed to start");
      toast.info("Opening secure payment page...");
      window.location.href = data.gatewayUrl;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Payment failed to start";
      setError(message);
      toast.error(message);
      setPayingId("");
      await loadData();
    }
  };

  return (
    <div>
      <p className="text-sm font-semibold tracking-wide text-[#0C45B0] uppercase dark:text-[#8FB3FF]">
        Customer Dashboard
      </p>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[#2B211C] sm:text-4xl dark:text-[#F7EFE6]">
        Payments
      </h1>
      <p className="mt-2 text-[15px] text-[#6B5D54] dark:text-[#CBB8A6]">
        Pay for collected waste and see your payment history.
      </p>

      {result === "success" && (
        <p className="mt-6 flex items-center gap-2.5 rounded-2xl bg-[#DCFCE7] px-6 py-4 text-[15px] font-medium text-[#166534]">
          <CircleCheckBig size={19} aria-hidden="true" />
          Payment successful. Thank you!
        </p>
      )}
      {result === "failed" && (
        <p className="mt-6 flex items-center gap-2.5 rounded-2xl bg-[#FEE2E2] px-6 py-4 text-[15px] font-medium text-[#991B1B]">
          <CircleX size={19} aria-hidden="true" />
          Payment failed. You can try again.
        </p>
      )}
      {result === "cancelled" && (
        <p className="mt-6 flex items-center gap-2.5 rounded-2xl bg-[#FEF3C7] px-6 py-4 text-[15px] font-medium text-[#92400E]">
          <CircleX size={19} aria-hidden="true" />
          Payment cancelled. You can pay whenever you are ready.
        </p>
      )}
      {error && (
        <p
          role="alert"
          className="mt-6 rounded-2xl bg-[#FEE2E2] px-6 py-4 text-[15px] font-medium text-[#991B1B]"
        >
          {error}
        </p>
      )}

      {loading ? (
        <div className="mt-8 space-y-4">
          {[1, 2].map((item) => (
            <div
              key={item}
              className="h-32 animate-pulse rounded-3xl bg-[#DFBFA0]/40 dark:bg-[#4A3328]/50"
            />
          ))}
        </div>
      ) : (
        <>
          <h2 className="mt-10 text-xl font-bold text-[#2B211C] dark:text-[#F7EFE6]">
            Waiting for Payment
          </h2>
          {requests.length === 0 ? (
            <p className="mt-4 rounded-2xl bg-white px-6 py-8 text-center text-[15px] text-[#6B5D54] dark:bg-[#2B1B14] dark:text-[#CBB8A6]">
              Nothing waiting for payment right now.
            </p>
          ) : (
            <div className="mt-4 space-y-4">
              {requests.map((request) => (
                <article
                  key={request._id}
                  className="flex flex-col gap-4 rounded-3xl border border-[#E7D8C8] bg-white p-6 sm:flex-row sm:items-center dark:border-[#4A3328] dark:bg-[#2B1B14]"
                >
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#FFEDD5] text-[#9A3412]">
                    <CreditCard size={22} aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-extrabold text-[#2B211C] dark:text-[#F7EFE6]">
                      {request.requestNumber}
                    </h3>
                    <p className="mt-1 text-sm text-[#6B5D54] dark:text-[#CBB8A6]">
                      {request.items
                        .map(
                          (item) =>
                            `${item.categoryName} (${item.actualKg ?? 0} kg)`,
                        )
                        .join(" · ")}{" "}
                      · {request.areaName}
                    </p>
                  </div>
                  <p className="text-xl font-extrabold text-[#0C45B0] dark:text-[#8FB3FF]">
                    ৳{request.finalFee}
                  </p>
                  <button
                    type="button"
                    onClick={() => handlePay(request)}
                    disabled={payingId === request._id}
                    className="flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#0C45B0] px-6 py-3.5 text-[15px] font-semibold text-white transition-colors duration-200 hover:bg-[#09388F] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {payingId === request._id && (
                      <Loader2 size={17} className="animate-spin" />
                    )}
                    {payingId === request._id ? "Opening..." : "Pay Now"}
                  </button>
                </article>
              ))}
            </div>
          )}

          <h2 className="mt-10 text-xl font-bold text-[#2B211C] dark:text-[#F7EFE6]">
            Payment History
          </h2>
          {payments.length === 0 ? (
            <div className="mt-4 rounded-3xl border border-[#E7D8C8] bg-white px-6 py-12 text-center dark:border-[#4A3328] dark:bg-[#2B1B14]">
              <ReceiptText
                size={38}
                className="mx-auto text-[#DFBFA0]"
                aria-hidden="true"
              />
              <p className="mt-4 font-semibold text-[#2B211C] dark:text-[#F7EFE6]">
                No payments yet
              </p>
              <p className="mx-auto mt-1 max-w-sm text-sm leading-6 text-[#6B5D54] dark:text-[#CBB8A6]">
                Your transactions will appear here after you pay.
              </p>
            </div>
          ) : (
            <div className="mt-4 overflow-x-auto rounded-3xl border border-[#E7D8C8] bg-white dark:border-[#4A3328] dark:bg-[#2B1B14]">
              <table className="w-full min-w-[720px] text-left text-[15px]">
                <thead>
                  <tr className="border-b border-[#E7D8C8] text-sm text-[#6B5D54] dark:border-[#4A3328] dark:text-[#CBB8A6]">
                    <th className="px-6 py-4 font-semibold">Request</th>
                    <th className="px-6 py-4 font-semibold">Transaction ID</th>
                    <th className="px-6 py-4 font-semibold">Amount</th>
                    <th className="px-6 py-4 font-semibold">Method</th>
                    <th className="px-6 py-4 font-semibold">Date</th>
                    <th className="px-6 py-4 font-semibold">Status</th>
                    <th className="px-6 py-4 font-semibold">Details</th>
                  </tr>
                </thead>
                <tbody>
                  {payments.map((payment) => (
                    <tr
                      key={payment._id}
                      className="border-b border-[#F7EFE6] last:border-0 dark:border-[#201511]"
                    >
                      <td className="px-6 py-4 font-bold text-[#2B211C] dark:text-[#F7EFE6]">
                        {payment.requestNumber}
                      </td>
                      <td className="px-6 py-4 text-[#6B5D54] dark:text-[#CBB8A6]">
                        {payment.transactionId}
                      </td>
                      <td className="px-6 py-4 font-bold text-[#2B211C] dark:text-[#F7EFE6]">
                        ৳{payment.amount}
                      </td>
                      <td className="px-6 py-4 text-[#6B5D54] dark:text-[#CBB8A6]">
                        {payment.method}
                      </td>
                      <td className="px-6 py-4 text-[#6B5D54] dark:text-[#CBB8A6]">
                        {new Date(payment.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-bold ${
                            paymentStyles[payment.status] ||
                            "bg-[#F7EFE6] text-[#6B5D54]"
                          }`}
                        >
                          {payment.status}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <button
                          type="button"
                          onClick={() => setDetails(payment)}
                          className="cursor-pointer rounded-lg bg-[#DFBFA0]/50 px-4 py-2 text-sm font-semibold text-[#7A3E26] transition-colors duration-200 hover:bg-[#DFBFA0] dark:bg-[#7A3E26]/40 dark:text-[#DFBFA0]"
                        >
                          View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}

      {details && (
        <div
          className="fixed inset-0 z-[60] overflow-y-auto bg-[#2B211C]/60"
          onClick={() => setDetails(null)}
          role="dialog"
          aria-modal="true"
        >
          <div className="flex min-h-full items-center justify-center p-4">
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md animate-[fadeUp_0.35s_ease_both] rounded-3xl bg-white p-7 dark:bg-[#2B1B14]"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-extrabold text-[#2B211C] dark:text-[#F7EFE6]">
                  Payment Details
                </h2>
                <button
                  type="button"
                  onClick={() => setDetails(null)}
                  aria-label="Close"
                  className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-[#F7EFE6] text-[#2B211C] transition-colors duration-200 hover:bg-[#DFBFA0] dark:bg-[#201511] dark:text-[#F7EFE6]"
                >
                  <X size={18} aria-hidden="true" />
                </button>
              </div>
              <dl className="mt-6 space-y-3.5 text-[15px]">
                {[
                  ["Request", details.requestNumber],
                  ["Transaction ID", details.transactionId],
                  ["Amount", `৳${details.amount} ${details.currency}`],
                  ["Method", details.method],
                  ["Status", details.status],
                  ["Date", new Date(details.createdAt).toLocaleString()],
                ].map(([label, value]) => (
                  <div key={label} className="flex justify-between gap-4">
                    <dt className="text-[#6B5D54] dark:text-[#CBB8A6]">
                      {label}
                    </dt>
                    <dd className="text-right font-semibold break-all text-[#2B211C] dark:text-[#F7EFE6]">
                      {value}
                    </dd>
                  </div>
                ))}
              </dl>
              <Link
                href="/dashboard/requests"
                className="mt-7 flex cursor-pointer items-center justify-center rounded-lg bg-[#7A3E26] px-6 py-3.5 text-[15px] font-semibold text-white transition-colors duration-200 hover:bg-[#0C45B0]"
              >
                Go to My Requests
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const PaymentsPage = () => (
  <Suspense
    fallback={
      <div className="h-40 animate-pulse rounded-3xl bg-[#DFBFA0]/40 dark:bg-[#4A3328]/50" />
    }
  >
    <PaymentsContent />
  </Suspense>
);

export default PaymentsPage;
