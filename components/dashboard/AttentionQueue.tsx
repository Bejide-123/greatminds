import { Baby } from "lucide-react";
import { ATTENTION_ITEMS } from "@/lib/teacher-data";

export default function AttentionQueue({
  className = "",
}: {
  className?: string;
}) {
  return (
    <div
      className={`min-w-0 bg-surface-container-lowest rounded-xl p-space-md sm:p-space-lg shadow-sm ${className}`}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-space-sm pb-space-md">
        <div className="min-w-0">
          <div className="flex items-start sm:items-center gap-space-xs">
            <Baby className="text-secondary w-[22px] h-[22px] shrink-0 mt-0.5 sm:mt-0" />
            <h3 className="font-title-md text-title-md text-on-surface">
              Primary Attention Queue &amp; Child Support Items (Basic 4
              Diamond)
            </h3>
          </div>
          <p className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">
            Flagged pupil action items requiring Mrs. Danladi&apos;s attention
            before final term sign-off.
          </p>
        </div>
        <div className="flex items-center gap-space-sm shrink-0">
          <span className="font-label-sm text-label-sm bg-surface-container text-on-surface-variant px-space-sm py-1 rounded font-mono">
            TERM 1 AUDIT: BASIC-4
          </span>
        </div>
      </div>

      {/* Mobile card layout */}
      <div className="md:hidden flex flex-col gap-space-sm mt-space-xs">
        {ATTENTION_ITEMS.map((item) => (
          <div
            key={item.id}
            className="rounded-lg border border-surface-container bg-surface-container-low/50 p-space-md flex flex-col gap-space-xs"
          >
            <div className="flex items-start justify-between gap-space-sm">
              <div className="min-w-0">
                <p className="font-title-md text-body-sm text-on-surface font-semibold">
                  {item.name}
                </p>
                <p className="font-mono text-[11px] text-primary font-bold">
                  {item.id} • {item.area}
                </p>
              </div>
              <span
                className={`${item.statusColor} shrink-0 px-space-xs py-0.5 rounded font-mono text-[10px]`}
              >
                {item.status}
              </span>
            </div>
            <p className="font-body-sm text-body-sm text-on-surface-variant">
              {item.note}
            </p>
            <div className="pt-space-xs flex justify-end">
              <button
                type="button"
                className="px-space-sm py-1.5 bg-surface-container text-primary hover:bg-primary hover:text-on-primary rounded font-label-md text-label-sm transition-colors"
              >
                {item.action}
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Tablet / Laptop / Desktop table layout */}
      <div className="hidden md:block overflow-x-auto mt-space-sm">
        <table className="w-full text-left font-tabular-data text-body-sm min-w-[680px]">
          <thead className="bg-surface-container-low text-on-surface-variant font-label-sm uppercase">
            <tr>
              <th className="py-space-sm px-space-sm lg:px-space-md whitespace-nowrap">
                Pupil ID
              </th>
              <th className="py-space-sm px-space-sm lg:px-space-md">
                Pupil Full Name
              </th>
              <th className="py-space-sm px-space-sm lg:px-space-md">
                Learning Area / Subject
              </th>
              <th className="py-space-sm px-space-sm lg:px-space-md">
                Flagged Record / Status
              </th>
              <th className="py-space-sm px-space-sm lg:px-space-md">
                Teacher Attention Note
              </th>
              <th className="py-space-sm px-space-sm lg:px-space-md text-right whitespace-nowrap">
                Quick Action
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-surface-container">
            {ATTENTION_ITEMS.map((item) => (
              <tr
                key={item.id}
                className="hover:bg-surface-container-low/50 transition-colors"
              >
                <td className="py-space-sm px-space-sm lg:px-space-md font-mono text-primary font-bold whitespace-nowrap">
                  {item.id}
                </td>
                <td className="py-space-sm px-space-sm lg:px-space-md font-title-md text-on-surface">
                  {item.name}
                </td>
                <td className="py-space-sm px-space-sm lg:px-space-md">
                  {item.area}
                </td>
                <td className="py-space-sm px-space-sm lg:px-space-md">
                  <span
                    className={`${item.statusColor} inline-block px-space-xs py-0.5 rounded font-mono`}
                  >
                    {item.status}
                  </span>
                </td>
                <td className="py-space-sm px-space-sm lg:px-space-md text-on-surface-variant">
                  {item.note}
                </td>
                <td className="py-space-sm px-space-sm lg:px-space-md text-right whitespace-nowrap">
                  <button
                    type="button"
                    className="px-space-sm py-1 bg-surface-container text-primary hover:bg-primary hover:text-on-primary rounded font-label-md text-label-sm transition-colors"
                  >
                    {item.action}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
