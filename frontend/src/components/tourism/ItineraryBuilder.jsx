import { useState } from "react";
import Container from "../layout/Container";
import Card from "../ui/Card";
import Button from "../ui/Button";
import Alert from "../ui/Alert";
import { ITINERARY_TEMPLATES } from "../../data/bagmatiData";

export default function ItineraryBuilder({
  totalDays,
  onTotalDaysChange,
  items,
  onAddCustomItem,
  onMoveItemDay,
  onRemoveItem,
  onLoadTemplate,
  onClearAll,
  user,
}) {
  const [selectedDay, setSelectedDay] = useState(1);
  const [title, setTitle] = useState("");
  const [location, setLocation] = useState("");
  const [cost, setCost] = useState("25");
  const [planName, setPlanName] = useState("My Bagmati Trip");
  const [statusMsg, setStatusMsg] = useState({ type: "success", text: "" });
  const [saving, setSaving] = useState(false);

  const totalUsd = items.reduce((sum, item) => sum + (Number(item.estCost) || 35), 0);
  const totalNpr = Math.round(totalUsd * 133.5);

  function handleCustomSubmit(e) {
    e.preventDefault();
    if (!title.trim() || !location.trim()) return;
    onAddCustomItem({
      day: Number(selectedDay) || 1,
      name: title.trim(),
      districtName: location.trim(),
      estCost: Number(cost) || 25,
      fullDesc: `Custom activity planned in ${location.trim()}.`,
    });
    setTitle("");
    setLocation("");
    setCost("25");
  }

  function handleCopyText() {
    if (items.length === 0) return;
    let text = `VISIT NEPAL - BAGMATI ITINERARY (${totalDays} Days)\n\n`;
    for (let d = 1; d <= totalDays; d++) {
      const dayItems = items.filter((i) => i.day === d);
      text += `=== DAY ${d} ===\n`;
      if (dayItems.length === 0) {
        text += `- Free day / Leisure exploration\n\n`;
      } else {
        dayItems.forEach((item, idx) => {
          text += `${idx + 1}. ${item.name} (${item.districtName}) - $${item.estCost || 35}\n`;
        });
        text += `\n`;
      }
    }
    navigator.clipboard.writeText(text).then(() => {
      setStatusMsg({ type: "success", text: "Itinerary copied to clipboard!" });
    });
  }

  function handleExportPrint() {
    if (items.length === 0) return;
    const printWin = window.open("", "_blank");
    if (!printWin) return;
    let daysHtml = "";
    for (let d = 1; d <= totalDays; d++) {
      const dayItems = items.filter((i) => i.day === d);
      daysHtml += `<div style="margin-bottom:20px;">
        <h2 style="color:#e11d48;border-bottom:1px solid #cbd5e1;padding-bottom:4px;">Day ${d}</h2>
        ${
          dayItems.length === 0
            ? `<p style="color:#64748b;">Free Day</p>`
            : dayItems
                .map(
                  (item, idx) =>
                    `<div style="background:#f8fafc;border-left:4px solid #e11d48;padding:10px;margin:8px 0;">
                      <strong>${idx + 1}. ${item.name}</strong> (${item.districtName}) — Est. $${item.estCost || 35}
                      <p style="margin:4px 0 0;font-size:14px;color:#475569;">${item.fullDesc || ""}</p>
                    </div>`
                )
                .join("")
        }
      </div>`;
    }
    printWin.document.write(`
      <html><head><title>${planName}</title></head>
      <body style="font-family:Arial,sans-serif;padding:32px;color:#0f172a;">
        <h1 style="color:#e11d48;">${planName}</h1>
        <p>Duration: ${totalDays} Days • Total Spots: ${items.length} • Est. Budget: $${totalUsd} USD (NPR ${totalNpr.toLocaleString()})</p>
        <hr />
        ${daysHtml}
        <script>window.print();</script>
      </body></html>
    `);
    printWin.document.close();
  }

  async function handleSaveToAccount() {
    if (!user) {
      setStatusMsg({
        type: "error",
        text: "Please log in first to save your itinerary to the database.",
      });
      return;
    }
    setSaving(true);
    setStatusMsg({ type: "success", text: "" });
    try {
      const res = await fetch("/api/itineraries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          title: planName,
          totalDays,
          items,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Could not save itinerary");
      setStatusMsg({
        type: "success",
        text: `Saved "${data.itinerary.title}" to your traveler account!`,
      });
    } catch (err) {
      setStatusMsg({
        type: "error",
        text: err.message || "Unable to connect to backend server.",
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <section id="itinerary" className="scroll-mt-16 py-14 sm:py-16">
      <Container>
        <div className="text-center">
          <p className="text-sm font-bold uppercase tracking-wider text-brand-600">
            Complete Trip Planner
          </p>
          <h2 className="mt-2 text-3xl font-bold text-slate-900 sm:text-4xl">
            Day-by-Day Itinerary Builder
          </h2>
          <p className="mx-auto mt-2 max-w-2xl text-slate-600">
            Load a curated Bagmati template or craft your custom schedule, track
            USD/NPR expenses, and save or print your plan.
          </p>
        </div>

        <Card className="mt-8 space-y-6">
          {/* Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div className="flex flex-wrap items-center gap-3">
              <label
                htmlFor="trip-days"
                className="text-sm font-semibold text-slate-700"
              >
                Trip Duration:
              </label>
              <select
                id="trip-days"
                value={totalDays}
                onChange={(e) => {
                  const next = Number(e.target.value);
                  onTotalDaysChange(next);
                  if (selectedDay > next) setSelectedDay(next);
                }}
                className="min-h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm font-semibold text-slate-900"
              >
                <option value={1}>1 Day Express</option>
                <option value={3}>3 Days Weekend</option>
                <option value={4}>4 Days Safari</option>
                <option value={5}>5 Days Adventure</option>
                <option value={7}>7 Days Trek</option>
                <option value={10}>10 Days Grand Explorer</option>
              </select>
            </div>

            <div className="flex flex-wrap gap-2">
              {ITINERARY_TEMPLATES.map((tpl) => (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => onLoadTemplate(tpl)}
                  className="rounded-full border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:border-brand-600 hover:text-brand-700"
                >
                  {tpl.title}
                </button>
              ))}
              <button
                type="button"
                onClick={onClearAll}
                className="rounded-full border border-red-200 bg-red-50 px-3.5 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100"
              >
                Clear All
              </button>
            </div>
          </div>

          {/* Budget Summary Cards */}
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div className="rounded-xl border border-slate-200 p-4 text-center">
              <p className="text-xs font-medium text-slate-500">Planned Days</p>
              <p className="mt-1 text-2xl font-extrabold text-brand-600">
                {totalDays} Days
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 p-4 text-center">
              <p className="text-xs font-medium text-slate-500">Planned Spots</p>
              <p className="mt-1 text-2xl font-extrabold text-slate-900">
                {items.length}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 p-4 text-center">
              <p className="text-xs font-medium text-slate-500">Est. Budget (USD)</p>
              <p className="mt-1 text-2xl font-extrabold text-emerald-600">
                ${totalUsd}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 p-4 text-center">
              <p className="text-xs font-medium text-slate-500">NPR Equivalent</p>
              <p className="mt-1 text-xl font-extrabold text-amber-600">
                NPR {totalNpr.toLocaleString()}
              </p>
            </div>
          </div>

          {/* Custom Activity Form */}
          <form
            onSubmit={handleCustomSubmit}
            className="grid gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-12 sm:items-end"
          >
            <div className="sm:col-span-2">
              <label className="text-xs font-semibold text-slate-600">Day</label>
              <select
                value={selectedDay}
                onChange={(e) => setSelectedDay(Number(e.target.value))}
                className="mt-1 min-h-10 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-sm"
              >
                {Array.from({ length: totalDays }, (_, i) => (
                  <option key={i + 1} value={i + 1}>
                    Day {i + 1}
                  </option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-4">
              <label className="text-xs font-semibold text-slate-600">
                Custom Activity / Spot
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Sunset tea in Nagarkot"
                className="mt-1 min-h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"
              />
            </div>
            <div className="sm:col-span-3">
              <label className="text-xs font-semibold text-slate-600">
                Location
              </label>
              <input
                type="text"
                required
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. Bhaktapur"
                className="mt-1 min-h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"
              />
            </div>
            <div className="sm:col-span-1">
              <label className="text-xs font-semibold text-slate-600">USD</label>
              <input
                type="number"
                min="0"
                value={cost}
                onChange={(e) => setCost(e.target.value)}
                className="mt-1 min-h-10 w-full rounded-lg border border-slate-300 bg-white px-2 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <Button type="submit" className="min-h-10 w-full text-sm">
                + Add
              </Button>
            </div>
          </form>

          {statusMsg.text && (
            <Alert type={statusMsg.type}>{statusMsg.text}</Alert>
          )}

          {/* Save & Export Actions */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <input
              type="text"
              value={planName}
              onChange={(e) => setPlanName(e.target.value)}
              aria-label="Trip title"
              className="min-h-10 rounded-lg border border-slate-300 px-3 text-sm font-semibold text-slate-900"
            />
            <div className="flex flex-wrap gap-2">
              <Button
                variant="outline"
                onClick={handleSaveToAccount}
                disabled={saving}
                className="min-h-10 text-sm"
              >
                {saving ? "Saving..." : "Save to Account"}
              </Button>
              <Button
                variant="ghost"
                onClick={handleCopyText}
                className="min-h-10 text-sm"
              >
                Copy Text
              </Button>
              <Button
                onClick={handleExportPrint}
                className="min-h-10 text-sm"
              >
                Export / Print
              </Button>
            </div>
          </div>

          {/* Day-by-Day Schedule */}
          <div className="space-y-4">
            {Array.from({ length: totalDays }, (_, i) => i + 1).map((dayNum) => {
              const dayItems = items.filter((item) => item.day === dayNum);
              return (
                <div
                  key={dayNum}
                  className="overflow-hidden rounded-xl border border-slate-200"
                >
                  <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-4 py-3">
                    <h3 className="font-bold text-brand-700">
                      Day {dayNum} Schedule
                    </h3>
                    <span className="rounded-full bg-amber-100 px-3 py-0.5 text-xs font-bold text-amber-800">
                      {dayItems.length} Activities
                    </span>
                  </div>

                  <div className="p-4">
                    {dayItems.length === 0 ? (
                      <p className="py-3 text-center text-sm italic text-slate-500">
                        No activities assigned to Day {dayNum}. Add a custom spot
                        or click + Plan on any destination.
                      </p>
                    ) : (
                      <div className="space-y-2.5">
                        {dayItems.map((item, idx) => (
                          <div
                            key={item.id}
                            className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white p-3"
                          >
                            <div>
                              <p className="font-semibold text-slate-900">
                                {idx + 1}. {item.name}
                              </p>
                              <p className="text-xs text-slate-500">
                                {item.districtName} • Est. ${item.estCost || 35} USD
                              </p>
                              {item.fullDesc && (
                                <p className="mt-1 text-xs text-slate-600">
                                  {item.fullDesc}
                                </p>
                              )}
                            </div>

                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => onMoveItemDay(item.id, -1)}
                                disabled={item.day <= 1}
                                className="rounded border border-slate-200 px-2 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-100 disabled:opacity-40"
                              >
                                Day -
                              </button>
                              <button
                                type="button"
                                onClick={() => onMoveItemDay(item.id, 1)}
                                disabled={item.day >= totalDays}
                                className="rounded border border-slate-200 px-2 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-100 disabled:opacity-40"
                              >
                                Day +
                              </button>
                              <button
                                type="button"
                                onClick={() => onRemoveItem(item.id)}
                                className="rounded border border-red-200 px-2 py-1 text-xs font-semibold text-red-600 hover:bg-red-50"
                              >
                                Remove
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      </Container>
    </section>
  );
}
