import { useEffect, useRef, useState } from 'react';
import { Award, CheckCircle2, Download, Printer } from 'lucide-react';
import { useAcademy } from '../context/AcademyContext';
import { CertificateRecord, Course } from '../types';

function CertificateSvg({
  schoolName,
  instructorName,
  instructorRole,
  recipientName,
  courseTitle,
  trackLabel,
  credentialId,
  issuedDate,
}: {
  schoolName: string;
  instructorName: string;
  instructorRole: string;
  recipientName: string;
  courseTitle: string;
  trackLabel: string;
  credentialId: string;
  issuedDate: string;
}) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 1120 760"
      className="w-full h-auto rounded-lg border border-[#222935] bg-[#0B0E13]"
      role="img"
      aria-label={`Certificate of Completion for ${recipientName} in ${courseTitle}`}
    >
      <rect width="1120" height="760" fill="#0B0E13" />
      <rect
        x="28"
        y="28"
        width="1064"
        height="704"
        rx="12"
        fill="none"
        stroke="#222935"
        strokeWidth="2"
      />
      <rect
        x="42"
        y="42"
        width="1036"
        height="676"
        rx="8"
        fill="none"
        stroke="#E5A93B"
        strokeOpacity="0.45"
        strokeWidth="1.2"
      />

      {/* Top Brand */}
      <text
        x="90"
        y="115"
        fill="#E5A93B"
        fontSize="24"
        fontWeight="700"
        fontFamily="Bricolage Grotesque, Plus Jakarta Sans, sans-serif"
      >
        {schoolName}
      </text>
      <text
        x="1030"
        y="115"
        textAnchor="end"
        fill="#94A3B8"
        fontSize="14"
        fontFamily="JetBrains Mono, monospace"
      >
        ID: {credentialId}
      </text>

      {/* Main Heading */}
      <text
        x="90"
        y="200"
        fill="#94A3B8"
        fontSize="16"
        fontWeight="600"
        letterSpacing="2"
        fontFamily="Plus Jakarta Sans, sans-serif"
      >
        CERTIFICATE OF COMPLETION
      </text>
      <text
        x="90"
        y="248"
        fill="#CBD5E1"
        fontSize="20"
        fontFamily="Plus Jakarta Sans, sans-serif"
      >
        This certifies that
      </text>
      <text
        x="90"
        y="328"
        fill="#F1F5F9"
        fontSize="54"
        fontWeight="700"
        fontFamily="Bricolage Grotesque, Plus Jakarta Sans, sans-serif"
      >
        {recipientName}
      </text>
      <line x1="90" y1="354" x2="760" y2="354" stroke="#222935" strokeWidth="2" />

      <text
        x="90"
        y="412"
        fill="#CBD5E1"
        fontSize="20"
        fontFamily="Plus Jakarta Sans, sans-serif"
      >
        has successfully completed all lessons and practical exercises in
      </text>
      <text
        x="90"
        y="468"
        fill="#E5A93B"
        fontSize="34"
        fontWeight="700"
        fontFamily="Bricolage Grotesque, Plus Jakarta Sans, sans-serif"
      >
        {courseTitle}
      </text>
      <text
        x="90"
        y="506"
        fill="#94A3B8"
        fontSize="16"
        fontFamily="Plus Jakarta Sans, sans-serif"
      >
        Learning Track: {trackLabel}
      </text>

      {/* Footer Signature & Date */}
      <line x1="90" y1="610" x2="360" y2="610" stroke="#333E50" strokeWidth="1.5" />
      <text
        x="90"
        y="640"
        fill="#F1F5F9"
        fontSize="20"
        fontWeight="600"
        fontFamily="Plus Jakarta Sans, sans-serif"
      >
        {instructorName}
      </text>
      <text
        x="90"
        y="666"
        fill="#94A3B8"
        fontSize="14"
        fontFamily="Plus Jakarta Sans, sans-serif"
      >
        {instructorRole}
      </text>

      <line x1="460" y1="610" x2="700" y2="610" stroke="#333E50" strokeWidth="1.5" />
      <text
        x="460"
        y="640"
        fill="#F1F5F9"
        fontSize="20"
        fontWeight="600"
        fontFamily="JetBrains Mono, monospace"
      >
        {issuedDate}
      </text>
      <text
        x="460"
        y="666"
        fill="#94A3B8"
        fontSize="14"
        fontFamily="Plus Jakarta Sans, sans-serif"
      >
        Date Issued
      </text>

      {/* Geometric Seal */}
      <circle cx="965" cy="615" r="56" fill="#11151B" stroke="#E5A93B" strokeWidth="2.5" />
      <circle cx="965" cy="615" r="44" fill="none" stroke="#E5A93B" strokeOpacity="0.4" strokeWidth="1" />
      <text
        x="965"
        y="610"
        textAnchor="middle"
        fill="#E5A93B"
        fontSize="14"
        fontWeight="700"
        fontFamily="Bricolage Grotesque, sans-serif"
      >
        JOAT WIX
      </text>
      <text
        x="965"
        y="630"
        textAnchor="middle"
        fill="#94A3B8"
        fontSize="11"
        fontFamily="JetBrains Mono, monospace"
      >
        VERIFIED
      </text>
    </svg>
  );
}

export function CertificatesView() {
  const { state, user, signInWithGoogle, setLearnerName, issueCertificate, navigate, showToast } =
    useAcademy();
  const publishedCourses = state.courses.filter((c) => c.status === 'published');
  const [nameInput, setNameInput] = useState(state.progress.learnerName);
  const [previewCourseId, setPreviewCourseId] = useState<string>(publishedCourses[0]?.id || '');
  const svgContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setNameInput((prev) =>
      prev === 'Guest Learner' || !prev.trim() ? state.progress.learnerName : prev
    );
  }, [state.progress.learnerName]);

  const selectedCourse: Course | undefined =
    publishedCourses.find((c) => c.id === previewCourseId) || publishedCourses[0];

  const getCourseStats = (course: Course) => {
    const done = course.lessons.filter((l) =>
      state.progress.completedLessonIds.includes(l.id)
    ).length;
    const total = course.lessons.length;
    const pct = total > 0 ? Math.round((done / total) * 100) : 0;
    return { done, total, pct };
  };

  const activeCertRecord: CertificateRecord | undefined = selectedCourse
    ? state.progress.certificates[selectedCourse.id]
    : undefined;

  const displayCredentialId =
    activeCertRecord?.credentialId ||
    `JW-PREVIEW-${(selectedCourse?.id || '0000').slice(-4).toUpperCase()}`;

  const displayDate = activeCertRecord
    ? new Date(activeCertRecord.issuedAt).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      })
    : new Date().toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });

  const handleSaveName = () => {
    const clean = nameInput.trim() || 'Guest Learner';
    setNameInput(clean);
    setLearnerName(clean);
    showToast('Name updated', `Certificates will display "${clean}".`);
  };

  const handleDownloadSvg = () => {
    const svgEl = svgContainerRef.current?.querySelector('svg');
    if (!svgEl || !selectedCourse) return;
    const serializer = new XMLSerializer();
    const source = serializer.serializeToString(svgEl);
    const blob = new Blob([source], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `joat-wix-certificate-${selectedCourse.id}.svg`;
    link.click();
    URL.revokeObjectURL(url);
    showToast('SVG Downloaded', 'Certificate saved to your device.');
  };

  const handleDownloadPng = () => {
    const svgEl = svgContainerRef.current?.querySelector('svg');
    if (!svgEl || !selectedCourse) return;
    const serializer = new XMLSerializer();
    const source = serializer.serializeToString(svgEl);
    const svgBlob = new Blob([source], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(svgBlob);
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 1680;
      canvas.height = 1140;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        canvas.toBlob((pngBlob) => {
          if (pngBlob) {
            const pngUrl = URL.createObjectURL(pngBlob);
            const a = document.createElement('a');
            a.href = pngUrl;
            a.download = `joat-wix-certificate-${selectedCourse.id}.png`;
            a.click();
            URL.revokeObjectURL(pngUrl);
            showToast('PNG Downloaded', 'High-resolution certificate ready.');
          }
        }, 'image/png');
      }
      URL.revokeObjectURL(url);
    };
    img.src = url;
  };

  return (
    <div className="mx-auto max-w-[1200px] px-4 sm:px-6 py-8 md:py-12 space-y-10">
      <div className="no-print flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-[#222935] pb-6">
        <div>
          <h1 className="font-display text-3xl md:text-4xl font-bold tracking-tight text-[#F1F5F9]">
            Course Certificates
          </h1>
          <p className="mt-2 text-sm md:text-base text-[#94A3B8] max-w-[62ch]">
            Finish all lessons in any course to unlock your official Joat Wix completion certificate, or preview your certificate layout below.
          </p>
        </div>

      <div className="no-print flex flex-wrap items-end gap-2">
          <div className="w-full sm:w-auto">
            <label htmlFor="cert-recipient-name" className="block text-xs font-medium text-[#94A3B8] mb-1">
              Recipient name on certificates
            </label>
            <input
              id="cert-recipient-name"
              type="text"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              placeholder="Your full name"
              className="rounded-lg border border-[#222935] bg-[#11151B] px-3.5 py-2 text-sm text-[#F1F5F9] focus:border-[#E5A93B] focus:outline-none w-full sm:w-56"
            />
          </div>
          <button
            type="button"
            onClick={() => void handleSaveName()}
            className="rounded-lg bg-[#E5A93B] px-4 py-2 text-sm font-semibold text-[#090B0E] hover:bg-[#F0B94E] cursor-pointer"
          >
            Update Name
          </button>
        </div>
      </div>

      {!user && (
        <div className="no-print flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#222935] bg-[#11151B] px-5 py-4">
          <p className="text-sm text-[#94A3B8]">
            Sign in with Google to save official course certificates and credential IDs to your student account.
          </p>
          <button
            type="button"
            onClick={() => void signInWithGoogle()}
            className="rounded-lg bg-[#E5A93B] px-4 py-2 text-xs font-semibold text-[#090B0E] hover:bg-[#F0B94E] cursor-pointer whitespace-nowrap shrink-0"
          >
            Sign In with Google
          </button>
        </div>
      )}

      {/* Course Progress Cards */}
      <div className="no-print grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {publishedCourses.map((course) => {
          const stats = getCourseStats(course);
          const issued = state.progress.certificates[course.id];
          const isSelected = selectedCourse?.id === course.id;
          return (
            <div
              key={course.id}
              className={`rounded-xl border p-5 flex flex-col justify-between gap-4 transition-colors ${
                isSelected
                  ? 'border-[#E5A93B] bg-[#151A22]'
                  : 'border-[#222935] bg-[#11151B]'
              }`}
            >
              <div>
                <p className="text-xs text-[#94A3B8]">
                  {course.track === 'programming' ? 'How to Program' : 'Website Building'}
                  <span aria-hidden="true"> · </span>
                  <span className="font-mono tabular-nums">
                    {stats.done}/{stats.total} lessons
                  </span>
                </p>
                <h2 className="mt-1.5 font-display text-lg font-semibold text-[#F1F5F9]">
                  {course.title}
                </h2>
                <div className="mt-3 h-1.5 w-full rounded-full bg-[#171C24] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#E5A93B]"
                    style={{ width: `${stats.pct}%` }}
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#222935]">
                {issued ? (
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#22A06B]">
                    <CheckCircle2 className="w-4 h-4" />
                    Issued
                  </span>
                ) : stats.pct === 100 ? (
                  <button
                    type="button"
                    onClick={() => {
                      issueCertificate(course.id, nameInput);
                      setPreviewCourseId(course.id);
                    }}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#E5A93B] hover:underline cursor-pointer"
                  >
                    <Award className="w-4 h-4" />
                    Issue Certificate
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() =>
                      navigate('lesson', {
                        courseId: course.id,
                        lessonId: course.lessons[0]?.id,
                      })
                    }
                    className="text-xs font-medium text-[#94A3B8] hover:text-[#F1F5F9] cursor-pointer"
                  >
                    Continue Lessons ({stats.pct}%)
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setPreviewCourseId(course.id)}
                  className="rounded-md border border-[#222935] bg-[#171C24] px-3 py-1.5 text-xs font-medium text-[#F1F5F9] hover:border-[#E5A93B] cursor-pointer"
                >
                  Preview
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Certificate Render & Export Controls */}
      {selectedCourse && (
        <section className="space-y-4">
          <div className="no-print flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-xl font-semibold text-[#F1F5F9]">
                Certificate Preview — {selectedCourse.title}
              </h2>
              <p className="text-xs text-[#94A3B8] mt-0.5">
                {activeCertRecord
                  ? `Officially issued (${activeCertRecord.credentialId})`
                  : 'Preview mode — complete all lessons in this course to lock your verified credential ID.'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {getCourseStats(selectedCourse).pct === 100 && !activeCertRecord && (
                <button
                  type="button"
                  onClick={() => issueCertificate(selectedCourse.id, nameInput)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#22A06B] px-4 py-2 text-xs font-semibold text-white hover:opacity-90 cursor-pointer"
                >
                  <Award className="w-4 h-4" />
                  Issue Official Certificate
                </button>
              )}
              <button
                type="button"
                onClick={handleDownloadPng}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#E5A93B] px-4 py-2 text-xs font-semibold text-[#090B0E] hover:bg-[#F0B94E] cursor-pointer"
              >
                <Download className="w-4 h-4" />
                Download PNG
              </button>
              <button
                type="button"
                onClick={handleDownloadSvg}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#222935] bg-[#11151B] px-4 py-2 text-xs font-medium text-[#F1F5F9] hover:border-[#E5A93B] cursor-pointer"
              >
                <Download className="w-4 h-4" />
                SVG
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#222935] bg-[#11151B] px-4 py-2 text-xs font-medium text-[#F1F5F9] hover:border-[#E5A93B] cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                Print
              </button>
            </div>
          </div>

          <div ref={svgContainerRef} className="print-only-certificate">
            <CertificateSvg
              schoolName={state.profile.schoolName}
              instructorName={state.profile.instructorName}
              instructorRole={state.profile.instructorRole}
              recipientName={nameInput.trim() || state.progress.learnerName}
              courseTitle={selectedCourse.title}
              trackLabel={
                selectedCourse.track === 'programming'
                  ? 'How to Program'
                  : 'Website Building & Online Portfolios'
              }
              credentialId={displayCredentialId}
              issuedDate={displayDate}
            />
          </div>
        </section>
      )}
    </div>
  );
}
