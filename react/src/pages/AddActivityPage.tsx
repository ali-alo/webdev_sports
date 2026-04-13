import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Flame, Loader2 } from "lucide-react";
import DashboardLayout from "../components/DashboardLayout";
import { PageShell } from "../components/ui/page-shell";
import { Button } from "../components/ui/button";
import { Card } from "../components/ui/card";
import { Input } from "../components/ui/input";
import { Textarea } from "../components/ui/textarea";
import { createActivity } from "../services/activity";

const SPORT_TYPES = [
  { value: "running", label: "🏃 Running" },
  { value: "cycling", label: "🚴 Cycling" },
  { value: "swimming", label: "🏊 Swimming" },
  { value: "walking", label: "🚶 Walking" },
  { value: "skiing", label: "⛷️ Skiing" },
  { value: "snowboarding", label: "🏂 Snowboarding" },
  { value: "skating", label: "⛸️ Skating" },
  { value: "jogging", label: "🏃‍♂️ Jogging" },
];

const CALORIE_RATES: Record<string, number> = {
  running: 10,
  cycling: 8,
  swimming: 9,
  walking: 4,
  skiing: 7,
  snowboarding: 7,
  skating: 6,
  jogging: 8,
};

export function AddActivityPage() {
  const navigate = useNavigate();

  const [sportType, setSportType] = useState("running");
  const [duration, setDuration] = useState("");
  const [distance, setDistance] = useState("");
  const [notes, setNotes] = useState("");
  const [activityDate, setActivityDate] = useState(() => {
    const d = new Date();
    d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
    return d.toISOString().slice(0, 16);
  });

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const durationNum = parseInt(duration) || 0;

  const estimatedCalories = useMemo(() => {
    if (durationNum <= 0) return 0;
    return Math.round(durationNum * (CALORIE_RATES[sportType] ?? 5));
  }, [durationNum, sportType]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!duration || parseInt(duration) <= 0) {
      setError("Please enter a valid duration.");
      return;
    }

    try {
      setSaving(true);

      const response = await createActivity({
        sportType,
        duration: parseInt(duration),
        distance: distance ? parseFloat(distance) : undefined, 
        notes: notes || undefined,
        date: new Date(activityDate).toISOString(),
      });

      if (response.data.success) {
        navigate("/activities");
      } else {
        setError(response.data.errorMessage || "Failed to log activity.");
      }
    } catch (err: any) {
      setError(
        err?.response?.data?.errorMessage ||
          err?.message ||
          "Failed to log activity."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <DashboardLayout>
      <PageShell className="max-w-2xl">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate("/activities")}
            className="rounded-lg p-2 transition-colors hover:bg-muted"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Log Activity</h1>
            <p className="mt-0.5 text-sm text-muted-foreground">
              Record your workout
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <Card className="space-y-5 p-6">
            <div className="space-y-2">
              <label className="text-sm font-medium">Activity Type</label>
              <select
                value={sportType}
                onChange={(e) => setSportType(e.target.value)}
                className="w-full rounded-2xl border border-input bg-background px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-ring"
              >
                {SPORT_TYPES.map((sport) => (
                  <option key={sport.value} value={sport.value}>
                    {sport.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Date & Time</label>
              <Input
                type="datetime-local"
                value={activityDate}
                onChange={(e) => setActivityDate(e.target.value)}
                required
              />
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <label className="text-sm font-medium">Duration (minutes) *</label>
                <Input
                  type="number"
                  min="1"
                  max="1000"
                  placeholder="e.g. 30"
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Distance (km)</label>
                <Input
                  type="number"
                  min="0.01"
                  step="0.01"
                  placeholder="e.g. 5.0"
                  value={distance}
                  onChange={(e) => setDistance(e.target.value)}
                />
              </div>
            </div>

            {estimatedCalories > 0 && (
              <div className="flex items-center gap-3 rounded-lg border border-orange-100 bg-orange-50 px-4 py-3">
                <Flame className="h-4 w-4 shrink-0 text-orange-500" />
                <div>
                  <p className="text-sm font-medium text-orange-800">
                    Estimated: ~{estimatedCalories} kcal
                  </p>
                  <p className="text-xs text-orange-600">
                    Calculated automatically from activity type and duration
                  </p>
                </div>
              </div>
            )}

            <div className="space-y-2">
              <label className="text-sm font-medium">Notes (optional)</label>
              <Textarea
                placeholder="How did it feel? Any highlights?"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={4}
                maxLength={500}
              />
            </div>

            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">
                {error}
              </div>
            )}

            <Button type="submit" className="w-full" disabled={saving}>
              {saving ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                "Log Activity"
              )}
            </Button>
          </Card>
        </form>
      </PageShell>
    </DashboardLayout>
  );
}