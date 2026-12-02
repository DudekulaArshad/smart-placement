import { useMemo, useState } from 'react';
import {
  Bookmark,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
  Clock,
  Lightbulb,
  Sparkles,
} from 'lucide-react';
import { INTERVIEW_QUESTIONS, PREP_TOPICS } from '@/data/mockData';
import { PrepCategory } from '@/types/placement';

interface InterviewPrepHubProps {
  completedTopics: string[];
  bookmarkedQuestions: string[];
  onToggleTopic: (topicId: string) => void;
  onToggleBookmark: (questionId: string) => void;
}

const CATEGORIES: ('All' | PrepCategory)[] = [
  'All',
  'DSA',
  'Core CS',
  'System Design',
  'Aptitude',
  'HR & Behavioral',
];

export function InterviewPrepHub({
  completedTopics,
  bookmarkedQuestions,
  onToggleTopic,
  onToggleBookmark,
}: InterviewPrepHubProps) {
  const [category, setCategory] = useState<'All' | PrepCategory>('All');
  const [expandedAnswerIds, setExpandedAnswerIds] = useState<string[]>([]);
  const [bookmarkedOnly, setBookmarkedOnly] = useState(false);

  const filteredTopics = useMemo(
    () =>
      category === 'All'
        ? PREP_TOPICS
        : PREP_TOPICS.filter((t) => t.category === category),
    [category]
  );

  const filteredQuestions = useMemo(
    () =>
      INTERVIEW_QUESTIONS.filter((q) => {
        if (category !== 'All' && q.category !== category) return false;
        if (bookmarkedOnly && !bookmarkedQuestions.includes(q.id)) return false;
        return true;
      }),
    [category, bookmarkedOnly, bookmarkedQuestions]
  );

  const completionPct = Math.round(
    (completedTopics.length / PREP_TOPICS.length) * 100
  );

  const toggleAnswer = (id: string) => {
    setExpandedAnswerIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Progress Header */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <h1 className="flex items-center gap-2 text-xl font-extrabold text-slate-900">
              <Sparkles className="h-5 w-5 text-primary-600" />
              Interview Preparation Hub
            </h1>
            <p className="text-sm text-slate-500">
              Structured syllabus checklist and real campus interview questions
            </p>
          </div>
          <div className="flex items-center gap-3 rounded-xl bg-primary-50 px-4 py-2.5">
            <div>
              <div className="text-xs font-bold text-primary-700">
                Syllabus Mastery
              </div>
              <div className="text-lg font-extrabold text-primary-900">
                {completedTopics.length} / {PREP_TOPICS.length} Topics ({completionPct}%)
              </div>
            </div>
          </div>
        </div>

        {/* Category Pills */}
        <div className="mt-4 flex flex-wrap gap-1.5">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-bold transition ${
                category === cat
                  ? 'bg-primary-600 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Two Column Workspace */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Prep Roadmap */}
        <div className="space-y-3">
          <h2 className="flex items-center gap-2 text-base font-extrabold text-slate-900">
            <BookOpen className="h-4 w-4 text-primary-600" />
            Study Modules
          </h2>
          {filteredTopics.map((topic) => {
            const done = completedTopics.includes(topic.id);
            return (
              <div
                key={topic.id}
                className={`rounded-2xl border p-4 shadow-card transition ${
                  done
                    ? 'border-success-200 bg-success-50/40'
                    : 'border-slate-200/80 bg-white'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => onToggleTopic(topic.id)}
                    className="flex flex-1 items-start gap-3 text-left"
                  >
                    {done ? (
                      <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-success-600" />
                    ) : (
                      <Circle className="mt-0.5 h-5 w-5 shrink-0 text-slate-300 hover:text-primary-500" />
                    )}
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`text-sm font-bold ${
                            done
                              ? 'text-success-900 line-through decoration-success-400'
                              : 'text-slate-900'
                          }`}
                        >
                          {topic.title}
                        </span>
                        <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-600">
                          {topic.category}
                        </span>
                        <span
                          className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${
                            topic.difficulty === 'Hard'
                              ? 'bg-error-50 text-error-700'
                              : topic.difficulty === 'Medium'
                              ? 'bg-warning-50 text-warning-700'
                              : 'bg-success-50 text-success-700'
                          }`}
                        >
                          {topic.difficulty}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-slate-600">
                        {topic.summary}
                      </p>
                    </div>
                  </button>

                  <span className="inline-flex shrink-0 items-center gap-1 text-[11px] font-semibold text-slate-400">
                    <Clock className="h-3 w-3" />
                    {topic.estimatedMins}m
                  </span>
                </div>

                <ul className="mt-3 space-y-1 border-t border-slate-100 pt-2.5 pl-8 text-xs text-slate-600">
                  {topic.keyChecklist.map((point) => (
                    <li key={point} className="list-disc">
                      {point}
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>

        {/* Company-Tagged Question Bank */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-base font-extrabold text-slate-900">
              <Lightbulb className="h-4 w-4 text-accent-600" />
              Company-Tagged Questions
            </h2>
            <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-bold text-slate-600">
              <input
                type="checkbox"
                checked={bookmarkedOnly}
                onChange={(e) => setBookmarkedOnly(e.target.checked)}
                className="h-3.5 w-3.5 rounded border-slate-300 text-primary-600"
              />
              Bookmarked only
            </label>
          </div>

          {filteredQuestions.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-xs text-slate-500">
              No questions match this filter.
            </div>
          ) : (
            filteredQuestions.map((q) => {
              const isExpanded = expandedAnswerIds.includes(q.id);
              const isBookmarked = bookmarkedQuestions.includes(q.id);

              return (
                <div
                  key={q.id}
                  className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-card"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="rounded-lg bg-primary-50 px-2.5 py-0.5 text-[11px] font-extrabold text-primary-700">
                        {q.companyTag}
                      </span>
                      <span className="rounded-lg bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
                        {q.category}
                      </span>
                      <span className="text-[11px] font-semibold text-slate-400">
                        • {q.difficulty}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => onToggleBookmark(q.id)}
                      className={`rounded-lg p-1.5 transition ${
                        isBookmarked
                          ? 'bg-accent-50 text-accent-600'
                          : 'text-slate-400 hover:bg-slate-100'
                      }`}
                      title="Bookmark question"
                    >
                      <Bookmark
                        className="h-4 w-4"
                        fill={isBookmarked ? 'currentColor' : 'none'}
                      />
                    </button>
                  </div>

                  <p className="mt-2.5 text-sm font-bold leading-snug text-slate-900">
                    {q.question}
                  </p>

                  <button
                    type="button"
                    onClick={() => toggleAnswer(q.id)}
                    className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-primary-600 hover:text-primary-800"
                  >
                    {isExpanded ? (
                      <>
                        Hide Solution Approach <ChevronUp className="h-3.5 w-3.5" />
                      </>
                    ) : (
                      <>
                        Reveal Hint &amp; Key Talking Points{' '}
                        <ChevronDown className="h-3.5 w-3.5" />
                      </>
                    )}
                  </button>

                  {isExpanded && (
                    <div className="mt-3 space-y-2 rounded-xl bg-slate-50 p-3.5 text-xs animate-fade-in">
                      <div className="font-semibold text-primary-800">
                        Hint: {q.hint}
                      </div>
                      <ul className="list-disc space-y-1 pl-4 text-slate-700">
                        {q.keyPoints.map((kp) => (
                          <li key={kp}>{kp}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
