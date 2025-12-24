import { useState, useEffect } from "react";
import { Sparkles, XCircle, CheckCircle, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useAIFeedback } from "@/hooks/use-game";

interface AIFeedbackProps {
  scenarioId: number;
  questionId: number;
  answerIndex: number;
  isCorrect: boolean;
  explanation: string;
}

export function AIFeedback({ scenarioId, questionId, answerIndex, isCorrect, explanation }: AIFeedbackProps) {
  const { mutate: getFeedback, isPending, data } = useAIFeedback();
  const [expanded, setExpanded] = useState(false);

  // Auto-fetch AI feedback if the answer is wrong
  useEffect(() => {
    if (!isCorrect && !data) {
      getFeedback({ scenarioId, questionId, answerIndex });
    }
  }, [isCorrect, scenarioId, questionId, answerIndex, getFeedback, data]);

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`rounded-xl p-5 border ${isCorrect ? 'bg-green-50/50 border-green-200 dark:bg-green-900/10' : 'bg-red-50/50 border-red-200 dark:bg-red-900/10'}`}
    >
      <div className="flex items-start gap-4">
        <div className={`mt-1 p-2 rounded-full ${isCorrect ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
          {isCorrect ? <CheckCircle className="w-5 h-5" /> : <XCircle className="w-5 h-5" />}
        </div>
        
        <div className="flex-1">
          <h4 className={`font-bold ${isCorrect ? 'text-green-800 dark:text-green-300' : 'text-red-800 dark:text-red-300'}`}>
            {isCorrect ? 'Excellent Choice!' : 'Not Quite Right'}
          </h4>
          
          <p className="mt-2 text-sm text-foreground/80 leading-relaxed">
            {explanation}
          </p>

          {!isCorrect && (
            <div className="mt-4 pt-4 border-t border-border/50">
              <div className="flex items-center gap-2 mb-2">
                <Sparkles className="w-4 h-4 text-purple-500" />
                <span className="text-xs font-bold text-purple-600 uppercase tracking-wide">AI Coach Analysis</span>
              </div>
              
              {isPending ? (
                <div className="flex items-center gap-2 text-sm text-muted-foreground animate-pulse">
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  Generating personalized coaching tip...
                </div>
              ) : data ? (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-sm text-foreground/90 bg-purple-50 dark:bg-purple-900/20 p-3 rounded-lg border border-purple-100 dark:border-purple-800/50 italic"
                >
                  "{data.feedback}"
                </motion.div>
              ) : null}
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
