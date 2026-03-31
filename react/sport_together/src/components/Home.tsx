import { Activity, Trophy, Users, Zap } from "lucide-react";
import { Button } from "./ui/button";

const features = [
    {
    icon: Activity,
    title: "Track Activities",
    description: "Log runs, rides, swims and more. Automatic calorie calculation keeps you informed.",
    color: "bg-blue-50 text-blue-600",
  },
  {
    icon: Users,
    title: "Connect with Friends",
    description: "Find friends, send requests, and see their latest workouts in your feed.",
    color: "bg-green-50 text-green-600",
  },
  {
    icon: Trophy,
    title: "Compete in Challenges",
    description: "Create or join challenges. Climb the leaderboard and push each other further.",
    color: "bg-amber-50 text-amber-600",
  },
]


export function Home() {
   return (
    <div className="min-h-screen bg-background">
      {/* Nav */}
      <nav className="border-b border-border/60 bg-card/80 backdrop-blur sticky top-0 z-50">
        <div className="container flex items-center justify-between h-16">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-primary flex items-center justify-center shadow">
              <Zap className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-lg tracking-tight">Sport Together</span>
          </div>
          <Button>
            Sign in
          </Button>
        </div>
      </nav>

      {/* Hero */}
      <section className="container pt-20 pb-16 text-center">
        <div className="inline-flex items-center gap-2 bg-primary/10 text-primary rounded-full px-4 py-1.5 text-sm font-medium mb-6">
          <Zap className="w-3.5 h-3.5" />
          Your fitness, together
        </div>
        <h1 className="text-5xl md:text-6xl font-bold tracking-tight mb-5 max-w-3xl mx-auto leading-tight">
          Track. Connect.{" "}
          <span className="text-primary">Compete.</span>
        </h1>
        <p className="text-xl text-muted-foreground max-w-xl mx-auto mb-10 leading-relaxed">
          Log your workouts, challenge friends, and climb leaderboards — all in one clean, fast app.
        </p>
        <div className="flex items-center justify-center gap-3">
          <Button
            size="lg"
            className="px-8 shadow-lg hover:shadow-xl transition-shadow"
          >
            Get started free
          </Button>
        </div>
      </section>

      {/* Features */}
      <section className="container pb-20">
        <div className="grid md:grid-cols-3 gap-6">
          {features.map(f => (
            <div key={f.title} className="bg-card rounded-2xl p-6 border border-border/60 shadow-sm hover:shadow-md transition-shadow">
              <div className={`w-11 h-11 rounded-xl flex items-center justify-center mb-4 ${f.color}`}>
                <f.icon className="w-5 h-5" />
              </div>
              <h3 className="font-semibold text-base mb-2">{f.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{f.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="container pb-20">
        <div className="bg-primary rounded-2xl p-10 text-center text-white">
          <h2 className="text-3xl font-bold mb-3">Ready to start?</h2>
          <p className="text-primary-foreground/80 mb-7 max-w-md mx-auto">
            Join Sport Together and make every workout count.
          </p>
          <Button
            variant="secondary"
            size="lg"
            className="px-8"
          >
            Sign in
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border/60 py-8">
        <div className="container text-center text-sm text-muted-foreground">
          © {new Date().getFullYear()} Sport Together
        </div>
      </footer>
    </div>
  );
}