import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { nanoid } from "nanoid";
import { supabase } from "../lib/supabase";
import { syncDB } from "../lib/sync";
import type {
  Course,
  Task,
  TaskStatus,
  TodoItem,
  Reminder,
  CalendarEvent,
  TimetableSlot,
  GoalItem,
  TimeEntry,
  SubjectGrades,
  GradeItem,
  FlashDeck,
  FlashCard,
  Resource,
  StudyGroup,
  StudySession,
  RoadmapGoal,
  Milestone,
  PortfolioProfile,
  Skill,
  PortfolioProject,
  Education,
  Habit,
  WorkoutSession,
  SleepEntry,
  Transaction,
  DiaryEntry,
  GratitudeEntry,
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

// Fila cruda de Supabase. No hay tipos generados del esquema todavía
// (`supabase gen types typescript`), así que los mappers fromDB/toDB son
// el único lugar donde se acepta una forma suelta.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type DBRow = Record<string, any>;

// ─── Mappers DB → Store ──────────────────────────────────────────────────────
const fromDB = {
  course: (r: DBRow): Course => ({
    id: r.id,
    name: r.name,
    code: r.code,
    color: r.color,
    progress: r.progress,
    thumb: r.thumb,
    pendingTasks: r.pending_tasks,
  }),
  task: (r: DBRow): Task => ({
    id: r.id,
    name: r.name,
    subject: r.subject,
    due: r.due,
    status: r.status,
    priority: r.priority,
  }),
  reminder: (r: DBRow): Reminder => ({
    id: r.id,
    title: r.title,
    date: r.date,
    urgency: r.urgency,
  }),
  slot: (r: DBRow): TimetableSlot => ({
    id: r.id,
    start: r.start,
    end: r.end,
    Mon: r.mon,
    Tue: r.tue,
    Wed: r.wed,
    Thu: r.thu,
    Fri: r.fri,
    Sat: r.sat,
  }),
  deck: (r: DBRow, cards: DBRow[]): FlashDeck => ({
    id: r.id,
    name: r.name,
    subject: r.subject,
    color: r.color,
    cards: cards.filter((c) => c.deck_id === r.id).map(fromDB.card),
  }),
  card: (r: DBRow): FlashCard => ({
    id: r.id,
    front: r.front,
    back: r.back,
    known: r.known,
  }),
  goal: (r: DBRow, ms: DBRow[]): RoadmapGoal => ({
    id: r.id,
    title: r.title,
    category: r.category ?? "academic",
    color: r.color,
    milestones: ms.filter((m) => m.goal_id === r.id).map(fromDB.milestone),
  }),
  milestone: (r: DBRow): Milestone => ({
    id: r.id,
    title: r.title,
    description: r.description ?? "",
    category: r.category ?? "academic",
    status: r.status ?? "todo",
    dueDate: r.due_date ?? "",
    order: r.order ?? 0,
  }),
  profile: (r: DBRow): PortfolioProfile => ({
    name: r.name,
    title: r.title,
    bio: r.bio,
    location: r.location,
    email: r.email,
    github: r.github,
    linkedin: r.linkedin,
    photoUrl: r.photo_url,
  }),
  skill: (r: DBRow): Skill => ({
    id: r.id,
    name: r.name,
    level: r.level,
    category: r.category,
  }),
  project: (r: DBRow): PortfolioProject => ({
    id: r.id,
    name: r.name,
    description: r.description,
    techStack: r.tech_stack,
    githubUrl: r.github_url,
    demoUrl: r.demo_url,
    featured: r.featured,
    status: r.status,
    year: r.year,
  }),
  edu: (r: DBRow): Education => ({
    id: r.id,
    institution: r.institution,
    degree: r.degree,
    field: r.field,
    startYear: r.start_year,
    endYear: r.end_year,
    current: r.current,
  }),
  group: (r: DBRow): StudyGroup => ({
    id: r.id,
    name: r.name,
    subject: r.subject,
    description: r.description ?? "",
    members: r.members,
    nextSession: r.next_session,
    color: r.color,
    sessions: [],
  }),
  habit: (r: DBRow): Habit => ({
    id: r.id,
    name: r.name,
    icon: r.icon,
    color: r.color,
    frequency: r.frequency,
    completedDates: r.completed_dates ?? [],
  }),
  workout: (r: DBRow): WorkoutSession => ({
    id: r.id,
    date: r.date,
    type: r.type,
    duration: r.duration,
    exercises: r.exercises ?? [],
    notes: r.notes ?? "",
  }),
  sleep: (r: DBRow): SleepEntry => ({
    id: r.id,
    date: r.date,
    bedtime: r.bedtime,
    wakeTime: r.wake_time,
    quality: r.quality,
    notes: r.notes ?? "",
  }),
  transaction: (r: DBRow): Transaction => ({
    id: r.id,
    date: r.date,
    type: r.type,
    category: r.category,
    amount: r.amount,
    description: r.description ?? "",
  }),
  diary: (r: DBRow): DiaryEntry => ({
    id: r.id,
    date: r.date,
    title: r.title,
    content: r.content ?? "",
    mood: r.mood,
    tags: r.tags ?? [],
  }),
  gratitude: (r: DBRow): GratitudeEntry => ({
    id: r.id,
    date: r.date,
    items: r.items ?? [],
    reflection: r.reflection ?? "",
  }),
};

// ─── Mappers Store → DB ──────────────────────────────────────────────────────
const toDB = {
  course: (d: Partial<Course>) => {
    const r: DBRow = { ...d };
    if ("pendingTasks" in r) {
      r.pending_tasks = r.pendingTasks;
      delete r.pendingTasks;
    }
    return r;
  },
  project: (d: Partial<PortfolioProject>) => {
    const r: DBRow = { ...d };
    if ("techStack" in r) {
      r.tech_stack = r.techStack;
      delete r.techStack;
    }
    if ("githubUrl" in r) {
      r.github_url = r.githubUrl;
      delete r.githubUrl;
    }
    if ("demoUrl" in r) {
      r.demo_url = r.demoUrl;
      delete r.demoUrl;
    }
    return r;
  },
  edu: (d: Partial<Education>) => {
    const r: DBRow = { ...d };
    if ("startYear" in r) {
      r.start_year = r.startYear;
      delete r.startYear;
    }
    if ("endYear" in r) {
      r.end_year = r.endYear;
      delete r.endYear;
    }
    return r;
  },
  group: (d: Partial<StudyGroup>) => {
    const r: DBRow = { ...d };
    if ("nextSession" in r) {
      r.next_session = r.nextSession;
      delete r.nextSession;
    }
    delete r.sessions;
    return r;
  },
  profile: (d: Partial<PortfolioProfile>) => {
    const r: DBRow = { ...d };
    if ("photoUrl" in r) {
      r.photo_url = r.photoUrl;
      delete r.photoUrl;
    }
    return r;
  },
  milestone: (d: Partial<Milestone>) => {
    const r: DBRow = { ...d };
    if ("dueDate" in r) {
      r.due_date = r.dueDate;
      delete r.dueDate;
    }
    return r;
  },
  slot: (d: Partial<TimetableSlot>) => ({
    ...(d.start !== undefined && { start: d.start }),
    ...(d.end !== undefined && { end: d.end }),
    ...(d.Mon !== undefined && { mon: d.Mon }),
    ...(d.Tue !== undefined && { tue: d.Tue }),
    ...(d.Wed !== undefined && { wed: d.Wed }),
    ...(d.Thu !== undefined && { thu: d.Thu }),
    ...(d.Fri !== undefined && { fri: d.Fri }),
    ...(d.Sat !== undefined && { sat: d.Sat }),
  }),
};

// ─── Interface ───────────────────────────────────────────────────────────────
interface AppState {
  // Auth
  userId: string | null;
  setUserId: (id: string | null) => void;
  initFromDB: () => Promise<void>;

  // Courses
  courses: Course[];
  addCourse: (data: Omit<Course, "id">) => void;
  updateCourse: (id: string, data: Partial<Omit<Course, "id">>) => void;
  deleteCourse: (id: string) => void;

  // Tasks
  tasks: Task[];
  addTask: (data: Omit<Task, "id">) => void;
  updateTask: (id: string, data: Partial<Omit<Task, "id">>) => void;
  deleteTask: (id: string) => void;
  setTaskStatus: (id: string, status: TaskStatus) => void;

  // Todos (local)
  todos: TodoItem[];
  addTodo: (text: string) => void;
  toggleTodo: (id: string) => void;
  deleteTodo: (id: string) => void;

  // Reminders
  reminders: Reminder[];
  addReminder: (data: Omit<Reminder, "id">) => void;
  deleteReminder: (id: string) => void;

  // Wheel of Life (local)
  wheelLabels: string[];
  wheelValues: number[];
  updateWheelValue: (index: number, value: number) => void;
  updateWheelLabel: (index: number, label: string) => void;

  // Goals (local)
  goals: GoalItem[];
  addGoal: (goal: GoalItem) => void;
  updateGoal: (id: string, progress: number) => void;
  updateGoalFull: (id: string, data: Partial<Omit<GoalItem, "id">>) => void;
  deleteGoal: (id: string) => void;

  // Timetable
  timetable: TimetableSlot[];
  updateSlot: (
    id: string,
    day: keyof Omit<TimetableSlot, "id" | "start" | "end">,
    value: string,
  ) => void;
  updateSlotTimes: (id: string, start: string, end: string) => void;
  addTimetableSlot: (slot: Omit<TimetableSlot, "id">) => void;
  deleteTimetableSlot: (id: string) => void;

  // Time Tracker (local)
  timeEntries: TimeEntry[];
  addTimeEntry: (entry: Omit<TimeEntry, "id">) => void;
  deleteTimeEntry: (id: string) => void;

  // Grade Tracker (local)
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

  // Calendar Events (local)
  events: CalendarEvent[];
  addEvent: (data: Omit<CalendarEvent, "id">) => void;
  updateEvent: (id: string, data: Partial<Omit<CalendarEvent, "id">>) => void;
  deleteEvent: (id: string) => void;

  // Theme (local)
  accentColor: AccentColor;
  baseTheme: BaseTheme;
  setAccentColor: (c: AccentColor) => void;
  setBaseTheme: (t: BaseTheme) => void;

  // Flashcards
  flashDecks: FlashDeck[];
  addFlashDeck: (deck: Omit<FlashDeck, "id" | "cards">) => void;
  deleteFlashDeck: (id: string) => void;
  addFlashCard: (deckId: string, card: Omit<FlashCard, "id" | "known">) => void;
  deleteFlashCard: (deckId: string, cardId: string) => void;
  editFlashCard: (
    deckId: string,
    cardId: string,
    data: { front: string; back: string },
  ) => void;
  toggleKnown: (deckId: string, cardId: string) => void;
  resetDeck: (deckId: string) => void;
  setCardKnown: (deckId: string, cardId: string, known: boolean) => void;

  // Resources (local)
  resources: Resource[];
  addResource: (r: Omit<Resource, "id" | "addedAt">) => void;
  deleteResource: (id: string) => void;
  toggleStarred: (id: string) => void;
  updateResource: (id: string, data: Partial<Resource>) => void;

  // Study Groups
  studyGroups: StudyGroup[];
  addStudyGroup: (g: Omit<StudyGroup, "id" | "sessions">) => void;
  deleteStudyGroup: (id: string) => void;
  addStudySession: (groupId: string, s: Omit<StudySession, "id">) => void;
  updateStudyGroup: (id: string, data: Partial<StudyGroup>) => void;

  // Roadmap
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

  // Portfolio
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

  // ── Personal Life ────────────────────────────────────────────────────────
  habits: Habit[];
  workouts: WorkoutSession[];
  sleepEntries: SleepEntry[];
  transactions: Transaction[];
  diaryEntries: DiaryEntry[];
  gratitudeEntries: GratitudeEntry[];

  addHabit: (h: Omit<Habit, "id">) => void;
  toggleHabit: (id: string, date: string) => void;
  deleteHabit: (id: string) => void;
  addWorkout: (w: Omit<WorkoutSession, "id">) => void;
  deleteWorkout: (id: string) => void;
  addSleepEntry: (e: Omit<SleepEntry, "id">) => void;
  deleteSleepEntry: (id: string) => void;
  addTransaction: (t: Omit<Transaction, "id">) => void;
  deleteTransaction: (id: string) => void;
  addDiaryEntry: (e: Omit<DiaryEntry, "id">) => void;
  deleteDiaryEntry: (id: string) => void;
  addGratitudeEntry: (e: Omit<GratitudeEntry, "id">) => void;
  deleteGratitudeEntry: (id: string) => void;
}

// ─── Store ───────────────────────────────────────────────────────────────────
export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      // ── Auth ────────────────────────────────────────────────────────────────
      userId: null,
      setUserId: (id) => set({ userId: id }),

      initFromDB: async () => {
        const uid = get().userId;
        if (!uid) return;

        const [
          { data: courses },
          { data: tasks },
          { data: reminders },
          { data: slots },
          { data: decks },
          { data: cards },
          { data: goals },
          { data: milestones },
          { data: profile },
          { data: skills },
          { data: projects },
          { data: edu },
          { data: groups },
          { data: habits },
          { data: workouts },
          { data: sleepEntries },
          { data: transactions },
          { data: diaryEntries },
          { data: gratitudeEntries },
        ] = await Promise.all([
          supabase.from("courses").select("*").eq("user_id", uid),
          supabase.from("tasks").select("*").eq("user_id", uid),
          supabase.from("reminders").select("*").eq("user_id", uid),
          supabase.from("timetable_slots").select("*").eq("user_id", uid),
          supabase.from("flash_decks").select("*").eq("user_id", uid),
          supabase.from("flash_cards").select("*").eq("user_id", uid),
          supabase.from("roadmap_goals").select("*").eq("user_id", uid),
          supabase.from("milestones").select("*").eq("user_id", uid),
          supabase
            .from("portfolio_profile")
            .select("*")
            .eq("user_id", uid)
            .maybeSingle(),
          supabase.from("skills").select("*").eq("user_id", uid),
          supabase.from("portfolio_projects").select("*").eq("user_id", uid),
          supabase.from("education").select("*").eq("user_id", uid),
          supabase.from("study_groups").select("*").eq("user_id", uid),
          supabase.from("habits").select("*").eq("user_id", uid),
          supabase.from("workout_sessions").select("*").eq("user_id", uid),
          supabase.from("sleep_entries").select("*").eq("user_id", uid),
          supabase.from("transactions").select("*").eq("user_id", uid),
          supabase.from("diary_entries").select("*").eq("user_id", uid),
          supabase.from("gratitude_entries").select("*").eq("user_id", uid),
        ]);

        set({
          courses: courses?.length ? courses.map(fromDB.course) : get().courses,
          tasks: tasks?.length ? tasks.map(fromDB.task) : get().tasks,
          reminders: reminders?.length
            ? reminders.map(fromDB.reminder)
            : get().reminders,
          timetable: slots?.length ? slots.map(fromDB.slot) : get().timetable,
          flashDecks: decks?.length
            ? decks.map((d) => fromDB.deck(d, cards ?? []))
            : get().flashDecks,
          roadmapGoals: goals?.length
            ? goals.map((g) => fromDB.goal(g, milestones ?? []))
            : get().roadmapGoals,
          portfolio: profile ? fromDB.profile(profile) : get().portfolio,
          skills: skills?.length ? skills.map(fromDB.skill) : get().skills,
          portfolioProjects: projects?.length
            ? projects.map(fromDB.project)
            : get().portfolioProjects,
          education: edu?.length ? edu.map(fromDB.edu) : get().education,
          studyGroups: groups?.length
            ? groups.map((g) => ({
                ...fromDB.group(g),
                // Las sesiones solo viven en local: no perderlas al sincronizar
                sessions:
                  get().studyGroups.find((lg) => lg.id === g.id)?.sessions ??
                  [],
              }))
            : get().studyGroups,
          habits: habits?.length ? habits.map(fromDB.habit) : get().habits,
          workouts: workouts?.length
            ? workouts.map(fromDB.workout)
            : get().workouts,
          sleepEntries: sleepEntries?.length
            ? sleepEntries.map(fromDB.sleep)
            : get().sleepEntries,
          transactions: transactions?.length
            ? transactions.map(fromDB.transaction)
            : get().transactions,
          diaryEntries: diaryEntries?.length
            ? diaryEntries.map(fromDB.diary)
            : get().diaryEntries,
          gratitudeEntries: gratitudeEntries?.length
            ? gratitudeEntries.map(fromDB.gratitude)
            : get().gratitudeEntries,
        });
      },

      // ── Courses ─────────────────────────────────────────────────────────────
      courses: DEFAULT_COURSES,
      addCourse: (data) => {
        const id = nanoid();
        const uid = get().userId;
        set((s) => ({ courses: [...s.courses, { ...data, id }] }));
        if (uid)
          syncDB(
            "courses.insert",
            supabase
              .from("courses")
              .insert({ ...toDB.course({ ...data, id }), user_id: uid }),
          );
      },
      updateCourse: (id, data) => {
        set((s) => ({
          courses: s.courses.map((c) => (c.id === id ? { ...c, ...data } : c)),
        }));
        const uid = get().userId;
        if (uid)
          syncDB(
            "courses.update",
            supabase
              .from("courses")
              .update(toDB.course(data))
              .eq("id", id)
              .eq("user_id", uid),
          );
      },
      deleteCourse: (id) => {
        set((s) => ({ courses: s.courses.filter((c) => c.id !== id) }));
        const uid = get().userId;
        if (uid)
          syncDB(
            "courses.delete",
            supabase.from("courses").delete().eq("id", id).eq("user_id", uid),
          );
      },

      // ── Tasks ────────────────────────────────────────────────────────────────
      tasks: DEFAULT_TASKS,
      addTask: (data) => {
        const id = nanoid();
        const uid = get().userId;
        set((s) => ({ tasks: [...s.tasks, { ...data, id }] }));
        if (uid)
          syncDB(
            "tasks.insert",
            supabase.from("tasks").insert({ ...data, id, user_id: uid }),
          );
      },
      updateTask: (id, data) => {
        set((s) => ({
          tasks: s.tasks.map((t) => (t.id === id ? { ...t, ...data } : t)),
        }));
        const uid = get().userId;
        if (uid)
          syncDB(
            "tasks.update",
            supabase.from("tasks").update(data).eq("id", id).eq("user_id", uid),
          );
      },
      deleteTask: (id) => {
        set((s) => ({ tasks: s.tasks.filter((t) => t.id !== id) }));
        const uid = get().userId;
        if (uid)
          syncDB(
            "tasks.delete",
            supabase.from("tasks").delete().eq("id", id).eq("user_id", uid),
          );
      },
      setTaskStatus: (id, status) => {
        set((s) => ({
          tasks: s.tasks.map((t) => (t.id === id ? { ...t, status } : t)),
        }));
        const uid = get().userId;
        if (uid)
          syncDB(
            "tasks.update",
            supabase
              .from("tasks")
              .update({ status })
              .eq("id", id)
              .eq("user_id", uid),
          );
      },

      // ── Todos (local) ────────────────────────────────────────────────────────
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

      // ── Reminders ────────────────────────────────────────────────────────────
      reminders: DEFAULT_REMINDERS,
      addReminder: (data) => {
        const id = nanoid();
        const uid = get().userId;
        set((s) => ({ reminders: [...s.reminders, { ...data, id }] }));
        if (uid)
          syncDB(
            "reminders.insert",
            supabase.from("reminders").insert({ ...data, id, user_id: uid }),
          );
      },
      deleteReminder: (id) => {
        set((s) => ({ reminders: s.reminders.filter((r) => r.id !== id) }));
        const uid = get().userId;
        if (uid)
          syncDB(
            "reminders.delete",
            supabase.from("reminders").delete().eq("id", id).eq("user_id", uid),
          );
      },

      // ── Wheel (local) ────────────────────────────────────────────────────────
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

      // ── Goals (local) ────────────────────────────────────────────────────────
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

      // ── Timetable ────────────────────────────────────────────────────────────
      timetable: DEFAULT_TIMETABLE,
      updateSlot: (id, day, value) => {
        set((s) => ({
          timetable: s.timetable.map((r) =>
            r.id === id ? { ...r, [day]: value } : r,
          ),
        }));
        const uid = get().userId;
        if (uid)
          syncDB(
            "timetable_slots.update",
            supabase
              .from("timetable_slots")
              .update(toDB.slot({ [day]: value }))
              .eq("id", id)
              .eq("user_id", uid),
          );
      },
      updateSlotTimes: (id, start, end) => {
        set((s) => ({
          timetable: s.timetable
            .map((r) => (r.id === id ? { ...r, start, end } : r))
            .sort((a, b) => a.start.localeCompare(b.start)),
        }));
        const uid = get().userId;
        if (uid)
          syncDB(
            "timetable_slots.update",
            supabase
              .from("timetable_slots")
              .update({ start, end })
              .eq("id", id)
              .eq("user_id", uid),
          );
      },
      addTimetableSlot: (slot) => {
        const id = nanoid();
        const uid = get().userId;
        set((s) => ({
          timetable: [...s.timetable, { ...slot, id }].sort((a, b) =>
            a.start.localeCompare(b.start),
          ),
        }));
        if (uid)
          syncDB(
            "timetable_slots.insert",
            supabase
              .from("timetable_slots")
              .insert({ ...toDB.slot(slot), id, user_id: uid }),
          );
      },
      deleteTimetableSlot: (id) => {
        set((s) => ({ timetable: s.timetable.filter((r) => r.id !== id) }));
        const uid = get().userId;
        if (uid)
          syncDB(
            "timetable_slots.delete",
            supabase
              .from("timetable_slots")
              .delete()
              .eq("id", id)
              .eq("user_id", uid),
          );
      },

      // ── Time Tracker (local) ─────────────────────────────────────────────────
      timeEntries: DEFAULT_TIME_ENTRIES,
      addTimeEntry: (entry) =>
        set((s) => ({
          timeEntries: [{ ...entry, id: nanoid() }, ...s.timeEntries],
        })),
      deleteTimeEntry: (id) =>
        set((s) => ({ timeEntries: s.timeEntries.filter((e) => e.id !== id) })),

      // ── Grade Tracker (local) ────────────────────────────────────────────────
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

      // ── Calendar Events (local) ──────────────────────────────────────────────
      events: DEFAULT_EVENTS,
      addEvent: (data) =>
        set((s) => ({ events: [...s.events, { ...data, id: nanoid() }] })),
      updateEvent: (id, data) =>
        set((s) => ({
          events: s.events.map((e) => (e.id === id ? { ...e, ...data } : e)),
        })),
      deleteEvent: (id) =>
        set((s) => ({ events: s.events.filter((e) => e.id !== id) })),

      // ── Theme (local) ────────────────────────────────────────────────────────
      accentColor: "lime" as AccentColor,
      baseTheme: "dark" as BaseTheme,
      setAccentColor: (c) => set({ accentColor: c }),
      setBaseTheme: (t) => set({ baseTheme: t }),

      // ── Flashcards ───────────────────────────────────────────────────────────
      flashDecks: [],
      addFlashDeck: (deck) => {
        const id = nanoid();
        const uid = get().userId;
        set((s) => ({
          flashDecks: [...s.flashDecks, { ...deck, id, cards: [] }],
        }));
        if (uid)
          syncDB(
            "flash_decks.insert",
            supabase.from("flash_decks").insert({ ...deck, id, user_id: uid }),
          );
      },
      deleteFlashDeck: (id) => {
        set((s) => ({ flashDecks: s.flashDecks.filter((d) => d.id !== id) }));
        const uid = get().userId;
        if (uid)
          syncDB(
            "flash_decks.delete",
            supabase
              .from("flash_decks")
              .delete()
              .eq("id", id)
              .eq("user_id", uid),
          );
      },
      addFlashCard: (deckId, card) => {
        const id = nanoid();
        const uid = get().userId;
        set((s) => ({
          flashDecks: s.flashDecks.map((d) =>
            d.id === deckId
              ? { ...d, cards: [...d.cards, { ...card, id, known: false }] }
              : d,
          ),
        }));
        if (uid)
          syncDB(
            "flash_cards.insert",
            supabase.from("flash_cards").insert({
              ...card,
              id,
              deck_id: deckId,
              user_id: uid,
              known: false,
            }),
          );
      },
      deleteFlashCard: (deckId, cardId) => {
        set((s) => ({
          flashDecks: s.flashDecks.map((d) =>
            d.id === deckId
              ? { ...d, cards: d.cards.filter((c) => c.id !== cardId) }
              : d,
          ),
        }));
        const uid = get().userId;
        if (uid)
          syncDB(
            "flash_cards.delete",
            supabase
              .from("flash_cards")
              .delete()
              .eq("id", cardId)
              .eq("user_id", uid),
          );
      },
      editFlashCard: (deckId, cardId, data) => {
        set((s) => ({
          flashDecks: s.flashDecks.map((d) =>
            d.id !== deckId
              ? d
              : {
                  ...d,
                  cards: d.cards.map((c) =>
                    c.id === cardId ? { ...c, ...data } : c,
                  ),
                },
          ),
        }));
        const uid = get().userId;
        if (uid)
          syncDB(
            "flash_cards.update",
            supabase
              .from("flash_cards")
              .update({ front: data.front, back: data.back })
              .eq("id", cardId)
              .eq("user_id", uid),
          );
      },
      toggleKnown: (deckId, cardId) => {
        const card = get()
          .flashDecks.find((d) => d.id === deckId)
          ?.cards.find((c) => c.id === cardId);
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
        }));
        const uid = get().userId;
        if (uid && card)
          syncDB(
            "flash_cards.update",
            supabase
              .from("flash_cards")
              .update({ known: !card.known })
              .eq("id", cardId)
              .eq("user_id", uid),
          );
      },
      resetDeck: (deckId) => {
        set((s) => ({
          flashDecks: s.flashDecks.map((d) =>
            d.id === deckId
              ? { ...d, cards: d.cards.map((c) => ({ ...c, known: false })) }
              : d,
          ),
        }));
        const uid = get().userId;
        if (uid)
          syncDB(
            "flash_cards.update",
            supabase
              .from("flash_cards")
              .update({ known: false })
              .eq("deck_id", deckId)
              .eq("user_id", uid),
          );
      },
      setCardKnown: (deckId, cardId, known) => {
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
        }));
        const uid = get().userId;
        if (uid)
          syncDB(
            "flash_cards.update",
            supabase
              .from("flash_cards")
              .update({ known })
              .eq("id", cardId)
              .eq("user_id", uid),
          );
      },

      // ── Resources (local) ────────────────────────────────────────────────────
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

      // ── Study Groups ──────────────────────────────────────────────────────────
      studyGroups: [],
      addStudyGroup: (g) => {
        const id = nanoid();
        const uid = get().userId;
        set((s) => ({
          studyGroups: [...s.studyGroups, { ...g, id, sessions: [] }],
        }));
        if (uid)
          syncDB(
            "study_groups.insert",
            supabase
              .from("study_groups")
              .insert({ ...toDB.group({ ...g, id }), user_id: uid }),
          );
      },
      deleteStudyGroup: (id) => {
        set((s) => ({ studyGroups: s.studyGroups.filter((g) => g.id !== id) }));
        const uid = get().userId;
        if (uid)
          syncDB(
            "study_groups.delete",
            supabase
              .from("study_groups")
              .delete()
              .eq("id", id)
              .eq("user_id", uid),
          );
      },
      addStudySession: (groupId, s_) =>
        set((s) => ({
          studyGroups: s.studyGroups.map((g) =>
            g.id === groupId
              ? { ...g, sessions: [...g.sessions, { ...s_, id: nanoid() }] }
              : g,
          ),
        })),
      updateStudyGroup: (id, data) => {
        set((s) => ({
          studyGroups: s.studyGroups.map((g) =>
            g.id === id ? { ...g, ...data } : g,
          ),
        }));
        const uid = get().userId;
        if (uid)
          syncDB(
            "study_groups.update",
            supabase
              .from("study_groups")
              .update(toDB.group(data))
              .eq("id", id)
              .eq("user_id", uid),
          );
      },

      // ── Roadmap ───────────────────────────────────────────────────────────────
      roadmapGoals: [],
      addRoadmapGoal: (g) => {
        const id = nanoid();
        const uid = get().userId;
        set((s) => ({
          roadmapGoals: [...s.roadmapGoals, { ...g, id, milestones: [] }],
        }));
        if (uid)
          syncDB(
            "roadmap_goals.insert",
            supabase.from("roadmap_goals").insert({
              id,
              user_id: uid,
              title: g.title,
              category: g.category ?? "academic",
              color: g.color,
            }),
          );
      },
      deleteRoadmapGoal: (id) => {
        set((s) => ({
          roadmapGoals: s.roadmapGoals.filter((g) => g.id !== id),
        }));
        const uid = get().userId;
        if (uid)
          syncDB(
            "roadmap_goals.delete",
            supabase
              .from("roadmap_goals")
              .delete()
              .eq("id", id)
              .eq("user_id", uid),
          );
      },
      addMilestone: (goalId, m) => {
        const id = nanoid();
        const uid = get().userId;
        set((s) => ({
          roadmapGoals: s.roadmapGoals.map((g) =>
            g.id === goalId
              ? { ...g, milestones: [...g.milestones, { ...m, id }] }
              : g,
          ),
        }));
        if (uid)
          syncDB(
            "milestones.insert",
            supabase.from("milestones").insert({
              id,
              goal_id: goalId,
              user_id: uid,
              title: m.title,
              description: m.description ?? "",
              category: m.category ?? "academic",
              status: m.status ?? "todo",
              due_date: m.dueDate ?? "",
              order: m.order ?? 0,
            }),
          );
      },
      updateMilestone: (goalId, milestoneId, data) => {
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
        }));
        const uid = get().userId;
        if (uid)
          syncDB(
            "milestones.update",
            supabase
              .from("milestones")
              .update(toDB.milestone(data))
              .eq("id", milestoneId)
              .eq("user_id", uid),
          );
      },
      deleteMilestone: (goalId, milestoneId) => {
        set((s) => ({
          roadmapGoals: s.roadmapGoals.map((g) =>
            g.id === goalId
              ? {
                  ...g,
                  milestones: g.milestones.filter((m) => m.id !== milestoneId),
                }
              : g,
          ),
        }));
        const uid = get().userId;
        if (uid)
          syncDB(
            "milestones.delete",
            supabase
              .from("milestones")
              .delete()
              .eq("id", milestoneId)
              .eq("user_id", uid),
          );
      },

      // ── Portfolio ─────────────────────────────────────────────────────────────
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
      updatePortfolio: (data) => {
        set((s) => ({ portfolio: { ...s.portfolio, ...data } }));
        const uid = get().userId;
        if (uid)
          syncDB(
            "portfolio_profile.upsert",
            supabase
              .from("portfolio_profile")
              .upsert(
                { ...toDB.profile(data), user_id: uid },
                { onConflict: "user_id" },
              ),
          );
      },

      skills: [],
      addSkill: (s_) => {
        const id = nanoid();
        const uid = get().userId;
        set((s) => ({ skills: [...s.skills, { ...s_, id }] }));
        if (uid)
          syncDB(
            "skills.insert",
            supabase.from("skills").insert({ ...s_, id, user_id: uid }),
          );
      },
      deleteSkill: (id) => {
        set((s) => ({ skills: s.skills.filter((sk) => sk.id !== id) }));
        const uid = get().userId;
        if (uid)
          syncDB(
            "skills.delete",
            supabase.from("skills").delete().eq("id", id).eq("user_id", uid),
          );
      },
      updateSkill: (id, data) => {
        set((s) => ({
          skills: s.skills.map((sk) =>
            sk.id === id ? { ...sk, ...data } : sk,
          ),
        }));
        const uid = get().userId;
        if (uid)
          syncDB(
            "skills.update",
            supabase
              .from("skills")
              .update(data)
              .eq("id", id)
              .eq("user_id", uid),
          );
      },

      portfolioProjects: [],
      addPortfolioProject: (p) => {
        const id = nanoid();
        const uid = get().userId;
        set((s) => ({
          portfolioProjects: [...s.portfolioProjects, { ...p, id }],
        }));
        if (uid)
          syncDB(
            "portfolio_projects.insert",
            supabase
              .from("portfolio_projects")
              .insert({ ...toDB.project({ ...p, id }), user_id: uid }),
          );
      },
      deletePortfolioProject: (id) => {
        set((s) => ({
          portfolioProjects: s.portfolioProjects.filter((p) => p.id !== id),
        }));
        const uid = get().userId;
        if (uid)
          syncDB(
            "portfolio_projects.delete",
            supabase
              .from("portfolio_projects")
              .delete()
              .eq("id", id)
              .eq("user_id", uid),
          );
      },
      updatePortfolioProject: (id, data) => {
        set((s) => ({
          portfolioProjects: s.portfolioProjects.map((p) =>
            p.id === id ? { ...p, ...data } : p,
          ),
        }));
        const uid = get().userId;
        if (uid)
          syncDB(
            "portfolio_projects.update",
            supabase
              .from("portfolio_projects")
              .update(toDB.project(data))
              .eq("id", id)
              .eq("user_id", uid),
          );
      },

      education: [],
      addEducation: (e) => {
        const id = nanoid();
        const uid = get().userId;
        set((s) => ({ education: [...s.education, { ...e, id }] }));
        if (uid)
          syncDB(
            "education.insert",
            supabase
              .from("education")
              .insert({ ...toDB.edu({ ...e, id }), user_id: uid }),
          );
      },
      deleteEducation: (id) => {
        set((s) => ({ education: s.education.filter((e) => e.id !== id) }));
        const uid = get().userId;
        if (uid)
          syncDB(
            "education.delete",
            supabase.from("education").delete().eq("id", id).eq("user_id", uid),
          );
      },

      // ── Personal Life ─────────────────────────────────────────────────────
      habits: [],
      workouts: [],
      sleepEntries: [],
      transactions: [],
      diaryEntries: [],
      gratitudeEntries: [],

      addHabit: (h) => {
        const id = nanoid();
        const uid = get().userId;
        const { completedDates, ...rest } = h;
        set((s) => ({ habits: [...s.habits, { ...h, id }] }));
        if (uid)
          syncDB(
            "habits.insert",
            supabase.from("habits").insert({
              ...rest,
              id,
              user_id: uid,
              completed_dates: completedDates,
            }),
          );
      },
      toggleHabit: (id, date) => {
        set((s) => ({
          habits: s.habits.map((h) =>
            h.id !== id
              ? h
              : h.completedDates.includes(date)
                ? {
                    ...h,
                    completedDates: h.completedDates.filter((d) => d !== date),
                  }
                : { ...h, completedDates: [...h.completedDates, date] },
          ),
        }));
        const habit = get().habits.find((h) => h.id === id);
        const uid = get().userId;
        if (uid && habit)
          syncDB(
            "habits.update",
            supabase
              .from("habits")
              .update({ completed_dates: habit.completedDates })
              .eq("id", id)
              .eq("user_id", uid),
          );
      },
      deleteHabit: (id) => {
        set((s) => ({ habits: s.habits.filter((h) => h.id !== id) }));
        const uid = get().userId;
        if (uid)
          syncDB(
            "habits.delete",
            supabase.from("habits").delete().eq("id", id).eq("user_id", uid),
          );
      },

      addWorkout: (w) => {
        const id = nanoid();
        const uid = get().userId;
        set((s) => ({ workouts: [{ ...w, id }, ...s.workouts] }));
        if (uid)
          syncDB(
            "workout_sessions.insert",
            supabase
              .from("workout_sessions")
              .insert({ ...w, id, user_id: uid }),
          );
      },
      deleteWorkout: (id) => {
        set((s) => ({ workouts: s.workouts.filter((w) => w.id !== id) }));
        const uid = get().userId;
        if (uid)
          syncDB(
            "workout_sessions.delete",
            supabase
              .from("workout_sessions")
              .delete()
              .eq("id", id)
              .eq("user_id", uid),
          );
      },

      addSleepEntry: (e) => {
        const id = nanoid();
        const uid = get().userId;
        const { wakeTime, ...rest } = e;
        set((s) => ({ sleepEntries: [{ ...e, id }, ...s.sleepEntries] }));
        if (uid)
          syncDB(
            "sleep_entries.insert",
            supabase
              .from("sleep_entries")
              .insert({ ...rest, id, user_id: uid, wake_time: wakeTime }),
          );
      },
      deleteSleepEntry: (id) => {
        set((s) => ({
          sleepEntries: s.sleepEntries.filter((e) => e.id !== id),
        }));
        const uid = get().userId;
        if (uid)
          syncDB(
            "sleep_entries.delete",
            supabase
              .from("sleep_entries")
              .delete()
              .eq("id", id)
              .eq("user_id", uid),
          );
      },

      addTransaction: (t) => {
        const id = nanoid();
        const uid = get().userId;
        set((s) => ({ transactions: [{ ...t, id }, ...s.transactions] }));
        if (uid)
          syncDB(
            "transactions.insert",
            supabase.from("transactions").insert({ ...t, id, user_id: uid }),
          );
      },
      deleteTransaction: (id) => {
        set((s) => ({
          transactions: s.transactions.filter((t) => t.id !== id),
        }));
        const uid = get().userId;
        if (uid)
          syncDB(
            "transactions.delete",
            supabase
              .from("transactions")
              .delete()
              .eq("id", id)
              .eq("user_id", uid),
          );
      },

      addDiaryEntry: (e) => {
        const id = nanoid();
        const uid = get().userId;
        set((s) => ({ diaryEntries: [{ ...e, id }, ...s.diaryEntries] }));
        if (uid)
          syncDB(
            "diary_entries.insert",
            supabase.from("diary_entries").insert({ ...e, id, user_id: uid }),
          );
      },
      deleteDiaryEntry: (id) => {
        set((s) => ({
          diaryEntries: s.diaryEntries.filter((e) => e.id !== id),
        }));
        const uid = get().userId;
        if (uid)
          syncDB(
            "diary_entries.delete",
            supabase
              .from("diary_entries")
              .delete()
              .eq("id", id)
              .eq("user_id", uid),
          );
      },

      addGratitudeEntry: (e) => {
        const id = nanoid();
        const uid = get().userId;
        set((s) => ({
          gratitudeEntries: [{ ...e, id }, ...s.gratitudeEntries],
        }));
        if (uid)
          syncDB(
            "gratitude_entries.insert",
            supabase
              .from("gratitude_entries")
              .insert({ ...e, id, user_id: uid }),
          );
      },
      deleteGratitudeEntry: (id) => {
        set((s) => ({
          gratitudeEntries: s.gratitudeEntries.filter((e) => e.id !== id),
        }));
        const uid = get().userId;
        if (uid)
          syncDB(
            "gratitude_entries.delete",
            supabase
              .from("gratitude_entries")
              .delete()
              .eq("id", id)
              .eq("user_id", uid),
          );
      },
    }),
    { name: "student-life-os", storage: createJSONStorage(() => localStorage) },
  ),
);
