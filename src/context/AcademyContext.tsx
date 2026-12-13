import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  getRedirectResult,
  onAuthStateChanged,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { INITIAL_ACADEMY_STATE } from '../data/seedData';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  isAdminUser,
  OperationType,
} from '../firebase';
import {
  AcademyState,
  AppView,
  CertificateRecord,
  Course,
  Lesson,
  PlaygroundPayload,
  QuestionThread,
  QuizAttempt,
  Reply,
  SchoolProfile,
  Subscriber,
  ToastMessage,
} from '../types';

const LOCAL_PREVIEW_KEY = 'joat_wix_preview_v1';

interface NavigationParams {
  courseId?: string;
  lessonId?: string;
  trackFilter?: 'all' | 'programming' | 'websites';
}

interface AcademyContextValue {
  state: AcademyState;
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  cloudSeeded: boolean;
  loadingCloud: boolean;
  activeView: AppView;
  activeCourseId: string;
  activeLessonId: string;
  catalogTrackFilter: 'all' | 'programming' | 'websites';
  setCatalogTrackFilter: (track: 'all' | 'programming' | 'websites') => void;
  playgroundDraft: { payload: PlaygroundPayload; label: string } | null;
  subscribeModalOpen: boolean;
  setSubscribeModalOpen: (open: boolean) => void;
  toasts: ToastMessage[];
  dismissToast: (id: string) => void;
  showToast: (title: string, detail?: string, tone?: ToastMessage['tone']) => void;
  navigate: (view: AppView, params?: NavigationParams) => void;
  openInPlayground: (payload: PlaygroundPayload, label?: string) => void;

  // Auth
  signingIn: boolean;
  signInWithGoogle: () => Promise<User | null>;
  signOutUser: () => Promise<void>;

  // Learner actions
  setLearnerName: (name: string) => Promise<void>;
  toggleLessonComplete: (lessonId: string) => Promise<void>;
  markLessonComplete: (lessonId: string) => Promise<void>;
  saveQuizAttempt: (lessonId: string, attempt: QuizAttempt) => Promise<void>;
  issueCertificate: (courseId: string, recipientName: string) => Promise<CertificateRecord | null>;

  // Subscriptions
  mySubscription: Subscriber | null;
  addSubscriber: (input: Omit<Subscriber, 'id' | 'subscribedAt'>) => Promise<{ ok: boolean; error?: string }>;
  removeSubscriber: (id: string) => Promise<void>;

  // Q&A
  addQuestion: (input: {
    courseId: string;
    lessonId: string;
    authorName: string;
    title: string;
    body: string;
  }) => Promise<void>;
  addReply: (
    threadId: string,
    input: { authorName: string; authorRole: 'student' | 'instructor'; body: string }
  ) => Promise<void>;
  toggleUpvote: (threadId: string) => Promise<void>;
  toggleResolve: (threadId: string) => Promise<void>;

  // Instructor Studio CRUD
  seedStarterCurriculumToCloud: () => Promise<void>;
  saveCourse: (course: Course) => Promise<void>;
  deleteCourse: (courseId: string) => Promise<void>;
  toggleCourseStatus: (courseId: string) => Promise<void>;
  saveLesson: (courseId: string, lesson: Lesson) => Promise<void>;
  deleteLesson: (courseId: string, lessonId: string) => Promise<void>;
  reorderLesson: (courseId: string, lessonId: string, direction: 'up' | 'down') => Promise<void>;
  updateProfile: (profile: SchoolProfile) => Promise<void>;
  refreshCloudData: () => Promise<void>;
}

const AcademyContext = createContext<AcademyContextValue | null>(null);

function tsToIso(val: unknown): string {
  if (val instanceof Timestamp) return val.toDate().toISOString();
  if (typeof val === 'string') return val;
  return new Date().toISOString();
}

function safeId(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 120) || `id-${Date.now()}`;
}

function isOfflineError(err: unknown): boolean {
  const code = (err as { code?: string })?.code || '';
  const msg = err instanceof Error ? err.message.toLowerCase() : String(err).toLowerCase();
  return (
    code === 'unavailable' ||
    msg.includes('client is offline') ||
    msg.includes('could not reach cloud firestore')
  );
}

function readLocalPreview(): {
  upvotedThreadIds?: string[];
  learnerName?: string;
  completedLessonIds?: string[];
  quizAttempts?: Record<string, QuizAttempt>;
} {
  try {
    const raw = localStorage.getItem(LOCAL_PREVIEW_KEY);
    if (raw) return JSON.parse(raw) || {};
  } catch {
    // ignore
  }
  return {};
}

function writeLocalPreview(patch: Record<string, unknown>) {
  try {
    const cur = readLocalPreview();
    localStorage.setItem(LOCAL_PREVIEW_KEY, JSON.stringify({ ...cur, ...patch }));
  } catch {
    // ignore
  }
}

export function AcademyProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AcademyState>(() => {
    const local = readLocalPreview();
    return {
      ...INITIAL_ACADEMY_STATE,
      subscribers: [],
      progress: {
        ...INITIAL_ACADEMY_STATE.progress,
        learnerName: typeof local.learnerName === 'string' ? local.learnerName : INITIAL_ACADEMY_STATE.progress.learnerName,
        completedLessonIds: Array.isArray(local.completedLessonIds)
          ? local.completedLessonIds
          : INITIAL_ACADEMY_STATE.progress.completedLessonIds,
        quizAttempts:
          local.quizAttempts && typeof local.quizAttempts === 'object'
            ? local.quizAttempts
            : INITIAL_ACADEMY_STATE.progress.quizAttempts,
      },
    };
  });
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [cloudSeeded, setCloudSeeded] = useState(false);
  const [loadingCloud, setLoadingCloud] = useState(true);
  const [mySubscription, setMySubscription] = useState<Subscriber | null>(null);
  const [upvotedThreadIds, setUpvotedThreadIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(LOCAL_PREVIEW_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed.upvotedThreadIds)) return parsed.upvotedThreadIds;
      }
    } catch {
      // ignore
    }
    return [];
  });

  const [activeView, setActiveView] = useState<AppView>('home');
  const [activeCourseId, setActiveCourseId] = useState<string>(
    INITIAL_ACADEMY_STATE.courses[0]?.id || 'course-prog-foundations'
  );
  const [activeLessonId, setActiveLessonId] = useState<string>(
    INITIAL_ACADEMY_STATE.courses[0]?.lessons[0]?.id || 'lesson-js-variables'
  );
  const [catalogTrackFilter, setCatalogTrackFilter] = useState<'all' | 'programming' | 'websites'>('all');
  const [playgroundDraft, setPlaygroundDraft] = useState<{ payload: PlaygroundPayload; label: string } | null>(null);
  const [subscribeModalOpen, setSubscribeModalOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const isAdmin = isAdminUser(user);

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const showToast = useCallback(
    (title: string, detail?: string, tone: ToastMessage['tone'] = 'success') => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-3), { id, title, detail, tone }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3600);
    },
    []
  );

  // Sync auth listener and handle mobile redirect sign-in results
  useEffect(() => {
    void getRedirectResult(auth)
      .then((res) => {
        if (res?.user) {
          showToast('Signed in', `Welcome, ${res.user.displayName || res.user.email}`);
        }
      })
      .catch((err: unknown) => {
        const msg = err instanceof Error ? err.message : 'Sign-in could not complete.';
        showToast('Sign-in failed', msg, 'error');
      });

    const unsub = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);
    });
    return () => unsub();
  }, [showToast]);

  // Load public catalog + profile + Q&A, plus user-specific records when authenticated
  const refreshCloudData = useCallback(async () => {
    setLoadingCloud(true);
    try {
      // 1. Load School Profile
      let nextProfile = INITIAL_ACADEMY_STATE.profile;
      let offlineDetected = false;
      try {
        const profileSnap = await getDoc(doc(db, 'school', 'profile'));
        if (profileSnap.exists()) {
          const d = profileSnap.data();
          nextProfile = {
            schoolName: String(d.schoolName || INITIAL_ACADEMY_STATE.profile.schoolName),
            instructorName: String(d.instructorName || INITIAL_ACADEMY_STATE.profile.instructorName),
            instructorRole: String(d.instructorRole || INITIAL_ACADEMY_STATE.profile.instructorRole),
            instructorBio: String(d.instructorBio || INITIAL_ACADEMY_STATE.profile.instructorBio),
            heroHeadline: String(d.heroHeadline || INITIAL_ACADEMY_STATE.profile.heroHeadline),
            heroSubheadline: String(d.heroSubheadline || INITIAL_ACADEMY_STATE.profile.heroSubheadline),
            schoolNotice: String(
              d.schoolNotice ||
                'Cloud-synced academy — sign in with Google to save progress, earn certificates, and join Q&A.'
            ),
            contactEmail: String(d.contactEmail || INITIAL_ACADEMY_STATE.profile.contactEmail),
          };
        }
      } catch (err) {
        if (isOfflineError(err)) {
          offlineDetected = true;
        } else {
          handleFirestoreError(err, OperationType.GET, 'school/profile');
        }
      }

      // 2. Load Courses (Admin fetches all; public/students fetch published)
      let loadedCourses: Course[] = [];
      try {
        const coursesQuery = isAdmin
          ? query(collection(db, 'courses'), limit(50))
          : query(collection(db, 'courses'), where('status', '==', 'published'), limit(50));
        const courseSnaps = await getDocs(coursesQuery);

        const courseList = await Promise.all(
          courseSnaps.docs.map(async (cDoc) => {
            const cData = cDoc.data();
            const lessonPath = `courses/${cDoc.id}/lessons`;
            const lessonSnaps = await getDocs(query(collection(db, lessonPath), limit(50)));
            const lessons: Lesson[] = lessonSnaps.docs
              .map((lDoc) => {
                const l = lDoc.data();
                return {
                  id: String(l.id || lDoc.id),
                  title: String(l.title || 'Untitled Lesson'),
                  summary: String(l.summary || ''),
                  durationMinutes: Number(l.durationMinutes || 10),
                  videoUrl: typeof l.videoUrl === 'string' ? l.videoUrl : '',
                  chapters: Array.isArray(l.chapters) ? l.chapters : [],
                  sections: Array.isArray(l.sections) ? l.sections : [],
                  keyTakeaways: Array.isArray(l.keyTakeaways) ? l.keyTakeaways : [],
                  starterCode: l.starterCode || { html: '', css: '', js: '' },
                  quiz: Array.isArray(l.quiz) ? l.quiz : [],
                  _orderIndex: Number(l.orderIndex ?? 0),
                };
              })
              .sort((a, b) => a._orderIndex - b._orderIndex)
              .map(({ _orderIndex: _omit, ...rest }) => rest);

            return {
              id: String(cData.id || cDoc.id),
              title: String(cData.title || 'Untitled Course'),
              track: cData.track === 'websites' ? 'websites' : 'programming',
              level: cData.level === 'Intermediate' ? 'Intermediate' : 'Beginner',
              summary: String(cData.summary || ''),
              coverImage: String(cData.coverImage || INITIAL_ACADEMY_STATE.courses[0].coverImage),
              status: cData.status === 'draft' ? 'draft' : 'published',
              orderIndex: Number(cData.orderIndex ?? 0),
              lessons,
            } as Course;
          })
        );

        loadedCourses = courseList.sort((a, b) => (a.orderIndex ?? 0) - (b.orderIndex ?? 0));
      } catch (err) {
        if (isOfflineError(err)) {
          offlineDetected = true;
        } else {
          handleFirestoreError(err, OperationType.LIST, 'courses');
        }
      }

      const hasCloudCourses = loadedCourses.length > 0;
      setCloudSeeded(hasCloudCourses);
      const effectiveCourses = hasCloudCourses ? loadedCourses : INITIAL_ACADEMY_STATE.courses;

      // 3. Load Public Q&A Threads & Replies
      let loadedThreads: QuestionThread[] = [];
      try {
        const qnaQuery = query(collection(db, 'qna'), where('visibility', '==', 'public'), limit(50));
        const qnaSnaps = await getDocs(qnaQuery);
        loadedThreads = await Promise.all(
          qnaSnaps.docs.map(async (qDoc) => {
            const qData = qDoc.data();
            const repliesSnap = await getDocs(
              query(collection(db, `qna/${qDoc.id}/replies`), limit(50))
            );
            const replies: Reply[] = repliesSnap.docs
              .map((rDoc) => {
                const r = rDoc.data();
                return {
                  id: String(r.id || rDoc.id),
                  authorUid: String(r.authorUid || ''),
                  authorName: String(r.authorName || 'Student'),
                  authorRole: r.authorRole === 'instructor' ? 'instructor' : 'student',
                  body: String(r.body || ''),
                  createdAt: tsToIso(r.createdAt),
                } as Reply;
              })
              .sort((a, b) => a.createdAt.localeCompare(b.createdAt));

            return {
              id: String(qData.id || qDoc.id),
              courseId: String(qData.courseId || ''),
              lessonId: String(qData.lessonId || ''),
              authorUid: String(qData.authorUid || ''),
              authorName: String(qData.authorName || 'Student'),
              title: String(qData.title || ''),
              body: String(qData.body || ''),
              createdAt: tsToIso(qData.createdAt),
              upvotes: Number(qData.upvotes ?? 1),
              upvotedByMe: upvotedThreadIds.includes(qDoc.id),
              resolved: Boolean(qData.resolved),
              replies,
            } as QuestionThread;
          })
        );
        loadedThreads.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      } catch (err) {
        if (isOfflineError(err)) {
          offlineDetected = true;
        } else {
          handleFirestoreError(err, OperationType.LIST, 'qna');
        }
      }

      const effectiveThreads = hasCloudCourses ? loadedThreads : INITIAL_ACADEMY_STATE.qnaThreads;

      // 4. Load Authenticated User Progress, Quiz Attempts, Certificates, & Subscription
      let nextProgress = INITIAL_ACADEMY_STATE.progress;
      let loadedSub: Subscriber | null = null;
      let loadedSubscribers: Subscriber[] = [];

      if (user && user.emailVerified) {
        const uid = user.uid;
        const fallbackName = user.displayName || user.email?.split('@')[0] || 'Student';

        // Ensure user progress doc exists
        try {
          const userRef = doc(db, 'users', uid);
          const userSnap = await getDoc(userRef);
          let displayName = fallbackName.slice(0, 80);
          let completedLessonIds: string[] = [];

          if (userSnap.exists()) {
            const uData = userSnap.data();
            displayName = String(uData.displayName || displayName);
            completedLessonIds = Array.isArray(uData.completedLessonIds)
              ? uData.completedLessonIds.map(String)
              : [];
          } else {
            await setDoc(userRef, {
              uid,
              displayName,
              completedLessonIds: [],
              updatedAt: serverTimestamp(),
            });
          }

          // Ensure private PII doc exists
          if (user.email) {
            const privRef = doc(db, `users/${uid}/private`, 'account');
            const privSnap = await getDoc(privRef);
            if (!privSnap.exists()) {
              await setDoc(privRef, {
                uid,
                email: user.email.slice(0, 160),
                updatedAt: serverTimestamp(),
              });
            }
          }

          // Quiz attempts
          const quizSnaps = await getDocs(query(collection(db, `users/${uid}/quizAttempts`), limit(100)));
          const quizAttempts: Record<string, QuizAttempt> = {};
          quizSnaps.docs.forEach((docSnap) => {
            const d = docSnap.data();
            quizAttempts[docSnap.id] = {
              bestScore: Number(d.bestScore || 0),
              total: Number(d.total || 1),
              passed: Boolean(d.passed),
              selectedAnswers: (d.selectedAnswers as Record<string, number>) || {},
              updatedAt: tsToIso(d.updatedAt),
            };
          });

          // Certificates
          const certSnaps = await getDocs(query(collection(db, `users/${uid}/certificates`), limit(50)));
          const certificates: Record<string, CertificateRecord> = {};
          certSnaps.docs.forEach((docSnap) => {
            const d = docSnap.data();
            certificates[docSnap.id] = {
              courseId: String(d.courseId || docSnap.id),
              recipientName: String(d.recipientName || displayName),
              credentialId: String(d.credentialId || ''),
              issuedAt: tsToIso(d.issuedAt),
            };
          });

          nextProgress = {
            learnerName: displayName,
            completedLessonIds,
            quizAttempts,
            certificates,
          };
        } catch (err) {
          if (isOfflineError(err)) {
            offlineDetected = true;
          } else {
            handleFirestoreError(err, OperationType.GET, `users/${uid}`);
          }
        }

        // My subscription
        try {
          const mySubSnap = await getDoc(doc(db, 'subscribers', uid));
          if (mySubSnap.exists()) {
            const s = mySubSnap.data();
            loadedSub = {
              id: mySubSnap.id,
              uid: String(s.uid || uid),
              name: String(s.name || ''),
              email: String(s.email || ''),
              trackPreference: s.trackPreference || 'Both Tracks',
              plan: s.plan || 'Open Access',
              subscribedAt: tsToIso(s.subscribedAt),
            };
          }
        } catch (err) {
          if (isOfflineError(err)) {
            offlineDetected = true;
          } else {
            handleFirestoreError(err, OperationType.GET, `subscribers/${uid}`);
          }
        }

        // Admin-only full subscriber roster
        if (isAdmin) {
          try {
            const allSubSnaps = await getDocs(query(collection(db, 'subscribers'), limit(200)));
            loadedSubscribers = allSubSnaps.docs
              .map((docSnap) => {
                const s = docSnap.data();
                return {
                  id: docSnap.id,
                  uid: String(s.uid || docSnap.id),
                  name: String(s.name || ''),
                  email: String(s.email || ''),
                  trackPreference: s.trackPreference || 'Both Tracks',
                  plan: s.plan || 'Open Access',
                  subscribedAt: tsToIso(s.subscribedAt),
                } as Subscriber;
              })
              .sort((a, b) => b.subscribedAt.localeCompare(a.subscribedAt));
          } catch (err) {
            if (isOfflineError(err)) {
              offlineDetected = true;
            } else {
              handleFirestoreError(err, OperationType.LIST, 'subscribers');
            }
          }
        }
      }

      if (offlineDetected) {
        showToast(
          'Cloud sync temporarily offline',
          'Showing starter curriculum while reconnecting to Firestore.',
          'info'
        );
      }

      setMySubscription(loadedSub);
      setState({
        version: 1,
        profile: nextProfile,
        courses: effectiveCourses,
        subscribers: loadedSubscribers,
        qnaThreads: effectiveThreads,
        progress: nextProgress,
      });

      setActiveCourseId((prevId) => {
        if (effectiveCourses.some((c) => c.id === prevId)) return prevId;
        return effectiveCourses[0]?.id || '';
      });
    } finally {
      setLoadingCloud(false);
    }
  }, [user, isAdmin, upvotedThreadIds, showToast]);

  useEffect(() => {
    if (!authReady) return;
    void refreshCloudData();
  }, [authReady, user?.uid]);

  const signInWithGoogle = async (): Promise<User | null> => {
    if (signingIn) return null;
    setSigningIn(true);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      showToast('Signed in', `Welcome, ${cred.user.displayName || cred.user.email}`);
      return cred.user;
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code || '';
      if (
        code === 'auth/popup-blocked' ||
        code === 'auth/operation-not-supported-in-this-environment' ||
        code === 'auth/cancelled-popup-request'
      ) {
        try {
          await signInWithRedirect(auth, googleProvider);
          return null;
        } catch (redirErr: unknown) {
          const redirMsg =
            redirErr instanceof Error ? redirErr.message : 'Could not start Google sign-in.';
          showToast('Sign-in failed', redirMsg, 'error');
          return null;
        }
      }
      const msg = err instanceof Error ? err.message : 'Sign-in cancelled.';
      if (code !== 'auth/popup-closed-by-user' && !msg.includes('popup-closed-by-user')) {
        showToast('Sign-in failed', msg, 'error');
      }
      return null;
    } finally {
      setSigningIn(false);
    }
  };

  const signOutUser = async () => {
    await signOut(auth);
    setMySubscription(null);
    showToast('Signed out', undefined, 'info');
  };

  const navigate = (view: AppView, params?: NavigationParams) => {
    if (params?.trackFilter) setCatalogTrackFilter(params.trackFilter);
    if (params?.courseId) {
      setActiveCourseId(params.courseId);
      const foundCourse = state.courses.find((c) => c.id === params.courseId);
      if (params.lessonId) {
        setActiveLessonId(params.lessonId);
      } else if (foundCourse && foundCourse.lessons[0]) {
        setActiveLessonId(foundCourse.lessons[0].id);
      }
    } else if (params?.lessonId) {
      setActiveLessonId(params.lessonId);
    }
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openInPlayground = (payload: PlaygroundPayload, label = 'Lesson Starter') => {
    setPlaygroundDraft({ payload, label });
    setActiveView('playground');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const setLearnerName = async (name: string) => {
    const clean = (name.trim() || 'Guest Learner').slice(0, 80);
    setState((prev) => ({
      ...prev,
      progress: { ...prev.progress, learnerName: clean },
    }));
    if (!user || !user.emailVerified) {
      writeLocalPreview({ learnerName: clean });
      return;
    }
    try {
      await updateDoc(doc(db, 'users', user.uid), {
        displayName: clean,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `users/${user.uid}`);
    }
  };

  const persistCompletedLessons = async (nextIds: string[]) => {
    setState((prev) => ({
      ...prev,
      progress: { ...prev.progress, completedLessonIds: nextIds },
    }));
    if (!user || !user.emailVerified) {
      writeLocalPreview({ completedLessonIds: nextIds });
      showToast('Progress saved locally', 'Sign in with Google anytime to sync across devices.', 'info');
      return;
    }
    try {
      await updateDoc(doc(db, 'users', user.uid), {
        displayName: state.progress.learnerName.slice(0, 80),
        completedLessonIds: nextIds.slice(0, 300),
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `users/${user.uid}`);
    }
  };

  const toggleLessonComplete = async (lessonId: string) => {
    const exists = state.progress.completedLessonIds.includes(lessonId);
    const nextIds = exists
      ? state.progress.completedLessonIds.filter((id) => id !== lessonId)
      : [...state.progress.completedLessonIds, lessonId];
    await persistCompletedLessons(nextIds);
  };

  const markLessonComplete = async (lessonId: string) => {
    if (state.progress.completedLessonIds.includes(lessonId)) return;
    await persistCompletedLessons([...state.progress.completedLessonIds, lessonId]);
  };

  const saveQuizAttempt = async (lessonId: string, attempt: QuizAttempt) => {
    const existing = state.progress.quizAttempts[lessonId];
    const bestScore = existing ? Math.max(existing.bestScore, attempt.bestScore) : attempt.bestScore;
    const passed = existing ? existing.passed || attempt.passed : attempt.passed;
    const merged: QuizAttempt = { ...attempt, bestScore, passed };
    const nextCompleted =
      attempt.passed && !state.progress.completedLessonIds.includes(lessonId)
        ? [...state.progress.completedLessonIds, lessonId]
        : state.progress.completedLessonIds;

    setState((prev) => ({
      ...prev,
      progress: {
        ...prev.progress,
        completedLessonIds: nextCompleted,
        quizAttempts: {
          ...prev.progress.quizAttempts,
          [lessonId]: merged,
        },
      },
    }));

    if (!user || !user.emailVerified) {
      writeLocalPreview({
        completedLessonIds: nextCompleted,
        quizAttempts: {
          ...state.progress.quizAttempts,
          [lessonId]: merged,
        },
      });
      return;
    }

    const cleanLessonId = safeId(lessonId);
    try {
      await setDoc(doc(db, `users/${user.uid}/quizAttempts`, cleanLessonId), {
        lessonId: cleanLessonId,
        bestScore,
        total: attempt.total,
        passed,
        selectedAnswers: attempt.selectedAnswers,
        updatedAt: serverTimestamp(),
      });
      if (attempt.passed) {
        await updateDoc(doc(db, 'users', user.uid), {
          completedLessonIds: nextCompleted.slice(0, 300),
          updatedAt: serverTimestamp(),
        });
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `users/${user.uid}/quizAttempts/${cleanLessonId}`);
    }
  };

  const issueCertificate = async (
    courseId: string,
    recipientName: string
  ): Promise<CertificateRecord | null> => {
    if (!user || !user.emailVerified) {
      showToast('Sign in required', 'Sign in with Google to save an official certificate.', 'info');
      return null;
    }
    if (!cloudSeeded) {
      showToast(
        'Cloud curriculum not published yet',
        'Ask the instructor to publish starter courses to cloud first.',
        'info'
      );
      return null;
    }

    const cleanName = (recipientName.trim() || state.progress.learnerName || 'Learner').slice(0, 80);
    const cleanCourseId = safeId(courseId);
    const existing = state.progress.certificates[cleanCourseId];
    const credentialId =
      existing?.credentialId ||
      `JW-${cleanCourseId.slice(-4).toUpperCase()}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;

    const certPath = `users/${user.uid}/certificates/${cleanCourseId}`;
    try {
      if (existing) {
        await updateDoc(doc(db, `users/${user.uid}/certificates`, cleanCourseId), {
          recipientName: cleanName,
        });
      } else {
        await setDoc(doc(db, `users/${user.uid}/certificates`, cleanCourseId), {
          courseId: cleanCourseId,
          recipientName: cleanName,
          credentialId,
          issuedAt: serverTimestamp(),
        });
      }
      await updateDoc(doc(db, 'users', user.uid), {
        displayName: cleanName,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, certPath);
    }

    const record: CertificateRecord = {
      courseId: cleanCourseId,
      recipientName: cleanName,
      credentialId,
      issuedAt: existing?.issuedAt || new Date().toISOString(),
    };

    setState((prev) => ({
      ...prev,
      progress: {
        ...prev.progress,
        learnerName: cleanName,
        certificates: {
          ...prev.progress.certificates,
          [cleanCourseId]: record,
        },
      },
    }));
    showToast('Official Certificate Saved', `Issued for ${cleanName}`);
    return record;
  };

  const addSubscriber = async (input: Omit<Subscriber, 'id' | 'subscribedAt'>) => {
    const cleanName = input.name.trim().slice(0, 80);
    const cleanEmail = input.email.trim().toLowerCase().slice(0, 160);
    if (!cleanName) return { ok: false, error: 'Please enter your name.' };
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return { ok: false, error: 'Please enter a valid email address.' };
    }

    let activeUser = user;
    if (!activeUser) {
      activeUser = await signInWithGoogle();
      if (!activeUser) {
        return { ok: false, error: 'Google sign-in is needed to save your subscription.' };
      }
    }

    const uid = activeUser.uid;
    const subRef = doc(db, 'subscribers', uid);
    try {
      const existingSnap = await getDoc(subRef);
      if (existingSnap.exists()) {
        await updateDoc(subRef, {
          name: cleanName,
          email: cleanEmail,
          trackPreference: input.trackPreference,
          plan: input.plan,
        });
      } else {
        await setDoc(subRef, {
          uid,
          name: cleanName,
          email: cleanEmail,
          trackPreference: input.trackPreference,
          plan: input.plan,
          subscribedAt: serverTimestamp(),
        });
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `subscribers/${uid}`);
    }

    const saved: Subscriber = {
      id: uid,
      uid,
      name: cleanName,
      email: cleanEmail,
      trackPreference: input.trackPreference,
      plan: input.plan,
      subscribedAt: mySubscription?.subscribedAt || new Date().toISOString(),
    };
    setMySubscription(saved);
    if (isAdmin) {
      setState((prev) => ({
        ...prev,
        subscribers: [saved, ...prev.subscribers.filter((s) => s.id !== uid)],
      }));
    }
    showToast('Subscribed to Joat Wix', `${cleanEmail} saved to cloud roster.`);
    return { ok: true };
  };

  const removeSubscriber = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'subscribers', id));
      setState((prev) => ({
        ...prev,
        subscribers: prev.subscribers.filter((s) => s.id !== id),
      }));
      if (mySubscription?.id === id) setMySubscription(null);
      showToast('Subscriber removed', undefined, 'info');
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `subscribers/${id}`);
    }
  };

  const addQuestion = async (input: {
    courseId: string;
    lessonId: string;
    authorName: string;
    title: string;
    body: string;
  }) => {
    let activeUser = user;
    if (!activeUser) {
      activeUser = await signInWithGoogle();
      if (!activeUser) return;
    }
    if (!cloudSeeded) {
      showToast('Publish curriculum first', 'Instructor must seed courses to cloud before posting Q&A.', 'info');
      return;
    }

    const threadId = `qna-${Date.now()}`;
    const cleanCourseId = safeId(input.courseId);
    const cleanLessonId = safeId(input.lessonId);
    const cleanAuthor = (input.authorName.trim() || activeUser.displayName || 'Student').slice(0, 80);
    const cleanTitle = input.title.trim().slice(0, 180);
    const cleanBody = input.body.trim().slice(0, 2000);

    try {
      await setDoc(doc(db, 'qna', threadId), {
        id: threadId,
        courseId: cleanCourseId,
        lessonId: cleanLessonId,
        authorUid: activeUser.uid,
        authorName: cleanAuthor,
        title: cleanTitle,
        body: cleanBody,
        visibility: 'public',
        upvotes: 1,
        resolved: false,
        createdAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `qna/${threadId}`);
    }

    const nextUpvoted = [...upvotedThreadIds, threadId];
    setUpvotedThreadIds(nextUpvoted);
    localStorage.setItem(LOCAL_PREVIEW_KEY, JSON.stringify({ upvotedThreadIds: nextUpvoted }));

    const thread: QuestionThread = {
      id: threadId,
      courseId: cleanCourseId,
      lessonId: cleanLessonId,
      authorUid: activeUser.uid,
      authorName: cleanAuthor,
      title: cleanTitle,
      body: cleanBody,
      createdAt: new Date().toISOString(),
      upvotes: 1,
      upvotedByMe: true,
      resolved: false,
      replies: [],
    };
    setState((prev) => ({ ...prev, qnaThreads: [thread, ...prev.qnaThreads] }));
    showToast('Question posted', 'Saved to cloud Q&A.');
  };

  const addReply = async (
    threadId: string,
    input: { authorName: string; authorRole: 'student' | 'instructor'; body: string }
  ) => {
    let activeUser = user;
    if (!activeUser) {
      activeUser = await signInWithGoogle();
      if (!activeUser) return;
    }
    if (!cloudSeeded) {
      showToast('Publish curriculum first', 'Seed starter curriculum to cloud to enable live Q&A.', 'info');
      return;
    }

    const replyId = `rep-${Date.now()}`;
    const roleToUse: 'student' | 'instructor' =
      input.authorRole === 'instructor' && isAdminUser(activeUser) ? 'instructor' : 'student';
    const cleanAuthor = (input.authorName.trim() || activeUser.displayName || 'Learner').slice(0, 80);
    const cleanBody = input.body.trim().slice(0, 2000);

    try {
      await setDoc(doc(db, `qna/${threadId}/replies`, replyId), {
        id: replyId,
        authorUid: activeUser.uid,
        authorName: cleanAuthor,
        authorRole: roleToUse,
        body: cleanBody,
        createdAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `qna/${threadId}/replies/${replyId}`);
    }

    const reply: Reply = {
      id: replyId,
      authorUid: activeUser.uid,
      authorName: cleanAuthor,
      authorRole: roleToUse,
      body: cleanBody,
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      qnaThreads: prev.qnaThreads.map((t) =>
        t.id === threadId ? { ...t, replies: [...t.replies, reply] } : t
      ),
    }));
    showToast('Reply posted');
  };

  const toggleUpvote = async (threadId: string) => {
    if (!user) {
      await signInWithGoogle();
      return;
    }
    const thread = state.qnaThreads.find((t) => t.id === threadId);
    if (!thread) return;
    const already = upvotedThreadIds.includes(threadId);
    const nextCount = Math.max(0, thread.upvotes + (already ? -1 : 1));

    if (cloudSeeded) {
      try {
        await updateDoc(doc(db, 'qna', threadId), {
          upvotes: nextCount,
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `qna/${threadId}`);
      }
    }

    const nextUpvoted = already
      ? upvotedThreadIds.filter((id) => id !== threadId)
      : [...upvotedThreadIds, threadId];
    setUpvotedThreadIds(nextUpvoted);
    localStorage.setItem(LOCAL_PREVIEW_KEY, JSON.stringify({ upvotedThreadIds: nextUpvoted }));

    setState((prev) => ({
      ...prev,
      qnaThreads: prev.qnaThreads.map((t) =>
        t.id === threadId ? { ...t, upvotes: nextCount, upvotedByMe: !already } : t
      ),
    }));
  };

  const toggleResolve = async (threadId: string) => {
    if (!user) {
      await signInWithGoogle();
      return;
    }
    const thread = state.qnaThreads.find((t) => t.id === threadId);
    if (!thread) return;
    if (!isAdmin && thread.authorUid !== user.uid) {
      showToast('Permission required', 'Only the question author or instructor can resolve this thread.', 'error');
      return;
    }
    const nextResolved = !thread.resolved;
    if (cloudSeeded) {
      try {
        await updateDoc(doc(db, 'qna', threadId), {
          resolved: nextResolved,
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `qna/${threadId}`);
      }
    }
    setState((prev) => ({
      ...prev,
      qnaThreads: prev.qnaThreads.map((t) =>
        t.id === threadId ? { ...t, resolved: nextResolved } : t
      ),
    }));
  };

  // Admin: explicitly publish starter curriculum to Firestore once
  const seedStarterCurriculumToCloud = async () => {
    if (!isAdmin) {
      showToast('Instructor sign-in required', 'Only the lead instructor can publish to cloud.', 'error');
      return;
    }
    try {
      // Phase 1: School profile + courses (must exist before lesson rules evaluate exists(course))
      const courseBatch = writeBatch(db);
      const p = INITIAL_ACADEMY_STATE.profile;
      courseBatch.set(doc(db, 'school', 'profile'), {
        schoolName: p.schoolName.slice(0, 80),
        instructorName: p.instructorName.slice(0, 80),
        instructorRole: p.instructorRole.slice(0, 100),
        instructorBio: p.instructorBio.slice(0, 1000),
        heroHeadline: p.heroHeadline.slice(0, 160),
        heroSubheadline: p.heroSubheadline.slice(0, 400),
        schoolNotice: 'Live cloud curriculum — sign in with Google to save progress & certificates.',
        contactEmail: p.contactEmail.slice(0, 120),
        updatedAt: serverTimestamp(),
      });

      INITIAL_ACADEMY_STATE.courses.forEach((course, cIdx) => {
        const cId = safeId(course.id);
        const totalMinutes = course.lessons.reduce((s, l) => s + l.durationMinutes, 0);
        courseBatch.set(doc(db, 'courses', cId), {
          id: cId,
          title: course.title.slice(0, 140),
          track: course.track,
          level: course.level,
          summary: course.summary.slice(0, 600),
          coverImage: course.coverImage.slice(0, 300),
          status: course.status,
          orderIndex: cIdx,
          lessonCount: course.lessons.length,
          totalMinutes,
          updatedAt: serverTimestamp(),
        });
      });
      await courseBatch.commit();

      // Phase 2: Lessons (courses now exist in Firestore)
      const lessonBatch = writeBatch(db);
      INITIAL_ACADEMY_STATE.courses.forEach((course) => {
        const cId = safeId(course.id);
        course.lessons.forEach((lesson, lIdx) => {
          const lId = safeId(lesson.id);
          lessonBatch.set(doc(db, `courses/${cId}/lessons`, lId), {
            id: lId,
            courseId: cId,
            title: lesson.title.slice(0, 160),
            summary: lesson.summary.slice(0, 500),
            durationMinutes: lesson.durationMinutes,
            orderIndex: lIdx,
            videoUrl: (lesson.videoUrl || '').slice(0, 400),
            chapters: lesson.chapters.slice(0, 20),
            sections: lesson.sections.slice(0, 20),
            keyTakeaways: lesson.keyTakeaways.slice(0, 20),
            starterCode: {
              html: lesson.starterCode.html.slice(0, 20000),
              css: lesson.starterCode.css.slice(0, 20000),
              js: lesson.starterCode.js.slice(0, 20000),
            },
            quiz: lesson.quiz.slice(0, 30),
            updatedAt: serverTimestamp(),
          });
        });
      });
      await lessonBatch.commit();

      // Phase 3 & 4: Starter Q&A threads (only create missing threads, with upvotes: 1) then replies
      if (user) {
        const missingThreads: typeof INITIAL_ACADEMY_STATE.qnaThreads = [];
        for (const t of INITIAL_ACADEMY_STATE.qnaThreads) {
          const existingSnap = await getDoc(doc(db, 'qna', safeId(t.id)));
          if (!existingSnap.exists()) {
            missingThreads.push(t);
          }
        }

        if (missingThreads.length > 0) {
          const threadBatch = writeBatch(db);
          missingThreads.forEach((t) => {
            const tId = safeId(t.id);
            threadBatch.set(doc(db, 'qna', tId), {
              id: tId,
              courseId: safeId(t.courseId),
              lessonId: safeId(t.lessonId),
              authorUid: user.uid,
              authorName: t.authorName.slice(0, 80),
              title: t.title.slice(0, 180),
              body: t.body.slice(0, 2000),
              visibility: 'public',
              upvotes: 1,
              resolved: false,
              createdAt: serverTimestamp(),
            });
          });
          await threadBatch.commit();

          const replyBatch = writeBatch(db);
          let hasReplies = false;
          missingThreads.forEach((t) => {
            const tId = safeId(t.id);
            t.replies.forEach((r) => {
              hasReplies = true;
              const rId = safeId(r.id);
              replyBatch.set(doc(db, `qna/${tId}/replies`, rId), {
                id: rId,
                authorUid: user.uid,
                authorName: r.authorName.slice(0, 80),
                authorRole: r.authorRole,
                body: r.body.slice(0, 2000),
                createdAt: serverTimestamp(),
              });
            });
          });
          if (hasReplies) {
            await replyBatch.commit();
          }
        }
      }

      showToast('Curriculum published to cloud', 'All courses and lessons are now live for students.');
      await refreshCloudData();
    } catch (err) {
      if (isOfflineError(err)) {
        showToast(
          'Connection unavailable',
          'Could not reach Firestore. Check your internet connection and tap Publish again.',
          'error'
        );
        return;
      }
      const message = err instanceof Error ? err.message : 'Unable to write starter curriculum.';
      showToast('Publish failed', message, 'error');
      handleFirestoreError(err, OperationType.WRITE, 'courses');
    }
  };

  const saveCourse = async (course: Course) => {
    if (!isAdmin) return;
    const cId = safeId(course.id);
    const existingIdx = state.courses.findIndex((c) => c.id === cId);
    const orderIndex = course.orderIndex ?? (existingIdx >= 0 ? existingIdx : state.courses.length);
    const totalMinutes = course.lessons.reduce((s, l) => s + l.durationMinutes, 0);

    try {
      await setDoc(doc(db, 'courses', cId), {
        id: cId,
        title: course.title.trim().slice(0, 140),
        track: course.track,
        level: course.level,
        summary: course.summary.trim().slice(0, 600),
        coverImage: course.coverImage.slice(0, 300),
        status: course.status,
        orderIndex,
        lessonCount: course.lessons.length,
        totalMinutes,
        updatedAt: serverTimestamp(),
      });

      // If this was a brand new course with initial lessons, write those lessons too
      if (existingIdx === -1 && course.lessons.length > 0) {
        for (let i = 0; i < course.lessons.length; i++) {
          const l = course.lessons[i];
          const lId = safeId(l.id);
          await setDoc(doc(db, `courses/${cId}/lessons`, lId), {
            id: lId,
            courseId: cId,
            title: l.title.slice(0, 160),
            summary: l.summary.slice(0, 500),
            durationMinutes: l.durationMinutes,
            orderIndex: i,
            videoUrl: (l.videoUrl || '').slice(0, 400),
            chapters: l.chapters.slice(0, 20),
            sections: l.sections.slice(0, 20),
            keyTakeaways: l.keyTakeaways.slice(0, 20),
            starterCode: {
              html: l.starterCode.html.slice(0, 20000),
              css: l.starterCode.css.slice(0, 20000),
              js: l.starterCode.js.slice(0, 20000),
            },
            quiz: l.quiz.slice(0, 30),
            updatedAt: serverTimestamp(),
          });
        }
      }
      setCloudSeeded(true);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `courses/${cId}`);
    }

    setState((prev) => {
      const exists = prev.courses.some((c) => c.id === cId);
      return {
        ...prev,
        courses: exists
          ? prev.courses.map((c) => (c.id === cId ? { ...course, id: cId, orderIndex } : c))
          : [...prev.courses, { ...course, id: cId, orderIndex }],
      };
    });
    showToast('Course saved to cloud', course.title);
  };

  const deleteCourse = async (courseId: string) => {
    if (!isAdmin) return;
    const target = state.courses.find((c) => c.id === courseId);
    try {
      if (target) {
        for (const l of target.lessons) {
          await deleteDoc(doc(db, `courses/${courseId}/lessons`, l.id));
        }
      }
      await deleteDoc(doc(db, 'courses', courseId));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `courses/${courseId}`);
    }
    setState((prev) => ({
      ...prev,
      courses: prev.courses.filter((c) => c.id !== courseId),
    }));
    showToast('Course deleted from cloud', undefined, 'info');
  };

  const toggleCourseStatus = async (courseId: string) => {
    if (!isAdmin) return;
    const target = state.courses.find((c) => c.id === courseId);
    if (!target) return;
    const nextStatus = target.status === 'published' ? 'draft' : 'published';
    try {
      await updateDoc(doc(db, 'courses', courseId), {
        status: nextStatus,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `courses/${courseId}`);
    }
    setState((prev) => ({
      ...prev,
      courses: prev.courses.map((c) => (c.id === courseId ? { ...c, status: nextStatus } : c)),
    }));
    showToast(nextStatus === 'published' ? 'Course published' : 'Moved to draft');
  };

  const saveLesson = async (courseId: string, lesson: Lesson) => {
    if (!isAdmin) return;
    const cId = safeId(courseId);
    const lId = safeId(lesson.id);
    const course = state.courses.find((c) => c.id === cId);
    const existingIdx = course ? course.lessons.findIndex((l) => l.id === lId) : -1;
    const orderIndex = existingIdx >= 0 ? existingIdx : course?.lessons.length || 0;

    try {
      await setDoc(doc(db, `courses/${cId}/lessons`, lId), {
        id: lId,
        courseId: cId,
        title: lesson.title.trim().slice(0, 160),
        summary: lesson.summary.trim().slice(0, 500),
        durationMinutes: Math.max(1, lesson.durationMinutes),
        orderIndex,
        videoUrl: (lesson.videoUrl || '').slice(0, 400),
        chapters: lesson.chapters.slice(0, 20),
        sections: lesson.sections.slice(0, 20),
        keyTakeaways: lesson.keyTakeaways.slice(0, 20),
        starterCode: {
          html: lesson.starterCode.html.slice(0, 20000),
          css: lesson.starterCode.css.slice(0, 20000),
          js: lesson.starterCode.js.slice(0, 20000),
        },
        quiz: lesson.quiz.slice(0, 30),
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `courses/${cId}/lessons/${lId}`);
    }

    setState((prev) => ({
      ...prev,
      courses: prev.courses.map((c) => {
        if (c.id !== cId) return c;
        const exists = c.lessons.some((l) => l.id === lId);
        return {
          ...c,
          lessons: exists
            ? c.lessons.map((l) => (l.id === lId ? { ...lesson, id: lId } : l))
            : [...c.lessons, { ...lesson, id: lId }],
        };
      }),
    }));
    showToast('Lesson published to cloud', lesson.title);
  };

  const deleteLesson = async (courseId: string, lessonId: string) => {
    if (!isAdmin) return;
    try {
      await deleteDoc(doc(db, `courses/${courseId}/lessons`, lessonId));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `courses/${courseId}/lessons/${lessonId}`);
    }
    setState((prev) => ({
      ...prev,
      courses: prev.courses.map((c) =>
        c.id === courseId ? { ...c, lessons: c.lessons.filter((l) => l.id !== lessonId) } : c
      ),
    }));
    showToast('Lesson removed', undefined, 'info');
  };

  const reorderLesson = async (courseId: string, lessonId: string, direction: 'up' | 'down') => {
    if (!isAdmin) return;
    const course = state.courses.find((c) => c.id === courseId);
    if (!course) return;
    const index = course.lessons.findIndex((l) => l.id === lessonId);
    if (index === -1) return;
    const target = direction === 'up' ? index - 1 : index + 1;
    if (target < 0 || target >= course.lessons.length) return;

    const nextLessons = [...course.lessons];
    const [moved] = nextLessons.splice(index, 1);
    nextLessons.splice(target, 0, moved);

    try {
      const batch = writeBatch(db);
      nextLessons.forEach((l, idx) => {
        batch.update(doc(db, `courses/${courseId}/lessons`, l.id), {
          orderIndex: idx,
          updatedAt: serverTimestamp(),
        });
      });
      await batch.commit();
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `courses/${courseId}/lessons`);
    }

    setState((prev) => ({
      ...prev,
      courses: prev.courses.map((c) => (c.id === courseId ? { ...c, lessons: nextLessons } : c)),
    }));
  };

  const updateProfile = async (profile: SchoolProfile) => {
    if (!isAdmin) return;
    try {
      await setDoc(doc(db, 'school', 'profile'), {
        schoolName: profile.schoolName.trim().slice(0, 80),
        instructorName: profile.instructorName.trim().slice(0, 80),
        instructorRole: profile.instructorRole.trim().slice(0, 100),
        instructorBio: profile.instructorBio.trim().slice(0, 1000),
        heroHeadline: profile.heroHeadline.trim().slice(0, 160),
        heroSubheadline: profile.heroSubheadline.trim().slice(0, 400),
        schoolNotice: profile.schoolNotice.trim().slice(0, 240),
        contactEmail: profile.contactEmail.trim().slice(0, 120),
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'school/profile');
    }
    setState((prev) => ({ ...prev, profile }));
    showToast('School profile saved to cloud');
  };

  return (
    <AcademyContext.Provider
      value={{
        state,
        user,
        authReady,
        isAdmin,
        cloudSeeded,
        loadingCloud,
        activeView,
        activeCourseId,
        activeLessonId,
        catalogTrackFilter,
        setCatalogTrackFilter,
        playgroundDraft,
        subscribeModalOpen,
        setSubscribeModalOpen,
        toasts,
        dismissToast,
        showToast,
        navigate,
        openInPlayground,
        signingIn,
        signInWithGoogle,
        signOutUser,
        setLearnerName,
        toggleLessonComplete,
        markLessonComplete,
        saveQuizAttempt,
        issueCertificate,
        mySubscription,
        addSubscriber,
        removeSubscriber,
        addQuestion,
        addReply,
        toggleUpvote,
        toggleResolve,
        seedStarterCurriculumToCloud,
        saveCourse,
        deleteCourse,
        toggleCourseStatus,
        saveLesson,
        deleteLesson,
        reorderLesson,
        updateProfile,
        refreshCloudData,
      }}
    >
      {children}
    </AcademyContext.Provider>
  );
}

export function useAcademy() {
  const ctx = useContext(AcademyContext);
  if (!ctx) throw new Error('useAcademy must be used inside AcademyProvider');
  return ctx;
}
