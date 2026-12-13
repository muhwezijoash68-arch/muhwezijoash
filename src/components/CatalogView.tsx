import { useState } from 'react';
import { Search, Play, CheckCircle2, RotateCcw } from 'lucide-react';
import { useAcademy } from '../context/AcademyContext';
import { CourseLevel } from '../types';

export function CatalogView() {
  const { state, catalogTrackFilter, setCatalogTrackFilter, navigate } = useAcademy();
  const [levelFilter, setLevelFilter] = useState<'All' | CourseLevel>('All');
  const [query, setQuery] = useState('');

  const publishedCourses = state.courses.filter((c) => c.status === 'published');
  const draftCount = state.courses.filter((c) => c.status === 'draft').length;

  const filtered = publishedCourses.filter((course) => {
    if (catalogTrackFilter !== 'all' && course.track !== catalogTrackFilter) return false;
    if (levelFilter !== 'All' && course.level !== levelFilter) return false;
    if (query.trim()) {
      const q = query.trim().toLowerCase();
      const inCourse =
        course.title.toLowerCase().includes(q) || course.summary.toLowerCase().includes(q);
      const inLessons = course.lessons.some(
        (l) => l.title.toLowerCase().includes(q) || l.summary.toLowerCase().includes(q)
      );
      if (!inCourse && !inLessons) return false;
    }
    return true;
  });

  const resetFilters = () => {
    setCatalogTrackFilter('all');
    setLevelFilter('All');
    setQuery('');
  };

  return (
    <div className="mx-auto max-w-[1200px] px-4 sm:px-6 py-8 md:py-12 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#222935] pb-6">
        <div>
          <h1 className="font-display text-3xl md:text-4xl font-bold tracking-tight text-[#F1F5F9]">
            Course Catalog
          </h1>
          <p className="mt-2 text-sm md:text-base text-[#94A3B8] max-w-[62ch]">
            Browse all published programming and website-building courses. Click any lesson to watch, code live, and take the quiz.
          </p>
        </div>
        {draftCount > 0 && (
          <button
            type="button"
            onClick={() => navigate('studio')}
            className="text-xs font-medium text-[#94A3B8] hover:text-[#E5A93B] cursor-pointer whitespace-nowrap shrink-0"
          >
            <span className="font-mono tabular-nums">{draftCount}</span> draft course(s) in Studio
          </button>
        )}
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          {/* Segmented Track Filter */}
          <div className="inline-flex items-center gap-1 rounded-lg border border-[#222935] bg-[#11151B] p-1">
            {(
              [
                { id: 'all', label: 'All Tracks' },
                { id: 'programming', label: 'How to Program' },
                { id: 'websites', label: 'Website Building' },
              ] as const
            ).map((tab) => {
              const active = catalogTrackFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setCatalogTrackFilter(tab.id)}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#E5A93B] text-[#090B0E]'
                      : 'text-[#94A3B8] hover:text-[#F1F5F9]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Level Filter */}
          <div className="inline-flex items-center gap-1 rounded-lg border border-[#222935] bg-[#11151B] p-1">
            {(['All', 'Beginner', 'Intermediate'] as const).map((lvl) => {
              const active = levelFilter === lvl;
              return (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setLevelFilter(lvl)}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#171C24] text-[#F1F5F9] border border-[#2C3545]'
                      : 'text-[#94A3B8] hover:text-[#F1F5F9]'
                  }`}
                >
                  {lvl}
                </button>
              );
            })}
          </div>
        </div>

        {/* Search */}
        <div className="relative w-full lg:w-72">
          <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search courses or lessons..."
            aria-label="Search courses or lessons"
            className="w-full rounded-lg border border-[#222935] bg-[#11151B] pl-10 pr-3.5 py-2 text-sm text-[#F1F5F9] placeholder-[#64748B] focus:border-[#E5A93B] focus:outline-none"
          />
        </div>
      </div>

      {/* Course Results */}
      {filtered.length === 0 ? (
        <div className="rounded-xl border border-[#222935] bg-[#11151B] p-12 text-center">
          <p className="text-base font-medium text-[#F1F5F9]">No matching courses found</p>
          <p className="mt-1.5 text-sm text-[#94A3B8]">
            Try clearing your search keyword or switching track filters.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#E5A93B] px-4 py-2 text-sm font-semibold text-[#090B0E] hover:bg-[#F0B94E] cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            Clear Filters
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {filtered.map((course) => {
            const completedCount = course.lessons.filter((l) =>
              state.progress.completedLessonIds.includes(l.id)
            ).length;
            const totalMins = course.lessons.reduce((s, l) => s + l.durationMinutes, 0);
            const pct =
              course.lessons.length > 0
                ? Math.round((completedCount / course.lessons.length) * 100)
                : 0;
            const trackLabel =
              course.track === 'programming' ? 'How to Program' : 'Website Building';

            return (
              <article
                key={course.id}
                className="rounded-xl border border-[#222935] bg-[#11151B] p-6 md:p-7"
              >
                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
                  <div className="space-y-2 max-w-2xl">
                    <p className="text-xs text-[#94A3B8]">
                      <span>{trackLabel}</span>
                      <span aria-hidden="true"> · </span>
                      <span>{course.level}</span>
                      <span aria-hidden="true"> · </span>
                      <span className="font-mono tabular-nums">{course.lessons.length} lessons</span>
                      <span aria-hidden="true"> · </span>
                      <span className="font-mono tabular-nums">{totalMins} min</span>
                    </p>
                    <h2 className="font-display text-2xl font-semibold text-[#F1F5F9]">
                      {course.title}
                    </h2>
                    <p className="text-sm leading-relaxed text-[#94A3B8]">{course.summary}</p>
                  </div>

                  <div className="flex flex-col sm:flex-row lg:flex-col items-start sm:items-center lg:items-end gap-3 shrink-0">
                    <div className="text-left lg:text-right">
                      <span className="text-xs text-[#94A3B8]">Completion: </span>
                      <span className="font-mono text-xs font-semibold text-[#F1F5F9] tabular-nums">
                        {completedCount}/{course.lessons.length} ({pct}%)
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        navigate('lesson', {
                          courseId: course.id,
                          lessonId: course.lessons[0]?.id,
                        })
                      }
                      disabled={course.lessons.length === 0}
                      className="inline-flex items-center gap-2 rounded-lg bg-[#E5A93B] px-5 py-2.5 text-sm font-semibold text-[#090B0E] hover:bg-[#F0B94E] disabled:opacity-40 cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <Play className="w-4 h-4 fill-current" />
                      {completedCount > 0 ? 'Continue Course' : 'Open First Lesson'}
                    </button>
                  </div>
                </div>

                {/* Ordered Lesson Strip */}
                {course.lessons.length > 0 && (
                  <div className="mt-6 pt-5 border-t border-[#222935] grid grid-cols-1 md:grid-cols-3 gap-3">
                    {course.lessons.map((lesson, idx) => {
                      const done = state.progress.completedLessonIds.includes(lesson.id);
                      const quizAttempt = state.progress.quizAttempts[lesson.id];
                      return (
                        <button
                          key={lesson.id}
                          type="button"
                          onClick={() =>
                            navigate('lesson', { courseId: course.id, lessonId: lesson.id })
                          }
                          className="text-left rounded-lg border border-[#222935] bg-[#0D1016] px-4 py-3 hover:border-[#E5A93B]/60 transition-colors cursor-pointer"
                        >
                          <div className="flex items-center justify-between gap-2 text-xs text-[#94A3B8]">
                            <span className="font-mono tabular-nums">
                              Lesson {String(idx + 1).padStart(2, '0')}
                            </span>
                            {done ? (
                              <span className="inline-flex items-center gap-1 text-[#22A06B] font-medium">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                Completed
                              </span>
                            ) : (
                              <span className="font-mono tabular-nums">{lesson.durationMinutes} min</span>
                            )}
                          </div>
                          <p className="mt-1.5 text-sm font-medium text-[#F1F5F9] line-clamp-1">
                            {lesson.title}
                          </p>
                          {quizAttempt && (
                            <p className="mt-1 text-xs text-[#94A3B8] font-mono tabular-nums">
                              Quiz: {quizAttempt.bestScore}/{quizAttempt.total}
                            </p>
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
