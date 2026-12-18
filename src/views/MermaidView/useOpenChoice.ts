'use client';

import { useCallback, useState } from 'react';
import { TOpenChoice } from './useDiagramFile';

type TQuestion = { canAdd: boolean; answer: (choice: TOpenChoice) => void };

/** Asks what to do with unsaved pages, as a promise the opening of a file can wait for. */
export default function useOpenChoice() {
  const [question, setQuestion] = useState<TQuestion | null>(null);

  const ask = useCallback(
    (canAdd: boolean) =>
      new Promise<TOpenChoice>((resolve) =>
        setQuestion({
          canAdd,
          answer: (choice) => {
            setQuestion(null);
            resolve(choice);
          },
        })
      ),
    []
  );

  return { question, ask };
}
