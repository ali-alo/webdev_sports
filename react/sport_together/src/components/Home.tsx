import { desc } from "framer-motion/client"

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
    return <h3>Hello home component!</h3>
}