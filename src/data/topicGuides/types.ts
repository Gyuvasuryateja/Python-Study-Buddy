export interface TopicCodeExample {
  title: string;
  code: string;
  output: string;
  walkthrough: string;
}

export interface TopicExampleQuestion {
  question: string;
  code?: string;
  answer: string;
  explanation: string;
}

export interface TopicDeepDive {
  summary: string;
  explanation: string[];
  keyRules: string[];
  examples: TopicCodeExample[];
  exampleQuestions: TopicExampleQuestion[];
}
