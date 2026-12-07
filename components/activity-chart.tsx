"use client";

import { useRef, useState, type CSSProperties, type KeyboardEvent } from "react";

export type ActivityDay = { date: string; count: number };
const dateLabel = new Intl.DateTimeFormat("en", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
const monthLabel = new Intl.DateTimeFormat("en", { month: "short", timeZone: "UTC" });

export function ActivityChart({ days }: { days: ActivityDay[] }) {
  const [selected, setSelected] = useState(days.length - 1);
  const field = useRef<HTMLDivElement>(null);
  const total = days.reduce((sum, day) => sum + day.count, 0);
  const peak = Math.max(1, ...days.map(day => day.count));
  const firstDay = new Date(days[0].date);
  const firstSunday = firstDay.getTime() - firstDay.getUTCDay() * 86400000;
  const cells = days.map(item => {
    const date = new Date(item.date);
    const column = Math.floor((date.getTime() - firstSunday) / 604800000) + 1;
    return { ...item, date, column, row: date.getUTCDay() + 2 };
  });
  const columns = cells[cells.length - 1].column;
  const labelSpan = Math.min(3, columns);
  const lastLabelColumn = columns - labelSpan + 1;
  const day = days[selected];

  function navigate(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const moves: Record<string, number> = {
      ArrowLeft: index - 7, ArrowRight: index + 7, ArrowUp: index - 1,
      ArrowDown: index + 1, Home: 0, End: days.length - 1,
    };
    if (!(event.key in moves)) return;
    event.preventDefault();
    const next = Math.max(0, Math.min(days.length - 1, moves[event.key]));
    field.current?.querySelector<HTMLButtonElement>(`[data-day="${next}"]`)?.focus();
  }

  return (
    <div className="activityCalendar">
      <p className="activitySummary" data-reveal="rise"><strong>{total.toLocaleString("en")}</strong> contributions in the past year</p>
      <div className="calendarLayout" data-reveal="cells">
        <div className="calendarWeekdays" aria-hidden="true">
          <span style={{ gridRow: 3 }}>Mon</span>
          <span style={{ gridRow: 5 }}>Wed</span>
          <span style={{ gridRow: 7 }}>Fri</span>
        </div>
        <div ref={field} className="calendarViewport" role="group" aria-label="Daily GitHub contributions">
          <div className="calendarGrid" style={{ gridTemplateColumns: `repeat(${columns}, minmax(var(--cell-min), 1fr))` }}>
            {cells.map(({ date, column, row, count }, index) => (
              <button key={days[index].date} type="button" className="activityDay" data-day={index}
                data-level={Math.ceil(4 * Math.sqrt(count / peak))}
                aria-pressed={selected === index} tabIndex={selected === index ? 0 : -1}
                aria-label={`${dateLabel.format(date)}, ${count} contribution${count === 1 ? "" : "s"}`}
                style={{ gridColumn: column, gridRow: row, "--wave": columns - column + row * 2 } as CSSProperties}
                onPointerEnter={event => { if (event.pointerType === "mouse") setSelected(index); }}
                onFocus={() => setSelected(index)} onClick={() => setSelected(index)}
                onKeyDown={event => navigate(event, index)} />
            ))}
            {cells.filter(({ date }) => date.getUTCDate() === 1)
              .map(({ date, column }) => <small key={column} style={{
                gridColumn: `${Math.min(column, lastLabelColumn)} / span ${labelSpan}`, gridRow: 1,
                textAlign: column > lastLabelColumn ? "right" : "left",
              }}>
                {monthLabel.format(date)}
              </small>)}
          </div>
        </div>
      </div>
      <div className="activityReadout" data-reveal="rise"><time dateTime={day.date}>{dateLabel.format(new Date(day.date))}</time>
        <span>{day.count} contribution{day.count === 1 ? "" : "s"}</span></div>
    </div>
  );
}
