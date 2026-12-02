export const CATEGORY_SLUGS = [
  "history",
  "geography",
  "science",
  "music",
  "general",
  "art",
] as const;

export type CategorySlug = (typeof CATEGORY_SLUGS)[number];

export type Question = {
  id: number;
  question: string;
  options: [string, string, string, string];
  correctIndex: number;
  category: CategorySlug;
};

export type GameState = {
  status: "loading" | "ready" | "error" | "finished";
  questions: Question[];
  index: number;
  score: number;
  selected: number | null;
  timedOut: boolean;
  timeLeft: number;
  error: "load" | "not-enough" | null;
};

export type GameAction =
  | { type: "LOAD_SUCCESS"; questions: Question[] }
  | { type: "LOAD_FAILURE"; error: "load" | "not-enough" }
  | { type: "ANSWER"; optionIndex: number }
  | { type: "TIMEOUT" }
  | { type: "NEXT" }
  | { type: "TICK" };

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: { id: string; username: string; created_at: string };
        Insert: { id: string; username: string; created_at?: string };
        Update: { id?: string; username?: string; created_at?: string };
        Relationships: [];
      };
      scores: {
        Row: {
          id: number;
          user_id: string;
          category: CategorySlug;
          score: number;
          total: number;
          played_at: string;
        };
        Insert: {
          id?: number;
          user_id: string;
          category: CategorySlug;
          score: number;
          total?: number;
          played_at?: string;
        };
        Update: {
          id?: number;
          user_id?: string;
          category?: CategorySlug;
          score?: number;
          total?: number;
          played_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "scores_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
