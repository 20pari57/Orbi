import React, { useMemo } from "react";
import { groupYears } from "./yearFilters.mjs";

/** @param {{pool:import('./yearFilters.mjs').SubjectQuestion[], year?:string, select:(year:string)=>void}} props */
export default function Years({ pool, year, select }) {
  const years = useMemo(() => groupYears(pool), [pool]);
  if (!years.length) return null;
  return (
    <div role="group" aria-label="Filter by year" className="year-panel">
      <div className="year-heading">
        <strong>Browse by year</strong>
        <button type="button" aria-pressed={!year} onClick={() => select("")}>
          All years ({pool.length})
        </button>
      </div>
      <div className="years">
        {years.map((group) => {
          const active = year === group.year;
          return (
            <button
              className="year"
              key={group.year}
              type="button"
              aria-pressed={active}
              onClick={() => select(active ? "" : group.year)}
            >
              <strong>{group.year}</strong>
              <span>
                {group.total} {group.total === 1 ? "question" : "questions"}
              </span>
              <span>
                {Object.entries(group.types).map(([type, count]) => (
                  <span key={type}>
                    {count} {type.toUpperCase()}
                  </span>
                ))}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
