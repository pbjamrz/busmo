// "use client";

// import { useEffect, useId, useState, type FormEvent } from "react";
// import { UsersRound } from "lucide-react";
// import BusCapacityStatus from "@/components/bus-capacity-status";
// import { Button } from "@/components/ui/button";
// import {
//   Dialog,
//   DialogContent,
//   DialogDescription,
//   DialogHeader,
//   DialogTitle,
//   DialogTrigger,
// } from "@/components/ui/dialog";
// import { Label } from "@/components/ui/label";
// import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
// import type { BusId } from "@/lib/bus-data";
// import { capacityStatuses, isCapacityStatus, type CapacityReport, type CapacityStatus } from "@/lib/capacity-reports";

// type History =
//   | { state: "loading" | "error" }
//   | { state: "ready"; reports: CapacityReport[] };

// type CapacityReportsProps = {
//   busId: BusId;
//   onCapacityStatusChange: (busId: BusId, status: CapacityStatus) => void;
// };

// const formatTime = new Intl.DateTimeFormat("en-PH", { dateStyle: "medium", timeStyle: "medium" });

// function CapacityReportForm({ busId, onCapacityStatusChange }: CapacityReportsProps) {
//   const choicesId = useId();
//   const [history, setHistory] = useState<History>({ state: "loading" });
//   const [loadAttempt, setLoadAttempt] = useState(0);
//   const [choice, setChoice] = useState<CapacityStatus | null>(null);
//   const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");
//   const endpoint = `/api/buses/${busId}/capacity`;

//   useEffect(() => {
//     const controller = new AbortController();

//     async function loadHistory() {
//       try {
//         const response = await fetch(endpoint, { cache: "no-store", signal: controller.signal });
//         if (!response.ok) throw new Error("History unavailable");
//         const { reports }: { reports: CapacityReport[] } = await response.json();
//         if (!controller.signal.aborted) {
//           setHistory({ state: "ready", reports });
//           if (reports[0]) onCapacityStatusChange(busId, reports[0].status);
//         }
//       } catch {
//         if (!controller.signal.aborted) setHistory({ state: "error" });
//       }
//     }

//     void loadHistory();
//     return () => controller.abort();
//   }, [busId, endpoint, loadAttempt, onCapacityStatusChange]);

//   async function submitReport(event: FormEvent<HTMLFormElement>) {
//     event.preventDefault();
//     if (choice === null || saveState === "saving" || history.state !== "ready") return;

//     setSaveState("saving");
//     try {
//       const response = await fetch(endpoint, {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({ status: choice }),
//       });
//       if (!response.ok) throw new Error("Report unavailable");
//       const { reports }: { reports: CapacityReport[] } = await response.json();
//       setHistory({ state: "ready", reports });
//       if (reports[0]) onCapacityStatusChange(busId, reports[0].status);
//       setChoice(null);
//       setSaveState("saved");
//     } catch {
//       setSaveState("error");
//     }
//   }

//   return (
//     <div className="flex min-h-0 flex-1 flex-col gap-4">
//       <form onSubmit={submitReport} className="shrink-0 space-y-2">
//         <fieldset>
//           <legend id={choicesId} className="mb-2 font-medium">Report capacity</legend>
//           <RadioGroup
//             aria-labelledby={choicesId}
//             name="capacity-status"
//             orientation="vertical"
//             value={choice ?? ""}
//             disabled={saveState === "saving"}
//             className="gap-1.5"
//             onValueChange={(value) => {
//               if (!isCapacityStatus(value)) return;
//               setChoice(value);
//               setSaveState("idle");
//             }}
//           >
//             {capacityStatuses.map((status, index) => {
//               const id = `${choicesId}-${index}`;
//               return (
//                 <div key={status} className="flex items-center rounded-xl border pl-3 has-aria-checked:border-ring has-aria-checked:bg-accent">
//                   <RadioGroupItem id={id} value={status} />
//                   <Label htmlFor={id} className="min-h-11 flex-1 cursor-pointer px-2 py-1">
//                     {status}
//                   </Label>
//                 </div>
//               );
//             })}
//           </RadioGroup>
//         </fieldset>
//         <Button type="submit" className="min-h-11" disabled={choice === null || saveState === "saving" || history.state !== "ready"}>
//           {saveState === "saving" ? "Submitting…" : "Submit report"}
//         </Button>
//         {saveState === "error" && <p role="alert" className="text-destructive">Could not submit the report. Try again.</p>}
//         <p role="status" className="text-muted-foreground">{saveState === "saved" ? "Report saved." : ""}</p>
//       </form>

//       <section aria-label="Report history" className="flex min-h-24 flex-1 flex-col gap-2 border-t pt-3">
//         <h3 className="shrink-0 font-medium">Report history</h3>
//         {history.state === "loading" && <p role="status" className="text-muted-foreground">Loading history…</p>}
//         {history.state === "error" && (
//           <div className="space-y-2">
//             <p role="alert" className="text-destructive">Could not load report history.</p>
//             <Button type="button" variant="outline" className="min-h-11" onClick={() => {
//               setHistory({ state: "loading" });
//               setLoadAttempt((attempt) => attempt + 1);
//             }}>
//               Retry
//             </Button>
//           </div>
//         )}
//         {history.state === "ready" && (
//           <ol
//             aria-label="Capacity reports"
//             tabIndex={0}
//             className="min-h-0 flex-1 divide-y overflow-y-auto overscroll-contain rounded-xl border px-3 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
//           >
//             {history.reports.map((report, index) => (
//               <li key={report.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
//                 <div className="flex items-center gap-2">
//                   <BusCapacityStatus status={report.status} />
//                   {index === 0 && <span className="text-xs text-muted-foreground">Latest</span>}
//                 </div>
//                 <time dateTime={report.reportedAt} className="text-xs text-muted-foreground">
//                   {formatTime.format(new Date(report.reportedAt))}
//                 </time>
//               </li>
//             ))}
//           </ol>
//         )}
//       </section>
//     </div>
//   );
// }

// export default function CapacityReports({ busId, onCapacityStatusChange }: CapacityReportsProps) {
//   return (
//     <Dialog>
//       <DialogTrigger asChild>
//         <Button type="button" variant="outline" className="h-auto min-h-11">
//           <UsersRound aria-hidden="true" />
//           Report Capacity
//         </Button>
//       </DialogTrigger>
//       <DialogContent className="flex h-136 max-h-[calc(100dvh-2rem)] flex-col gap-4 overflow-y-auto overscroll-contain p-5 [&_[data-slot=dialog-close]]:size-11">
//         <DialogHeader className="shrink-0 pr-12">
//           <DialogTitle>Bus {busId} capacity reports</DialogTitle>
//           <DialogDescription>Report how full the bus is and see its latest reports.</DialogDescription>
//         </DialogHeader>
//         <CapacityReportForm busId={busId} onCapacityStatusChange={onCapacityStatusChange} />
//       </DialogContent>
//     </Dialog>
//   );
// }

"use client";

import { useEffect, useId, useState, type FormEvent } from "react";
import { UsersRound } from "lucide-react";
import BusCapacityStatus from "@/components/bus-capacity-status";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { capacityLabel, capacityStatuses, isCapacityStatus, type CapacityReport, type CapacityStatus } from "@/lib/capacity-reports";

type History =
  | { state: "loading" | "error" }
  | { state: "ready"; reports: CapacityReport[] };

type CapacityReportsProps = {
  plate: string;
  onCapacityStatusChange: (plate: string, status: CapacityStatus) => void;
};

const formatTime = new Intl.DateTimeFormat("en-PH", { dateStyle: "medium", timeStyle: "medium" });

function CapacityReportForm({ plate, onCapacityStatusChange }: CapacityReportsProps) {
  const choicesId = useId();
  const [history, setHistory] = useState<History>({ state: "loading" });
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [choice, setChoice] = useState<CapacityStatus | null>(null);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const endpoint = `/api/buses/${encodeURIComponent(plate)}/capacity`;

  useEffect(() => {
    const controller = new AbortController();

    async function loadHistory() {
      try {
        const response = await fetch(endpoint, { cache: "no-store", signal: controller.signal });
        if (!response.ok) throw new Error("History unavailable");
        const { reports }: { reports: CapacityReport[] } = await response.json();
        if (!controller.signal.aborted) {
          setHistory({ state: "ready", reports });
        }
      } catch {
        if (!controller.signal.aborted) setHistory({ state: "error" });
      }
    }

    void loadHistory();
    return () => controller.abort();
  }, [endpoint, loadAttempt]);

  async function submitReport(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (choice === null || saveState === "saving" || history.state !== "ready") return;

    setSaveState("saving");
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: choice }),
      });
      if (!response.ok) throw new Error("Report unavailable");
      const { reports }: { reports: CapacityReport[] } = await response.json();
      setHistory({ state: "ready", reports });
      if (reports[0]) onCapacityStatusChange(plate, reports[0].status);
      setChoice(null);
      setSaveState("saved");
    } catch {
      setSaveState("error");
    }
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4">
      <form onSubmit={submitReport} className="shrink-0 space-y-2">
        <fieldset>
          <legend id={choicesId} className="mb-2 font-medium">Report capacity</legend>
          <RadioGroup
            aria-labelledby={choicesId}
            name="capacity-status"
            orientation="vertical"
            value={choice ?? ""}
            disabled={saveState === "saving"}
            className="gap-1.5"
            onValueChange={(value) => {
              if (!isCapacityStatus(value)) return;
              setChoice(value);
              setSaveState("idle");
            }}
          >
            {capacityStatuses.map((status, index) => {
              const id = `${choicesId}-${index}`;
              return (
                <div key={status} className="flex items-center rounded-xl border pl-3 has-aria-checked:border-ring has-aria-checked:bg-accent">
                  <RadioGroupItem id={id} value={status} />
                  <Label htmlFor={id} className="min-h-11 flex-1 cursor-pointer px-2 py-1">
                    {capacityLabel(status)}
                  </Label>
                </div>
              );
            })}
          </RadioGroup>
        </fieldset>
        <Button type="submit" className="min-h-11" disabled={choice === null || saveState === "saving" || history.state !== "ready"}>
          {saveState === "saving" ? "Submitting…" : "Submit report"}
        </Button>
        {saveState === "error" && <p role="alert" className="text-destructive">Could not submit the report. Try again.</p>}
        <p role="status" className="text-muted-foreground">{saveState === "saved" ? "Report saved." : ""}</p>
      </form>

      <section aria-label="Report history" className="flex min-h-24 flex-1 flex-col gap-2 border-t pt-3">
        <h3 className="shrink-0 font-medium">Report history</h3>
        {history.state === "loading" && <p role="status" className="text-muted-foreground">Loading history…</p>}
        {history.state === "error" && (
          <div className="space-y-2">
            <p role="alert" className="text-destructive">Could not load report history.</p>
            <Button type="button" variant="outline" className="min-h-11" onClick={() => {
              setHistory({ state: "loading" });
              setLoadAttempt((attempt) => attempt + 1);
            }}>
              Retry
            </Button>
          </div>
        )}
        {history.state === "ready" && history.reports.length === 0 && (
          <p className="text-muted-foreground">No reports yet.</p>
        )}
        {history.state === "ready" && history.reports.length > 0 && (
          <ol
            aria-label="Capacity reports"
            tabIndex={0}
            className="min-h-0 flex-1 divide-y overflow-y-auto overscroll-contain rounded-xl border px-3 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
          >
            {history.reports.map((report, index) => (
              <li key={report.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                <div className="flex items-center gap-2">
                  <BusCapacityStatus status={report.status} />
                  {index === 0 && <span className="text-xs text-muted-foreground">Latest</span>}
                </div>
                <time dateTime={report.reportedAt} className="text-xs text-muted-foreground">
                  {formatTime.format(new Date(report.reportedAt))}
                </time>
              </li>
            ))}
          </ol>
        )}
      </section>
    </div>
  );
}

export default function CapacityReports({ plate, onCapacityStatusChange }: CapacityReportsProps) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button type="button" variant="outline" className="h-auto min-h-11">
          <UsersRound aria-hidden="true" />
          Report Capacity
        </Button>
      </DialogTrigger>
      <DialogContent className="flex h-136 max-h-[calc(100dvh-2rem)] flex-col gap-4 overflow-y-auto overscroll-contain p-5 [&_[data-slot=dialog-close]]:size-11">
        <DialogHeader className="shrink-0 pr-12">
          <DialogTitle>Bus {plate} capacity reports</DialogTitle>
          <DialogDescription>Report how full the bus is and see its latest reports.</DialogDescription>
        </DialogHeader>
        <CapacityReportForm plate={plate} onCapacityStatusChange={onCapacityStatusChange} />
      </DialogContent>
    </Dialog>
  );
}
