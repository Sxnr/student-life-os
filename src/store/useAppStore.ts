import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { nanoid } from "nanoid";
import type {
  Course,
  CourseColor,
  Task,
  TaskStatus,
  TaskPriority,
  TodoItem,
  Reminder,
  ReminderUrgency,
  CalendarEvent,
  TimetableSlot,
  GoalItem,
  TimeEntry,
  SubjectGrades,
  GradeItem,
  FlashDeck,
  FlashCard,
  Resource,
  ResourceType,
  StudyGroup,
  StudySession,
  RoadmapGoal,
  Milestone,
  PortfolioProfile,
  Skill,
  PortfolioProject,
  Education,
} from "../types";
import {
  DEFAULT_COURSES,
  DEFAULT_TASKS,
  DEFAULT_TODOS,
  DEFAULT_REMINDERS,
  DEFAULT_WHEEL_LABELS,
  DEFAULT_WHEEL_VALUES,
  DEFAULT_GOALS,
  DEFAULT_TIMETABLE,
  DEFAULT_EVENTS,
  DEFAULT_TIME_ENTRIES,
  DEFAULT_SUBJECT_GRADES,
} from "../data/defaults";
import type { AccentColor, BaseTheme } from "../types";

interface AppState {
  // ── Courses ──────────────────────────────────────────────────────
  courses: Course[];
  addCourse: (data: Omit<Course, "id">) => void;
  updateCourse: (id: string, data: Partial<Omit<Course, "id">>) => void;
  deleteCourse: (id: string) => void;

  // ── Tasks ────────────────────────────────────────────────────────
  tasks: Task[];
  addTask: (data: Omit<Task, "id">) => void;
  updateTask: (id: string, data: Partial<Omit<Task, "id">>) => void;
  deleteTask: (id: string) => void;
  setTaskStatus: (id: string, status: TaskStatus) => void;

  // ── Todos ────────────────────────────────────────────────────────
  todos: TodoItem[];
  addTodo: (text: string) => void;
  toggleTodo: (id: string) => void;
  deleteTodo: (id: string) => void;

  // ── Reminders ────────────────────────────────────────────────────
  reminders: Reminder[];
  addReminder: (data: Omit<Reminder, "id">) => void;
  deleteReminder: (id: string) => void;

  // ── Wheel of Life ────────────────────────────────────────────────
  wheelLabels: string[];
  wheelValues: number[];
  updateWheelValue: (index: number, value: number) => void;
  updateWheelLabel: (index: number, label: string) => void;

  // ── Goals ────────────────────────────────────────────────────────
  goals: GoalItem[];
  addGoal: (goal: GoalItem) => void;
  updateGoal: (id: string, progress: number) => void;
  updateGoalFull: (id: string, data: Partial<Omit<GoalItem, "id">>) => void;
  deleteGoal: (id: string) => void;

  // ── Timetable ────────────────────────────────────────────────────
  timetable: TimetableSlot[];
  updateSlot: (
    id: string,
    day: keyof Omit<TimetableSlot, "id" | "start" | "end">,
    value: string,
  ) => void;
  updateSlotTimes: (id: string, start: string, end: string) => void;
  addTimetableSlot: (slot: Omit<TimetableSlot, "id">) => void;
  deleteTimetableSlot: (id: string) => void;

  // ── Time Tracker ─────────────────────────────────────────────────────
  timeEntries: TimeEntry[];
  addTimeEntry: (entry: Omit<TimeEntry, "id">) => void;
  deleteTimeEntry: (id: string) => void;

  // ── Grade Tracker ─────────────────────────────────────────────────────
  subjectGrades: SubjectGrades[];
  initSubjectGrades: (subject: string) => void;
  deleteSubjectGrades: (id: string) => void;
  addGradeItem: (subjectId: string, item: Omit<GradeItem, "id">) => void;
  updateGradeItem: (
    subjectId: string,
    itemId: string,
    data: Partial<GradeItem>,
  ) => void;
  deleteGradeItem: (subjectId: string, itemId: string) => void;

  // ── Calendar Events ──────────────────────────────────────────────
  events: CalendarEvent[];
  addEvent: (data: Omit<CalendarEvent, "id">) => void;
  updateEvent: (id: string, data: Partial<Omit<CalendarEvent, "id">>) => void;
  deleteEvent: (id: string) => void;

  accentColor: AccentColor;
  baseTheme: BaseTheme;
  setAccentColor: (c: AccentColor) => void;
  setBaseTheme: (t: BaseTheme) => void;

  // ── Flashcards ────────────────────────────────────────────────────────
  flashDecks: FlashDeck[];
  addFlashDeck: (deck: Omit<FlashDeck, "id" | "cards">) => void;
  deleteFlashDeck: (id: string) => void;
  addFlashCard: (deckId: string, card: Omit<FlashCard, "id" | "known">) => void;
  deleteFlashCard: (deckId: string, cardId: string) => void;
  toggleKnown: (deckId: string, cardId: string) => void;
  resetDeck: (deckId: string) => void;
  setCardKnown: (deckId: string, cardId: string, known: boolean) => void;

  // ── Recursos ─────────────────────────────────────────────────────────
  resources: Resource[];
  addResource: (r: Omit<Resource, "id" | "addedAt">) => void;
  deleteResource: (id: string) => void;
  toggleStarred: (id: string) => void;
  updateResource: (id: string, data: Partial<Resource>) => void;

  // ── Study Groups ──────────────────────────────────────────────────────
  studyGroups: StudyGroup[];
  addStudyGroup: (g: Omit<StudyGroup, "id" | "sessions">) => void;
  deleteStudyGroup: (id: string) => void;
  addStudySession: (groupId: string, s: Omit<StudySession, "id">) => void;
  updateStudyGroup: (id: string, data: Partial<StudyGroup>) => void;

  // ── Roadmap ───────────────────────────────────────────────────────────
  roadmapGoals: RoadmapGoal[];
  addRoadmapGoal: (g: Omit<RoadmapGoal, "id" | "milestones">) => void;
  deleteRoadmapGoal: (id: string) => void;
  addMilestone: (goalId: string, m: Omit<Milestone, "id">) => void;
  updateMilestone: (
    goalId: string,
    milestoneId: string,
    data: Partial<Milestone>,
  ) => void;
  deleteMilestone: (goalId: string, milestoneId: string) => void;

  // ── Portfolio ─────────────────────────────────────────────────────────
  portfolio: PortfolioProfile;
  updatePortfolio: (data: Partial<PortfolioProfile>) => void;
  skills: Skill[];
  addSkill: (s: Omit<Skill, "id">) => void;
  deleteSkill: (id: string) => void;
  updateSkill: (id: string, data: Partial<Skill>) => void;
  portfolioProjects: PortfolioProject[];
  addPortfolioProject: (p: Omit<PortfolioProject, "id">) => void;
  deletePortfolioProject: (id: string) => void;
  updatePortfolioProject: (id: string, data: Partial<PortfolioProject>) => void;
  education: Education[];
  addEducation: (e: Omit<Education, "id">) => void;
  deleteEducation: (id: string) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      // ── Courses ────────────────────────────────────────────────
      courses: DEFAULT_COURSES,
      addCourse: (data) =>
        set((s) => ({ courses: [...s.courses, { ...data, id: nanoid() }] })),
      updateCourse: (id, data) =>
        set((s) => ({
          courses: s.courses.map((c) => (c.id === id ? { ...c, ...data } : c)),
        })),
      deleteCourse: (id) =>
        set((s) => ({ courses: s.courses.filter((c) => c.id !== id) })),

      // ── Tasks ──────────────────────────────────────────────────
      tasks: DEFAULT_TASKS,
      addTask: (data) =>
        set((s) => ({ tasks: [...s.tasks, { ...data, id: nanoid() }] })),
      updateTask: (id, data) =>
        set((s) => ({
          tasks: s.tasks.map((t) => (t.id === id ? { ...t, ...data } : t)),
        })),
      deleteTask: (id) =>
        set((s) => ({ tasks: s.tasks.filter((t) => t.id !== id) })),
      setTaskStatus: (id, status) =>
        set((s) => ({
          tasks: s.tasks.map((t) => (t.id === id ? { ...t, status } : t)),
        })),

      // ── Todos ──────────────────────────────────────────────────
      todos: DEFAULT_TODOS,
      addTodo: (text) =>
        set((s) => ({
          todos: [...s.todos, { id: nanoid(), text, done: false }],
        })),
      toggleTodo: (id) =>
        set((s) => ({
          todos: s.todos.map((t) =>
            t.id === id ? { ...t, done: !t.done } : t,
          ),
        })),
      deleteTodo: (id) =>
        set((s) => ({ todos: s.todos.filter((t) => t.id !== id) })),

      // ── Reminders ──────────────────────────────────────────────
      reminders: DEFAULT_REMINDERS,
      addReminder: (data) =>
        set((s) => ({
          reminders: [...s.reminders, { ...data, id: nanoid() }],
        })),
      deleteReminder: (id) =>
        set((s) => ({ reminders: s.reminders.filter((r) => r.id !== id) })),

      // ── Wheel ──────────────────────────────────────────────────
      wheelLabels: DEFAULT_WHEEL_LABELS,
      wheelValues: DEFAULT_WHEEL_VALUES,
      updateWheelValue: (index, value) =>
        set((s) => {
          const next = [...s.wheelValues];
          next[index] = value;
          return { wheelValues: next };
        }),

      updateWheelLabel: (index, label) =>
        set((s) => {
          const next = [...s.wheelLabels];
          next[index] = label;
          return { wheelLabels: next };
        }),

      // ── Goals ──────────────────────────────────────────────────
      goals: DEFAULT_GOALS,
      addGoal: (goal) => set((s) => ({ goals: [...s.goals, goal] })),
      updateGoal: (id, progress) =>
        set((s) => ({
          goals: s.goals.map((g) => (g.id === id ? { ...g, progress } : g)),
        })),
      updateGoalFull: (id, data) =>
        set((s) => ({
          goals: s.goals.map((g) => (g.id === id ? { ...g, ...data } : g)),
        })),
      deleteGoal: (id) =>
        set((s) => ({ goals: s.goals.filter((g) => g.id !== id) })),

      // ── Timetable ──────────────────────────────────────────────
      timetable: DEFAULT_TIMETABLE,
      updateSlot: (id, day, value) =>
        set((s) => ({
          timetable: s.timetable.map((row) =>
            row.id === id ? { ...row, [day]: value } : row,
          ),
        })),
      updateSlotTimes: (id, start, end) =>
        set((s) => ({
          timetable: s.timetable
            .map((row) => (row.id === id ? { ...row, start, end } : row))
            .sort((a, b) => a.start.localeCompare(b.start)),
        })),
      addTimetableSlot: (slot) =>
        set((s) => ({
          timetable: [...s.timetable, { ...slot, id: nanoid() }].sort((a, b) =>
            a.start.localeCompare(b.start),
          ),
        })),
      deleteTimetableSlot: (id) =>
        set((s) => ({ timetable: s.timetable.filter((r) => r.id !== id) })),

      // Time Tracker
      timeEntries: DEFAULT_TIME_ENTRIES,
      addTimeEntry: (entry) =>
        set((s) => ({
          timeEntries: [{ ...entry, id: nanoid() }, ...s.timeEntries],
        })),
      deleteTimeEntry: (id) =>
        set((s) => ({ timeEntries: s.timeEntries.filter((e) => e.id !== id) })),

      // Grade Tracker
      subjectGrades: DEFAULT_SUBJECT_GRADES,
      initSubjectGrades: (subject) =>
        set((s) => {
          if (s.subjectGrades.find((sg) => sg.subject === subject)) return s;
          return {
            subjectGrades: [
              ...s.subjectGrades,
              {
                id: nanoid(),
                subject,
                items: [],
                passingGrade: 4.0,
                maxGrade: 7.0,
              },
            ],
          };
        }),
      deleteSubjectGrades: (id) =>
        set((s) => ({
          subjectGrades: s.subjectGrades.filter((sg) => sg.id !== id),
        })),
      addGradeItem: (subjectId, item) =>
        set((s) => ({
          subjectGrades: s.subjectGrades.map((sg) =>
            sg.id === subjectId
              ? { ...sg, items: [...sg.items, { ...item, id: nanoid() }] }
              : sg,
          ),
        })),
      updateGradeItem: (subjectId, itemId, data) =>
        set((s) => ({
          subjectGrades: s.subjectGrades.map((sg) =>
            sg.id === subjectId
              ? {
                  ...sg,
                  items: sg.items.map((gi) =>
                    gi.id === itemId ? { ...gi, ...data } : gi,
                  ),
                }
              : sg,
          ),
        })),
      deleteGradeItem: (subjectId, itemId) =>
        set((s) => ({
          subjectGrades: s.subjectGrades.map((sg) =>
            sg.id === subjectId
              ? { ...sg, items: sg.items.filter((gi) => gi.id !== itemId) }
              : sg,
          ),
        })),

      // ── Calendar Events ────────────────────────────────────────
      events: DEFAULT_EVENTS,
      addEvent: (data) =>
        set((s) => ({ events: [...s.events, { ...data, id: nanoid() }] })),
      updateEvent: (id, data) =>
        set((s) => ({
          events: s.events.map((e) => (e.id === id ? { ...e, ...data } : e)),
        })),
      deleteEvent: (id) =>
        set((s) => ({ events: s.events.filter((e) => e.id !== id) })),

      accentColor: "lime" as AccentColor,
      baseTheme: "dark" as BaseTheme,
      setAccentColor: (c) => set({ accentColor: c }),
      setBaseTheme: (t) => set({ baseTheme: t }),

      // ── Flashcards ────────────────────────────────────────────────────────
      flashDecks: [],
      addFlashDeck: (deck) =>
        set((s) => ({
          flashDecks: [...s.flashDecks, { ...deck, id: nanoid(), cards: [] }],
        })),
      deleteFlashDeck: (id) =>
        set((s) => ({ flashDecks: s.flashDecks.filter((d) => d.id !== id) })),
      addFlashCard: (deckId, card) =>
        set((s) => ({
          flashDecks: s.flashDecks.map((d) =>
            d.id === deckId
              ? {
                  ...d,
                  cards: [...d.cards, { ...card, id: nanoid(), known: false }],
                }
              : d,
          ),
        })),
      deleteFlashCard: (deckId, cardId) =>
        set((s) => ({
          flashDecks: s.flashDecks.map((d) =>
            d.id === deckId
              ? { ...d, cards: d.cards.filter((c) => c.id !== cardId) }
              : d,
          ),
        })),
      toggleKnown: (deckId, cardId) =>
        set((s) => ({
          flashDecks: s.flashDecks.map((d) =>
            d.id === deckId
              ? {
                  ...d,
                  cards: d.cards.map((c) =>
                    c.id === cardId ? { ...c, known: !c.known } : c,
                  ),
                }
              : d,
          ),
        })),
      resetDeck: (deckId) =>
        set((s) => ({
          flashDecks: s.flashDecks.map((d) =>
            d.id === deckId
              ? { ...d, cards: d.cards.map((c) => ({ ...c, known: false })) }
              : d,
          ),
        })),
      setCardKnown: (deckId, cardId, known) =>
        set((s) => ({
          flashDecks: s.flashDecks.map((d) =>
            d.id === deckId
              ? {
                  ...d,
                  cards: d.cards.map((c) =>
                    c.id === cardId ? { ...c, known } : c,
                  ),
                }
              : d,
          ),
        })),

      // ── Recursos ─────────────────────────────────────────────────────────
      resources: [],
      addResource: (r) =>
        set((s) => ({
          resources: [
            {
              ...r,
              id: nanoid(),
              addedAt: new Date().toISOString().split("T")[0],
            },
            ...s.resources,
          ],
        })),
      deleteResource: (id) =>
        set((s) => ({ resources: s.resources.filter((r) => r.id !== id) })),
      toggleStarred: (id) =>
        set((s) => ({
          resources: s.resources.map((r) =>
            r.id === id ? { ...r, starred: !r.starred } : r,
          ),
        })),
      updateResource: (id, data) =>
        set((s) => ({
          resources: s.resources.map((r) =>
            r.id === id ? { ...r, ...data } : r,
          ),
        })),

      // ── Roadmap ───────────────────────────────────────────────────────────
      roadmapGoals: [],
      addRoadmapGoal: (g) =>
        set((s) => ({
          roadmapGoals: [
            ...s.roadmapGoals,
            { ...g, id: nanoid(), milestones: [] },
          ],
        })),
      deleteRoadmapGoal: (id) =>
        set((s) => ({
          roadmapGoals: s.roadmapGoals.filter((g) => g.id !== id),
        })),
      addMilestone: (goalId, m) =>
        set((s) => ({
          roadmapGoals: s.roadmapGoals.map((g) =>
            g.id === goalId
              ? { ...g, milestones: [...g.milestones, { ...m, id: nanoid() }] }
              : g,
          ),
        })),
      updateMilestone: (goalId, milestoneId, data) =>
        set((s) => ({
          roadmapGoals: s.roadmapGoals.map((g) =>
            g.id === goalId
              ? {
                  ...g,
                  milestones: g.milestones.map((m) =>
                    m.id === milestoneId ? { ...m, ...data } : m,
                  ),
                }
              : g,
          ),
        })),
      deleteMilestone: (goalId, milestoneId) =>
        set((s) => ({
          roadmapGoals: s.roadmapGoals.map((g) =>
            g.id === goalId
              ? {
                  ...g,
                  milestones: g.milestones.filter((m) => m.id !== milestoneId),
                }
              : g,
          ),
        })),

      // ── Portfolio ─────────────────────────────────────────────────────
      portfolio: {
        name: "",
        title: "",
        bio: "",
        location: "",
        email: "",
        github: "",
        linkedin: "",
        photoUrl: "",
      },
      updatePortfolio: (data) =>
        set((s) => ({ portfolio: { ...s.portfolio, ...data } })),

      skills: [],
      addSkill: (s_) =>
        set((s) => ({ skills: [...s.skills, { ...s_, id: nanoid() }] })),
      deleteSkill: (id) =>
        set((s) => ({ skills: s.skills.filter((sk) => sk.id !== id) })),
      updateSkill: (id, data) =>
        set((s) => ({
          skills: s.skills.map((sk) =>
            sk.id === id ? { ...sk, ...data } : sk,
          ),
        })),

      portfolioProjects: [],
      addPortfolioProject: (p) =>
        set((s) => ({
          portfolioProjects: [...s.portfolioProjects, { ...p, id: nanoid() }],
        })),
      deletePortfolioProject: (id) =>
        set((s) => ({
          portfolioProjects: s.portfolioProjects.filter((p) => p.id !== id),
        })),
      updatePortfolioProject: (id, data) =>
        set((s) => ({
          portfolioProjects: s.portfolioProjects.map((p) =>
            p.id === id ? { ...p, ...data } : p,
          ),
        })),

      education: [],
      addEducation: (e) =>
        set((s) => ({ education: [...s.education, { ...e, id: nanoid() }] })),
      deleteEducation: (id) =>
        set((s) => ({ education: s.education.filter((e) => e.id !== id) })),

      // ── Study Groups ──────────────────────────────────────────────────────
      studyGroups: [],
      addStudyGroup: (g) =>
        set((s) => ({
          studyGroups: [...s.studyGroups, { ...g, id: nanoid(), sessions: [] }],
        })),
      deleteStudyGroup: (id) =>
        set((s) => ({ studyGroups: s.studyGroups.filter((g) => g.id !== id) })),
      addStudySession: (groupId, s_) =>
        set((s) => ({
          studyGroups: s.studyGroups.map((g) =>
            g.id === groupId
              ? { ...g, sessions: [...g.sessions, { ...s_, id: nanoid() }] }
              : g,
          ),
        })),
      updateStudyGroup: (id, data) =>
        set((s) => ({
          studyGroups: s.studyGroups.map((g) =>
            g.id === id ? { ...g, ...data } : g,
          ),
        })),
    }),
    {
      name: "student-life-os",
      storage: createJSONStorage(() => localStorage),
    },
  ),
);
