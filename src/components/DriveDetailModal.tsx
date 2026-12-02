import {
  AlertCircle,
  Bookmark,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  Layers,
  MapPin,
  Send,
  Users,
  X,
} from 'lucide-react';
import {
  ApplicationRecord,
  ApplicationStatus,
  CompanyDrive,
  EligibilityResult,
} from '@/types/placement';
import { daysUntil, formatReadableDate } from '@/utils/eligibility';

interface DriveDetailModalProps {
  drive: CompanyDrive;
  eligibility: EligibilityResult;
  application?: ApplicationRecord;
  onClose: () => void;
  onUpdateStatus: (companyId: string, status: ApplicationStatus) => void;
}

const STATUS_OPTIONS: ApplicationStatus[] = [
  'Saved',
  'Applied',
  'Shortlisted',
  'Interview',
  'Offer',
  'Rejected',
];

export function DriveDetailModal({
  drive,
  eligibility,
  application,
  onClose,
  onUpdateStatus,
}: DriveDetailModalProps) {
  const deadlineDays = daysUntil(drive.deadlineDate);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
    >
      <div
        className="relative flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-lift animate-scale-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 bg-gradient-to-r from-slate-50 to-white px-6 py-5">
          <div className="flex items-start gap-4">
            <div
              className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${drive.accentGradient} text-lg font-extrabold text-white shadow-sm`}
            >
              {drive.initials}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-xl font-extrabold text-slate-900">
                  {drive.company}
                </h2>
                <span className="rounded-full bg-primary-50 px-2.5 py-0.5 text-xs font-bold text-primary-700">
                  {drive.tier}
                </span>
                {eligibility.isEligible ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-success-50 px-2.5 py-0.5 text-xs font-bold text-success-700">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Eligible
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full bg-error-50 px-2.5 py-0.5 text-xs font-bold text-error-700">
                    <AlertCircle className="h-3.5 w-3.5" />
                    Not Eligible
                  </span>
                )}
              </div>
              <p className="mt-1 text-sm font-semibold text-slate-700">
                {drive.role}
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                <span className="inline-flex items-center gap-1 font-bold text-slate-900">
                  ₹{drive.packageLpa.toFixed(1)} LPA
                </span>
                {drive.stipendMonthly && (
                  <span>• {drive.stipendMonthly}</span>
                )}
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5" />
                  {drive.location} ({drive.workMode})
                </span>
                <span className="inline-flex items-center gap-1">
                  <Users className="h-3.5 w-3.5" />
                  {drive.openings} openings
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
            aria-label="Close details"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="custom-scrollbar flex-1 space-y-6 overflow-y-auto px-6 py-5">
          {/* Timeline Cards */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
                <Clock className="h-3.5 w-3.5 text-accent-600" />
                Apply By
              </div>
              <div className="mt-1 text-sm font-bold text-slate-900">
                {formatReadableDate(drive.deadlineDate)}
              </div>
              <div className="mt-0.5 text-[11px] font-semibold text-accent-700">
                {deadlineDays > 0
                  ? `${deadlineDays} day${deadlineDays === 1 ? '' : 's'} remaining`
                  : deadlineDays === 0
                  ? 'Closes today'
                  : 'Deadline passed'}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
                <Calendar className="h-3.5 w-3.5 text-primary-600" />
                Campus Drive Date
              </div>
              <div className="mt-1 text-sm font-bold text-slate-900">
                {formatReadableDate(drive.driveDate)}
              </div>
              <div className="mt-0.5 text-[11px] text-slate-500">
                {drive.rounds.length} selection rounds
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
                <Layers className="h-3.5 w-3.5 text-secondary-600" />
                Skill Alignment
              </div>
              <div className="mt-1 text-sm font-bold text-slate-900">
                {eligibility.skillMatchPercent}% Match
              </div>
              <div className="mt-0.5 text-[11px] text-slate-500">
                {eligibility.matchedSkills.length} of{' '}
                {drive.requiredSkills.length} core skills
              </div>
            </div>
          </div>

          {/* Eligibility Check Box */}
          <div
            className={`rounded-xl border p-4 ${
              eligibility.isEligible
                ? 'border-success-200 bg-success-50/60'
                : 'border-error-200 bg-error-50/60'
            }`}
          >
            <h3
              className={`text-sm font-bold ${
                eligibility.isEligible ? 'text-success-800' : 'text-error-800'
              }`}
            >
              {eligibility.isEligible
                ? 'You meet all academic eligibility criteria'
                : 'Eligibility Gap Detected'}
            </h3>
            <div className="mt-2 grid grid-cols-1 gap-2 text-xs sm:grid-cols-3">
              <div className="rounded-lg bg-white/80 px-3 py-2 text-slate-700">
                <span className="font-semibold">Min CGPA:</span>{' '}
                {drive.minCgpa.toFixed(1)}
              </div>
              <div className="rounded-lg bg-white/80 px-3 py-2 text-slate-700">
                <span className="font-semibold">Max Backlogs:</span>{' '}
                {drive.maxBacklogs}
              </div>
              <div className="rounded-lg bg-white/80 px-3 py-2 text-slate-700">
                <span className="font-semibold">Branches:</span>{' '}
                {drive.eligibleBranches.join(', ')}
              </div>
            </div>
            {!eligibility.isEligible && (
              <ul className="mt-2.5 list-disc space-y-1 pl-5 text-xs font-medium text-error-700">
                {eligibility.reasons.map((reason) => (
                  <li key={reason}>{reason}</li>
                ))}
              </ul>
            )}
          </div>

          {/* Role Overview */}
          <div>
            <h3 className="flex items-center gap-1.5 text-sm font-bold text-slate-900">
              <Building2 className="h-4 w-4 text-primary-600" />
              Role Overview
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
              {drive.description}
            </p>
          </div>

          {/* Skills */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Required Core Skills
              </h4>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {drive.requiredSkills.map((skill) => {
                  const hasSkill = eligibility.matchedSkills.includes(skill);
                  return (
                    <span
                      key={skill}
                      className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold ${
                        hasSkill
                          ? 'bg-success-100 text-success-800'
                          : 'bg-warning-100 text-warning-800'
                      }`}
                    >
                      {hasSkill ? '✓' : '!'} {skill}
                    </span>
                  );
                })}
              </div>
            </div>

            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Good-to-Have Skills
              </h4>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {drive.preferredSkills.map((skill) => (
                  <span
                    key={skill}
                    className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Selection Process */}
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              Hiring Process &amp; Interview Rounds
            </h3>
            <div className="mt-3 space-y-2.5">
              {drive.rounds.map((round, index) => (
                <div
                  key={round.name}
                  className="flex items-start gap-3 rounded-xl border border-slate-200/80 bg-slate-50/50 p-3"
                >
                  <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary-600 text-xs font-bold text-white">
                    {index + 1}
                  </div>
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-sm font-bold text-slate-900">
                        {round.name}
                      </span>
                      <span className="rounded-md bg-white px-2 py-0.5 text-[11px] font-semibold text-slate-600 ring-1 ring-slate-200">
                        {round.duration}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-slate-600">
                      {round.focus}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 bg-slate-50 px-6 py-4">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-500">
              Tracker Status:
            </span>
            <select
              value={application?.status ?? ''}
              onChange={(e) => {
                if (e.target.value) {
                  onUpdateStatus(drive.id, e.target.value as ApplicationStatus);
                }
              }}
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800 focus:border-primary-500 focus:outline-none"
            >
              <option value="" disabled>
                Not tracked yet
              </option>
              {STATUS_OPTIONS.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => onUpdateStatus(drive.id, 'Saved')}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-100"
            >
              <Bookmark className="h-3.5 w-3.5" />
              {application?.status === 'Saved' ? 'Saved' : 'Save for Later'}
            </button>
            <button
              type="button"
              disabled={!eligibility.isEligible}
              onClick={() => {
                onUpdateStatus(drive.id, 'Applied');
                onClose();
              }}
              className={`inline-flex items-center gap-1.5 rounded-xl px-5 py-2 text-xs font-bold text-white shadow-sm transition ${
                eligibility.isEligible
                  ? 'bg-primary-600 hover:bg-primary-700'
                  : 'cursor-not-allowed bg-slate-300'
              }`}
            >
              <Send className="h-3.5 w-3.5" />
              {application && application.status !== 'Saved'
                ? `Status: ${application.status}`
                : eligibility.isEligible
                ? 'Mark as Applied'
                : 'Criteria Not Met'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
