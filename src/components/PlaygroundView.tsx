import { useEffect, useState } from 'react';
import { useAcademy } from '../context/AcademyContext';
import { PLAYGROUND_PRESETS } from '../data/seedData';
import { PlaygroundPayload } from '../types';
import { CodeSandbox } from './CodeSandbox';

export function PlaygroundView() {
  const { state, playgroundDraft } = useAcademy();
  const [selectedPresetId, setSelectedPresetId] = useState<string>(
    playgroundDraft ? 'lesson-draft' : PLAYGROUND_PRESETS[0].id
  );
  const [activePayload, setActivePayload] = useState<PlaygroundPayload>(
    playgroundDraft ? playgroundDraft.payload : PLAYGROUND_PRESETS[0].payload
  );
  const [activeLabel, setActiveLabel] = useState<string>(
    playgroundDraft ? playgroundDraft.label : PLAYGROUND_PRESETS[0].title
  );

  useEffect(() => {
    if (playgroundDraft) {
      setSelectedPresetId('lesson-draft');
      setActivePayload(playgroundDraft.payload);
      setActiveLabel(playgroundDraft.label);
    }
  }, [playgroundDraft]);

  const handleSelectPreset = (id: string) => {
    setSelectedPresetId(id);
    if (id === 'lesson-draft' && playgroundDraft) {
      setActivePayload(playgroundDraft.payload);
      setActiveLabel(playgroundDraft.label);
      return;
    }
    const preset = PLAYGROUND_PRESETS.find((p) => p.id === id);
    if (preset) {
      setActivePayload(preset.payload);
      setActiveLabel(preset.title);
    }
  };

  const handleSelectLessonStarter = (lessonId: string) => {
    if (!lessonId) return;
    for (const c of state.courses) {
      const found = c.lessons.find((l) => l.id === lessonId);
      if (found) {
        setSelectedPresetId(`lesson-${found.id}`);
        setActivePayload(found.starterCode);
        setActiveLabel(found.title);
        break;
      }
    }
  };

  return (
    <div className="mx-auto max-w-[1200px] px-4 sm:px-6 py-8 md:py-10 space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-[#222935] pb-5">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-[#F1F5F9]">
            Live Code Playground
          </h1>
          <p className="mt-1.5 text-sm text-[#94A3B8] max-w-[64ch]">
            Experiment freely with HTML, CSS, and JavaScript. Output updates immediately inside an isolated browser preview with console logging.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <label htmlFor="lesson-starter-picker" className="sr-only">
            Load lesson starter code
          </label>
          <select
            id="lesson-starter-picker"
            value=""
            onChange={(e) => handleSelectLessonStarter(e.target.value)}
            className="rounded-lg border border-[#222935] bg-[#11151B] px-3 py-2 text-xs text-[#F1F5F9] focus:border-[#E5A93B] focus:outline-none"
          >
            <option value="">Load from a lesson...</option>
            {state.courses
              .filter((c) => c.status === 'published')
              .map((course) => (
                <optgroup key={course.id} label={course.title}>
                  {course.lessons.map((lesson) => (
                    <option key={lesson.id} value={lesson.id}>
                      {lesson.title}
                    </option>
                  ))}
                </optgroup>
              ))}
          </select>
        </div>
      </div>

      {/* Preset Selector Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {playgroundDraft && (
          <button
            type="button"
            onClick={() => handleSelectPreset('lesson-draft')}
            className={`rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              selectedPresetId === 'lesson-draft'
                ? 'border-[#E5A93B] bg-[#E5A93B]/15 text-[#E5A93B]'
                : 'border-[#222935] bg-[#11151B] text-[#94A3B8] hover:text-[#F1F5F9]'
            }`}
          >
            Lesson: {playgroundDraft.label}
          </button>
        )}
        {PLAYGROUND_PRESETS.map((preset) => {
          const active = selectedPresetId === preset.id;
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => handleSelectPreset(preset.id)}
              className={`rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? 'border-[#E5A93B] bg-[#E5A93B]/15 text-[#E5A93B]'
                  : 'border-[#222935] bg-[#11151B] text-[#94A3B8] hover:text-[#F1F5F9]'
              }`}
            >
              {preset.title}
            </button>
          );
        })}
      </div>

      <CodeSandbox
        initialCode={activePayload}
        resetCode={activePayload}
        headerTitle={activeLabel}
      />
    </div>
  );
}
