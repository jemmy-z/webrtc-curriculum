export interface VideoItem {
  id: string;
  title?: string;
  caption: string;
}

export interface QuizItem {
  q: string;
  choices: string[];
  answer: number;
  explain: string;
}

export interface SourceLink {
  label: string;
  href: string;
}

export interface ModuleContent {
  id: string;
  title: string;
  lede: string;
  diagramSvg: string;
  body: string[];
  takeaways: string[];
  quiz: QuizItem[];
  sources: SourceLink[];
  videos: VideoItem[];
  playground?: { href: string; label: string };
  callout?: string;
}
