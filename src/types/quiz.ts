export type CognitiveDomain = 'numerical' | 'verbal' | 'logical' | 'spatial' | 'problem';

export type DifficultyTier = 1 | 2 | 3 | 4 | 5;

export type VisualPuzzleType =
  | 'polygon_sides'
  | 'arrow_rotate_90'
  | 'dot_grid_shift'
  | 'shading_alternation'
  | 'matrix_shape_count'
  | 'cube_faces_net'
  | 'matrix_xor_lines'
  | 'nested_rotation'
  | 'matrix_latin_square'
  | 'cube_painted_cut';

export interface Question {
  id: number;
  tier: DifficultyTier;
  domain: CognitiveDomain;
  timeLimitSec: number;
  prompt: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
  visualType?: VisualPuzzleType;
}

export interface QuestionAttempt {
  questionId: number;
  selectedIndex: number | null;
  isCorrect: boolean;
  timedOut: boolean;
  skipped: boolean;
  timeTakenSec: number;
  timeLimitSec: number;
}

export interface TierBreakdown {
  tier: DifficultyTier;
  label: string;
  weightPerQuestion: number;
  totalQuestions: number;
  correctCount: number;
  earnedMentalYears: number;
}

export interface DomainBreakdown {
  domain: CognitiveDomain;
  label: string;
  totalQuestions: number;
  correctCount: number;
  accuracyPercent: number;
  avgTimeSec: number;
}

export interface IqClassification {
  label: string;
  rangeLabel: string;
  summary: string;
  tone: 'emerald' | 'blue' | 'slate' | 'amber';
}

export interface AssessmentResult {
  id: string;
  completedAt: string;
  participantName: string;
  chronologicalAge: number;
  mentalAge: number;
  iqScore: number;
  totalCorrect: number;
  totalQuestions: number;
  totalTimedOut: number;
  totalSkipped: number;
  totalTimeSec: number;
  avgTimeSec: number;
  fastestTimeSec: number;
  tierBreakdowns: TierBreakdown[];
  domainBreakdowns: DomainBreakdown[];
  classification: IqClassification;
  attempts: QuestionAttempt[];
  questionsUsed?: Question[];
}
