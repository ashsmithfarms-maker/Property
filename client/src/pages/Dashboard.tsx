import { Layout } from "@/components/Layout";
import { useScenarios } from "@/hooks/use-game";
import { ScenarioCard } from "@/components/ScenarioCard";
import { Loader2, Award, TrendingUp, Zap } from "lucide-react";

export default function Dashboard() {
  const { data: scenarios, isLoading, error } = useScenarios();

  return (
    <Layout>
      {/* Hero Section */}
      <div className="relative rounded-3xl overflow-hidden bg-foreground text-background mb-12 p-8 md:p-12 lg:p-16">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-600/20 to-purple-600/20" />
        <div className="relative z-10 max-w-2xl">
          <h1 className="font-display text-4xl md:text-5xl lg:text-6xl font-bold mb-6 leading-tight">
            Master Property Management
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground mb-8 leading-relaxed">
            Practice real-world scenarios, learn California tenant law, and prepare for interviews with our AI-powered simulator.
          </p>
          <div className="flex flex-wrap gap-4">
            <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm px-4 py-2 rounded-full text-sm font-medium border border-white/10">
              <Zap className="w-4 h-4 text-yellow-400" />
              <span>Interactive Scenarios</span>
            </div>
            <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm px-4 py-2 rounded-full text-sm font-medium border border-white/10">
              <Award className="w-4 h-4 text-purple-400" />
              <span>AI Feedback</span>
            </div>
          </div>
        </div>
        
        {/* Abstract shapes decoration */}
        <div className="absolute -right-20 -top-40 w-96 h-96 bg-primary/20 rounded-full blur-3xl opacity-50 animate-pulse" />
        <div className="absolute -left-20 -bottom-40 w-72 h-72 bg-accent/20 rounded-full blur-3xl opacity-50" />
      </div>

      {/* Stats/Quick Access */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        {[
          { label: "Daily Operations", count: "12 Scenarios", icon: TrendingUp, color: "text-blue-500" },
          { label: "California Law", count: "8 Modules", icon: Award, color: "text-emerald-500" },
          { label: "Interview Prep", count: "15 Questions", icon: Zap, color: "text-purple-500" },
        ].map((stat, i) => (
          <div key={i} className="bg-card p-6 rounded-2xl border border-border/50 shadow-sm hover:shadow-md transition-shadow flex items-center gap-4">
            <div className={`p-3 rounded-xl bg-background border shadow-sm ${stat.color}`}>
              <stat.icon className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground font-medium">{stat.label}</p>
              <h4 className="font-display text-2xl font-bold">{stat.count}</h4>
            </div>
          </div>
        ))}
      </div>

      {/* Scenarios Grid */}
      <div className="mb-8 flex items-end justify-between">
        <div>
          <h2 className="text-2xl font-display font-bold text-foreground">Featured Scenarios</h2>
          <p className="text-muted-foreground mt-1">Pick a challenge to start learning</p>
        </div>
      </div>

      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-24 gap-4">
          <Loader2 className="w-12 h-12 text-primary animate-spin" />
          <p className="text-muted-foreground font-medium animate-pulse">Loading simulation data...</p>
        </div>
      ) : error ? (
        <div className="p-8 text-center bg-red-50 text-red-600 rounded-2xl border border-red-100">
          <p className="font-semibold">Failed to load scenarios. Please try again later.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {scenarios?.map((scenario) => (
            <ScenarioCard key={scenario.id} scenario={scenario} />
          ))}
        </div>
      )}
    </Layout>
  );
}
