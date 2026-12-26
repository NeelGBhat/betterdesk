"use client";

import { SERVICES, SERVICE_ORDER, type ServiceId } from "@/lib/services";
import { PARAM, toggled } from "@/lib/selection";

/** The four jobs as four checkboxes. The same one on every page that asks, so a job is never called two things. */
export function JobPicker({ ids, onChange, legend, plain = false }: { ids: readonly ServiceId[]; onChange: (ids: ServiceId[]) => void; legend: React.ReactNode; /** Only the names, where the page has already said what each one does. */ plain?: boolean }) {
  return (
    <fieldset className="jobs" data-plain={plain ? "" : undefined}>
      <legend className={plain ? "field-label" : "h3"}>{legend}</legend>
      <div className="jobs-in">
        {SERVICE_ORDER.map((id) => (
          <label key={id} className="pick job">
            <input type="checkbox" name={PARAM} value={id} autoComplete="off" checked={ids.includes(id)} onChange={(e) => onChange(toggled(ids, id, e.target.checked))} />
            <span><b className="job-name">{SERVICES[id].name}</b>{!plain && <span className="job-does">{SERVICES[id].checks}</span>}</span>
          </label>
        ))}
      </div>
      {/* A button that has done its work goes faint but keeps its place, so the keyboard isn't sent back to the top of the page. */}
      {!plain && <div className="jobs-all">
          <button type="button" className="btn btn-quiet" aria-disabled={ids.length === SERVICE_ORDER.length} onClick={() => { if (ids.length < SERVICE_ORDER.length) onChange([...SERVICE_ORDER]); }}>Select all four</button>
          <button type="button" className="btn btn-quiet" aria-disabled={ids.length === 0} onClick={() => { if (ids.length) onChange([]); }}>Clear selection</button>
        </div>}
    </fieldset>
  );
}
