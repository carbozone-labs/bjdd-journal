import Link from "next/link";
import { prisma } from "@backend/utils/prisma";
import { requirePagePermission } from "@backend/auth/rbac";

export const dynamic = "force-dynamic";

export default async function AdminOverviewPage() {
  await requirePagePermission("DASHBOARD_VIEW");

  const [
    totalSubmissions,
    pendingReview,
    acceptedAwaitingApc,
    publishedArticles,
    inrRevenueAgg,
    usdRevenueAgg,
    visitorMetric,
    recentSubmissions,
  ] = await Promise.all([
    prisma.submission.count(),
    prisma.submission.count({
      where: { status: { in: ["SUBMITTED", "UNDER_REVIEW"] } },
    }),
    prisma.submission.count({
      where: {
        status: "ACCEPTED",
        OR: [{ payment: null }, { payment: { paymentStatus: "PENDING" } }],
      },
    }),
    prisma.article.count(),
    prisma.submissionPayment.aggregate({
      where: { paymentStatus: "VERIFIED", currency: "INR" },
      _sum: { amount: true },
    }),
    prisma.submissionPayment.aggregate({
      where: { paymentStatus: "VERIFIED", currency: "USD" },
      _sum: { amount: true },
    }),
    prisma.visitorMetric.findUnique({ where: { key: "total_visitors" } }),
    prisma.submission.findMany({
      take: 8,
      orderBy: { submittedAt: "desc" },
      include: {
        authors: { where: { isCorresponding: true }, take: 1 },
      },
    }),
  ]);

  const kpis = [
    { label: "Total Submissions", value: String(totalSubmissions) },
    { label: "Pending Review", value: String(pendingReview) },
    { label: "Accepted (Awaiting APC)", value: String(acceptedAwaitingApc) },
    { label: "Published Articles", value: String(publishedArticles) },
    {
      label: "Verified Revenue (INR | USD)",
      value: `INR ₹${Number(inrRevenueAgg._sum.amount ?? 0).toLocaleString("en-IN")} | USD $${Number(usdRevenueAgg._sum.amount ?? 0).toLocaleString("en-US")}`,
    },
    {
      label: "Live Visitors",
      value: visitorMetric
        ? visitorMetric.count.toLocaleString("en-IN")
        : "Not recorded",
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-serif font-bold text-navy">
          Editorial Operations Overview
        </h1>
        <p className="text-sm text-slate-600">
          Real-time manuscript pipeline, APC revenue, and publication metrics.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {kpis.map((kpi) => (
          <div
            key={kpi.label}
            className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm"
          >
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              {kpi.label}
            </p>
            <p className="text-2xl font-serif font-bold text-navy mt-1">
              {kpi.value}
            </p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <h2 className="text-lg font-serif font-bold text-navy">
            Recent Submissions
          </h2>
          <Link
            href="/admin/submissions"
            className="text-xs font-semibold text-emeraldAction hover:underline"
          >
            View All Submissions →
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-surface text-xs uppercase text-slate-500 border-b border-slate-200">
              <tr>
                <th className="px-5 py-3">Paper ID</th>
                <th className="px-5 py-3">Title</th>
                <th className="px-5 py-3">Corresponding Author</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {recentSubmissions.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-8 text-center text-slate-500">
                    No manuscript submissions yet.
                  </td>
                </tr>
              ) : (
                recentSubmissions.map((sub) => (
                  <tr key={sub.id} className="hover:bg-surface">
                    <td className="px-5 py-3 font-mono font-semibold text-navy">
                      {sub.paperId}
                    </td>
                    <td className="px-5 py-3 max-w-xs truncate">{sub.title}</td>
                    <td className="px-5 py-3 text-slate-600">
                      {sub.authors[0]?.fullName ?? "—"}
                    </td>
                    <td className="px-5 py-3">
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-navy-50 text-navy border border-navy-100">
                        {sub.status}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-right">
                      <Link
                        href={`/admin/submissions/${sub.id}`}
                        className="text-xs font-semibold text-emeraldAction hover:underline"
                      >
                        Manage
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
