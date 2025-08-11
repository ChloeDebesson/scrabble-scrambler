import { Easel } from "./easel";
import { useCallback, useEffect, useState } from "preact/hooks";
import { SubmitForm } from "./submitform";
import { normalizeString } from "../utils";

export function Dashboard() {
  const [scrambledLetters, setScrambledLetters] = useState<string[]>([]);
  const [wordList, setWordList] = useState<string[]>([]);
  const [possibleAnswers, setPossibleAnswers] = useState<string[]>([]);
  const [wordKey, setWordKey] = useState(0);  // Key to track word changes

  // Function to scramble letters of a word
  const scrambleLetters = useCallback((word: string) => {
    const letters = word.split('');
    // Fisher-Yates shuffle algorithm
    for (let i = letters.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [letters[i], letters[j]] = [letters[j], letters[i]];
    }
    return letters;
  }, []);

  // Load the word list from the text file
  useEffect(() => {
    fetch('/words.txt')
      .then(response => {
        if (!response.ok) {
          throw new Error('Failed to load words list');
        }
        return response.text();
      })
      .then(data => {
        // Process the word list
        const words = data.split('\n')
          .filter(line => line.trim() !== '')
          .map(word => normalizeString(word.trim()))
          .filter(word => word.length > 0);

        setWordList(words);

        // Initialize with a random word
        if (words.length > 0) {
          const initialWord = words[Math.floor(Math.random() * words.length)];
          setScrambledLetters(scrambleLetters(initialWord));
          findPossibleAnswers(initialWord, words);
          setWordKey(1);
        }
      })
      .catch(error => {
        console.error('Error loading words:', error);
      });
  }, [scrambleLetters]);

  // Function to find all possible answers (words that can be formed from the letters)
  const findPossibleAnswers = useCallback((currentWord: string, words: string[] = wordList) => {
    if (!words.length) return;

    // Helper function to check if a word can be formed EXACTLY from the available letters
    const canFormWordExactly = (sourceWord: string, targetWord: string) => {
      if (sourceWord.length !== targetWord.length) {
        return false; // Must have the same length to use all letters exactly
      }

      const letterCount: Record<string, number> = {};

      // Count letters in source word
      for (const letter of sourceWord) {
        letterCount[letter] = (letterCount[letter] || 0) + 1;
      }

      // Check if target word can be formed with exact same letters
      for (const letter of targetWord) {
        if (!letterCount[letter] || letterCount[letter] <= 0) {
          return false;
        }
        letterCount[letter]--;
      }

      // Verify all letters were used (all counts should be 0)
      return Object.values(letterCount).every(count => count === 0);
    };

    // Find words that can be formed using EXACTLY all the letters from currentWord
    const answers = words.filter(w =>
      w.length === currentWord.length &&
      w !== currentWord &&
      canFormWordExactly(currentWord, w)
    );

    // Always include the current word itself
    answers.push(currentWord);

    setPossibleAnswers(answers);
    console.log(`Found ${answers.length} possible answers for "${currentWord}"`);
  }, [wordList]);

  const generateNewWord = useCallback(() => {
    if (wordList.length === 0) return;

    const randomWord = wordList[Math.floor(Math.random() * wordList.length)];
    setScrambledLetters(scrambleLetters(randomWord));
    findPossibleAnswers(randomWord);
    setWordKey(prevKey => prevKey + 1);
  }, [wordList, findPossibleAnswers, scrambleLetters]);

  return (
    <div>
      <div className="dashboard">
        <button type="button" onClick={generateNewWord}>
          Nouveau mot
        </button>
        <Easel letters={scrambledLetters} />
      </div>
      {/* Key prop forces complete re-mount when wordKey changes */}
      <SubmitForm key={wordKey} answers={possibleAnswers} wordKey={wordKey} />
    </div>
  );
}