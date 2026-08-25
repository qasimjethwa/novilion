export type TriageQuestion = {
  role: 'assistant' | 'user';
  text: string;
};

export const starterQuestions: TriageQuestion[] = [
  { role: 'assistant', text: 'Hi, I’m the Novilion triage assistant. What brings you in today?' },
  { role: 'assistant', text: 'Are you having any difficulty breathing or chest pain?' },
  { role: 'assistant', text: 'How severe is your pain, on a scale from 1 to 10?' },
];
