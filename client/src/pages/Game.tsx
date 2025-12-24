import { useEffect, useState } from "react";
import { useRoute } from "wouter";
import { useScenario, useSubmitAttempt } from "@/hooks/use-game";
import { Layout } from "@/components/Layout";
import { AIFeedback } from "@/components/AIFeedback";
import { Loader2, ArrowRight, CheckCircle, RotateCcw, Home } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import confetti from "canvas-confetti";
import { Link } from "wouter";

export default function Game() {
  const [, params] = useRoute("/play/:id");
  const scenarioId = Number(params?.id);
  const { data: scenario, isLoading } = useScenario(scenarioId);
  const { mutate: submitAttempt } = useSubmitAttempt();

  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [gameComplete, setGameComplete] = useState(false);

  useEffect(() => {
    if (gameComplete) {
      confetti({
        particleCount: 150,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#3b82f6', '#8b5cf6', '#10b981']
      });
      
      // Submit score
      submitAttempt({
        scenarioId,
        score,
        answers
      });
    }
  }, [gameComplete, scenarioId, score, answers, submitAttempt]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
      </div>
    );
  }

  if (!scenario) return <div>Scenario not found</div>;

  const currentQuestion = scenario.questions[currentQuestionIndex];
  const progress = ((currentQuestionIndex) / scenario.questions.length) * 100;

  const handleOptionSelect = (index: number) => {
    if (isAnswered) return;
    setSelectedOption(index);
  };

  const handleSubmitAnswer = () => {
    if (selectedOption === null) return;
    
    setIsAnswered(true);
    const isCorrect = selectedOption === currentQuestion.correctAnswer;
    
    if (isCorrect) setScore(s => s + 10);
    setAnswers(prev => [...prev, selectedOption]);
  };

  const handleNext = () => {
    if (currentQuestionIndex + 1 < scenario.questions.length) {
      setCurrentQuestionIndex(prev => prev + 1);
      setSelectedOption(null);
      setIsAnswered(false);
    } else {
      setGameComplete(true);
    }
  };

  if (gameComplete) {
    return (
      <Layout>
        <div className="max-w-2xl mx-auto py-12 text-center">
          <motion.div 
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-card rounded-3xl p-12 shadow-xl border border-border"
          >
            <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <TrophyIcon className="w-12 h-12 text-green-600" />
            </div>
            
            <h2 className="text-4xl font-display font-bold text-foreground mb-4">Scenario Complete!</h2>
            <p className="text-xl text-muted-foreground mb-8">
              You scored <span className="font-bold text-primary">{score}</span> points
            </p>

            <div className="flex gap-4 justify-center">
              <Link href="/">
                <button className="flex items-center gap-2 px-6 py-3 rounded-xl bg-muted text-foreground font-semibold hover:bg-muted/80 transition-colors">
                  <Home className="w-4 h-4" />
                  Dashboard
                </button>
              </Link>
              <button 
                onClick={() => window.location.reload()}
                className="flex items-center gap-2 px-6 py-3 rounded-xl bg-primary text-primary-foreground font-semibold hover:bg-primary/90 transition-colors shadow-lg shadow-primary/25"
              >
                <RotateCcw className="w-4 h-4" />
                Play Again
              </button>
            </div>
          </motion.div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="max-w-3xl mx-auto">
        {/* Header / Progress */}
        <div className="mb-8">
          <div className="flex justify-between items-end mb-4">
            <div>
              <p className="text-sm font-semibold text-primary mb-1 uppercase tracking-wider">{scenario.category}</p>
              <h1 className="text-2xl font-display font-bold">{scenario.title}</h1>
            </div>
            <div className="text-right">
              <span className="text-2xl font-bold font-mono text-foreground">
                {String(currentQuestionIndex + 1).padStart(2, '0')}
              </span>
              <span className="text-muted-foreground text-sm font-medium">
                /{String(scenario.questions.length).padStart(2, '0')}
              </span>
            </div>
          </div>
          <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
            <motion.div 
              className="h-full bg-primary"
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.5 }}
            />
          </div>
        </div>

        {/* Question Card */}
        <AnimatePresence mode="wait">
          <motion.div
            key={currentQuestion.id}
            initial={{ x: 20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -20, opacity: 0 }}
            className="bg-card rounded-2xl border border-border shadow-sm p-8"
          >
            <h3 className="text-xl font-medium text-foreground mb-8 leading-relaxed">
              {currentQuestion.text}
            </h3>

            <div className="space-y-3">
              {currentQuestion.options.map((option, idx) => {
                const isSelected = selectedOption === idx;
                const isCorrect = idx === currentQuestion.correctAnswer;
                
                let style = "border-border hover:border-primary/50 hover:bg-muted/30";
                
                if (isAnswered) {
                  if (isCorrect) style = "bg-green-50 border-green-200 text-green-800 dark:bg-green-900/20 dark:border-green-800";
                  else if (isSelected) style = "bg-red-50 border-red-200 text-red-800 dark:bg-red-900/20 dark:border-red-800";
                  else style = "opacity-50 grayscale";
                } else if (isSelected) {
                  style = "border-primary bg-primary/5 ring-1 ring-primary";
                }

                return (
                  <button
                    key={idx}
                    onClick={() => handleOptionSelect(idx)}
                    disabled={isAnswered}
                    className={`w-full text-left p-4 rounded-xl border-2 transition-all duration-200 flex items-center justify-between group ${style}`}
                  >
                    <span className="font-medium">{option}</span>
                    {isAnswered && isCorrect && <CheckCircle className="w-5 h-5 text-green-600" />}
                  </button>
                );
              })}
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Actions & Feedback Area */}
        <div className="mt-6 space-y-6">
          {!isAnswered ? (
            <div className="flex justify-end">
              <button
                onClick={handleSubmitAnswer}
                disabled={selectedOption === null}
                className="btn-primary px-8 py-3 flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Submit Answer
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6"
            >
              <AIFeedback 
                scenarioId={scenarioId}
                questionId={currentQuestion.id}
                answerIndex={selectedOption!}
                isCorrect={selectedOption === currentQuestion.correctAnswer}
                explanation={currentQuestion.explanation}
              />
              
              <div className="flex justify-end">
                <button
                  onClick={handleNext}
                  className="btn-primary px-8 py-3 flex items-center gap-2 bg-foreground text-background hover:bg-foreground/90"
                >
                  {currentQuestionIndex + 1 === scenario.questions.length ? "Finish Scenario" : "Next Question"}
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </Layout>
  );
}

function TrophyIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />
      <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
      <path d="M4 22h16" />
      <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" />
      <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" />
      <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
    </svg>
  )
}
