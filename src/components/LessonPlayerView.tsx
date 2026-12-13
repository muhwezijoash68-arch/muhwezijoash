import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  Circle,
  MessageSquare,
  Pause,
  Play,
  RotateCcw,
  ThumbsUp,
} from 'lucide-react';
import { useAcademy } from '../context/AcademyContext';
import { Lesson } from '../types';
import { CodeSandbox } from './CodeSandbox';

type WorkspaceTab = 'guide' | 'playground' | 'quiz' | 'qna';

function getEmbedVideoUrl(rawUrl?: string): { type: 'iframe' | 'video'; src: string } | null {
  if (!rawUrl) return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return null;
    if (parsed.hostname.includes('youtube.com')) {
      const v = parsed.searchParams.get('v');
      if (v) return { type: 'iframe', src: `https://www.youtube.com/embed/${v}` };
    }
    if (parsed.hostname === 'youtu.be') {
      const id = parsed.pathname.slice(1);
      if (id) return { type: 'iframe', src: `https://www.youtube.com/embed/${id}` };
    }
    if (parsed.hostname.includes('vimeo.com')) {
      const id = parsed.pathname.split('/').filter(Boolean).pop();
      if (id) return { type: 'iframe', src: `https://player.vimeo.com/video/${id}` };
    }
    if (/\.(mp4|webm|ogg)$/i.test(parsed.pathname)) {
      return { type: 'video', src: trimmed };
    }
    return null;
  } catch {
    return null;
  }
}

export function LessonPlayerView() {
  const {
    state,
    user,
    isAdmin,
    signInWithGoogle,
    activeCourseId,
    activeLessonId,
    navigate,
    openInPlayground,
    toggleLessonComplete,
    saveQuizAttempt,
    addQuestion,
    addReply,
    toggleUpvote,
    toggleResolve,
    showToast,
  } = useAcademy();

  const course =
    state.courses.find((c) => c.id === activeCourseId) || state.courses[0];
  const lesson: Lesson | undefined =
    course?.lessons.find((l) => l.id === activeLessonId) || course?.lessons[0];

  const [activeTab, setActiveTab] = useState<WorkspaceTab>('guide');

  // Video / Interactive Chapter Player state
  const [isPlaying, setIsPlaying] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [playbackSpeed, setPlaybackSpeed] = useState<1 | 1.25 | 1.5>(1);
  const [preferEmbed, setPreferEmbed] = useState(true);

  // Quiz state
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  // Q&A state
  const [qnaFilter, setQnaFilter] = useState<'all' | 'open' | 'resolved'>('all');
  const [qTitle, setQTitle] = useState('');
  const [qBody, setQBody] = useState('');
  const [qAuthor, setQAuthor] = useState(state.progress.learnerName);
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [replyAsInstructor, setReplyAsInstructor] = useState(false);

  const totalSimSeconds = Math.max(120, (lesson?.chapters.length || 1) * 45);
  const embedInfo = getEmbedVideoUrl(lesson?.videoUrl);

  useEffect(() => {
    setIsPlaying(false);
    setElapsedSec(0);
    setQuizSubmitted(false);
    const savedAttempt = lesson ? state.progress.quizAttempts[lesson.id] : undefined;
    setSelectedAnswers(savedAttempt?.selectedAnswers || {});
  }, [lesson?.id]);

  useEffect(() => {
    if (!isPlaying) return;
    const interval = window.setInterval(() => {
      setElapsedSec((prev) => {
        const next = prev + playbackSpeed;
        if (next >= totalSimSeconds) {
          setIsPlaying(false);
          return totalSimSeconds;
        }
        return next;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [isPlaying, playbackSpeed, totalSimSeconds]);

  if (!course || !lesson) {
    return (
      <div className="mx-auto max-w-[1200px] px-6 py-16 text-center">
        <p className="text-lg font-medium text-[#F1F5F9]">No lessons available in this course yet.</p>
        <button
          type="button"
          onClick={() => navigate('courses')}
          className="mt-4 rounded-lg bg-[#E5A93B] px-5 py-2.5 text-sm font-semibold text-[#090B0E] cursor-pointer"
        >
          Back to Catalog
        </button>
      </div>
    );
  }

  const lessonIdx = course.lessons.findIndex((l) => l.id === lesson.id);
  const prevLesson = lessonIdx > 0 ? course.lessons[lessonIdx - 1] : null;
  const nextLesson = lessonIdx < course.lessons.length - 1 ? course.lessons[lessonIdx + 1] : null;
  const isCompleted = state.progress.completedLessonIds.includes(lesson.id);
  const completedInCourse = course.lessons.filter((l) =>
    state.progress.completedLessonIds.includes(l.id)
  ).length;
  const coursePct =
    course.lessons.length > 0 ? Math.round((completedInCourse / course.lessons.length) * 100) : 0;

  // Determine current chapter slide from elapsedSec
  const chapters = lesson.chapters;
  let activeChapterIdx = 0;
  for (let i = 0; i < chapters.length; i++) {
    if (elapsedSec >= chapters[i].timestampSec) {
      activeChapterIdx = i;
    }
  }
  const activeChapter = chapters[activeChapterIdx] || chapters[0];

  const formatTime = (sec: number) => {
    const whole = Math.floor(sec);
    const m = Math.floor(whole / 60);
    const s = whole % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  // Quiz calculations
  const savedQuiz = state.progress.quizAttempts[lesson.id];
  const handleGradeQuiz = (e: React.FormEvent) => {
    e.preventDefault();
    if (lesson.quiz.length === 0) return;
    const unanswered = lesson.quiz.some((q) => selectedAnswers[q.id] === undefined);
    if (unanswered) {
      showToast('Answer all questions', 'Select an option for each question before checking.', 'error');
      return;
    }
    let score = 0;
    lesson.quiz.forEach((q) => {
      if (selectedAnswers[q.id] === q.correctIndex) score += 1;
    });
    const pct = Math.round((score / lesson.quiz.length) * 100);
    const passed = pct >= 70;
    setQuizSubmitted(true);
    saveQuizAttempt(lesson.id, {
      bestScore: score,
      total: lesson.quiz.length,
      passed,
      selectedAnswers,
      updatedAt: new Date().toISOString(),
    });
    if (passed) {
      showToast('Quiz passed', `Scored ${score}/${lesson.quiz.length} (${pct}%). Lesson marked complete.`);
    } else {
      showToast('Review & retry', `Scored ${score}/${lesson.quiz.length} (${pct}%). Need 70% to pass.`, 'info');
    }
  };

  const handleRetryQuiz = () => {
    setSelectedAnswers({});
    setQuizSubmitted(false);
  };

  // Q&A threads for this lesson
  const lessonThreads = state.qnaThreads.filter((t) => t.lessonId === lesson.id);
  const filteredThreads = lessonThreads.filter((t) => {
    if (qnaFilter === 'open') return !t.resolved;
    if (qnaFilter === 'resolved') return t.resolved;
    return true;
  });

  const handleAskQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!qTitle.trim() || !qBody.trim()) return;
    addQuestion({
      courseId: course.id,
      lessonId: lesson.id,
      authorName: qAuthor,
      title: qTitle,
      body: qBody,
    });
    setQTitle('');
    setQBody('');
  };

  const handleSendReply = (threadId: string) => {
    const body = (replyDrafts[threadId] || '').trim();
    if (!body) return;
    addReply(threadId, {
      authorName: replyAsInstructor ? state.profile.instructorName : qAuthor || 'Student',
      authorRole: replyAsInstructor ? 'instructor' : 'student',
      body,
    });
    setReplyDrafts((prev) => ({ ...prev, [threadId]: '' }));
  };

  const trackLabel = course.track === 'programming' ? 'How to Program' : 'Website Building';

  return (
    <div className="mx-auto max-w-[1200px] px-4 sm:px-6 py-8 md:py-10 space-y-6">
      {/* Breadcrumb & Top Course Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3 text-sm text-[#94A3B8]">
          <button
            type="button"
            onClick={() => navigate('courses', { trackFilter: course.track })}
            className="inline-flex items-center gap-1.5 hover:text-[#F1F5F9] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            {trackLabel}
          </button>
          <span aria-hidden="true">/</span>
          <span className="text-[#F1F5F9] font-medium truncate max-w-[260px] sm:max-w-none">
            {course.title}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => toggleLessonComplete(lesson.id)}
            className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              isCompleted
                ? 'border-[#22A06B]/50 bg-[#22A06B]/15 text-[#22A06B]'
                : 'border-[#222935] bg-[#11151B] text-[#F1F5F9] hover:border-[#E5A93B]'
            }`}
          >
            {isCompleted ? <CheckCircle2 className="w-4 h-4" /> : <Circle className="w-4 h-4" />}
            {isCompleted ? 'Completed' : 'Mark Complete'}
          </button>
        </div>
      </div>

      {/* Two-Zone Sandbox Layout (~68% Stage / ~32% Curriculum Deck) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Primary Stage */}
        <div className="lg:col-span-8 space-y-6">
          <div>
            <p className="text-xs text-[#94A3B8]">
              Lesson <span className="font-mono tabular-nums">{lessonIdx + 1}</span> of{' '}
              <span className="font-mono tabular-nums">{course.lessons.length}</span>
              <span aria-hidden="true"> · </span>
              <span className="font-mono tabular-nums">{lesson.durationMinutes} min</span>
            </p>
            <h1 className="mt-1.5 font-display text-2xl md:text-3xl font-bold text-[#F1F5F9]">
              {lesson.title}
            </h1>
            <p className="mt-2 text-sm md:text-base text-[#94A3B8]">{lesson.summary}</p>
          </div>

          {/* Interactive Video / Briefing Player */}
          <div className="rounded-xl border border-[#222935] bg-[#11151B] overflow-hidden">
            {embedInfo && preferEmbed ? (
              <div>
                <div className="aspect-video w-full bg-black">
                  {embedInfo.type === 'iframe' ? (
                    <iframe
                      title={lesson.title}
                      src={embedInfo.src}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      className="w-full h-full border-0"
                    />
                  ) : (
                    <video src={embedInfo.src} controls className="w-full h-full" />
                  )}
                </div>
                <div className="flex items-center justify-between px-4 py-2.5 border-t border-[#222935] text-xs text-[#94A3B8]">
                  <span>Embedded lesson video</span>
                  <button
                    type="button"
                    onClick={() => setPreferEmbed(false)}
                    className="text-[#E5A93B] hover:underline cursor-pointer"
                  >
                    Switch to Interactive Chapter Deck
                  </button>
                </div>
              </div>
            ) : (
              <div>
                {/* Stage Slide Canvas */}
                <div className="p-6 md:p-8 bg-gradient-to-br from-[#0F1319] to-[#090B0E] border-b border-[#222935]">
                  <div className="flex items-center justify-between gap-4 mb-4">
                    <span className="text-xs font-medium text-[#E5A93B]">
                      Chapter{' '}
                      <span className="font-mono tabular-nums">
                        {activeChapterIdx + 1}/{Math.max(1, chapters.length)}
                      </span>
                    </span>
                    {embedInfo && (
                      <button
                        type="button"
                        onClick={() => setPreferEmbed(true)}
                        className="text-xs text-[#94A3B8] hover:text-[#E5A93B] cursor-pointer"
                      >
                        Watch Video Embed
                      </button>
                    )}
                  </div>

                  {activeChapter ? (
                    <div className="space-y-4">
                      <h2 className="font-display text-xl md:text-2xl font-semibold text-[#F1F5F9]">
                        {activeChapter.title}
                      </h2>
                      <p className="text-sm md:text-base leading-relaxed text-[#CBD5E1] max-w-[64ch]">
                        {activeChapter.caption}
                      </p>
                      {activeChapter.codeSnippet && (
                        <pre className="rounded-lg border border-[#222935] bg-[#07090C] p-4 text-xs md:text-[13px] leading-relaxed text-[#F1F5F9] overflow-x-auto">
                          <code>{activeChapter.codeSnippet}</code>
                        </pre>
                      )}
                    </div>
                  ) : (
                    <p className="text-sm text-[#94A3B8]">Read the written guide below to begin.</p>
                  )}
                </div>

                {/* Scrubber & Chapter Controls */}
                <div className="px-5 py-3.5 bg-[#0D1016] space-y-3">
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      aria-label={isPlaying ? 'Pause briefing' : 'Play briefing'}
                      onClick={() => setIsPlaying((p) => !p)}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[#E5A93B] text-[#090B0E] hover:bg-[#F0B94E] shrink-0 cursor-pointer"
                    >
                      {isPlaying ? (
                        <Pause className="w-4 h-4 fill-current" />
                      ) : (
                        <Play className="w-4 h-4 fill-current ml-0.5" />
                      )}
                    </button>

                    <input
                      type="range"
                      aria-label="Lesson timeline"
                      min={0}
                      max={totalSimSeconds}
                      value={elapsedSec}
                      onChange={(e) => setElapsedSec(Number(e.target.value))}
                      className="flex-1 accent-[#E5A93B] cursor-pointer"
                    />

                    <span className="font-mono text-xs text-[#94A3B8] tabular-nums shrink-0">
                      {formatTime(elapsedSec)} / {formatTime(totalSimSeconds)}
                    </span>

                    <button
                      type="button"
                      onClick={() =>
                        setPlaybackSpeed((s) => (s === 1 ? 1.25 : s === 1.25 ? 1.5 : 1))
                      }
                      className="rounded-md border border-[#222935] bg-[#171C24] px-2.5 py-1 font-mono text-xs text-[#F1F5F9] hover:border-[#E5A93B] cursor-pointer shrink-0 tabular-nums"
                    >
                      {playbackSpeed}x
                    </button>
                  </div>

                  {chapters.length > 1 && (
                    <div className="flex flex-wrap gap-2 pt-1">
                      {chapters.map((ch, idx) => {
                        const isCur = idx === activeChapterIdx;
                        return (
                          <button
                            key={ch.id}
                            type="button"
                            onClick={() => setElapsedSec(ch.timestampSec)}
                            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                              isCur
                                ? 'bg-[#171C24] text-[#E5A93B] border border-[#E5A93B]/50'
                                : 'bg-[#11151B] text-[#94A3B8] border border-[#222935] hover:text-[#F1F5F9]'
                            }`}
                          >
                            <span className="font-mono tabular-nums mr-1.5">
                              {formatTime(ch.timestampSec)}
                            </span>
                            {ch.title}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Workspace Mode Tabs */}
          <div className="border-b border-[#222935] flex overflow-x-auto gap-1 -mx-4 px-4 sm:mx-0 sm:px-0">
            {(
              [
                { id: 'guide', label: 'Written Guide' },
                { id: 'playground', label: 'Try in Code' },
                { id: 'quiz', label: `Quiz (${lesson.quiz.length})` },
                { id: 'qna', label: `Q&A (${lessonThreads.length})` },
              ] as const
            ).map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative px-4 py-2.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active ? 'text-[#E5A93B]' : 'text-[#94A3B8] hover:text-[#F1F5F9]'
                  }`}
                >
                  {tab.label}
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 h-[2px] bg-[#E5A93B]"
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* Tab 1: Written Guide */}
          {activeTab === 'guide' && (
            <div className="space-y-8">
              {lesson.sections.map((section) => (
                <section key={section.id} className="space-y-3">
                  <h2 className="font-display text-xl font-semibold text-[#F1F5F9]">
                    {section.heading}
                  </h2>
                  <p className="text-[15px] leading-[1.7] text-[#CBD5E1] max-w-[70ch]">
                    {section.body}
                  </p>
                  {section.code && (
                    <div className="rounded-xl border border-[#222935] bg-[#0D1016] overflow-hidden">
                      {section.codeLabel && (
                        <div className="px-4 py-2 border-b border-[#222935] text-xs font-mono text-[#94A3B8]">
                          {section.codeLabel}
                        </div>
                      )}
                      <pre className="p-4 text-[13px] leading-relaxed text-[#F1F5F9] overflow-x-auto">
                        <code>{section.code}</code>
                      </pre>
                    </div>
                  )}
                </section>
              ))}

              {lesson.keyTakeaways.length > 0 && (
                <div className="rounded-xl border border-[#222935] bg-[#11151B] p-6 space-y-3">
                  <h3 className="font-display text-base font-semibold text-[#E5A93B]">
                    Key Takeaways
                  </h3>
                  <ul className="space-y-2 text-sm text-[#CBD5E1]">
                    {lesson.keyTakeaways.map((tip, i) => (
                      <li key={i} className="flex items-start gap-2.5">
                        <CheckCircle2 className="w-4 h-4 text-[#22A06B] mt-0.5 shrink-0" />
                        <span>{tip}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-[#222935]">
                <button
                  type="button"
                  onClick={() => setActiveTab('playground')}
                  className="rounded-lg border border-[#222935] bg-[#11151B] px-4 py-2 text-sm font-medium text-[#F1F5F9] hover:border-[#E5A93B] cursor-pointer"
                >
                  Practice in Code Lab
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('quiz')}
                  className="rounded-lg bg-[#E5A93B] px-5 py-2 text-sm font-semibold text-[#090B0E] hover:bg-[#F0B94E] cursor-pointer"
                >
                  Take Lesson Quiz
                </button>
              </div>
            </div>
          )}

          {/* Tab 2: Embedded Live Code Lab */}
          {activeTab === 'playground' && (
            <div className="space-y-4">
              <p className="text-sm text-[#94A3B8]">
                Edit the HTML, CSS, or JavaScript below and see immediate results. Use{' '}
                <strong className="text-[#F1F5F9]">Open Full Playground</strong> for a full-screen split view.
              </p>
              <CodeSandbox
                initialCode={lesson.starterCode}
                compact
                headerTitle="Lesson Sandbox"
                onOpenFull={(current) => openInPlayground(current, lesson.title)}
              />
            </div>
          )}

          {/* Tab 3: Graded Quiz */}
          {activeTab === 'quiz' && (
            <div className="space-y-6">
              {lesson.quiz.length === 0 ? (
                <div className="rounded-xl border border-[#222935] bg-[#11151B] p-8 text-center text-sm text-[#94A3B8]">
                  No quiz questions added for this lesson yet. Instructors can add questions inside Studio.
                </div>
              ) : (
                <form onSubmit={handleGradeQuiz} className="space-y-5">
                  {savedQuiz && (
                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#222935] bg-[#11151B] px-5 py-3.5">
                      <span className="text-sm text-[#CBD5E1]">
                        Best Score:{' '}
                        <strong className="font-mono tabular-nums text-[#F1F5F9]">
                          {savedQuiz.bestScore}/{savedQuiz.total}
                        </strong>{' '}
                        (
                        <span className="font-mono tabular-nums">
                          {Math.round((savedQuiz.bestScore / savedQuiz.total) * 100)}%
                        </span>
                        )
                      </span>
                      <span
                        className={`text-xs font-semibold ${
                          savedQuiz.passed ? 'text-[#22A06B]' : 'text-[#E5A93B]'
                        }`}
                      >
                        {savedQuiz.passed ? 'Status: Passed' : 'Status: 70% Required to Pass'}
                      </span>
                    </div>
                  )}

                  {lesson.quiz.map((q, qIdx) => {
                    const chosen = selectedAnswers[q.id];
                    const showResult = quizSubmitted;
                    return (
                      <fieldset
                        key={q.id}
                        className="rounded-xl border border-[#222935] bg-[#11151B] p-5 space-y-3"
                      >
                        <legend className="text-sm md:text-base font-semibold text-[#F1F5F9] px-1">
                          <span className="font-mono text-[#E5A93B] mr-2 tabular-nums">
                            0{qIdx + 1}.
                          </span>
                          {q.prompt}
                        </legend>
                        <div className="space-y-2 pt-1">
                          {q.options.map((opt, optIdx) => {
                            const isSelected = chosen === optIdx;
                            const isCorrectOpt = optIdx === q.correctIndex;
                            let borderClass = 'border-[#222935] bg-[#0D1016] hover:border-[#333E50]';
                            if (showResult) {
                              if (isCorrectOpt) {
                                borderClass = 'border-[#22A06B] bg-[#22A06B]/10';
                              } else if (isSelected && !isCorrectOpt) {
                                borderClass = 'border-[#E05252] bg-[#E05252]/10';
                              }
                            } else if (isSelected) {
                              borderClass = 'border-[#E5A93B] bg-[#E5A93B]/10';
                            }

                            return (
                              <label
                                key={optIdx}
                                className={`flex items-center gap-3 rounded-lg border px-4 py-3 text-sm text-[#F1F5F9] cursor-pointer transition-colors ${borderClass}`}
                              >
                                <input
                                  type="radio"
                                  name={q.id}
                                  checked={isSelected}
                                  onChange={() => {
                                    if (quizSubmitted) setQuizSubmitted(false);
                                    setSelectedAnswers((prev) => ({ ...prev, [q.id]: optIdx }));
                                  }}
                                  className="accent-[#E5A93B]"
                                />
                                <span className="flex-1">{opt}</span>
                                {showResult && isCorrectOpt && (
                                  <span className="text-xs font-semibold text-[#22A06B]">Correct</span>
                                )}
                                {showResult && isSelected && !isCorrectOpt && (
                                  <span className="text-xs font-semibold text-[#E05252]">Incorrect</span>
                                )}
                              </label>
                            );
                          })}
                        </div>
                        {showResult && (
                          <p className="text-xs leading-relaxed text-[#94A3B8] pt-1">
                            {q.explanation}
                          </p>
                        )}
                      </fieldset>
                    );
                  })}

                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="submit"
                      className="rounded-lg bg-[#E5A93B] px-5 py-2.5 text-sm font-semibold text-[#090B0E] hover:bg-[#F0B94E] cursor-pointer"
                    >
                      Check Answers
                    </button>
                    {quizSubmitted && (
                      <button
                        type="button"
                        onClick={handleRetryQuiz}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#222935] bg-[#11151B] px-4 py-2.5 text-sm font-medium text-[#F1F5F9] hover:border-[#333E50] cursor-pointer"
                      >
                        <RotateCcw className="w-4 h-4" />
                        Retry Quiz
                      </button>
                    )}
                  </div>
                </form>
              )}
            </div>
          )}

          {/* Tab 4: Student Q&A */}
          {activeTab === 'qna' && (
            <div className="space-y-6">
              {!user && (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#222935] bg-[#11151B] px-5 py-3.5">
                  <span className="text-xs text-[#94A3B8]">
                    Sign in with Google to ask questions, reply, or upvote helpful threads.
                  </span>
                  <button
                    type="button"
                    onClick={() => void signInWithGoogle()}
                    className="rounded-lg bg-[#E5A93B] px-3.5 py-1.5 text-xs font-semibold text-[#090B0E] hover:bg-[#F0B94E] cursor-pointer"
                  >
                    Sign In with Google
                  </button>
                </div>
              )}

              {/* Ask Form */}
              <form
                onSubmit={handleAskQuestion}
                className="rounded-xl border border-[#222935] bg-[#11151B] p-5 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-display text-lg font-semibold text-[#F1F5F9]">
                    Ask a question about this lesson
                  </h2>
                  <input
                    type="text"
                    aria-label="Your display name"
                    value={qAuthor}
                    onChange={(e) => setQAuthor(e.target.value)}
                    placeholder="Your name"
                    className="rounded-lg border border-[#222935] bg-[#090B0E] px-3 py-1.5 text-xs text-[#F1F5F9] w-44 focus:border-[#E5A93B] focus:outline-none"
                  />
                </div>
                <input
                  type="text"
                  required
                  value={qTitle}
                  onChange={(e) => setQTitle(e.target.value)}
                  placeholder="Question summary (e.g. Why did my grid column shrink?)"
                  className="w-full rounded-lg border border-[#222935] bg-[#090B0E] px-3.5 py-2.5 text-sm text-[#F1F5F9] placeholder-[#64748B] focus:border-[#E5A93B] focus:outline-none"
                />
                <textarea
                  required
                  rows={3}
                  value={qBody}
                  onChange={(e) => setQBody(e.target.value)}
                  placeholder="Describe what you tried or paste the snippet you are stuck on..."
                  className="w-full rounded-lg border border-[#222935] bg-[#090B0E] px-3.5 py-2.5 text-sm text-[#F1F5F9] placeholder-[#64748B] focus:border-[#E5A93B] focus:outline-none"
                />
                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="rounded-lg bg-[#E5A93B] px-5 py-2 text-sm font-semibold text-[#090B0E] hover:bg-[#F0B94E] cursor-pointer"
                  >
                    {user ? 'Post Question' : 'Sign In & Post Question'}
                  </button>
                </div>
              </form>

              {/* Thread Filter */}
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm font-medium text-[#94A3B8]">
                  Discussion Threads (<span className="font-mono tabular-nums">{filteredThreads.length}</span>)
                </span>
                <div className="inline-flex items-center gap-1 rounded-lg border border-[#222935] bg-[#11151B] p-1">
                  {(['all', 'open', 'resolved'] as const).map((f) => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => setQnaFilter(f)}
                      className={`rounded-md px-3 py-1 text-xs font-medium capitalize cursor-pointer ${
                        qnaFilter === f ? 'bg-[#E5A93B] text-[#090B0E]' : 'text-[#94A3B8]'
                      }`}
                    >
                      {f === 'all' ? 'All' : f === 'open' ? 'Unanswered' : 'Resolved'}
                    </button>
                  ))}
                </div>
              </div>

              {filteredThreads.length === 0 ? (
                <div className="rounded-xl border border-[#222935] bg-[#11151B] p-8 text-center text-sm text-[#94A3B8]">
                  No questions match this filter yet. Be the first to ask!
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredThreads.map((thread) => (
                    <article
                      key={thread.id}
                      className="rounded-xl border border-[#222935] bg-[#11151B] p-5 space-y-4"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 sm:gap-4">
                        <div className="space-y-1">
                          <p className="text-xs text-[#94A3B8]">
                            <span className="font-medium text-[#F1F5F9]">{thread.authorName}</span>
                            <span aria-hidden="true"> · </span>
                            <span>{new Date(thread.createdAt).toLocaleDateString()}</span>
                            <span aria-hidden="true"> · </span>
                            <span className={thread.resolved ? 'text-[#22A06B] font-medium' : 'text-[#E5A93B] font-medium'}>
                              {thread.resolved ? 'Resolved' : 'Open'}
                            </span>
                          </p>
                          <h3 className="text-base font-semibold text-[#F1F5F9]">{thread.title}</h3>
                          <p className="text-sm leading-relaxed text-[#CBD5E1]">{thread.body}</p>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => toggleUpvote(thread.id)}
                            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-mono tabular-nums cursor-pointer ${
                              thread.upvotedByMe
                                ? 'border-[#E5A93B] bg-[#E5A93B]/15 text-[#E5A93B]'
                                : 'border-[#222935] bg-[#0D1016] text-[#94A3B8] hover:text-[#F1F5F9]'
                            }`}
                          >
                            <ThumbsUp className="w-3.5 h-3.5" />
                            {thread.upvotes}
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleResolve(thread.id)}
                            className="rounded-lg border border-[#222935] bg-[#0D1016] px-2.5 py-1.5 text-xs text-[#94A3B8] hover:text-[#F1F5F9] cursor-pointer"
                          >
                            {thread.resolved ? 'Reopen' : 'Mark Resolved'}
                          </button>
                        </div>
                      </div>

                      {/* Replies */}
                      {thread.replies.length > 0 && (
                        <div className="space-y-3 border-t border-[#222935] pt-3 pl-4">
                          {thread.replies.map((rep) => (
                            <div key={rep.id} className="space-y-1">
                              <p className="text-xs text-[#94A3B8]">
                                <span className="font-semibold text-[#F1F5F9]">{rep.authorName}</span>
                                {rep.authorRole === 'instructor' && (
                                  <span className="text-[#E5A93B] font-medium"> · Instructor</span>
                                )}
                                <span aria-hidden="true"> · </span>
                                <span>{new Date(rep.createdAt).toLocaleDateString()}</span>
                              </p>
                              <p className="text-sm text-[#CBD5E1] leading-relaxed">{rep.body}</p>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Reply Composer */}
                      <div className="pt-2 border-t border-[#222935] space-y-2">
                        <div className="flex flex-col sm:flex-row gap-2">
                          <input
                            type="text"
                            value={replyDrafts[thread.id] || ''}
                            onChange={(e) =>
                              setReplyDrafts((prev) => ({ ...prev, [thread.id]: e.target.value }))
                            }
                            placeholder="Write a helpful reply..."
                            className="flex-1 rounded-lg border border-[#222935] bg-[#090B0E] px-3 py-2 text-sm text-[#F1F5F9] placeholder-[#64748B] focus:border-[#E5A93B] focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => handleSendReply(thread.id)}
                            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#171C24] border border-[#222935] px-4 py-2 text-xs font-semibold text-[#F1F5F9] hover:border-[#E5A93B] hover:text-[#E5A93B] cursor-pointer shrink-0"
                          >
                            <MessageSquare className="w-3.5 h-3.5" />
                            Reply
                          </button>
                        </div>
                        {isAdmin && (
                          <label className="inline-flex items-center gap-2 text-xs text-[#94A3B8] cursor-pointer">
                            <input
                              type="checkbox"
                              checked={replyAsInstructor}
                              onChange={(e) => setReplyAsInstructor(e.target.checked)}
                              className="accent-[#E5A93B]"
                            />
                            Post reply as Instructor ({state.profile.instructorName})
                          </label>
                        )}
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Curriculum Control Deck */}
        <aside className="lg:col-span-4 space-y-5 lg:sticky lg:top-24">
          <div className="rounded-xl border border-[#222935] bg-[#11151B] p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-semibold text-[#F1F5F9]">Course Outline</h2>
              <span className="font-mono text-xs text-[#E5A93B] tabular-nums">{coursePct}%</span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-[#171C24] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#E5A93B] transition-all duration-200"
                style={{ width: `${coursePct}%` }}
              />
            </div>

            <div className="space-y-2 pt-1">
              {course.lessons.map((item, idx) => {
                const isCurrent = item.id === lesson.id;
                const done = state.progress.completedLessonIds.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigate('lesson', { courseId: course.id, lessonId: item.id })}
                    className={`w-full text-left rounded-lg border px-3.5 py-3 transition-colors cursor-pointer ${
                      isCurrent
                        ? 'border-[#E5A93B] bg-[#171C24]'
                        : 'border-[#222935] bg-[#0D1016] hover:border-[#333E50]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-xs text-[#94A3B8]">
                      <span className="font-mono tabular-nums">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      {done ? (
                        <span className="inline-flex items-center gap-1 text-[#22A06B] font-medium">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Done
                        </span>
                      ) : (
                        <span className="font-mono tabular-nums">{item.durationMinutes}m</span>
                      )}
                    </div>
                    <p
                      className={`mt-1 text-sm font-medium ${
                        isCurrent ? 'text-[#F1F5F9]' : 'text-[#CBD5E1]'
                      }`}
                    >
                      {item.title}
                    </p>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between gap-3 pt-3 border-t border-[#222935]">
              <button
                type="button"
                disabled={!prevLesson}
                onClick={() =>
                  prevLesson &&
                  navigate('lesson', { courseId: course.id, lessonId: prevLesson.id })
                }
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#222935] bg-[#0D1016] px-3 py-2 text-xs font-medium text-[#F1F5F9] disabled:opacity-35 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Previous
              </button>
              <button
                type="button"
                disabled={!nextLesson}
                onClick={() =>
                  nextLesson &&
                  navigate('lesson', { courseId: course.id, lessonId: nextLesson.id })
                }
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#E5A93B] px-3.5 py-2 text-xs font-semibold text-[#090B0E] hover:bg-[#F0B94E] disabled:opacity-35 cursor-pointer"
              >
                Next Lesson
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {coursePct === 100 && (
            <div className="rounded-xl border border-[#22A06B]/40 bg-[#22A06B]/10 p-5 space-y-3">
              <div className="flex items-center gap-2 text-[#22A06B]">
                <Award className="w-5 h-5" />
                <span className="text-sm font-semibold">Course Completed</span>
              </div>
              <p className="text-xs text-[#CBD5E1] leading-relaxed">
                All lessons in {course.title} are finished. Generate your personalized completion certificate.
              </p>
              <button
                type="button"
                onClick={() => navigate('certificates')}
                className="w-full rounded-lg bg-[#E5A93B] px-4 py-2 text-xs font-semibold text-[#090B0E] hover:bg-[#F0B94E] cursor-pointer"
              >
                Claim Certificate
              </button>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
