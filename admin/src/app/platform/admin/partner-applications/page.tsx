"use client";

import { useState } from "react";
import {
  RefreshCw,
  Search,
  Users,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import {
  useGetAdminPartnerApplicationsQuery,
  type PartnerApplicationStatus,
} from "@/store/api/partnerApplicationApi";

const statusOptions = [
  { value: "", label: "All Statuses" },
  { value: "new", label: "New" },
  { value: "reviewing", label: "Reviewing" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
];

export default function PartnerApplicationsPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<PartnerApplicationStatus | "">("");

  const { data, isLoading, isFetching, isError, refetch } =
    useGetAdminPartnerApplicationsQuery({
      page,
      limit: 20,
      search,
      status,
    });

  const applications = data?.applications ?? [];
  const pagination = data?.pagination;
  const summary = data?.summary;

  return (
    <div className="min-h-screen bg-[#f7f7f8] p-6">
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-zinc-900">
              Partner Applications
            </h1>
            <p className="mt-1 text-sm text-zinc-500">
              Manage partnership enquiries and proposals.
            </p>
          </div>

          <button
            onClick={() => refetch()}
            disabled={isFetching}
            className="flex items-center gap-2 rounded-xl border bg-white px-4 py-2 text-sm font-medium"
          >
            <RefreshCw size={16} className={isFetching ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>

        <div className="grid grid-cols-2 gap-4 md:grid-cols-5">
          {[
            ["Total", summary?.total ?? 0],
            ["New", summary?.new ?? 0],
            ["Reviewing", summary?.reviewing ?? 0],
            ["Approved", summary?.approved ?? 0],
            ["Rejected", summary?.rejected ?? 0],
          ].map(([label, value]) => (
            <div
              key={label}
              className="rounded-2xl border border-zinc-200 bg-white p-5"
            >
              <p className="text-sm text-zinc-500">{label}</p>
              <p className="mt-2 text-2xl font-bold text-zinc-900">{value}</p>
            </div>
          ))}
        </div>

        <div className="rounded-2xl border border-zinc-200 bg-white p-5">
          <div className="flex flex-col gap-4 md:flex-row">
            <div className="relative flex-1">
              <Search
                size={18}
                className="absolute left-3 top-3 text-zinc-400"
              />
              <input
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setPage(1);
                }}
                placeholder="Search name, company, email, mobile..."
                className="h-11 w-full rounded-xl border border-zinc-200 pl-10 pr-3 text-sm outline-none focus:border-[#a51c30]"
              />
            </div>

            <select
              value={status}
              onChange={(event) => {
                setStatus(event.target.value as PartnerApplicationStatus | "");
                setPage(1);
              }}
              className="h-11 rounded-xl border border-zinc-200 bg-white px-3 text-sm"
            >
              {statusOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-zinc-50 text-zinc-500">
                <tr>
                  {[
                    "Applicant",
                    "Company",
                    "Partnership Type",
                    "Mobile",
                    "Status",
                    "Submitted",
                  ].map((heading) => (
                    <th key={heading} className="px-5 py-4 font-semibold">
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody className="divide-y divide-zinc-100">
                {isLoading ? (
                  <tr>
                    <td colSpan={6} className="p-10 text-center">
                      Loading applications...
                    </td>
                  </tr>
                ) : isError ? (
                  <tr>
                    <td colSpan={6} className="p-10 text-center text-red-600">
                      Unable to load applications.
                    </td>
                  </tr>
                ) : applications.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-12 text-center text-zinc-500">
                      <Users className="mx-auto mb-3" size={30} />
                      No partner applications found.
                    </td>
                  </tr>
                ) : (
                  applications.map((application) => (
                    <tr key={application._id} className="hover:bg-zinc-50">
                      <td className="px-5 py-4">
                        <p className="font-semibold text-zinc-900">
                          {application.fullName}
                        </p>
                        <p className="text-xs text-zinc-500">
                          {application.email}
                        </p>
                      </td>
                      <td className="px-5 py-4">
                        {application.company || "—"}
                      </td>
                      <td className="px-5 py-4 capitalize">
                        {application.partnershipType.replace(/-/g, " ")}
                      </td>
                      <td className="px-5 py-4">{application.mobile}</td>
                      <td className="px-5 py-4">
                        <span className="rounded-full bg-zinc-100 px-3 py-1 text-xs font-medium capitalize">
                          {application.status}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-zinc-500">
                        {new Date(application.createdAt).toLocaleDateString(
                          "en-IN",
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {pagination && pagination.totalPages > 1 && (
            <div className="flex items-center justify-between border-t p-4">
              <span className="text-sm text-zinc-500">
                Page {pagination.page} of {pagination.totalPages}
              </span>

              <div className="flex gap-2">
                <button
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="rounded-lg border p-2 disabled:opacity-40"
                  aria-label="Previous page"
                >
                  <ChevronLeft size={18} />
                </button>
                <button
                  disabled={page >= pagination.totalPages}
                  onClick={() => setPage((p) => p + 1)}
                  className="rounded-lg border p-2 disabled:opacity-40"
                  aria-label="Next page"
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
