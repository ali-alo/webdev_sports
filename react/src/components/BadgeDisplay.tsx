import { Award, Flame, Footprints, Trophy, Zap } from "lucide-react";

type BadgeItem = {
  name: string;
  description: string;
};

function getBadgeStyle(name: string) {
  const key = name.toLowerCase();

  if (key.includes("first")) {
    return {
      icon: Award,
      wrapper:
        "bg-blue-50 border-blue-200 hover:border-blue-300 hover:shadow-[0_0_0_1px_rgba(59,130,246,0.12),0_8px_30px_rgba(59,130,246,0.18)]",
      iconWrap: "bg-blue-100 text-blue-600",
      title: "text-blue-900",
      text: "text-blue-700",
      ribbon: "bg-blue-500 text-white",
    };
  }

  if (key.includes("streak")) {
    return {
      icon: Flame,
      wrapper:
        "bg-orange-50 border-orange-200 hover:border-orange-300 hover:shadow-[0_0_0_1px_rgba(249,115,22,0.12),0_8px_30px_rgba(249,115,22,0.18)]",
      iconWrap: "bg-orange-100 text-orange-600",
      title: "text-orange-900",
      text: "text-orange-700",
      ribbon: "bg-orange-500 text-white",
    };
  }

  if (key.includes("km") || key.includes("club") || key.includes("distance")) {
    return {
      icon: Footprints,
      wrapper:
        "bg-green-50 border-green-200 hover:border-green-300 hover:shadow-[0_0_0_1px_rgba(34,197,94,0.12),0_8px_30px_rgba(34,197,94,0.18)]",
      iconWrap: "bg-green-100 text-green-600",
      title: "text-green-900",
      text: "text-green-700",
      ribbon: "bg-green-500 text-white",
    };
  }

  if (key.includes("burn")) {
    return {
      icon: Zap,
      wrapper:
        "bg-purple-50 border-purple-200 hover:border-purple-300 hover:shadow-[0_0_0_1px_rgba(168,85,247,0.12),0_8px_30px_rgba(168,85,247,0.18)]",
      iconWrap: "bg-purple-100 text-purple-600",
      title: "text-purple-900",
      text: "text-purple-700",
      ribbon: "bg-purple-500 text-white",
    };
  }

  return {
    icon: Trophy,
    wrapper:
      "bg-amber-50 border-amber-200 hover:border-amber-300 hover:shadow-[0_0_0_1px_rgba(245,158,11,0.12),0_8px_30px_rgba(245,158,11,0.18)]",
    iconWrap: "bg-amber-100 text-amber-600",
    title: "text-amber-900",
    text: "text-amber-700",
    ribbon: "bg-amber-500 text-white",
  };
}

export function BadgeDisplay({ badges }: { badges: BadgeItem[] }) {
  if (!badges || badges.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-border/70 bg-muted/30 px-4 py-8 text-center">
        <Trophy className="mx-auto mb-3 h-8 w-8 text-muted-foreground/40" />
        <p className="text-sm font-medium text-muted-foreground">
          No badges unlocked yet
        </p>
        <p className="mt-1 text-xs text-muted-foreground">
          Keep training to unlock achievements
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {badges.map((badge, index) => {
        const style = getBadgeStyle(badge.name);
        const Icon = style.icon;

        return (
          <div
            key={`${badge.name}-${index}`}
            className={`group relative overflow-hidden rounded-xl border p-4 shadow-sm transition-all duration-200 hover:-translate-y-1 ${style.wrapper}`}
          >
            {/* tiny unlocked ribbon */}
            <div
              className={`absolute right-3 top-3 rounded-full px-2 py-0.5 text-[10px] font-semibold tracking-wide shadow-sm ${style.ribbon}`}
            >
              Unlocked
            </div>

            {/* soft hover glow blob */}
            <div className="pointer-events-none absolute -right-6 -top-6 h-16 w-16 rounded-full bg-white/40 opacity-0 blur-2xl transition-opacity duration-300 group-hover:opacity-100" />

            <div className="flex items-start gap-3">
              <div
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-105 ${style.iconWrap}`}
              >
                <Icon className="h-5 w-5" />
              </div>

              <div className="min-w-0 pr-16">
                <p className={`text-sm font-semibold ${style.title}`}>
                  {badge.name}
                </p>
                <p className={`mt-1 text-xs leading-relaxed ${style.text}`}>
                  {badge.description}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}