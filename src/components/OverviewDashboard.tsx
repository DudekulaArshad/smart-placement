import {
  ArrowRight,
  Award,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  Compass,
  FileCheck2,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import {
  PREP_TOPICS,
  RESUME_CHECKLIST_ITEMS,
} from '@/data/mockData';
import {
  ApplicationRecord,
  CompanyDrive,
  EligibilityResult,
  StudentProfile,
} from '@/types/placement';
import { daysUntil, formatReadableDate } from '@/utils/eligibility';
import { NavTab } from './Navbar';

interface OverviewDashboardProps {
  profile: StudentProfile;
  drivesWithEligibility: {
    drive: CompanyDrive;
    eligibility: EligibilityResult;
  }[];
  applications: ApplicationRecord[];
  completedTopics: string[];
  onNavigate: (tab: NavTab) => void;
  onSelectDrive: (drive: CompanyDrive) => void;
}

export function OverviewDashboard({
  profile,
  drivesWithEligibility,
  applications,
  completedTopics,
  onNavigate,
  onSelectDrive,
}: OverviewDashboardProps) {
  const eligibleDrives = drivesWithEligibility.filter(
    (d) => d.eligibility.isEligible
  );
  const activeApps = applications.filter(
    (a) => a.status !== 'Saved' && a.status !== 'Rejected'
  );
  const interviewStageApps = applications.filter(
    (a) => a.status === 'Shortlisted' || a.status === 'Interview' || a.status === 'Offer'
  );

  const prepPercent = Math.round(
    (completedTopics.length / PREP_TOPICS.length) * 100
  );
  const resumePercent = Math.round(
    (profile.resumeChecklist.length / RESUME_CHECKLIST_ITEMS.length) * 100
  );
  const avgEligibleSkillMatch =
    eligibleDrives.length > 0
      ? Math.round(
          eligibleDrives.reduce(
            (sum, item) => sum + item.eligibility.skillMatchPercent,
            0
          ) / eligibleDrives.length
        )
      : 0;

  const readinessScore = Math.round(
    prepPercent * 0.4 + resumePercent * 0.3 + avgEligibleSkillMatch * 0.3
  );

  const topRecommendations = [...eligibleDrives]
    .sort((a, b) => {
      const scoreA = a.eligibility.skillMatchPercent * 0.7 + a.drive.packageLpa;
      const scoreB = b.eligibility.skillMatchPercent * 0.7 + b.drive.packageLpa;
      return scoreB - scoreA;
    })
    .slice(0, 4);

  const urgentDeadlines = [...eligibleDrives]
    .filter((d) => daysUntil(d.drive.deadlineDate) >= 0)
    .sort(
      (a, b) =>
        daysUntil(a.drive.deadlineDate) - daysUntil(b.drive.deadlineDate)
    )
    .slice(0, 4);

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary-900 via-primary-800 to-secondary-800 p-6 text-white shadow-card sm:p-8">
        <div className="absolute -right-12 -top-12 h-56 w-56 rounded-full bg-white/10 blur-2xl" />
        <div className="absolute -bottom-16 left-1/3 h-48 w-48 rounded-full bg-secondary-400/20 blur-2xl" />

        <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-bold backdrop-blur-sm">
              <Sparkles className="h-3.5 w-3.5 text-secondary-300" />
              Personalized Placement Assistant
            </div>
            <h1 className="mt-3 text-2xl font-extrabold tracking-tight sm:text-3xl">
              Welcome back, {profile.name.split(' ')[0]}!
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-primary-100 sm:text-base">
              With a <strong className="text-white">{profile.cgpa.toFixed(2)} CGPA</strong> in{' '}
              <strong className="text-white">{profile.branch}</strong> and{' '}
              <strong className="text-white">{profile.skills.length} skills</strong>, you qualify for{' '}
              <strong className="text-secondary-300">
                {eligibleDrives.length} of {drivesWithEligibility.length} campus drives
              </strong>
              . Keep your prep streak going before upcoming deadlines!
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onNavigate('drives')}
                className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs font-extrabold text-primary-900 shadow-sm transition hover:bg-primary-50 sm:text-sm"
              >
                <Compass className="h-4 w-4 text-primary-600" />
                Explore Eligible Drives
              </button>
              <button
                type="button"
                onClick={() => onNavigate('prep')}
                className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-xs font-bold text-white backdrop-blur-sm transition hover:bg-white/20 sm:text-sm"
              >
                <BookOpen className="h-4 w-4" />
                Continue Interview Prep
              </button>
            </div>
          </div>

          {/* Readiness Gauge Card */}
          <div className="flex shrink-0 items-center gap-4 rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur-md">
            <div className="relative flex h-20 w-20 items-center justify-center rounded-full border-4 border-secondary-300/80 bg-primary-950/40">
              <div className="text-center">
                <div className="text-2xl font-extrabold">{readinessScore}%</div>
                <div className="text-[10px] font-semibold uppercase tracking-wider text-primary-200">
                  Ready
                </div>
              </div>
            </div>
            <div className="space-y-1.5 text-xs">
              <div className="font-bold text-white">Placement Readiness</div>
              <div className="text-primary-100">
                Skill alignment: <span className="font-bold text-white">{avgEligibleSkillMatch}%</span>
              </div>
              <div className="text-primary-100">
                Prep roadmap: <span className="font-bold text-white">{prepPercent}%</span>
              </div>
              <div className="text-primary-100">
                Resume checks: <span className="font-bold text-white">{resumePercent}%</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* KPI Row */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <button
          type="button"
          onClick={() => onNavigate('drives')}
          className="group rounded-2xl border border-slate-200/80 bg-white p-5 text-left shadow-card transition hover:-translate-y-0.5 hover:border-primary-300"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Eligible Drives
            </span>
            <div className="rounded-xl bg-primary-50 p-2 text-primary-600">
              <CheckCircle2 className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 text-2xl font-extrabold text-slate-900">
            {eligibleDrives.length}{' '}
            <span className="text-sm font-semibold text-slate-400">
              / {drivesWithEligibility.length}
            </span>
          </div>
          <p className="mt-1 text-xs font-medium text-primary-700 group-hover:underline">
            View matching companies →
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('tracker')}
          className="group rounded-2xl border border-slate-200/80 bg-white p-5 text-left shadow-card transition hover:-translate-y-0.5 hover:border-secondary-300"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Active Pipeline
            </span>
            <div className="rounded-xl bg-secondary-50 p-2 text-secondary-600">
              <ClipboardCheck className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 text-2xl font-extrabold text-slate-900">
            {activeApps.length}{' '}
            <span className="text-sm font-semibold text-emerald-600">
              ({interviewStageApps.length} in rounds)
            </span>
          </div>
          <p className="mt-1 text-xs font-medium text-secondary-700 group-hover:underline">
            Manage applications →
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('prep')}
          className="group rounded-2xl border border-slate-200/80 bg-white p-5 text-left shadow-card transition hover:-translate-y-0.5 hover:border-accent-300"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Prep Roadmap
            </span>
            <div className="rounded-xl bg-accent-50 p-2 text-accent-600">
              <TrendingUp className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 text-2xl font-extrabold text-slate-900">
            {completedTopics.length}{' '}
            <span className="text-sm font-semibold text-slate-400">
              / {PREP_TOPICS.length} topics
            </span>
          </div>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-accent-500 transition-all"
              style={{ width: `${prepPercent}%` }}
            />
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('profile')}
          className="group rounded-2xl border border-slate-200/80 bg-white p-5 text-left shadow-card transition hover:-translate-y-0.5 hover:border-success-300"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Resume Score
            </span>
            <div className="rounded-xl bg-success-50 p-2 text-success-600">
              <FileCheck2 className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 text-2xl font-extrabold text-slate-900">
            {resumePercent}%
          </div>
          <p className="mt-1 text-xs font-medium text-success-700 group-hover:underline">
            {profile.resumeChecklist.length}/{RESUME_CHECKLIST_ITEMS.length} ATS checks passed →
          </p>
        </button>
      </section>

      {/* Main Grid */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Top Recommended Eligible Drives */}
        <div className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card lg:col-span-2">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="flex items-center gap-2 text-base font-extrabold text-slate-900">
                <Award className="h-4 w-4 text-primary-600" />
                Top Recommended Drives for You
              </h2>
              <p className="text-xs text-slate-500">
                Ranked by skill overlap, CTC, and your academic eligibility
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('drives')}
              className="inline-flex items-center gap-1 text-xs font-bold text-primary-600 hover:text-primary-800"
            >
              See all <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {topRecommendations.map(({ drive, eligibility }) => {
              const app = applications.find((a) => a.companyId === drive.id);
              return (
                <div
                  key={drive.id}
                  onClick={() => onSelectDrive(drive)}
                  className="cursor-pointer rounded-xl border border-slate-200 bg-slate-50/50 p-4 transition hover:border-primary-300 hover:bg-white hover:shadow-sm"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <div
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${drive.accentGradient} text-xs font-extrabold text-white`}
                      >
                        {drive.initials}
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-slate-900">
                          {drive.company}
                        </h3>
                        <p className="line-clamp-1 text-xs text-slate-600">
                          {drive.role}
                        </p>
                      </div>
                    </div>
                    <span className="shrink-0 rounded-lg bg-primary-50 px-2 py-0.5 text-xs font-extrabold text-primary-700">
                      ₹{drive.packageLpa.toFixed(1)} LPA
                    </span>
                  </div>

                  <div className="mt-3 flex items-center justify-between text-xs">
                    <span className="font-semibold text-emerald-700">
                      {eligibility.skillMatchPercent}% skill match
                    </span>
                    {app ? (
                      <span className="rounded-full bg-slate-200 px-2 py-0.5 text-[11px] font-bold text-slate-700">
                        {app.status}
                      </span>
                    ) : (
                      <span className="text-[11px] font-semibold text-slate-500">
                        Apply by {formatReadableDate(drive.deadlineDate)}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Deadlines & Active Next Rounds */}
        <div className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card">
          <div>
            <h2 className="flex items-center gap-2 text-base font-extrabold text-slate-900">
              <CalendarClock className="h-4 w-4 text-accent-600" />
              Upcoming Deadlines
            </h2>
            <p className="text-xs text-slate-500">
              Don’t miss registration cutoffs
            </p>
          </div>

          <div className="space-y-2.5">
            {urgentDeadlines.map(({ drive }) => {
              const days = daysUntil(drive.deadlineDate);
              return (
                <button
                  key={drive.id}
                  type="button"
                  onClick={() => onSelectDrive(drive)}
                  className="flex w-full items-center justify-between rounded-xl border border-slate-200/80 bg-slate-50/70 px-3.5 py-2.5 text-left transition hover:border-primary-300 hover:bg-white"
                >
                  <div>
                    <div className="text-sm font-bold text-slate-900">
                      {drive.company}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      Drive: {formatReadableDate(drive.driveDate)}
                    </div>
                  </div>
                  <span
                    className={`rounded-lg px-2 py-1 text-[11px] font-bold ${
                      days <= 4
                        ? 'bg-error-50 text-error-700'
                        : 'bg-warning-50 text-warning-700'
                    }`}
                  >
                    {days === 0 ? 'Today' : `${days}d left`}
                  </span>
                </button>
              );
            })}
          </div>

          {interviewStageApps.length > 0 && (
            <div className="border-t border-slate-100 pt-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Active Interview Rounds
              </h3>
              <div className="mt-2 space-y-2">
                {interviewStageApps.map((app) => {
                  const company = drivesWithEligibility.find(
                    (d) => d.drive.id === app.companyId
                  )?.drive;
                  if (!company) return null;
                  return (
                    <div
                      key={app.id}
                      className="rounded-xl bg-primary-50/70 p-3 text-xs"
                    >
                      <div className="flex items-center justify-between font-bold text-primary-900">
                        <span>{company.company}</span>
                        <span>{app.status}</span>
                      </div>
                      {app.nextRound && (
                        <div className="mt-0.5 text-primary-700">
                          Next: {app.nextRound}
                          {app.interviewDate
                            ? ` (${formatReadableDate(app.interviewDate)})`
                            : ''}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
