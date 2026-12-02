import { useState } from 'react';
import {
  CheckCircle2,
  FileCheck2,
  Plus,
  RotateCcw,
  Sliders,
  UserCheck,
  X,
} from 'lucide-react';
import {
  ALL_BRANCHES,
  RESUME_CHECKLIST_ITEMS,
  SUGGESTED_SKILLS,
} from '@/data/mockData';
import {
  Branch,
  CompanyDrive,
  EligibilityResult,
  StudentProfile,
} from '@/types/placement';

interface ProfileEditorProps {
  profile: StudentProfile;
  onChangeProfile: (profile: StudentProfile) => void;
  drivesWithEligibility: {
    drive: CompanyDrive;
    eligibility: EligibilityResult;
  }[];
  onResetDemo: () => void;
}

export function ProfileEditor({
  profile,
  onChangeProfile,
  drivesWithEligibility,
  onResetDemo,
}: ProfileEditorProps) {
  const [newSkill, setNewSkill] = useState('');

  const eligibleCount = drivesWithEligibility.filter(
    (d) => d.eligibility.isEligible
  ).length;

  const updateField = <K extends keyof StudentProfile>(
    key: K,
    value: StudentProfile[K]
  ) => {
    onChangeProfile({ ...profile, [key]: value });
  };

  const addSkill = (skillRaw: string) => {
    const trimmed = skillRaw.trim();
    if (!trimmed) return;
    if (profile.skills.some((s) => s.toLowerCase() === trimmed.toLowerCase())) {
      setNewSkill('');
      return;
    }
    updateField('skills', [...profile.skills, trimmed]);
    setNewSkill('');
  };

  const removeSkill = (skill: string) => {
    updateField(
      'skills',
      profile.skills.filter((s) => s !== skill)
    );
  };

  const toggleResumeCheck = (id: string) => {
    const exists = profile.resumeChecklist.includes(id);
    updateField(
      'resumeChecklist',
      exists
        ? profile.resumeChecklist.filter((item) => item !== id)
        : [...profile.resumeChecklist, id]
    );
  };

  const resumeScore = Math.round(
    (profile.resumeChecklist.length / RESUME_CHECKLIST_ITEMS.length) * 100
  );

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card sm:flex-row sm:items-center">
        <div>
          <h1 className="flex items-center gap-2 text-xl font-extrabold text-slate-900">
            <UserCheck className="h-5 w-5 text-primary-600" />
            Student Profile &amp; Eligibility Simulator
          </h1>
          <p className="text-sm text-slate-500">
            Adjust your CGPA, backlogs, branch, or skills to see instant company eligibility updates
          </p>
        </div>

        <button
          type="button"
          onClick={onResetDemo}
          className="inline-flex items-center gap-1.5 self-start rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-100"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset Sample Data
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Academic Form + Skills */}
        <div className="space-y-6 lg:col-span-2">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card">
            <h2 className="flex items-center gap-2 text-base font-extrabold text-slate-900">
              <Sliders className="h-4 w-4 text-primary-600" />
              Academic Details
            </h2>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="text-xs font-bold text-slate-600">
                  Full Name
                </label>
                <input
                  type="text"
                  value={profile.name}
                  onChange={(e) => updateField('name', e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm font-medium text-slate-900 focus:border-primary-500 focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-600">
                  Branch / Department
                </label>
                <select
                  value={profile.branch}
                  onChange={(e) => updateField('branch', e.target.value as Branch)}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm font-semibold text-slate-900 focus:border-primary-500 focus:bg-white focus:outline-none"
                >
                  {ALL_BRANCHES.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-600">
                    Current CGPA (out of 10)
                  </label>
                  <span className="text-xs font-extrabold text-primary-700">
                    {profile.cgpa.toFixed(2)}
                  </span>
                </div>
                <input
                  type="range"
                  min={5.0}
                  max={10.0}
                  step={0.05}
                  value={profile.cgpa}
                  onChange={(e) =>
                    updateField('cgpa', parseFloat(e.target.value))
                  }
                  className="mt-2 w-full accent-primary-600"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-600">
                  Active Backlogs
                </label>
                <input
                  type="number"
                  min={0}
                  max={10}
                  value={profile.activeBacklogs}
                  onChange={(e) =>
                    updateField(
                      'activeBacklogs',
                      Math.max(0, parseInt(e.target.value || '0', 10))
                    )
                  }
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm font-semibold text-slate-900 focus:border-primary-500 focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-600">
                  10th Percentage (%)
                </label>
                <input
                  type="number"
                  min={40}
                  max={100}
                  value={profile.tenthPercent}
                  onChange={(e) =>
                    updateField(
                      'tenthPercent',
                      Math.min(100, Math.max(0, Number(e.target.value)))
                    )
                  }
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm font-semibold text-slate-900 focus:border-primary-500 focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-600">
                  12th / Diploma Percentage (%)
                </label>
                <input
                  type="number"
                  min={40}
                  max={100}
                  value={profile.twelfthPercent}
                  onChange={(e) =>
                    updateField(
                      'twelfthPercent',
                      Math.min(100, Math.max(0, Number(e.target.value)))
                    )
                  }
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm font-semibold text-slate-900 focus:border-primary-500 focus:bg-white focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Skills Manager */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card">
            <h2 className="text-base font-extrabold text-slate-900">
              Verified Technical Skills ({profile.skills.length})
            </h2>
            <p className="text-xs text-slate-500">
              Skill match percentages across all drives update automatically as you add or remove skills
            </p>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                addSkill(newSkill);
              }}
              className="mt-3 flex gap-2"
            >
              <input
                type="text"
                value={newSkill}
                onChange={(e) => setNewSkill(e.target.value)}
                placeholder="Add a skill (e.g. System Design, Docker, C++)..."
                className="flex-1 rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2 text-sm text-slate-900 focus:border-primary-500 focus:bg-white focus:outline-none"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1 rounded-xl bg-primary-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-primary-700"
              >
                <Plus className="h-4 w-4" />
                Add
              </button>
            </form>

            <div className="mt-4 flex flex-wrap gap-2">
              {profile.skills.map((skill) => (
                <span
                  key={skill}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-primary-50 px-3 py-1.5 text-xs font-bold text-primary-800"
                >
                  {skill}
                  <button
                    type="button"
                    onClick={() => removeSkill(skill)}
                    className="rounded-full p-0.5 text-primary-600 hover:bg-primary-200/60"
                    aria-label={`Remove ${skill}`}
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>

            <div className="mt-4 border-t border-slate-100 pt-3">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Quick Add Common Campus Skills
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {SUGGESTED_SKILLS.filter(
                  (s) =>
                    !profile.skills.some(
                      (ps) => ps.toLowerCase() === s.toLowerCase()
                    )
                ).map((skill) => (
                  <button
                    key={skill}
                    type="button"
                    onClick={() => addSkill(skill)}
                    className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-600 transition hover:border-primary-300 hover:bg-primary-50 hover:text-primary-700"
                  >
                    + {skill}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Live Eligibility Matrix & Resume Checklist */}
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-extrabold text-slate-900">
                Live Eligibility Preview
              </h2>
              <span className="rounded-full bg-primary-100 px-2.5 py-0.5 text-xs font-extrabold text-primary-700">
                {eligibleCount}/{drivesWithEligibility.length}
              </span>
            </div>
            <div className="mt-3 space-y-2">
              {drivesWithEligibility.map(({ drive, eligibility }) => (
                <div
                  key={drive.id}
                  className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/70 px-3 py-2 text-xs"
                >
                  <div>
                    <div className="font-bold text-slate-800">
                      {drive.company}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      Min {drive.minCgpa.toFixed(1)} CGPA •{' '}
                      {eligibility.skillMatchPercent}% skill fit
                    </div>
                  </div>
                  <span
                    className={`rounded-lg px-2 py-0.5 text-[11px] font-bold ${
                      eligibility.isEligible
                        ? 'bg-success-100 text-success-800'
                        : 'bg-error-100 text-error-700'
                    }`}
                  >
                    {eligibility.isEligible ? 'Eligible' : 'Locked'}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-base font-extrabold text-slate-900">
                <FileCheck2 className="h-4 w-4 text-success-600" />
                ATS Resume Readiness
              </h2>
              <span className="text-sm font-extrabold text-success-700">
                {resumeScore}%
              </span>
            </div>

            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-success-500 transition-all"
                style={{ width: `${resumeScore}%` }}
              />
            </div>

            <div className="mt-4 space-y-2.5">
              {RESUME_CHECKLIST_ITEMS.map((item) => {
                const checked = profile.resumeChecklist.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => toggleResumeCheck(item.id)}
                    className="flex w-full items-start gap-2.5 text-left text-xs"
                  >
                    <CheckCircle2
                      className={`mt-0.5 h-4 w-4 shrink-0 ${
                        checked ? 'text-success-600' : 'text-slate-300'
                      }`}
                    />
                    <span
                      className={
                        checked
                          ? 'font-semibold text-slate-800'
                          : 'text-slate-500'
                      }
                    >
                      {item.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
