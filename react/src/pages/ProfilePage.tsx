import { useEffect, useState } from "react";
import {
  Activity,
  Edit2,
  Loader2,
  Save,
  Target,
  Trophy,
  User as UserIcon,
  X,
} from "lucide-react";

import DashboardLayout from "../components/DashboardLayout";
import { PageShell } from "../components/ui/page-shell";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Card } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { BadgeGrid } from "../components/BadgeGrid";

import { getProfile, updateProfile } from "../services/profile";
import { getActivityStats } from "../services/activity";
import { checkBadges, getMyBadges, type BadgeItem } from "../services/badge";

type ProfileData = {
  id: number;
  name: string;
  email: string;
  age?: number;
  sex?: string;
  height?: number;
  weight?: number;
  fitnessLevel?: string;
  personalGoal?: string;
};

type ActivityStats = {
  totalSessions: number;
  totalDistance: number;
  totalCalories: number;
  totalDuration: number;
  streak?: number;
};

function initials(name?: string) {
  if (!name) return "U";
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export function ProfilePage() {
  const [editing, setEditing] = useState(false);

  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [stats, setStats] = useState<ActivityStats | null>(null);
  const [badges, setBadges] = useState<BadgeItem[]>([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    name: "",
    age: "",
    sex: "",
    height: "",
    weight: "",
    fitnessLevel: "",
    personalGoal: "",
  });

  useEffect(() => {
    async function loadProfilePage() {
      try {
        setLoading(true);
        setError("");

        const [profileResponse, statsResponse, badgesResponse] = await Promise.all([
          getProfile(),
          getActivityStats(),
          getMyBadges(),
        ]);

        const profileData = profileResponse.data as ProfileData;
        const statsData = statsResponse.data as ActivityStats;
        const badgesData = badgesResponse.data as BadgeItem[];

        setProfile(profileData);
        setStats(statsData);
        setBadges(badgesData);

        setForm({
          name: profileData.name ?? "",
          age: profileData.age?.toString() ?? "",
          sex: profileData.sex ?? "",
          height: profileData.height?.toString() ?? "",
          weight: profileData.weight?.toString() ?? "",
          fitnessLevel: profileData.fitnessLevel ?? "",
          personalGoal: profileData.personalGoal ?? "",
        });
      } catch (err: any) {
        setError(
          err?.response?.data?.errorMessage ||
            err?.message ||
            "Failed to load profile."
        );
      } finally {
        setLoading(false);
      }
    }

    loadProfilePage();
  }, []);

  useEffect(() => {
    async function refreshBadges() {
      try {
        const response = await checkBadges();
        setBadges(response.data);
      } catch (err) {
        console.error(err);
      }
    }

    refreshBadges();
  }, []);

  function resetFormFromProfile(currentProfile: ProfileData | null) {
    if (!currentProfile) return;

    setForm({
      name: currentProfile.name ?? "",
      age: currentProfile.age?.toString() ?? "",
      sex: currentProfile.sex ?? "",
      height: currentProfile.height?.toString() ?? "",
      weight: currentProfile.weight?.toString() ?? "",
      fitnessLevel: currentProfile.fitnessLevel ?? "",
      personalGoal: currentProfile.personalGoal ?? "",
    });
  }

  function handleCancelEdit() {
    resetFormFromProfile(profile);
    setEditing(false);
  }

  async function handleSave() {
    try {
      setSaving(true);
      setError("");

      await updateProfile({
        name: form.name || undefined,
        age: form.age ? parseInt(form.age) : undefined,
        sex: form.sex || undefined,
        height: form.height ? parseFloat(form.height) : undefined,
        weight: form.weight ? parseFloat(form.weight) : undefined,
        fitnessLevel: form.fitnessLevel || undefined,
        personalGoal: form.personalGoal || undefined,
      });

      const updatedProfileResponse = await getProfile();
      const updatedProfile = updatedProfileResponse.data as ProfileData;

      setProfile(updatedProfile);
      resetFormFromProfile(updatedProfile);
      setEditing(false);
    } catch (err: any) {
      setError(
        err?.response?.data?.errorMessage ||
          err?.message ||
          "Failed to update profile."
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <DashboardLayout>
        <PageShell className="max-w-3xl">
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        </PageShell>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <PageShell className="max-w-3xl space-y-6">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Profile</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Manage your personal information
            </p>
          </div>

          {!editing ? (
            <Button variant="outline" onClick={() => setEditing(true)} className="gap-2">
              <Edit2 className="h-4 w-4" />
              Edit Profile
            </Button>
          ) : (
            <div className="flex gap-2">
              <Button variant="outline" onClick={handleCancelEdit} className="gap-2">
                <X className="h-4 w-4" />
                Cancel
              </Button>

              <Button onClick={handleSave} disabled={saving} className="gap-2">
                {saving ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Save className="h-4 w-4" />
                )}
                Save
              </Button>
            </div>
          )}
        </div>

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">
            {error}
          </div>
        )}

        <Card className="space-y-6 p-6">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-full border-2 border-border bg-primary/10 text-xl font-bold text-primary">
              {initials(profile?.name)}
            </div>

            <div>
              <h2 className="text-lg font-semibold">
                {profile?.name || "Your Name"}
              </h2>
              <p className="text-sm text-muted-foreground">
                {profile?.email || ""}
              </p>

              {profile?.fitnessLevel && (
                <Badge variant="secondary" className="mt-1 capitalize text-xs">
                  {profile.fitnessLevel}
                </Badge>
              )}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4 rounded-lg bg-muted/40 p-4">
            <div className="text-center">
              <p className="text-xl font-bold">{stats?.totalSessions ?? 0}</p>
              <p className="text-xs text-muted-foreground">Sessions</p>
            </div>

            <div className="border-x border-border/40 text-center">
              <p className="text-xl font-bold">
                {Number(stats?.totalDistance ?? 0).toFixed(0)}
              </p>
              <p className="text-xs text-muted-foreground">km total</p>
            </div>

            <div className="text-center">
              <p className="text-xl font-bold">
                {Math.round(Number(stats?.totalCalories ?? 0))}
              </p>
              <p className="text-xs text-muted-foreground">kcal burned</p>
            </div>
          </div>

          {(profile?.personalGoal || editing) && (
            <div className="rounded-lg border border-primary/20 bg-primary/5 p-4">
              <div className="mb-2 flex items-center gap-2">
                <Target className="h-4 w-4 text-primary" />
                <span className="text-sm font-medium text-primary">
                  Personal Goal
                </span>
              </div>

              {editing ? (
                <Input
                  placeholder='e.g. "Run 50 km this month"'
                  value={form.personalGoal}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, personalGoal: e.target.value }))
                  }
                />
              ) : (
                <p className="text-sm text-foreground">
                  {profile?.personalGoal}
                </p>
              )}
            </div>
          )}

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div className="space-y-2">
              <label className="text-sm font-medium">Name</label>
              {editing ? (
                <Input
                  placeholder="Your full name"
                  value={form.name}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, name: e.target.value }))
                  }
                />
              ) : (
                <p className="rounded-lg bg-muted/40 px-3 py-2 text-sm">
                  {profile?.name || "—"}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Age</label>
              {editing ? (
                <Input
                  type="number"
                  min="1"
                  max="120"
                  placeholder="e.g. 25"
                  value={form.age}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, age: e.target.value }))
                  }
                />
              ) : (
                <p className="rounded-lg bg-muted/40 px-3 py-2 text-sm">
                  {profile?.age ? `${profile.age} years` : "—"}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Sex</label>
              {editing ? (
                <select
                  value={form.sex}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, sex: e.target.value }))
                  }
                  className="w-full rounded-xl border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
                >
                  <option value="">Select...</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                </select>
              ) : (
                <p className="rounded-lg bg-muted/40 px-3 py-2 text-sm capitalize">
                  {profile?.sex || "—"}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Fitness Level</label>
              {editing ? (
                <select
                  value={form.fitnessLevel}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      fitnessLevel: e.target.value,
                    }))
                  }
                  className="w-full rounded-xl border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
                >
                  <option value="">Select...</option>
                  <option value="beginner">Beginner</option>
                  <option value="intermediate">Intermediate</option>
                  <option value="advanced">Advanced</option>
                </select>
              ) : (
                <p className="rounded-lg bg-muted/40 px-3 py-2 text-sm capitalize">
                  {profile?.fitnessLevel || "—"}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Height (cm)</label>
              {editing ? (
                <Input
                  type="number"
                  min="50"
                  max="300"
                  placeholder="e.g. 175"
                  value={form.height}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, height: e.target.value }))
                  }
                />
              ) : (
                <p className="rounded-lg bg-muted/40 px-3 py-2 text-sm">
                  {profile?.height ? `${profile.height} cm` : "—"}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Weight (kg)</label>
              {editing ? (
                <Input
                  type="number"
                  min="20"
                  max="500"
                  step="0.1"
                  placeholder="e.g. 70"
                  value={form.weight}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, weight: e.target.value }))
                  }
                />
              ) : (
                <p className="rounded-lg bg-muted/40 px-3 py-2 text-sm">
                  {profile?.weight ? `${profile.weight} kg` : "—"}
                </p>
              )}
            </div>
          </div>

          {editing && !profile?.personalGoal && (
            <div className="space-y-2">
              <label className="text-sm font-medium">Personal Goal</label>
              <Input
                placeholder='e.g. "Run 50 km this month"'
                value={form.personalGoal}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, personalGoal: e.target.value }))
                }
              />
            </div>
          )}
        </Card>

        <Card className="p-5">
          <div className="mb-4 flex items-center gap-2">
            <Activity className="h-4 w-4 text-primary" />
            <h3 className="text-sm font-semibold">Activity Summary</h3>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-lg bg-muted/40 p-3">
              <p className="mb-1 text-xs text-muted-foreground">Total Duration</p>
              <p className="text-lg font-bold">
                {Math.floor(Number(stats?.totalDuration ?? 0) / 60)}h{" "}
                {Number(stats?.totalDuration ?? 0) % 60}m
              </p>
            </div>

            <div className="rounded-lg bg-muted/40 p-3">
              <p className="mb-1 text-xs text-muted-foreground">
                Avg per Session
              </p>
              <p className="text-lg font-bold">
                {stats && Number(stats.totalSessions) > 0
                  ? `${Math.round(
                      Number(stats.totalDuration) / Number(stats.totalSessions)
                    )} min`
                  : "—"}
              </p>
            </div>
          </div>
        </Card>

        <Card className="p-5">
          <div className="mb-4 flex items-center gap-2">
            <Trophy className="h-4 w-4 text-amber-600" />
            <h3 className="text-sm font-semibold">
              Achievements ({badges.length})
            </h3>
          </div>

          <BadgeGrid badges={badges} />
        </Card>

        <Card className="p-5">
          <div className="mb-4 flex items-center gap-2">
            <UserIcon className="h-4 w-4 text-primary" />
            <h3 className="text-sm font-semibold">Account</h3>
          </div>

          <div className="rounded-lg bg-muted/40 p-3">
            <p className="mb-1 text-xs text-muted-foreground">Email</p>
            <p className="text-sm font-medium">{profile?.email || "—"}</p>
          </div>
        </Card>
      </PageShell>
    </DashboardLayout>
  );
}