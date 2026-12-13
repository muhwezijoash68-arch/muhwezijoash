import React, { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Download,
  ExternalLink,
  Plus,
  RotateCcw,
  Share2,
  Trash2,
} from 'lucide-react';
import { useAcademy } from '../context/AcademyContext';
import { ASSETS } from '../data/seedData';
import { Course, CourseLevel, Lesson, QuizQuestion, SchoolProfile, TrackId } from '../types';

type StudioTab = 'curriculum' | 'subscribers' | 'qna' | 'profile';

function createEmptyLesson(): Lesson {
  const id = `lesson-${Date.now()}`;
  return {
    id,
    title: 'New Lesson Title',
    summary: 'Short explanation of what students will build or understand in this lesson.',
    durationMinutes: 15,
    videoUrl: '',
    chapters: [
      {
        id: `ch-${Date.now()}`,
        title: 'Introduction & Core Concept',
        timestampSec: 0,
        caption: 'Overview of the main idea and practical example.',
        codeSnippet: `console.log("Ready to learn!");`,
      },
    ],
    sections: [
      {
        id: `sec-${Date.now()}`,
        heading: 'Core Walkthrough',
        body: 'Write your step-by-step lesson explanation here. Learners can also edit the starter code attached to this lesson.',
        codeLabel: 'example.js',
        code: `const topic = "New Lesson";\nconsole.log(topic);`,
      },
    ],
    keyTakeaways: ['Summarize the key concept students should practice.'],
    starterCode: {
      html: `<div class="box"><h2>Practice Lab</h2><p id="out">Edit me!</p></div>`,
      css: `body { background: #090b0e; color: #f1f5f9; font-family: system-ui, sans-serif; padding: 24px; }
.box { background: #11151b; border: 1px solid #222935; padding: 20px; border-radius: 12px; }`,
      js: `console.log("Lesson starter code ready");`,
    },
    quiz: [
      {
        id: `q-${Date.now()}`,
        prompt: 'What is the main focus of this lesson?',
        options: ['Practical application', 'Unrelated theory', 'Skipping exercises', 'None of the above'],
        correctIndex: 0,
        explanation: 'Every lesson at Joat Wix focuses on practical application.',
      },
    ],
  };
}

export function StudioView() {
  const {
    state,
    user,
    authReady,
    signingIn,
    isAdmin,
    cloudSeeded,
    signInWithGoogle,
    signOutUser,
    seedStarterCurriculumToCloud,
    refreshCloudData,
    navigate,
    saveCourse,
    deleteCourse,
    toggleCourseStatus,
    saveLesson,
    deleteLesson,
    reorderLesson,
    removeSubscriber,
    addReply,
    toggleResolve,
    updateProfile,
    showToast,
  } = useAcademy();

  const [tab, setTab] = useState<StudioTab>('curriculum');
  const [selectedCourseId, setSelectedCourseId] = useState<string>(state.courses[0]?.id || '');
  const [selectedLessonId, setSelectedLessonId] = useState<string>(
    state.courses[0]?.lessons[0]?.id || ''
  );

  // Course draft
  const selectedCourse =
    state.courses.find((c) => c.id === selectedCourseId) || state.courses[0];
  const [courseDraft, setCourseDraft] = useState<Course | null>(selectedCourse || null);
  const [confirmDeleteCourseId, setConfirmDeleteCourseId] = useState<string | null>(null);

  // Lesson draft
  const selectedLesson =
    selectedCourse?.lessons.find((l) => l.id === selectedLessonId) ||
    selectedCourse?.lessons[0];
  const [lessonDraft, setLessonDraft] = useState<Lesson | null>(selectedLesson || null);

  // Subscribers filter
  const [subSearch, setSubSearch] = useState('');
  const [subTrackFilter, setSubTrackFilter] = useState<string>('All');

  // Q&A inbox
  const [qnaFilter, setQnaFilter] = useState<'all' | 'open' | 'resolved'>('open');
  const [studioReplies, setStudioReplies] = useState<Record<string, string>>({});

  // School Profile draft
  const [profileDraft, setProfileDraft] = useState<SchoolProfile>(state.profile);
  const [confirmReset, setConfirmReset] = useState(false);
  const [seedingCloud, setSeedingCloud] = useState(false);

  useEffect(() => {
    setProfileDraft(state.profile);
  }, [state.profile]);

  useEffect(() => {
    if (selectedCourse) {
      setCourseDraft(selectedCourse);
      if (!selectedCourse.lessons.some((l) => l.id === selectedLessonId)) {
        setSelectedLessonId(selectedCourse.lessons[0]?.id || '');
      }
    } else {
      setCourseDraft(null);
    }
  }, [selectedCourseId, state.courses]);

  useEffect(() => {
    setLessonDraft(selectedLesson || null);
  }, [selectedLessonId, selectedCourseId, state.courses]);

  const handleCreateCourse = () => {
    const newLesson = createEmptyLesson();
    const newCourse: Course = {
      id: `course-${Date.now()}`,
      title: 'Untitled Course',
      track: 'programming',
      level: 'Beginner',
      summary: 'Describe what learners will build in this course.',
      coverImage: ASSETS.trackProgramming,
      status: 'draft',
      lessons: [newLesson],
    };
    saveCourse(newCourse);
    setSelectedCourseId(newCourse.id);
    setSelectedLessonId(newLesson.id);
  };

  const handleSaveCourseForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!courseDraft) return;
    const latestFromStore = state.courses.find((c) => c.id === courseDraft.id);
    saveCourse({
      ...courseDraft,
      coverImage:
        courseDraft.track === 'programming' ? ASSETS.trackProgramming : ASSETS.trackWebsites,
      lessons: latestFromStore ? latestFromStore.lessons : courseDraft.lessons,
    });
  };

  const handleAddLesson = () => {
    if (!selectedCourse) return;
    const fresh = createEmptyLesson();
    saveLesson(selectedCourse.id, fresh);
    setSelectedLessonId(fresh.id);
  };

  const handleSaveLessonForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCourse || !lessonDraft) return;
    saveLesson(selectedCourse.id, lessonDraft);
  };

  const updateQuizQuestion = (idx: number, patch: Partial<QuizQuestion>) => {
    if (!lessonDraft) return;
    const nextQuiz = lessonDraft.quiz.map((q, i) => (i === idx ? { ...q, ...patch } : q));
    setLessonDraft({ ...lessonDraft, quiz: nextQuiz });
  };

  const addQuizQuestion = () => {
    if (!lessonDraft) return;
    setLessonDraft({
      ...lessonDraft,
      quiz: [
        ...lessonDraft.quiz,
        {
          id: `q-${Date.now()}`,
          prompt: 'New quiz question',
          options: ['Option A', 'Option B', 'Option C', 'Option D'],
          correctIndex: 0,
          explanation: 'Explain why the right answer is correct.',
        },
      ],
    });
  };

  const removeQuizQuestion = (idx: number) => {
    if (!lessonDraft) return;
    setLessonDraft({
      ...lessonDraft,
      quiz: lessonDraft.quiz.filter((_, i) => i !== idx),
    });
  };

  // Subscribers filtering & CSV export
  const filteredSubscribers = state.subscribers.filter((s) => {
    if (subTrackFilter !== 'All' && s.trackPreference !== subTrackFilter) return false;
    if (subSearch.trim()) {
      const q = subSearch.trim().toLowerCase();
      if (!s.name.toLowerCase().includes(q) && !s.email.toLowerCase().includes(q)) return false;
    }
    return true;
  });

  const handleExportCsv = () => {
    const header = 'Name,Email,Track Preference,Plan Tier,Subscribed At\n';
    const rows = filteredSubscribers
      .map(
        (s) =>
          `"${s.name.replace(/"/g, '""')}","${s.email}","${s.trackPreference}","${s.plan}","${s.subscribedAt}"`
      )
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'joat-wix-subscribers.csv';
    a.click();
    URL.revokeObjectURL(url);
    showToast('CSV exported', `${filteredSubscribers.length} subscriber record(s) saved.`);
  };

  // Q&A inbox filtering
  const filteredQna = state.qnaThreads.filter((t) => {
    if (qnaFilter === 'open') return !t.resolved;
    if (qnaFilter === 'resolved') return t.resolved;
    return true;
  });

  const openQuestionCount = state.qnaThreads.filter((t) => !t.resolved).length;

  if (!authReady) {
    return (
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 py-20 text-center text-sm text-[#94A3B8]">
        Checking studio session...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 py-12 md:py-16">
        <div className="mx-auto max-w-lg rounded-xl border border-[#222935] bg-[#11151B] p-6 sm:p-8 space-y-4">
          <p className="text-xs font-medium text-[#E5A93B]">Lead Instructor Access</p>
          <h1 className="font-display text-2xl font-bold text-[#F1F5F9]">
            Sign in to open Instructor Studio
          </h1>
          <p className="text-sm leading-relaxed text-[#94A3B8]">
            Publishing courses, editing lessons, viewing subscriber emails, and answering Q&amp;A require your verified instructor Google account (
            <span className="text-[#F1F5F9] font-medium">{state.profile.contactEmail}</span>).
          </p>
          <div className="pt-2 flex flex-wrap gap-3">
            <button
              type="button"
              disabled={signingIn}
              onClick={() => void signInWithGoogle()}
              className="rounded-lg bg-[#E5A93B] px-5 min-h-[44px] py-2.5 text-sm font-semibold text-[#090B0E] hover:bg-[#F0B94E] disabled:opacity-60 cursor-pointer"
            >
              {signingIn ? 'Opening Google Sign-In...' : 'Sign In with Google'}
            </button>
            <button
              type="button"
              onClick={() => navigate('courses')}
              className="rounded-lg border border-[#222935] bg-[#171C24] px-4 min-h-[44px] py-2.5 text-sm font-medium text-[#F1F5F9] cursor-pointer"
            >
              Browse Courses
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 py-12 md:py-16">
        <div className="mx-auto max-w-lg rounded-xl border border-[#222935] bg-[#11151B] p-6 sm:p-8 space-y-4">
          <p className="text-xs font-medium text-[#E5A93B]">Student Account Signed In</p>
          <h1 className="font-display text-2xl font-bold text-[#F1F5F9]">
            Instructor Studio is restricted
          </h1>
          <p className="text-sm leading-relaxed text-[#94A3B8]">
            You are signed in as <strong className="text-[#F1F5F9]">{user.email}</strong>. Course publishing and subscriber management are reserved for the lead instructor account.
          </p>
          <div className="pt-2 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => navigate('courses')}
              className="rounded-lg bg-[#E5A93B] px-5 py-2.5 text-sm font-semibold text-[#090B0E] hover:bg-[#F0B94E] cursor-pointer"
            >
              Go to Courses
            </button>
            <button
              type="button"
              onClick={() => void signOutUser()}
              className="rounded-lg border border-[#222935] bg-[#171C24] px-4 py-2.5 text-sm font-medium text-[#F1F5F9] cursor-pointer"
            >
              Sign Out
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1200px] px-4 sm:px-6 py-8 md:py-10 space-y-8">
      {/* Studio Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#222935] pb-6">
        <div>
          <p className="text-xs font-medium text-[#E5A93B]">
            Lead Instructor Workspace · {state.profile.instructorName}
          </p>
          <h1 className="mt-1 font-display text-3xl md:text-4xl font-bold tracking-tight text-[#F1F5F9]">
            Instructor Studio
          </h1>
          <p className="mt-2 text-sm text-[#94A3B8] max-w-[64ch]">
            Publish courses, write lessons and quizzes, attach starter playground code, answer student questions, and export subscriber lists.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(window.location.origin);
                showToast('School link copied', window.location.origin);
              } catch {
                showToast('Share link', window.location.origin, 'info');
              }
            }}
            className="inline-flex items-center gap-2 rounded-lg border border-[#222935] bg-[#11151B] px-3.5 min-h-[44px] py-2 text-xs font-medium text-[#F1F5F9] hover:border-[#E5A93B] cursor-pointer whitespace-nowrap shrink-0"
          >
            <Share2 className="w-3.5 h-3.5 text-[#E5A93B]" />
            Copy School Link
          </button>
          <button
            type="button"
            onClick={handleCreateCourse}
            className="inline-flex items-center gap-2 rounded-lg bg-[#E5A93B] px-4 min-h-[44px] py-2.5 text-sm font-semibold text-[#090B0E] hover:bg-[#F0B94E] cursor-pointer whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" />
            New Course
          </button>
        </div>
      </div>

      {!cloudSeeded && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border border-[#E5A93B]/50 bg-[#E5A93B]/10 p-5">
          <div>
            <h2 className="font-display text-base font-semibold text-[#F1F5F9]">
              Starter curriculum is not published to Cloud Firestore yet
            </h2>
            <p className="mt-1 text-xs text-[#CBD5E1]">
              Publish the 6 starter courses, lessons, quizzes, and school profile to your live database so students across every device can learn, save certificates, and post Q&amp;A.
            </p>
          </div>
          <button
            type="button"
            disabled={seedingCloud}
            onClick={() => {
              setSeedingCloud(true);
              void seedStarterCurriculumToCloud().finally(() => setSeedingCloud(false));
            }}
            className="rounded-lg bg-[#E5A93B] px-4 min-h-[44px] py-2.5 text-xs font-semibold text-[#090B0E] hover:bg-[#F0B94E] disabled:opacity-60 cursor-pointer whitespace-nowrap shrink-0"
          >
            {seedingCloud ? 'Publishing to Cloud...' : 'Publish Starter Curriculum to Cloud'}
          </button>
        </div>
      )}

      {/* Studio Navigation Tabs */}
      <div className="flex overflow-x-auto gap-1 border-b border-[#222935] -mx-4 px-4 sm:mx-0 sm:px-0">
        {(
          [
            { id: 'curriculum', label: `Courses & Lessons (${state.courses.length})` },
            { id: 'subscribers', label: `Subscribers (${state.subscribers.length})` },
            { id: 'qna', label: `Q&A Inbox (${openQuestionCount} open)` },
            { id: 'profile', label: 'School Profile' },
          ] as const
        ).map((item) => {
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`relative px-4 py-2.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                active ? 'text-[#E5A93B]' : 'text-[#94A3B8] hover:text-[#F1F5F9]'
              }`}
            >
              {item.label}
              {active && (
                <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[2px] bg-[#E5A93B]" />
              )}
            </button>
          );
        })}
      </div>

      {/* TAB 1: Courses & Lessons */}
      {tab === 'curriculum' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Course List Column */}
          <div className="lg:col-span-4 space-y-3">
            <h2 className="font-display text-base font-semibold text-[#F1F5F9]">Your Courses</h2>
            {state.courses.map((c) => {
              const active = selectedCourse?.id === c.id;
              return (
                <div
                  key={c.id}
                  className={`rounded-xl border p-4 space-y-3 transition-colors ${
                    active ? 'border-[#E5A93B] bg-[#151A22]' : 'border-[#222935] bg-[#11151B]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCourseId(c.id);
                      setSelectedLessonId(c.lessons[0]?.id || '');
                    }}
                    className="w-full text-left cursor-pointer"
                  >
                    <p className="text-xs text-[#94A3B8]">
                      <span>{c.track === 'programming' ? 'Programming' : 'Websites'}</span>
                      <span aria-hidden="true"> · </span>
                      <span className={c.status === 'published' ? 'text-[#22A06B]' : 'text-[#E5A93B]'}>
                        {c.status === 'published' ? 'Published' : 'Draft'}
                      </span>
                      <span aria-hidden="true"> · </span>
                      <span className="font-mono tabular-nums">{c.lessons.length} lessons</span>
                    </p>
                    <p className="mt-1 text-sm font-semibold text-[#F1F5F9]">{c.title}</p>
                  </button>

                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#222935]">
                    <button
                      type="button"
                      onClick={() => toggleCourseStatus(c.id)}
                      className="text-xs font-medium text-[#94A3B8] hover:text-[#F1F5F9] cursor-pointer"
                    >
                      {c.status === 'published' ? 'Unpublish' : 'Publish'}
                    </button>

                    <div className="flex items-center gap-2">
                      {c.lessons[0] && (
                        <button
                          type="button"
                          onClick={() =>
                            navigate('lesson', { courseId: c.id, lessonId: c.lessons[0].id })
                          }
                          className="inline-flex items-center gap-1 text-xs text-[#E5A93B] hover:underline cursor-pointer"
                        >
                          Preview
                          <ExternalLink className="w-3 h-3" />
                        </button>
                      )}
                      {confirmDeleteCourseId === c.id ? (
                        <button
                          type="button"
                          onClick={() => {
                            deleteCourse(c.id);
                            setConfirmDeleteCourseId(null);
                          }}
                          className="text-xs font-semibold text-[#E05252] cursor-pointer"
                        >
                          Confirm Delete
                        </button>
                      ) : (
                        <button
                          type="button"
                          aria-label={`Delete ${c.title}`}
                          onClick={() => setConfirmDeleteCourseId(c.id)}
                          className="text-[#64748B] hover:text-[#E05252] p-1 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Course & Lesson Editor Column */}
          <div className="lg:col-span-8 space-y-8">
            {courseDraft && (
              <form
                onSubmit={handleSaveCourseForm}
                className="rounded-xl border border-[#222935] bg-[#11151B] p-6 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="font-display text-lg font-semibold text-[#F1F5F9]">
                    Course Details
                  </h2>
                  <button
                    type="submit"
                    className="rounded-lg bg-[#E5A93B] px-4 py-2 text-xs font-semibold text-[#090B0E] hover:bg-[#F0B94E] cursor-pointer"
                  >
                    Save Course
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <label htmlFor="studio-course-title" className="block text-xs text-[#94A3B8] mb-1">
                      Course title
                    </label>
                    <input
                      id="studio-course-title"
                      type="text"
                      required
                      value={courseDraft.title}
                      onChange={(e) => setCourseDraft({ ...courseDraft, title: e.target.value })}
                      className="w-full rounded-lg border border-[#222935] bg-[#090B0E] px-3.5 py-2 text-sm text-[#F1F5F9] focus:border-[#E5A93B] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label htmlFor="studio-course-track" className="block text-xs text-[#94A3B8] mb-1">
                      Track
                    </label>
                    <select
                      id="studio-course-track"
                      value={courseDraft.track}
                      onChange={(e) =>
                        setCourseDraft({ ...courseDraft, track: e.target.value as TrackId })
                      }
                      className="w-full rounded-lg border border-[#222935] bg-[#090B0E] px-3 py-2 text-sm text-[#F1F5F9]"
                    >
                      <option value="programming">How to Program</option>
                      <option value="websites">Website Building &amp; Portfolios</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="studio-course-level" className="block text-xs text-[#94A3B8] mb-1">
                      Level
                    </label>
                    <select
                      id="studio-course-level"
                      value={courseDraft.level}
                      onChange={(e) =>
                        setCourseDraft({ ...courseDraft, level: e.target.value as CourseLevel })
                      }
                      className="w-full rounded-lg border border-[#222935] bg-[#090B0E] px-3 py-2 text-sm text-[#F1F5F9]"
                    >
                      <option value="Beginner">Beginner</option>
                      <option value="Intermediate">Intermediate</option>
                    </select>
                  </div>

                  <div className="sm:col-span-2">
                    <label htmlFor="studio-course-summary" className="block text-xs text-[#94A3B8] mb-1">
                      Summary
                    </label>
                    <textarea
                      id="studio-course-summary"
                      rows={2}
                      value={courseDraft.summary}
                      onChange={(e) => setCourseDraft({ ...courseDraft, summary: e.target.value })}
                      className="w-full rounded-lg border border-[#222935] bg-[#090B0E] px-3.5 py-2 text-sm text-[#F1F5F9]"
                    />
                  </div>
                </div>
              </form>
            )}

            {/* Lessons inside Selected Course */}
            {selectedCourse && (
              <div className="rounded-xl border border-[#222935] bg-[#11151B] p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="font-display text-lg font-semibold text-[#F1F5F9]">
                    Lessons in {selectedCourse.title}
                  </h2>
                  <button
                    type="button"
                    onClick={handleAddLesson}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#222935] bg-[#171C24] px-3.5 py-2 text-xs font-semibold text-[#F1F5F9] hover:border-[#E5A93B] hover:text-[#E5A93B] cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Lesson
                  </button>
                </div>

                {/* Lesson Selector Strip */}
                <div className="space-y-2">
                  {selectedCourse.lessons.map((l, idx) => {
                    const isSelected = lessonDraft?.id === l.id;
                    return (
                      <div
                        key={l.id}
                        className={`flex items-center justify-between gap-3 rounded-lg border px-3.5 py-2.5 ${
                          isSelected
                            ? 'border-[#E5A93B] bg-[#171C24]'
                            : 'border-[#222935] bg-[#0D1016]'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => setSelectedLessonId(l.id)}
                          className="flex-1 text-left text-sm font-medium text-[#F1F5F9] cursor-pointer truncate"
                        >
                          <span className="font-mono text-xs text-[#94A3B8] mr-2 tabular-nums">
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                          {l.title}
                        </button>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            aria-label="Move lesson up"
                            disabled={idx === 0}
                            onClick={() => reorderLesson(selectedCourse.id, l.id, 'up')}
                            className="p-1 text-[#94A3B8] hover:text-[#F1F5F9] disabled:opacity-30 cursor-pointer"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            aria-label="Move lesson down"
                            disabled={idx === selectedCourse.lessons.length - 1}
                            onClick={() => reorderLesson(selectedCourse.id, l.id, 'down')}
                            className="p-1 text-[#94A3B8] hover:text-[#F1F5F9] disabled:opacity-30 cursor-pointer"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            aria-label={`Delete lesson ${l.title}`}
                            onClick={() => deleteLesson(selectedCourse.id, l.id)}
                            className="p-1 text-[#64748B] hover:text-[#E05252] cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Selected Lesson Editor */}
                {lessonDraft && (
                  <form onSubmit={handleSaveLessonForm} className="pt-4 border-t border-[#222935] space-y-5">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <h3 className="font-display text-base font-semibold text-[#E5A93B]">
                        Editing Lesson: {lessonDraft.title}
                      </h3>
                      <button
                        type="submit"
                        className="rounded-lg bg-[#E5A93B] px-4 py-2 text-xs font-semibold text-[#090B0E] hover:bg-[#F0B94E] cursor-pointer"
                      >
                        Publish Lesson Changes
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div className="sm:col-span-2">
                        <label htmlFor="studio-lesson-title" className="block text-xs text-[#94A3B8] mb-1">
                          Lesson title
                        </label>
                        <input
                          id="studio-lesson-title"
                          type="text"
                          required
                          value={lessonDraft.title}
                          onChange={(e) => setLessonDraft({ ...lessonDraft, title: e.target.value })}
                          className="w-full rounded-lg border border-[#222935] bg-[#090B0E] px-3 py-2 text-sm text-[#F1F5F9]"
                        />
                      </div>

                      <div>
                        <label htmlFor="studio-lesson-mins" className="block text-xs text-[#94A3B8] mb-1">
                          Duration (minutes)
                        </label>
                        <input
                          id="studio-lesson-mins"
                          type="number"
                          min={1}
                          max={240}
                          value={lessonDraft.durationMinutes}
                          onChange={(e) =>
                            setLessonDraft({
                              ...lessonDraft,
                              durationMinutes: Math.max(1, Number(e.target.value) || 10),
                            })
                          }
                          className="w-full rounded-lg border border-[#222935] bg-[#090B0E] px-3 py-2 text-sm text-[#F1F5F9] font-mono tabular-nums"
                        />
                      </div>

                      <div className="sm:col-span-3">
                        <label htmlFor="studio-lesson-summary" className="block text-xs text-[#94A3B8] mb-1">
                          Lesson summary
                        </label>
                        <input
                          id="studio-lesson-summary"
                          type="text"
                          value={lessonDraft.summary}
                          onChange={(e) => setLessonDraft({ ...lessonDraft, summary: e.target.value })}
                          className="w-full rounded-lg border border-[#222935] bg-[#090B0E] px-3 py-2 text-sm text-[#F1F5F9]"
                        />
                      </div>

                      <div className="sm:col-span-3">
                        <label htmlFor="studio-lesson-video" className="block text-xs text-[#94A3B8] mb-1">
                          Video URL (optional — YouTube, Vimeo, or MP4; leave blank for interactive chapter deck)
                        </label>
                        <input
                          id="studio-lesson-video"
                          type="url"
                          value={lessonDraft.videoUrl || ''}
                          onChange={(e) => setLessonDraft({ ...lessonDraft, videoUrl: e.target.value })}
                          placeholder="https://www.youtube.com/watch?v=..."
                          className="w-full rounded-lg border border-[#222935] bg-[#090B0E] px-3 py-2 text-sm text-[#F1F5F9] placeholder-[#64748B]"
                        />
                      </div>
                    </div>

                    {/* Primary Written Guide Section */}
                    {lessonDraft.sections[0] && (
                      <div className="space-y-3 pt-2 border-t border-[#222935]">
                        <p className="text-xs font-semibold text-[#F1F5F9]">Primary Written Guide Section</p>
                        <input
                          type="text"
                          aria-label="Guide heading"
                          value={lessonDraft.sections[0].heading}
                          onChange={(e) => {
                            const next = [...lessonDraft.sections];
                            next[0] = { ...next[0], heading: e.target.value };
                            setLessonDraft({ ...lessonDraft, sections: next });
                          }}
                          className="w-full rounded-lg border border-[#222935] bg-[#090B0E] px-3 py-2 text-sm text-[#F1F5F9]"
                        />
                        <textarea
                          rows={3}
                          aria-label="Guide prose"
                          value={lessonDraft.sections[0].body}
                          onChange={(e) => {
                            const next = [...lessonDraft.sections];
                            next[0] = { ...next[0], body: e.target.value };
                            setLessonDraft({ ...lessonDraft, sections: next });
                          }}
                          className="w-full rounded-lg border border-[#222935] bg-[#090B0E] px-3 py-2 text-sm text-[#F1F5F9]"
                        />
                      </div>
                    )}

                    {/* Starter Playground Code */}
                    <div className="space-y-3 pt-2 border-t border-[#222935]">
                      <p className="text-xs font-semibold text-[#F1F5F9]">Starter Code Playground</p>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        <div>
                          <label className="block text-[11px] font-mono text-[#94A3B8] mb-1">HTML</label>
                          <textarea
                            rows={4}
                            spellCheck={false}
                            value={lessonDraft.starterCode.html}
                            onChange={(e) =>
                              setLessonDraft({
                                ...lessonDraft,
                                starterCode: { ...lessonDraft.starterCode, html: e.target.value },
                              })
                            }
                            className="code-editor w-full rounded-lg border border-[#222935] bg-[#090B0E] p-2.5 text-xs text-[#F1F5F9]"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-mono text-[#94A3B8] mb-1">CSS</label>
                          <textarea
                            rows={4}
                            spellCheck={false}
                            value={lessonDraft.starterCode.css}
                            onChange={(e) =>
                              setLessonDraft({
                                ...lessonDraft,
                                starterCode: { ...lessonDraft.starterCode, css: e.target.value },
                              })
                            }
                            className="code-editor w-full rounded-lg border border-[#222935] bg-[#090B0E] p-2.5 text-xs text-[#F1F5F9]"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-mono text-[#94A3B8] mb-1">JavaScript</label>
                          <textarea
                            rows={4}
                            spellCheck={false}
                            value={lessonDraft.starterCode.js}
                            onChange={(e) =>
                              setLessonDraft({
                                ...lessonDraft,
                                starterCode: { ...lessonDraft.starterCode, js: e.target.value },
                              })
                            }
                            className="code-editor w-full rounded-lg border border-[#222935] bg-[#090B0E] p-2.5 text-xs text-[#F1F5F9]"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Quiz Questions Editor */}
                    <div className="space-y-3 pt-2 border-t border-[#222935]">
                      <div className="flex items-center justify-between">
                        <p className="text-xs font-semibold text-[#F1F5F9]">
                          Quiz Questions ({lessonDraft.quiz.length})
                        </p>
                        <button
                          type="button"
                          onClick={addQuizQuestion}
                          className="text-xs font-medium text-[#E5A93B] hover:underline cursor-pointer"
                        >
                          + Add Question
                        </button>
                      </div>

                      {lessonDraft.quiz.map((q, qIdx) => (
                        <div
                          key={q.id}
                          className="rounded-lg border border-[#222935] bg-[#0D1016] p-4 space-y-2.5"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono text-xs text-[#94A3B8]">Question {qIdx + 1}</span>
                            <button
                              type="button"
                              onClick={() => removeQuizQuestion(qIdx)}
                              className="text-xs text-[#64748B] hover:text-[#E05252] cursor-pointer"
                            >
                              Remove
                            </button>
                          </div>
                          <input
                            type="text"
                            value={q.prompt}
                            onChange={(e) => updateQuizQuestion(qIdx, { prompt: e.target.value })}
                            className="w-full rounded-lg border border-[#222935] bg-[#090B0E] px-3 py-1.5 text-sm text-[#F1F5F9]"
                          />
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {q.options.map((opt, oIdx) => (
                              <div key={oIdx} className="flex items-center gap-2">
                                <input
                                  type="radio"
                                  name={`studio-q-${q.id}`}
                                  checked={q.correctIndex === oIdx}
                                  onChange={() => updateQuizQuestion(qIdx, { correctIndex: oIdx })}
                                  title="Mark as correct option"
                                  className="accent-[#E5A93B]"
                                />
                                <input
                                  type="text"
                                  value={opt}
                                  onChange={(e) => {
                                    const nextOpts = [...q.options];
                                    nextOpts[oIdx] = e.target.value;
                                    updateQuizQuestion(qIdx, { options: nextOpts });
                                  }}
                                  className="flex-1 rounded-md border border-[#222935] bg-[#090B0E] px-2.5 py-1 text-xs text-[#F1F5F9]"
                                />
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </form>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: Subscribers */}
      {tab === 'subscribers' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <input
                type="search"
                value={subSearch}
                onChange={(e) => setSubSearch(e.target.value)}
                placeholder="Search name or email..."
                className="rounded-lg border border-[#222935] bg-[#11151B] px-3.5 py-2 text-sm text-[#F1F5F9] placeholder-[#64748B] w-full sm:w-64 focus:border-[#E5A93B] focus:outline-none"
              />
              <select
                value={subTrackFilter}
                onChange={(e) => setSubTrackFilter(e.target.value)}
                aria-label="Filter subscribers by track"
                className="rounded-lg border border-[#222935] bg-[#11151B] px-3 py-2 text-sm text-[#F1F5F9]"
              >
                <option value="All">All Tracks</option>
                <option value="Both Tracks">Both Tracks</option>
                <option value="How to Program">How to Program</option>
                <option value="Website Building">Website Building</option>
              </select>
            </div>

            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-2 rounded-lg bg-[#E5A93B] px-4 py-2 text-xs font-semibold text-[#090B0E] hover:bg-[#F0B94E] cursor-pointer"
            >
              <Download className="w-4 h-4" />
              Export CSV
            </button>
          </div>

          <div className="overflow-x-auto rounded-xl border border-[#222935] bg-[#11151B]">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[#222935] text-xs text-[#94A3B8]">
                  <th className="py-3.5 px-4 font-medium">Name</th>
                  <th className="py-3.5 px-4 font-medium">Email</th>
                  <th className="py-3.5 px-4 font-medium">Track</th>
                  <th className="py-3.5 px-4 font-medium">Tier</th>
                  <th className="py-3.5 px-4 font-medium">Joined</th>
                  <th className="py-3.5 px-4 font-medium text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#222935]">
                {filteredSubscribers.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-10 text-center text-[#94A3B8]">
                      No subscribers match your filter.
                    </td>
                  </tr>
                ) : (
                  filteredSubscribers.map((sub) => (
                    <tr key={sub.id} className="hover:bg-[#171C24]/50">
                      <td className="py-3.5 px-4 font-medium text-[#F1F5F9]">{sub.name}</td>
                      <td className="py-3.5 px-4 font-mono text-xs text-[#CBD5E1]">{sub.email}</td>
                      <td className="py-3.5 px-4 text-[#94A3B8]">{sub.trackPreference}</td>
                      <td className="py-3.5 px-4 text-[#E5A93B] text-xs font-medium">{sub.plan}</td>
                      <td className="py-3.5 px-4 font-mono text-xs text-[#94A3B8] tabular-nums">
                        {new Date(sub.subscribedAt).toLocaleDateString()}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => removeSubscriber(sub.id)}
                          className="text-xs text-[#94A3B8] hover:text-[#E05252] cursor-pointer"
                        >
                          Remove
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: Q&A Moderation */}
      {tab === 'qna' && (
        <div className="space-y-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-[#94A3B8]">
              Answer student questions across all courses as Lead Instructor.
            </p>
            <div className="inline-flex items-center gap-1 rounded-lg border border-[#222935] bg-[#11151B] p-1">
              {(['open', 'resolved', 'all'] as const).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setQnaFilter(f)}
                  className={`rounded-md px-3 py-1 text-xs font-medium capitalize cursor-pointer ${
                    qnaFilter === f ? 'bg-[#E5A93B] text-[#090B0E]' : 'text-[#94A3B8]'
                  }`}
                >
                  {f === 'open' ? 'Open' : f === 'resolved' ? 'Resolved' : 'All'}
                </button>
              ))}
            </div>
          </div>

          {filteredQna.length === 0 ? (
            <div className="rounded-xl border border-[#222935] bg-[#11151B] p-10 text-center text-sm text-[#94A3B8]">
              No questions in this filter right now.
            </div>
          ) : (
            <div className="space-y-4">
              {filteredQna.map((thread) => {
                const course = state.courses.find((c) => c.id === thread.courseId);
                const lesson = course?.lessons.find((l) => l.id === thread.lessonId);
                return (
                  <div
                    key={thread.id}
                    className="rounded-xl border border-[#222935] bg-[#11151B] p-5 space-y-3"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="text-xs text-[#94A3B8]">
                          <span>{course?.title || 'Course'}</span>
                          <span aria-hidden="true"> · </span>
                          <span>{lesson?.title || 'Lesson'}</span>
                          <span aria-hidden="true"> · </span>
                          <span className={thread.resolved ? 'text-[#22A06B]' : 'text-[#E5A93B]'}>
                            {thread.resolved ? 'Resolved' : 'Needs Answer'}
                          </span>
                        </p>
                        <h3 className="mt-1 text-base font-semibold text-[#F1F5F9]">
                          {thread.title}
                        </h3>
                        <p className="mt-1 text-sm text-[#CBD5E1]">{thread.body}</p>
                        <p className="mt-1 text-xs text-[#64748B]">Asked by {thread.authorName}</p>
                      </div>

                      <div className="flex items-center gap-2">
                        {course && lesson && (
                          <button
                            type="button"
                            onClick={() =>
                              navigate('lesson', { courseId: course.id, lessonId: lesson.id })
                            }
                            className="rounded-lg border border-[#222935] bg-[#0D1016] px-3 py-1.5 text-xs text-[#94A3B8] hover:text-[#F1F5F9] cursor-pointer"
                          >
                            Open Lesson
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => toggleResolve(thread.id)}
                          className="inline-flex items-center gap-1 rounded-lg border border-[#222935] bg-[#0D1016] px-3 py-1.5 text-xs text-[#F1F5F9] hover:border-[#22A06B] cursor-pointer"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#22A06B]" />
                          {thread.resolved ? 'Reopen' : 'Mark Resolved'}
                        </button>
                      </div>
                    </div>

                    {thread.replies.length > 0 && (
                      <div className="border-t border-[#222935] pt-3 space-y-2 pl-4">
                        {thread.replies.map((r) => (
                          <p key={r.id} className="text-xs text-[#CBD5E1]">
                            <strong className="text-[#F1F5F9]">{r.authorName}</strong>
                            {r.authorRole === 'instructor' && (
                              <span className="text-[#E5A93B]"> (Instructor)</span>
                            )}
                            : {r.body}
                          </p>
                        ))}
                      </div>
                    )}

                    <div className="flex flex-col sm:flex-row gap-2 pt-2 border-t border-[#222935]">
                      <input
                        type="text"
                        value={studioReplies[thread.id] || ''}
                        onChange={(e) =>
                          setStudioReplies((prev) => ({ ...prev, [thread.id]: e.target.value }))
                        }
                        placeholder={`Reply as ${state.profile.instructorName}...`}
                        className="flex-1 rounded-lg border border-[#222935] bg-[#090B0E] px-3 py-2 text-sm text-[#F1F5F9]"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const txt = (studioReplies[thread.id] || '').trim();
                          if (!txt) return;
                          addReply(thread.id, {
                            authorName: state.profile.instructorName,
                            authorRole: 'instructor',
                            body: txt,
                          });
                          setStudioReplies((prev) => ({ ...prev, [thread.id]: '' }));
                        }}
                        className="rounded-lg bg-[#E5A93B] px-4 min-h-[42px] py-2 text-xs font-semibold text-[#090B0E] hover:bg-[#F0B94E] cursor-pointer whitespace-nowrap shrink-0"
                      >
                        Post Instructor Reply
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 4: School Profile */}
      {tab === 'profile' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              updateProfile(profileDraft);
            }}
            className="lg:col-span-8 rounded-xl border border-[#222935] bg-[#11151B] p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-semibold text-[#F1F5F9]">
                School &amp; Instructor Settings
              </h2>
              <button
                type="submit"
                className="rounded-lg bg-[#E5A93B] px-4 py-2 text-xs font-semibold text-[#090B0E] hover:bg-[#F0B94E] cursor-pointer"
              >
                Save Profile
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-[#94A3B8] mb-1">School name</label>
                <input
                  type="text"
                  value={profileDraft.schoolName}
                  onChange={(e) => setProfileDraft({ ...profileDraft, schoolName: e.target.value })}
                  className="w-full rounded-lg border border-[#222935] bg-[#090B0E] px-3 py-2 text-sm text-[#F1F5F9]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#94A3B8] mb-1">Lead instructor name</label>
                <input
                  type="text"
                  value={profileDraft.instructorName}
                  onChange={(e) =>
                    setProfileDraft({ ...profileDraft, instructorName: e.target.value })
                  }
                  className="w-full rounded-lg border border-[#222935] bg-[#090B0E] px-3 py-2 text-sm text-[#F1F5F9]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#94A3B8] mb-1">Instructor title</label>
                <input
                  type="text"
                  value={profileDraft.instructorRole}
                  onChange={(e) =>
                    setProfileDraft({ ...profileDraft, instructorRole: e.target.value })
                  }
                  className="w-full rounded-lg border border-[#222935] bg-[#090B0E] px-3 py-2 text-sm text-[#F1F5F9]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#94A3B8] mb-1">Contact email</label>
                <input
                  type="email"
                  value={profileDraft.contactEmail}
                  onChange={(e) =>
                    setProfileDraft({ ...profileDraft, contactEmail: e.target.value })
                  }
                  className="w-full rounded-lg border border-[#222935] bg-[#090B0E] px-3 py-2 text-sm text-[#F1F5F9]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs text-[#94A3B8] mb-1">Homepage hero headline</label>
                <input
                  type="text"
                  value={profileDraft.heroHeadline}
                  onChange={(e) =>
                    setProfileDraft({ ...profileDraft, heroHeadline: e.target.value })
                  }
                  className="w-full rounded-lg border border-[#222935] bg-[#090B0E] px-3 py-2 text-sm text-[#F1F5F9]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs text-[#94A3B8] mb-1">Homepage hero subheadline</label>
                <textarea
                  rows={2}
                  value={profileDraft.heroSubheadline}
                  onChange={(e) =>
                    setProfileDraft({ ...profileDraft, heroSubheadline: e.target.value })
                  }
                  className="w-full rounded-lg border border-[#222935] bg-[#090B0E] px-3 py-2 text-sm text-[#F1F5F9]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs text-[#94A3B8] mb-1">Instructor bio</label>
                <textarea
                  rows={3}
                  value={profileDraft.instructorBio}
                  onChange={(e) =>
                    setProfileDraft({ ...profileDraft, instructorBio: e.target.value })
                  }
                  className="w-full rounded-lg border border-[#222935] bg-[#090B0E] px-3 py-2 text-sm text-[#F1F5F9]"
                />
              </div>
            </div>
          </form>

          <div className="lg:col-span-4 rounded-xl border border-[#222935] bg-[#11151B] p-6 space-y-4">
            <h2 className="font-display text-lg font-semibold text-[#F1F5F9]">Cloud Database Sync</h2>
            <p className="text-xs leading-relaxed text-[#94A3B8]">
              Courses, lesson updates, subscriber sign-ups, student certificates, and Q&amp;A threads sync directly with your live Firebase Firestore database.
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => void refreshCloudData()}
                className="inline-flex items-center gap-2 rounded-lg border border-[#222935] bg-[#171C24] px-4 py-2 text-xs font-medium text-[#F1F5F9] hover:border-[#E5A93B] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Refresh from Cloud
              </button>
            </div>
            {confirmReset ? (
              <div className="space-y-2 pt-2 border-t border-[#222935]">
                <p className="text-xs font-medium text-[#E5A93B]">
                  Write starter courses and profile to Firestore?
                </p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      void seedStarterCurriculumToCloud();
                      setConfirmReset(false);
                    }}
                    className="rounded-lg bg-[#E5A93B] px-3.5 py-2 text-xs font-semibold text-[#090B0E] cursor-pointer"
                  >
                    Yes, Seed Cloud
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="rounded-lg border border-[#222935] px-3.5 py-2 text-xs text-[#94A3B8] cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="text-xs text-[#94A3B8] hover:text-[#E5A93B] cursor-pointer"
              >
                Re-seed Starter Curriculum
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
