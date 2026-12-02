import { useState } from 'react';
import {
  Calendar,
  ClipboardList,
  ExternalLink,
  MessageSquare,
  Trash2,
} from 'lucide-react';
import {
  ApplicationRecord,
  ApplicationStatus,
  CompanyDrive,
} from '@/types/placement';
import { formatReadableDate } from '@/utils/eligibility';

interface ApplicationTrackerProps {
  applications: ApplicationRecord[];
  drives: CompanyDrive[];
  onUpdateApplication: (
    companyId: string,
    status: ApplicationStatus,
    extra?: Partial<Omit<ApplicationRecord, 'id' | 'companyId' | 'status'>>
  ) => void;
  onRemoveApplication: (companyId: string) => void;
  onSelectDrive: (drive: CompanyDrive) => void;
}

const STAGES: ApplicationStatus[] = [
  'Saved',
  'Applied',
  'Shortlisted',
  'Interview',
  'Offer',
  'Rejected',
];

const STAGE_STYLES: Record<ApplicationStatus, string> = {
  Saved: 'bg-slate-100 text-slate-700 border-slate-200',
  Applied: 'bg-primary-50 text-primary-700 border-primary-200',
  Shortlisted: 'bg-secondary-50 text-secondary-700 border-secondary-200',
  Interview: 'bg-warning-50 text-warning-800 border-warning-200',
  Offer: 'bg-success-50 text-success-700 border-success-200',
  Rejected: 'bg-error-50 text-error-700 border-error-200',
};

export function ApplicationTracker({
  applications,
  drives,
  onUpdateApplication,
  onRemoveApplication,
  onSelectDrive,
}: ApplicationTrackerProps) {
  const [stageFilter, setStageFilter] = useState<'All' | ApplicationStatus>('All');
  const [editingNotesId, setEditingNotesId] = useState<string | null>(null);
  const [draftNote, setDraftNote] = useState('');

  const visibleApps =
    stageFilter === 'All'
      ? applications
      : applications.filter((a) => a.status === stageFilter);

  const stageCounts = STAGES.reduce<Record<ApplicationStatus, number>>(
    (acc, stage) => {
      acc[stage] = applications.filter((a) => a.status === stage).length;
      return acc;
    },
    {
      Saved: 0,
      Applied: 0,
      Shortlisted: 0,
      Interview: 0,
      Offer: 0,
      Rejected: 0,
    }
  );

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Pipeline Summary */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
          <div>
            <h1 className="flex items-center gap-2 text-xl font-extrabold text-slate-900">
              <ClipboardList className="h-5 w-5 text-primary-600" />
              Placement Application Tracker
            </h1>
            <p className="text-sm text-slate-500">
              Track rounds, interview dates, and prep notes for every company
            </p>
          </div>
          <div className="text-xs font-bold text-slate-500">
            Total tracked: {applications.length}
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setStageFilter('All')}
            className={`rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
              stageFilter === 'All'
                ? 'border-primary-600 bg-primary-600 text-white'
                : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
            }`}
          >
            All ({applications.length})
          </button>
          {STAGES.map((stage) => (
            <button
              key={stage}
              type="button"
              onClick={() => setStageFilter(stage)}
              className={`rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                stageFilter === stage
                  ? 'border-primary-600 bg-primary-600 text-white'
                  : `${STAGE_STYLES[stage]} hover:opacity-90`
              }`}
            >
              {stage} ({stageCounts[stage]})
            </button>
          ))}
        </div>
      </div>

      {/* Applications List */}
      {visibleApps.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <p className="text-sm font-bold text-slate-700">
            No applications in this stage yet.
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Visit the Drives tab to save or apply to eligible companies.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {visibleApps.map((app) => {
            const drive = drives.find((d) => d.id === app.companyId);
            if (!drive) return null;
            const isEditing = editingNotesId === app.id;

            return (
              <div
                key={app.id}
                className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card transition hover:border-slate-300"
              >
                <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                  <div className="flex items-start gap-3.5">
                    <div
                      className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${drive.accentGradient} text-sm font-extrabold text-white`}
                    >
                      {drive.initials}
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-extrabold text-slate-900">
                          {drive.company}
                        </h3>
                        <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-bold text-slate-700">
                          ₹{drive.packageLpa.toFixed(1)} LPA
                        </span>
                        <button
                          type="button"
                          onClick={() => onSelectDrive(drive)}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-primary-600 hover:underline"
                        >
                          Drive details <ExternalLink className="h-3 w-3" />
                        </button>
                      </div>
                      <p className="text-xs font-semibold text-slate-600">
                        {drive.role}
                      </p>
                      <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                        {app.appliedDate && (
                          <span>
                            Applied: {formatReadableDate(app.appliedDate)}
                          </span>
                        )}
                        {app.nextRound && (
                          <span className="font-semibold text-primary-700">
                            Next Round: {app.nextRound}
                          </span>
                        )}
                        {app.interviewDate && (
                          <span className="inline-flex items-center gap-1 font-semibold text-accent-700">
                            <Calendar className="h-3.5 w-3.5" />
                            {formatReadableDate(app.interviewDate)}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Stage Control & Actions */}
                  <div className="flex flex-wrap items-center gap-2.5">
                    <select
                      value={app.status}
                      onChange={(e) =>
                        onUpdateApplication(
                          drive.id,
                          e.target.value as ApplicationStatus
                        )
                      }
                      className={`rounded-xl border px-3 py-2 text-xs font-extrabold focus:outline-none ${STAGE_STYLES[app.status]}`}
                    >
                      {STAGES.map((stage) => (
                        <option key={stage} value={stage}>
                          {stage}
                        </option>
                      ))}
                    </select>

                    <input
                      type="date"
                      value={app.interviewDate ?? ''}
                      onChange={(e) =>
                        onUpdateApplication(drive.id, app.status, {
                          interviewDate: e.target.value || undefined,
                        })
                      }
                      title="Next interview / round date"
                      className="rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-primary-500 focus:outline-none"
                    />

                    <button
                      type="button"
                      onClick={() => {
                        if (isEditing) {
                          onUpdateApplication(drive.id, app.status, {
                            notes: draftNote,
                          });
                          setEditingNotesId(null);
                        } else {
                          setDraftNote(app.notes);
                          setEditingNotesId(app.id);
                        }
                      }}
                      className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-50"
                    >
                      <MessageSquare className="h-3.5 w-3.5" />
                      {isEditing ? 'Save Note' : 'Edit Note'}
                    </button>

                    <button
                      type="button"
                      onClick={() => onRemoveApplication(drive.id)}
                      title="Remove from tracker"
                      className="rounded-xl border border-slate-200 p-2 text-slate-400 transition hover:border-error-200 hover:bg-error-50 hover:text-error-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* Notes Display / Editor */}
                {isEditing ? (
                  <div className="mt-3 flex gap-2 border-t border-slate-100 pt-3">
                    <input
                      type="text"
                      value={draftNote}
                      onChange={(e) => setDraftNote(e.target.value)}
                      placeholder="Add round feedback, topics to revise, or HR contact notes..."
                      className="flex-1 rounded-xl border border-primary-300 bg-primary-50/30 px-3 py-2 text-xs text-slate-800 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        onUpdateApplication(drive.id, app.status, {
                          notes: draftNote,
                        });
                        setEditingNotesId(null);
                      }}
                      className="rounded-xl bg-primary-600 px-4 py-2 text-xs font-bold text-white hover:bg-primary-700"
                    >
                      Save
                    </button>
                  </div>
                ) : (
                  app.notes && (
                    <div className="mt-3 rounded-xl bg-slate-50 px-3.5 py-2 text-xs text-slate-600">
                      <span className="font-bold text-slate-700">Note:</span>{' '}
                      {app.notes}
                    </div>
                  )
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
