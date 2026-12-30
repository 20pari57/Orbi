import React from "react";
import { ChevronRight } from "lucide-react";

export default function Years({ name, pool, select }) {
  const papers = pool.filter((x) => x.year);
  const years = [...new Set(papers.map((x) => x.year))].sort((a, b) => b - a);
  const drills = pool.length - papers.length;
  return (
    <>
      <h2>{name}</h2>
      <div className="year-heading">
        <p>{years.length ? "Choose a year" : "No past papers available"}</p>
        {papers.length > 0 && (
          <button onClick={() => select("All")}>
            All years ({papers.length}) <ChevronRight size={16} />
          </button>
        )}
      </div>
      <div className="years">
        {years.map((year) => {
          const list = papers.filter((x) => x.year === year);
          return (
            <button
              className="year"
              key={year}
              onClick={() => select(String(year))}
            >
              <strong>{year}</strong>
              <span>
                {["mcq", "msq", "nat"].map((type) => {
                  const count = list.filter((x) => x.type === type).length;
                  return count ? (
                    <span key={type}>
                      {count} {type.toUpperCase()}
                    </span>
                  ) : null;
                })}
              </span>
            </button>
          );
        })}
      </div>
      {drills > 0 && (
        <button className="item" onClick={() => select("Original")}>
          Original practice ({drills}) <ChevronRight size={18} />
        </button>
      )}
    </>
  );
}
