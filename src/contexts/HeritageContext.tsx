import React, { createContext, useCallback, useContext, useMemo, useState } from "react";
import { stories as baseStories } from "../data/stories";
import { InvestmentInquiry, Story, UserProgress } from "../types";

interface HeritageContextValue {
  allStories: Story[];
  customStories: Story[];
  progress: UserProgress[];
  inquiries: InvestmentInquiry[];
  visitedCount: number;
  completedCount: number;
  markVisited: (storyId: string) => void;
  markCompleted: (storyId: string) => void;
  isVisited: (storyId: string) => boolean;
  isCompleted: (storyId: string) => boolean;
  addCommunityStory: (story: Omit<Story, "id" | "accessionCode" | "coverPalette" | "isCommunitySubmitted">) => Story;
  addInquiry: (inquiry: Omit<InvestmentInquiry, "id" | "createdAt">) => InvestmentInquiry;
}

const PROGRESS_KEY = "huella-andante-progress";
const CUSTOM_STORIES_KEY = "huella-andante-custom-stories";
const INQUIRIES_KEY = "huella-andante-inquiries";

const HeritageContext = createContext<HeritageContextValue | null>(null);

function loadJson<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function HeritageProvider({ children }: { children: React.ReactNode }) {
  const [progress, setProgress] = useState<UserProgress[]>(() =>
    loadJson<UserProgress[]>(PROGRESS_KEY, [])
  );
  const [customStories, setCustomStories] = useState<Story[]>(() =>
    loadJson<Story[]>(CUSTOM_STORIES_KEY, [])
  );
  const [inquiries, setInquiries] = useState<InvestmentInquiry[]>(() =>
    loadJson<InvestmentInquiry[]>(INQUIRIES_KEY, [])
  );

  const allStories = useMemo(() => [...baseStories, ...customStories], [customStories]);

  const markVisited = useCallback((storyId: string) => {
    setProgress((prev) => {
      const existing = prev.find((p) => p.storyId === storyId);
      if (existing?.visited) return prev;
      const next = existing
        ? prev.map((p) => (p.storyId === storyId ? { ...p, visited: true } : p))
        : [...prev, { storyId, visited: true, completed: false }];
      window.localStorage.setItem(PROGRESS_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const markCompleted = useCallback((storyId: string) => {
    setProgress((prev) => {
      const existing = prev.find((p) => p.storyId === storyId);
      const next = existing
        ? prev.map((p) => (p.storyId === storyId ? { ...p, visited: true, completed: true } : p))
        : [...prev, { storyId, visited: true, completed: true }];
      window.localStorage.setItem(PROGRESS_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const isVisited = useCallback(
    (storyId: string) => progress.some((p) => p.storyId === storyId && p.visited),
    [progress]
  );

  const isCompleted = useCallback(
    (storyId: string) => progress.some((p) => p.storyId === storyId && p.completed),
    [progress]
  );

  const addCommunityStory = useCallback(
    (input: Omit<Story, "id" | "accessionCode" | "coverPalette" | "isCommunitySubmitted">) => {
      const nextNum = baseStories.length + customStories.length + 1;
      const newStory: Story = {
        ...input,
        id: `com-${Date.now()}`,
        accessionCode: `HUE-COM-${String(nextNum).padStart(2, "0")}`,
        coverPalette: { bg: "#1E3C86", accent: "#0071FF", ink: "#F7F9FC" },
        isCommunitySubmitted: true,
      };
      setCustomStories((prev) => {
        const next = [newStory, ...prev];
        window.localStorage.setItem(CUSTOM_STORIES_KEY, JSON.stringify(next));
        return next;
      });
      return newStory;
    },
    [customStories.length]
  );

  const addInquiry = useCallback((input: Omit<InvestmentInquiry, "id" | "createdAt">) => {
    const newInquiry: InvestmentInquiry = {
      ...input,
      id: `inq-${Date.now()}`,
      createdAt: new Date().toLocaleDateString("es-CL"),
    };
    setInquiries((prev) => {
      const next = [newInquiry, ...prev];
      window.localStorage.setItem(INQUIRIES_KEY, JSON.stringify(next));
      return next;
    });
    return newInquiry;
  }, []);

  const visitedCount = useMemo(() => progress.filter((p) => p.visited).length, [progress]);
  const completedCount = useMemo(() => progress.filter((p) => p.completed).length, [progress]);

  const value = useMemo(
    () => ({
      allStories,
      customStories,
      progress,
      inquiries,
      visitedCount,
      completedCount,
      markVisited,
      markCompleted,
      isVisited,
      isCompleted,
      addCommunityStory,
      addInquiry,
    }),
    [
      allStories,
      customStories,
      progress,
      inquiries,
      visitedCount,
      completedCount,
      markVisited,
      markCompleted,
      isVisited,
      isCompleted,
      addCommunityStory,
      addInquiry,
    ]
  );

  return <HeritageContext.Provider value={value}>{children}</HeritageContext.Provider>;
}

export function useHeritage() {
  const ctx = useContext(HeritageContext);
  if (!ctx) throw new Error("useHeritage must be used within HeritageProvider");
  return ctx;
}
