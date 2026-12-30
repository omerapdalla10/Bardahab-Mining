import { Bar, Block, Loading, times } from "../Skeleton";

export type AdminShape = "dashboard" | "editor" | "table" | "rows" | "media" | "form" | "chart";

const Title = ({ button = false }: { button?: boolean }) => (
  <div className="flex items-end justify-between gap-4">
    <div>
      <Bar className="h-8 w-52" />
      <Bar className="mt-3 h-4 w-72 max-w-full" />
    </div>
    {button && <Block className="h-10 w-28" />}
  </div>
);

const Fields = ({ count }: { count: number }) => (
  <div className="admin-card space-y-5 p-5">
    {times(count, (i) => (
      <div key={i}>
        <Bar className="h-3 w-32" />
        <Bar className="mt-2 h-10" />
      </div>
    ))}
  </div>
);

const TableRows = ({ count }: { count: number }) => (
  <div className="admin-card divide-y divide-graphite/8">
    {times(count, (i) => (
      <div key={i} className="grid grid-cols-[2fr_1fr] gap-6 p-4 sm:grid-cols-[2fr_2fr_1fr_1fr]">
        <Bar className="h-4" />
        <Bar className="h-4" />
        <Bar className="hidden h-4 sm:block" />
        <Bar className="hidden h-4 sm:block" />
      </div>
    ))}
  </div>
);

function shape(kind: AdminShape) {
  switch (kind) {
    case "chart":
      return (
        <>
          <Bar className="h-5 w-48" />
          <div className="mt-5 flex h-56 items-end gap-3">
            {[35, 55, 40, 75, 50, 65, 45, 85, 60, 70].map((height, i) => (
              <div key={i} className="skeleton-line flex-1 rounded-t" style={{ height: `${height}%` }} />
            ))}
          </div>
        </>
      );
    case "dashboard":
      return (
        <div className="mx-auto max-w-7xl space-y-6">
          <Title button />
          <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
            {times(4, (i) => (
              <div key={i} className="admin-card p-5">
                <Bar className="h-4 w-24" />
                <Bar className="mt-4 h-8 w-14" />
                <Bar className="mt-3 h-3 w-28" />
              </div>
            ))}
          </div>
          <div className="grid gap-6 xl:grid-cols-3">
            <div className="admin-card p-6 xl:col-span-2">
              <Block className="h-64" />
            </div>
            <div className="admin-card p-6">
              <Bar className="h-5 w-40" />
              <Block className="mt-4 h-40" />
            </div>
          </div>
        </div>
      );
    case "editor":
      return (
        <div className="mx-auto max-w-4xl">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Bar className="h-9 w-48" />
            <div className="flex gap-2">
              {times(3, (i) => (
                <Block key={i} className="h-10 w-24" />
              ))}
            </div>
          </div>
          <Bar className="mt-8 h-5 w-64" />
          <div className="mt-4 space-y-3">
            {times(5, (i) => (
              <div key={i} className="admin-card p-4">
                <Bar className="h-5 w-48" />
              </div>
            ))}
          </div>
        </div>
      );
    case "media":
      return (
        <div>
          <Title />
          <div className="mt-4">
            <Fields count={3} />
          </div>
          <div className="mt-6 grid gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {times(8, (i) => (
              <div key={i} className="admin-card p-3">
                <Block className="h-32" />
                <Bar className="mt-3 h-4 w-3/4" />
              </div>
            ))}
          </div>
        </div>
      );
    case "rows":
      return (
        <div className="mx-auto max-w-5xl">
          <Title button />
          <Bar className="mt-6 h-10 w-80 max-w-full" />
          <div className="admin-card mt-4 divide-y divide-graphite/8">
            {times(6, (i) => (
              <div key={i} className="grid gap-3 p-4 md:grid-cols-2">
                <Bar className="h-4 w-2/3" />
                <Bar className="h-11" />
              </div>
            ))}
          </div>
        </div>
      );
    case "form":
      return (
        <div>
          <Title />
          <div className="mt-4 max-w-2xl">
            <Fields count={6} />
          </div>
        </div>
      );
    default:
      return (
        <div>
          <Title />
          <div className="mt-6">
            <TableRows count={7} />
          </div>
        </div>
      );
  }
}

export function AdminSkeleton({ kind, label }: { kind: AdminShape; label?: string }) {
  return <Loading label={label}>{shape(kind)}</Loading>;
}

/** Which shape a dashboard address has, for the first load of the whole screen. */
export function shapeForAdminPath(path: string): AdminShape {
  if (path === "/admin") return "dashboard";
  if (path.startsWith("/admin/pages/")) return "editor";
  if (path === "/admin/translations") return "rows";
  if (path === "/admin/media") return "media";
  if (path === "/admin/settings") return "form";
  return "table";
}
