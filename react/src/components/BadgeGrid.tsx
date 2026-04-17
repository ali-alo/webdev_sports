import { Trophy, Medal, Flame, Route } from "lucide-react";
import { Card } from "./ui/card";
import type { BadgeItem } from "../services/badge";

function getBadgeIcon(code: string) {
  switch (code) {
    case "FIRST_ACTIVITY":
      return <Medal className="h-5 w-5 text-blue-600" />;
    case "SEVEN_DAY_STREAK":
      return <Flame className="h-5 w-5 text-orange-600" />;
    case "DISTANCE_100":
      return <Route className="h-5 w-5 text-green-600" />;
    case "FIFTY_SESSIONS":
      return <Trophy className="h-5 w-5 text-amber-600" />;
    default:
      return <Trophy className="h-5 w-5 text-primary" />;
  }
}

export function BadgeGrid({ badges }: { badges: BadgeItem[] }) {
  if (badges.length === 0) {
    return (
      <div className="rounded-lg bg-muted/40 p-8 text-center">
        <Trophy className="mx-auto mb-3 h-8 w-8 text-muted-foreground/30" />
        <p className="text-sm font-medium text-muted-foreground">No badges yet</p>
        <p className="mt-1 text-xs text-muted-foreground">
          Keep training to unlock achievements
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {badges.map((badge) => (
        <Card key={badge.id} className="p-4">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-muted">
              {getBadgeIcon(badge.code)}
            </div>
            <div className="min-w-0">
              <p className="font-medium">{badge.name}</p>
              <p className="mt-1 text-sm text-muted-foreground">
                {badge.description}
              </p>
              <p className="mt-2 text-xs text-muted-foreground">
                Unlocked {new Date(badge.unlockedAt).toLocaleDateString()}
              </p>
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
}