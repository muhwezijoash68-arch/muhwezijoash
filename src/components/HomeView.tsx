import React, { useEffect, useState } from 'react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { useAcademy } from '../context/AcademyContext';
import { ASSETS } from '../data/seedData';
import { Subscriber } from '../types';
import { SafeImage } from './SafeImage';

export function HomeView() {
  const { state, user, isAdmin, mySubscription, navigate, addSubscriber } = useAcademy();
  const [subName, setSubName] = useState('');
  const [subEmail, setSubEmail] = useState('');
  const [subTrack, setSubTrack] = useState<Subscriber['trackPreference']>('Both Tracks');
  const [subPlan, setSubPlan] = useState<Subscriber['plan']>('Open Access');
  const [subError, setSubError] = useState('');
  const [subSuccess, setSubSuccess] = useState('');
  const [savingSub, setSavingSub] = useState(false);

  useEffect(() => {
    if (mySubscription) {
      setSubName(mySubscription.name);
      setSubEmail(mySubscription.email);
      setSubTrack(mySubscription.trackPreference);
      setSubPlan(mySubscription.plan);
    } else if (user) {
      setSubName((prev) => prev || user.displayName || '');
      setSubEmail((prev) => prev || user.email || '');
    }
  }, [mySubscription, user]);

  const publishedCourses = state.courses.filter((c) => c.status === 'published');
  const progCourses = publishedCourses.filter((c) => c.track === 'programming');
  const webCourses = publishedCourses.filter((c) => c.track === 'websites');

  const totalLessons = publishedCourses.reduce((sum, c) => sum + c.lessons.length, 0);
  const progLessons = progCourses.reduce((sum, c) => sum + c.lessons.length, 0);
  const webLessons = webCourses.reduce((sum, c) => sum + c.lessons.length, 0);
  const totalMinutes = publishedCourses.reduce(
    (sum, c) => sum + c.lessons.reduce((lSum, l) => lSum + l.durationMinutes, 0),
    0
  );

  const handleInlineSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubError('');
    setSubSuccess('');
    setSavingSub(true);
    try {
      const res = await addSubscriber({
        name: subName,
        email: subEmail,
        trackPreference: subTrack,
        plan: subPlan,
      });
      if (!res.ok) {
        setSubError(res.error || 'Could not complete subscription.');
        return;
      }
      setSubSuccess(`Saved ${subEmail.trim().toLowerCase()} to Joat Wix.`);
    } finally {
      setSavingSub(false);
    }
  };

  const getCourseProgress = (courseId: string) => {
    const course = publishedCourses.find((c) => c.id === courseId);
    if (!course || course.lessons.length === 0) return { done: 0, total: 0, pct: 0 };
    const done = course.lessons.filter((l) => state.progress.completedLessonIds.includes(l.id)).length;
    return {
      done,
      total: course.lessons.length,
      pct: Math.round((done / course.lessons.length) * 100),
    };
  };

  return (
    <div className="mx-auto max-w-[1200px] px-4 sm:px-6 py-8 md:py-14 space-y-16 md:space-y-20">
      {/* 1. Hero Section: Balanced 2-column split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
        <div className="lg:col-span-6 flex flex-col justify-center py-2">
          <p className="text-sm font-medium text-[#E5A93B] mb-3">
            Programming &amp; Website Craft School
          </p>
          <h1
            className="font-display font-bold tracking-tight text-[#F1F5F9] leading-[1.08]"
            style={{ fontSize: 'clamp(2.35rem, 4.2vw, 3.65rem)' }}
          >
            {state.profile.heroHeadline}
          </h1>
          <p className="mt-5 text-base leading-relaxed text-[#94A3B8] max-w-[54ch]">
            {state.profile.heroSubheadline}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4 sm:gap-5">
            <button
              type="button"
              onClick={() => {
                const firstCourse = publishedCourses[0];
                if (firstCourse && firstCourse.lessons[0]) {
                  navigate('lesson', { courseId: firstCourse.id, lessonId: firstCourse.lessons[0].id });
                } else {
                  navigate('courses');
                }
              }}
              className="inline-flex items-center gap-2 rounded-lg bg-[#E5A93B] px-6 min-h-[44px] py-3 text-sm font-semibold text-[#090B0E] hover:bg-[#F0B94E] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Start Learning
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => navigate('courses', { trackFilter: 'all' })}
              className="min-h-[44px] inline-flex items-center text-sm font-medium text-[#F1F5F9] hover:text-[#E5A93B] transition-colors underline underline-offset-4 decoration-[#222935] hover:decoration-[#E5A93B] whitespace-nowrap shrink-0 cursor-pointer"
            >
              Browse All Courses
            </button>
          </div>

          <div className="mt-8 pt-6 border-t border-[#222935] flex items-center gap-3.5">
            <div className="h-12 w-12 overflow-hidden rounded-lg border border-[#222935] bg-[#11151B] shrink-0">
              <SafeImage
                src={ASSETS.instructorPortrait}
                alt={state.profile.instructorName}
                fallbackTitle={state.profile.instructorName}
                className="h-full w-full object-cover object-[50%_22%] scale-110"
              />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-[#F1F5F9] truncate">
                {state.profile.instructorName}
              </p>
              <p className="text-xs text-[#94A3B8] truncate">
                {state.profile.instructorRole}
              </p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="relative h-full min-h-[360px] sm:min-h-[400px] lg:min-h-[430px] overflow-hidden rounded-xl border border-[#222935] bg-[#11151B]">
            <SafeImage
              src={ASSETS.heroFeature}
              alt={`${state.profile.instructorName}, founder and lead instructor at Joat Wix`}
              fallbackTitle={state.profile.instructorName}
              className="h-full w-full object-cover object-[50%_26%]"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#090B0E]/90 via-[#090B0E]/25 to-[#090B0E]/15"
            />
            <div className="absolute bottom-4 sm:bottom-5 left-4 sm:left-5 right-4 sm:right-5 flex flex-wrap items-center justify-between gap-2 text-xs text-[#E2E8F0]">
              <span>2 Core Tracks · Live Code Playground · Certificates</span>
              <span className="font-mono tabular-nums text-[#E5A93B]">
                {publishedCourses.length} Courses Live
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Full-Width 4-Column Proof Strip */}
      <section aria-label="Academy overview metrics" className="border-y border-[#222935] py-7">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
          <div>
            <p className="font-mono text-2xl md:text-3xl font-semibold text-[#F1F5F9] tabular-nums">
              {publishedCourses.length}
            </p>
            <p className="mt-1 text-sm text-[#94A3B8]">Published courses across 2 tracks</p>
          </div>
          <div>
            <p className="font-mono text-2xl md:text-3xl font-semibold text-[#F1F5F9] tabular-nums">
              {totalLessons}
            </p>
            <p className="mt-1 text-sm text-[#94A3B8]">Interactive video &amp; written lessons</p>
          </div>
          <div>
            <p className="font-mono text-2xl md:text-3xl font-semibold text-[#F1F5F9] tabular-nums">
              {totalMinutes} min
            </p>
            <p className="mt-1 text-sm text-[#94A3B8]">Guided study with live code sandboxes</p>
          </div>
          <div>
            <p className="font-mono text-2xl md:text-3xl font-semibold text-[#E5A93B] tabular-nums">
              {isAdmin ? state.subscribers.length : 'Cloud Sync'}
            </p>
            <p className="mt-1 text-sm text-[#94A3B8]">
              {isAdmin ? 'Subscribed students in roster' : 'Save progress & certificates online'}
            </p>
          </div>
        </div>
      </section>

      {/* 3. Two Flagship Tracks Spotlight */}
      <section aria-labelledby="tracks-heading" className="space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2 id="tracks-heading" className="font-display text-2xl md:text-3xl font-semibold text-[#F1F5F9]">
              Two focused learning tracks
            </h2>
            <p className="mt-2 text-sm md:text-base text-[#94A3B8] max-w-[62ch]">
              Learn core software logic first, or dive straight into structuring websites and online portfolios.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('playground')}
            className="text-sm font-medium text-[#E5A93B] hover:text-[#F0B94E] whitespace-nowrap shrink-0 cursor-pointer"
          >
            Open Live Code Playground
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Track 01 */}
          <article className="group flex flex-col overflow-hidden rounded-xl border border-[#222935] bg-[#11151B]">
            <div className="aspect-[4/3] w-full overflow-hidden border-b border-[#222935]">
              <SafeImage
                src={ASSETS.trackProgramming}
                alt="Mechanical keyboard, algorithm notebook, and code editor on dark desk"
                fallbackTitle="How to Program"
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
              />
            </div>
            <div className="flex flex-1 flex-col justify-between p-6">
              <div>
                <p className="text-xs font-medium text-[#94A3B8]">
                  Track 01 <span aria-hidden="true">·</span>{' '}
                  <span className="font-mono tabular-nums">{progCourses.length} courses</span>{' '}
                  <span aria-hidden="true">·</span>{' '}
                  <span className="font-mono tabular-nums">{progLessons} lessons</span>
                </p>
                <h3 className="mt-2 font-display text-xl font-semibold text-[#F1F5F9]">
                  01. How to Program
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#94A3B8]">
                  Master variables, conditionals, loops, functions, interactive browser DOM events, and clean debugging habits through hands-on coding exercises.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-[#222935] flex items-center justify-between">
                <span className="text-xs text-[#94A3B8]">JavaScript · DOM · Debugging</span>
                <button
                  type="button"
                  onClick={() => navigate('courses', { trackFilter: 'programming' })}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#E5A93B] hover:text-[#F0B94E] cursor-pointer whitespace-nowrap shrink-0"
                >
                  Explore Programming
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </article>

          {/* Track 02 */}
          <article className="group flex flex-col overflow-hidden rounded-xl border border-[#222935] bg-[#11151B]">
            <div className="aspect-[4/3] w-full overflow-hidden border-b border-[#222935]">
              <SafeImage
                src={ASSETS.trackWebsites}
                alt="Website wireframe grids on dark display alongside paper layout sketches"
                fallbackTitle="Website Building & Online Portfolios"
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
              />
            </div>
            <div className="flex flex-1 flex-col justify-between p-6">
              <div>
                <p className="text-xs font-medium text-[#94A3B8]">
                  Track 02 <span aria-hidden="true">·</span>{' '}
                  <span className="font-mono tabular-nums">{webCourses.length} courses</span>{' '}
                  <span aria-hidden="true">·</span>{' '}
                  <span className="font-mono tabular-nums">{webLessons} lessons</span>
                </p>
                <h3 className="mt-2 font-display text-xl font-semibold text-[#F1F5F9]">
                  02. Website Building &amp; Online Portfolios
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#94A3B8]">
                  Design semantic page structures, responsive Flexbox and CSS Grid layouts, high-converting Wix-style portfolio sections, forms, and search-ready metadata.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-[#222935] flex items-center justify-between">
                <span className="text-xs text-[#94A3B8]">HTML · CSS Grid · Portfolios · SEO</span>
                <button
                  type="button"
                  onClick={() => navigate('courses', { trackFilter: 'websites' })}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#E5A93B] hover:text-[#F0B94E] cursor-pointer whitespace-nowrap shrink-0"
                >
                  Explore Websites
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </article>
        </div>
      </section>

      {/* 4. Featured Courses Curriculum Preview */}
      <section aria-labelledby="featured-courses-heading" className="space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2 id="featured-courses-heading" className="font-display text-2xl md:text-3xl font-semibold text-[#F1F5F9]">
              Curriculum ready to open
            </h2>
            <p className="mt-2 text-sm md:text-base text-[#94A3B8]">
              Every course includes synchronized briefing chapters, written notes, live starter code, quizzes, and Q&amp;A.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('courses', { trackFilter: 'all' })}
            className="text-sm font-medium text-[#F1F5F9] hover:text-[#E5A93B] whitespace-nowrap shrink-0 cursor-pointer"
          >
            View all {publishedCourses.length} courses
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {publishedCourses.slice(0, 6).map((course) => {
            const prog = getCourseProgress(course.id);
            const mins = course.lessons.reduce((s, l) => s + l.durationMinutes, 0);
            const trackName = course.track === 'programming' ? 'How to Program' : 'Website Building';
            return (
              <article
                key={course.id}
                className="flex flex-col justify-between rounded-xl border border-[#222935] bg-[#11151B] p-6 hover:border-[#333E50] transition-colors duration-150"
              >
                <div>
                  <p className="text-xs text-[#94A3B8]">
                    <span>{trackName}</span>
                    <span aria-hidden="true"> · </span>
                    <span>{course.level}</span>
                    <span aria-hidden="true"> · </span>
                    <span className="font-mono tabular-nums">{course.lessons.length} lessons</span>
                    <span aria-hidden="true"> · </span>
                    <span className="font-mono tabular-nums">{mins}m</span>
                  </p>
                  <h3 className="mt-2.5 font-display text-lg font-semibold text-[#F1F5F9]">
                    {course.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#94A3B8]">
                    {course.summary}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-[#222935] space-y-3">
                  <div className="flex items-center justify-between text-xs text-[#94A3B8]">
                    <span>Progress</span>
                    <span className="font-mono tabular-nums text-[#F1F5F9]">
                      {prog.done}/{prog.total} ({prog.pct}%)
                    </span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-[#171C24] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#E5A93B] transition-all duration-200"
                      style={{ width: `${prog.pct}%` }}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      navigate('lesson', {
                        courseId: course.id,
                        lessonId: course.lessons[0]?.id,
                      })
                    }
                    className="w-full rounded-lg border border-[#222935] bg-[#171C24] px-4 py-2 text-sm font-medium text-[#F1F5F9] hover:border-[#E5A93B] hover:text-[#E5A93B] transition-colors cursor-pointer"
                  >
                    {prog.done > 0 ? 'Continue Course' : 'Start Course'}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* 5. Lead Instructor Profile & Proof */}
      <section aria-labelledby="instructor-heading" className="rounded-xl border border-[#222935] bg-[#11151B] p-6 md:p-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-4">
            <div className="aspect-square overflow-hidden rounded-lg border border-[#222935] bg-[#090B0E]">
              <SafeImage
                src={ASSETS.instructorPortrait}
                alt={`${state.profile.instructorName}, Lead Instructor at Joat Wix`}
                fallbackTitle={state.profile.instructorName}
                className="h-full w-full object-cover object-[50%_22%] scale-[1.08]"
              />
            </div>
          </div>
          <div className="lg:col-span-8 space-y-5">
            <div>
              <p className="text-xs font-medium text-[#E5A93B]">{state.profile.instructorRole}</p>
              <h2 id="instructor-heading" className="mt-1 font-display text-2xl md:text-3xl font-semibold text-[#F1F5F9]">
                Led by {state.profile.instructorName}
              </h2>
              <p className="mt-3 text-base leading-relaxed text-[#94A3B8] max-w-[64ch]">
                {state.profile.instructorBio}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 pt-4 border-t border-[#222935]">
              <div>
                <p className="font-mono text-lg font-semibold text-[#F1F5F9] tabular-nums">100% Hands-On</p>
                <p className="mt-1 text-xs text-[#94A3B8]">
                  Every concept links directly to live HTML, CSS &amp; JavaScript sandboxes.
                </p>
              </div>
              <div>
                <p className="font-mono text-lg font-semibold text-[#F1F5F9] tabular-nums">Direct Q&amp;A</p>
                <p className="mt-1 text-xs text-[#94A3B8]">
                  Ask questions inside any lesson and get instructor answers inline.
                </p>
              </div>
              <div>
                <p className="font-mono text-lg font-semibold text-[#F1F5F9] tabular-nums">Author Studio</p>
                <p className="mt-1 text-xs text-[#94A3B8]">
                  Publish new courses, edit guides, and review subscribers in one tab.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-4 pt-1">
              <button
                type="button"
                onClick={() => navigate('studio')}
                className="rounded-lg border border-[#222935] bg-[#171C24] px-4 py-2 text-sm font-medium text-[#F1F5F9] hover:border-[#E5A93B] hover:text-[#E5A93B] transition-colors cursor-pointer"
              >
                Open Instructor Studio
              </button>
              <button
                type="button"
                onClick={() => navigate('certificates')}
                className="rounded-lg px-3 py-2 text-sm font-medium text-[#94A3B8] hover:text-[#F1F5F9] cursor-pointer"
              >
                Preview Certificates
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Inline Subscription Section */}
      <section
        id="subscribe"
        aria-labelledby="subscribe-section-heading"
        className="rounded-xl border border-[#222935] bg-[#11151B] p-6 md:p-10"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5">
            <h2 id="subscribe-section-heading" className="font-display text-2xl md:text-3xl font-semibold text-[#F1F5F9]">
              Subscribe to stay in the loop
            </h2>
            <p className="mt-2.5 text-sm md:text-base leading-relaxed text-[#94A3B8]">
              Join learners following new programming modules, portfolio templates, and live Q&amp;A notes from {state.profile.instructorName}.
            </p>
            <p className="mt-4 text-xs text-[#64748B]">
              {mySubscription
                ? `Active plan: ${mySubscription.plan} · Track: ${mySubscription.trackPreference}`
                : user
                ? `Signed in as ${user.email}`
                : 'Sign in with Google when submitting to sync your subscription across devices.'}
            </p>
          </div>

          <form onSubmit={handleInlineSubscribe} className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="home-sub-name" className="block text-xs font-medium text-[#94A3B8] mb-1.5">
                Your name
              </label>
              <input
                id="home-sub-name"
                type="text"
                required
                value={subName}
                onChange={(e) => setSubName(e.target.value)}
                placeholder="e.g. Esther Namazzi"
                className="w-full rounded-lg border border-[#222935] bg-[#090B0E] px-3.5 py-2.5 text-sm text-[#F1F5F9] placeholder-[#64748B] focus:border-[#E5A93B] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="home-sub-email" className="block text-xs font-medium text-[#94A3B8] mb-1.5">
                Email address
              </label>
              <input
                id="home-sub-email"
                type="email"
                required
                value={subEmail}
                onChange={(e) => setSubEmail(e.target.value)}
                placeholder="esther@example.com"
                className="w-full rounded-lg border border-[#222935] bg-[#090B0E] px-3.5 py-2.5 text-sm text-[#F1F5F9] placeholder-[#64748B] focus:border-[#E5A93B] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="home-sub-track" className="block text-xs font-medium text-[#94A3B8] mb-1.5">
                Preferred track
              </label>
              <select
                id="home-sub-track"
                value={subTrack}
                onChange={(e) => setSubTrack(e.target.value as Subscriber['trackPreference'])}
                className="w-full rounded-lg border border-[#222935] bg-[#090B0E] px-3.5 py-2.5 text-sm text-[#F1F5F9] focus:border-[#E5A93B] focus:outline-none"
              >
                <option value="Both Tracks">Both Tracks</option>
                <option value="How to Program">How to Program</option>
                <option value="Website Building">Website Building</option>
              </select>
            </div>

            <div>
              <label htmlFor="home-sub-plan" className="block text-xs font-medium text-[#94A3B8] mb-1.5">
                Subscription tier
              </label>
              <select
                id="home-sub-plan"
                value={subPlan}
                onChange={(e) => setSubPlan(e.target.value as Subscriber['plan'])}
                className="w-full rounded-lg border border-[#222935] bg-[#090B0E] px-3.5 py-2.5 text-sm text-[#F1F5F9] focus:border-[#E5A93B] focus:outline-none"
              >
                <option value="Open Access">Open Access (Free)</option>
                <option value="Weekly Digest">Weekly Digest</option>
                <option value="Cohort Waitlist">Cohort Waitlist</option>
              </select>
            </div>

            <div className="sm:col-span-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-1">
              <div className="text-xs">
                {subError && <span className="text-[#E05252] font-medium">{subError}</span>}
                {subSuccess && (
                  <span className="inline-flex items-center gap-1.5 text-[#22A06B] font-medium">
                    <CheckCircle2 className="w-4 h-4" />
                    {subSuccess}
                  </span>
                )}
              </div>
              <button
                type="submit"
                disabled={savingSub}
                className="rounded-lg bg-[#E5A93B] px-6 py-2.5 text-sm font-semibold text-[#090B0E] hover:bg-[#F0B94E] disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                {savingSub
                  ? 'Saving...'
                  : mySubscription
                  ? 'Update Subscription'
                  : user
                  ? 'Subscribe Now'
                  : 'Sign In & Subscribe'}
              </button>
            </div>
          </form>
        </div>
      </section>
    </div>
  );
}
