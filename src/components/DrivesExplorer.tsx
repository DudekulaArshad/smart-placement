import { useMemo, useState } from 'react';
import {
  AlertCircle,
  Bookmark,
  CheckCircle2,
  Filter,
  MapPin,
  Search,
  Send,
  SlidersHorizontal,
} from 'lucide-react';
import {
  ApplicationRecord,
  ApplicationStatus,
  CompanyDrive,
  DriveTier,
  EligibilityResult,
} from '@/types/placement';
import { daysUntil, formatReadableDate } from '@/utils/eligibility';

interface DrivesExplorerProps {
  drivesWithEligibility: {
    drive: CompanyDrive;
    eligibility: EligibilityResult;
  }[];
  applications: ApplicationRecord[];
  onSelectDrive: (drive: CompanyDrive) => void;
  onUpdateStatus: (companyId: string, status: ApplicationStatus) => void;
}

type SortOption = 'package' | 'match' | 'deadline';

export function DrivesExplorer({
  drivesWithEligibility,
  applications,
  onSelectDrive,
  onUpdateStatus,
}: DrivesExplorerProps) {
  const [search, setSearch] = useState('');
  const [eligibleOnly, setEligibleOnly] = useState(false);
  const [tierFilter, setTierFilter] = useState<'All' | DriveTier>('All');
  const [sortBy, setSortBy] = useState<SortOption>('match');

  const filteredDrives = useMemo(() => {
    const q = search.trim().toLowerCase();
    return drivesWithEligibility
      .filter(({ drive, eligibility }) => {
        if (eligibleOnly && !eligibility.isEligible) return false;
        if (tierFilter !== 'All' && drive.tier !== tierFilter) return false;
        if (!q) return true;
        return (
          drive.company.toLowerCase().includes(q) ||
          drive.role.toLowerCase().includes(q) ||
          drive.location.toLowerCase().includes(q) ||
          drive.requiredSkills.some((s) => s.toLowerCase().includes(q))
        );
      })
      .sort((a, b) => {
        if (sortBy === 'package') {
          return b.drive.packageLpa - a.drive.packageLpa;
        }
        if (sortBy === 'deadline') {
          return (
            daysUntil(a.drive.deadlineDate) - daysUntil(b.drive.deadlineDate)
          );
        }
        if (a.eligibility.isEligible !== b.eligibility.isEligible) {
          return a.eligibility.isEligible ? -1 : 1;
        }
        return b.eligibility.skillMatchPercent - a.eligibility.skillMatchPercent;
      });
  }, [drivesWithEligibility, search, eligibleOnly, tierFilter, sortBy]);

  const tiers: ('All' | DriveTier)[] = [
    'All',
    'Super Dream',
    'Dream',
    'Core',
    'Mass Recruiter',
  ];

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Header & Controls */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <h1 className="text-xl font-extrabold text-slate-900">
              Campus Placement Drives
            </h1>
            <p className="text-sm text-slate-500">
              Real-time eligibility check against your CGPA, branch, backlogs, and skills
            </p>
          </div>
          <label className="inline-flex cursor-pointer items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-bold text-slate-700 transition hover:border-primary-300">
            <input
              type="checkbox"
              checked={eligibleOnly}
              onChange={(e) => setEligibleOnly(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-primary-600 focus:ring-primary-500"
            />
            Show Eligible Companies Only
          </label>
        </div>

        <div className="mt-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search company, role, location, or skill (e.g. React, Java, Bengaluru)..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-primary-500 focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 rounded-xl bg-slate-100 p-1">
              <Filter className="ml-2 h-3.5 w-3.5 text-slate-500" />
              {tiers.map((tier) => (
                <button
                  key={tier}
                  type="button"
                  onClick={() => setTierFilter(tier)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                    tierFilter === tier
                      ? 'bg-white text-primary-700 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tier}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5">
              <SlidersHorizontal className="h-3.5 w-3.5 text-slate-500" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="bg-transparent text-xs font-bold text-slate-700 focus:outline-none"
              >
                <option value="match">Sort: Best Match</option>
                <option value="package">Sort: Highest CTC</option>
                <option value="deadline">Sort: Closest Deadline</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Results Grid */}
      {filteredDrives.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <p className="text-sm font-bold text-slate-700">
            No placement drives match your current filters.
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Try clearing your search query or disabling the “Eligible Only” filter.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredDrives.map(({ drive, eligibility }) => {
            const app = applications.find((a) => a.companyId === drive.id);
            const deadlineDays = daysUntil(drive.deadlineDate);

            return (
              <div
                key={drive.id}
                className={`flex flex-col justify-between rounded-2xl border bg-white p-5 shadow-card transition hover:-translate-y-0.5 hover:shadow-lift ${
                  eligibility.isEligible
                    ? 'border-slate-200/90'
                    : 'border-slate-200/60 bg-slate-50/40'
                }`}
              >
                <div>
                  {/* Card Top */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <div
                        className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${drive.accentGradient} text-sm font-extrabold text-white shadow-sm`}
                      >
                        {drive.initials}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-base font-extrabold text-slate-900">
                            {drive.company}
                          </h3>
                          <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-600">
                            {drive.tier}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs font-semibold text-slate-600">
                          {drive.role}
                        </p>
                      </div>
                    </div>

                    <div className="text-right">
                      <div className="text-sm font-extrabold text-primary-700">
                        ₹{drive.packageLpa.toFixed(1)} LPA
                      </div>
                      <div className="text-[11px] text-slate-400">
                        Min {drive.minCgpa.toFixed(1)} CGPA
                      </div>
                    </div>
                  </div>

                  {/* Metadata */}
                  <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5" />
                      {drive.location}
                    </span>
                    <span>•</span>
                    <span>
                      Deadline:{' '}
                      <strong
                        className={
                          deadlineDays <= 4 ? 'text-error-600' : 'text-slate-700'
                        }
                      >
                        {formatReadableDate(drive.deadlineDate)}
                      </strong>
                    </span>
                  </div>

                  {/* Eligibility Pill */}
                  <div className="mt-3.5">
                    {eligibility.isEligible ? (
                      <div className="flex items-center justify-between rounded-xl bg-success-50 px-3 py-2 text-xs">
                        <span className="inline-flex items-center gap-1.5 font-bold text-success-800">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Eligible • {eligibility.readinessLabel}
                        </span>
                        <span className="font-extrabold text-success-700">
                          {eligibility.skillMatchPercent}% skills
                        </span>
                      </div>
                    ) : (
                      <div className="rounded-xl bg-error-50 px-3 py-2 text-xs text-error-700">
                        <div className="flex items-center gap-1.5 font-bold">
                          <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                          Not Eligible
                        </div>
                        <p className="mt-0.5 text-[11px] text-error-600">
                          {eligibility.reasons[0]}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Skills */}
                  <div className="mt-3.5 flex flex-wrap gap-1.5">
                    {drive.requiredSkills.map((skill) => {
                      const matched = eligibility.matchedSkills.includes(skill);
                      return (
                        <span
                          key={skill}
                          className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                            matched
                              ? 'bg-primary-50 text-primary-700'
                              : 'bg-slate-100 text-slate-500'
                          }`}
                        >
                          {matched ? '✓ ' : ''}
                          {skill}
                        </span>
                      );
                    })}
                  </div>
                </div>

                {/* Actions */}
                <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3.5">
                  <button
                    type="button"
                    onClick={() => onSelectDrive(drive)}
                    className="text-xs font-bold text-primary-600 hover:text-primary-800"
                  >
                    View Rounds &amp; Details →
                  </button>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onUpdateStatus(drive.id, 'Saved')}
                      title="Save drive"
                      className={`rounded-lg border p-1.5 transition ${
                        app?.status === 'Saved'
                          ? 'border-primary-300 bg-primary-50 text-primary-700'
                          : 'border-slate-200 text-slate-500 hover:bg-slate-100'
                      }`}
                    >
                      <Bookmark className="h-3.5 w-3.5" />
                    </button>

                    <button
                      type="button"
                      disabled={!eligibility.isEligible}
                      onClick={() => onUpdateStatus(drive.id, 'Applied')}
                      className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                        app && app.status !== 'Saved'
                          ? 'bg-emerald-600 text-white'
                          : eligibility.isEligible
                          ? 'bg-primary-600 text-white hover:bg-primary-700'
                          : 'cursor-not-allowed bg-slate-200 text-slate-400'
                      }`}
                    >
                      <Send className="h-3 w-3" />
                      {app && app.status !== 'Saved' ? app.status : 'Apply'}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
