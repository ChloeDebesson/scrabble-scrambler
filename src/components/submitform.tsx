import { useCallback, useState, useEffect } from "preact/hooks";
import { normalizeString } from "../utils";

type SubmitFormProps = {
  answers?: string[];
  wordKey?: number;
};

export function SubmitForm({ answers = [], wordKey = 0 }: SubmitFormProps) {
  const [currentAnswer, setCurrentAnswer] = useState('');
  const [submittedAnswers, setSubmittedAnswers] = useState<string[]>([]);
  const [isValidated, setIsValidated] = useState(false);

  // Reset state when wordKey changes (new game)
  useEffect(() => {
    setSubmittedAnswers([]);
    setIsValidated(false);
    setCurrentAnswer('');
  }, [wordKey]);

  // Handle input change
  const handleInputChange = useCallback((e: Event) => {
    const target = e.target as HTMLInputElement;
    setCurrentAnswer(target.value);
  }, []);

  // Calculate missed words (words in answers but not in submittedAnswers)
  const getMissedWords = useCallback(() => {
    if (!isValidated) return [];
    return answers.filter(answer =>
      !submittedAnswers.some(submitted =>
        normalizeString(submitted) === normalizeString(answer)
      )
    );
  }, [answers, submittedAnswers, isValidated]);

  // Case-insensitive and accent-insensitive check if an answer is correct
  const isCorrectAnswer = useCallback((answer: string) => {
    const normalizedAnswer = normalizeString(answer);
    return answers.some(a => normalizeString(a) === normalizedAnswer);
  }, [answers]);

  // Handle form submission
  const submitAnswer = useCallback((event: Event) => {
    event.preventDefault();

    if (currentAnswer.trim() === '' || isValidated) return;

    // Check for duplicates with normalization
    const normalizedCurrentAnswer = normalizeString(currentAnswer.trim());
    const isDuplicate = submittedAnswers.some(
      a => normalizeString(a) === normalizedCurrentAnswer
    );

    if (!isDuplicate) {
      setSubmittedAnswers(prev => [...prev, currentAnswer.trim()]);
    }

    setCurrentAnswer('');
  }, [currentAnswer, submittedAnswers, isValidated]);

  // Validate answers
  const validateAnswers = useCallback(() => {
    // Confirm if no answers have been submitted
    if (submittedAnswers.length === 0) {
      const confirmSolution = confirm("Vous n'avez pas encore soumis de réponse. Voulez-vous vraiment voir la solution ?");
      if (!confirmSolution) return;
    }

    setIsValidated(true);
  }, [submittedAnswers]);

  // Remove an answer
  const removeAnswer = useCallback((indexToRemove: number) => {
    if (isValidated) return;
    setSubmittedAnswers(prev => prev.filter((_, index) => index !== indexToRemove));
  }, [isValidated]);

  // Get missed words
  const missedWords = getMissedWords();

  // Calculate if all words were found
  const allWordsFound = isValidated &&
    missedWords.length === 0 &&
    submittedAnswers.length === answers.length &&
    submittedAnswers.every(isCorrectAnswer);

  // Count correct answers
  const correctAnswersCount = submittedAnswers.filter(isCorrectAnswer).length;

  // Count incorrect answers
  const incorrectAnswersCount = submittedAnswers.length - correctAnswersCount;

  // Generate result message
  const getResultMessage = () => {
    if (allWordsFound) {
      return `Vous avez trouvé tous les mots possibles (${correctAnswersCount} mots) !`;
    } else if (incorrectAnswersCount > 0) {
      return `Vous avez trouvé ${correctAnswersCount} mot${correctAnswersCount > 1 ? 's' : ''} correct${correctAnswersCount > 1 ? 's' : ''}, mais vous avez aussi ${incorrectAnswersCount} réponse${incorrectAnswersCount > 1 ? 's' : ''} incorrecte${incorrectAnswersCount > 1 ? 's' : ''}${missedWords.length > 0 ? ` et il manque ${missedWords.length} mot${missedWords.length > 1 ? 's' : ''}` : ''}.`;
    } else {
      return `Vous avez trouvé ${correctAnswersCount} mot${correctAnswersCount > 1 ? 's' : ''} sur ${correctAnswersCount + missedWords.length} possibles.`;
    }
  };

  return (
    <form className="submit-form" onSubmit={submitAnswer}>
      <h2>Soumettre vos réponses</h2>

      <div className="form-group">
        <label htmlFor="answers">Réponses :</label>
        <input
          type="text"
          onInput={handleInputChange}
          value={currentAnswer}
          disabled={isValidated}
        />
      </div>

      <button
        type="submit"
        disabled={isValidated || currentAnswer.trim() === ''}
        className={isValidated || currentAnswer.trim() === '' ? "button-disabled" : ""}
      >
        Envoyer
      </button>

      {/* Show result message after validation */}
      {isValidated && (
        <div className={`result-message ${allWordsFound ? 'success' : incorrectAnswersCount > 0 ? 'mixed' : 'partial'}`}>
          <h3>
            {allWordsFound
              ? "Félicitations !"
              : incorrectAnswersCount > 0
                ? "Bien joué, mais..."
                : "Presque !"}
          </h3>
          <p>{getResultMessage()}</p>
        </div>
      )}

      <div className="answers-container">
        <div className="answers-column">
          <h3>Réponses soumises:</h3>
          {submittedAnswers.length > 0 ? (
            <ol>
              {submittedAnswers.map((answer, index) => (
                <li key={index}
                    className={isValidated ? (isCorrectAnswer(answer) ? "correct" : "incorrect") : ""}>
                  {answer}
                  {!isValidated && (
                    <span className="remove-answer" onClick={() => removeAnswer(index)}>
                      ×
                    </span>
                  )}
                </li>
              ))}
            </ol>
          ) : (
            <p className="no-answers-message">
              <em>Aucune réponse soumise</em>
            </p>
          )}
        </div>

        {isValidated && missedWords.length > 0 && (
          <div className="answers-column missed-words">
            <h3>Mots manqués:</h3>
            <ul>
              {missedWords.map((word, index) => (
                <li key={index}>{word}</li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <button
        type="button"
        onClick={validateAnswers}
        disabled={isValidated}
        className={isValidated ? "button-disabled" : ""}
      >
        Valider les réponses
      </button>
    </form>
  );
}