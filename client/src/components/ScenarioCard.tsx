import { ArrowRight, Trophy, Clock, BrainCircuit } from "lucide-react";
import { Link } from "wouter";
import { type Scenario } from "@shared/schema";
import { cn } from "@/lib/utils";

interface ScenarioCardProps {
  scenario: Scenario;
}

export function ScenarioCard({ scenario }: ScenarioCardProps) {
  const difficultyColor = {
    beginner: "text-emerald-500 bg-emerald-500/10 border-emerald-500/20",
    intermediate: "text-amber-500 bg-amber-500/10 border-amber-500/20",
    expert: "text-rose-500 bg-rose-500/10 border-rose-500/20",
  }[scenario.difficulty as keyof typeof difficultyColor] || "text-blue-500 bg-blue-500/10";

  return (
    <div className="group relative flex flex-col h-full bg-card rounded-2xl border border-border/50 shadow-sm hover:shadow-xl hover:border-primary/20 transition-all duration-300 overflow-hidden">
      {/* Decorative Gradient Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent to-background/5 pointer-events-none" />
      
      {/* Top Image Section */}
      <div className="relative h-48 overflow-hidden bg-muted">
        {scenario.imageUrl ? (
          <img 
            src={scenario.imageUrl} 
            alt={scenario.title}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-muted to-muted/50">
            <BrainCircuit className="w-12 h-12 text-muted-foreground/30" />
          </div>
        )}
        
        <div className="absolute top-4 left-4">
          <span className={cn(
            "px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide backdrop-blur-md border",
            difficultyColor
          )}>
            {scenario.difficulty}
          </span>
        </div>
      </div>

      {/* Content Section */}
      <div className="flex-1 p-6 flex flex-col">
        <div className="flex items-center gap-2 mb-3 text-xs font-medium text-muted-foreground uppercase tracking-wider">
          <Clock className="w-3.5 h-3.5" />
          <span>~5 Mins</span>
          <span>•</span>
          <span className="text-primary">{scenario.category}</span>
        </div>

        <h3 className="font-display text-xl font-bold text-foreground mb-2 group-hover:text-primary transition-colors">
          {scenario.title}
        </h3>
        
        <p className="text-muted-foreground text-sm line-clamp-2 mb-6 flex-1">
          {scenario.description}
        </p>

        <div className="mt-auto">
          <Link href={`/play/${scenario.id}`} className="block">
            <button className="w-full py-2.5 rounded-xl bg-secondary text-secondary-foreground font-semibold flex items-center justify-center gap-2 group-hover:bg-primary group-hover:text-primary-foreground transition-all duration-300">
              Start Scenario
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </button>
          </Link>
        </div>
      </div>
    </div>
  );
}
