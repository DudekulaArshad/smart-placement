import { CompanyDrive, EligibilityResult, StudentProfile } from '@/types/placement';

export function evaluateEligibility(
  profile: StudentProfile,
  drive: CompanyDrive
): EligibilityResult {
  const reasons: string[] = [];

  if (profile.cgpa < drive.minCgpa) {
    reasons.push(
      `Minimum CGPA required is ${drive.minCgpa.toFixed(1)} (yours: ${profile.cgpa.toFixed(2)})`
    );
  }

  if (profile.activeBacklogs > drive.maxBacklogs) {
    reasons.push(
      `Max ${drive.maxBacklogs} active backlog${drive.maxBacklogs === 1 ? '' : 's'} allowed (yours: ${profile.activeBacklogs})`
    );
  }

  if (!drive.eligibleBranches.includes(profile.branch)) {
    reasons.push(
      `Open to ${drive.eligibleBranches.join(', ')} (your branch: ${profile.branch})`
    );
  }

  if (
    drive.minTenthTwelfth !== undefined &&
    (profile.tenthPercent < drive.minTenthTwelfth ||
      profile.twelfthPercent < drive.minTenthTwelfth)
  ) {
    reasons.push(
      `Requires ≥ ${drive.minTenthTwelfth}% in both 10th & 12th grades`
    );
  }

  const normalizedStudentSkills = new Set(
    profile.skills.map((s) => s.trim().toLowerCase())
  );

  const matchedSkills = drive.requiredSkills.filter((skill) =>
    normalizedStudentSkills.has(skill.toLowerCase())
  );
  const missingSkills = drive.requiredSkills.filter(
    (skill) => !normalizedStudentSkills.has(skill.toLowerCase())
  );

  const skillMatchPercent =
    drive.requiredSkills.length === 0
      ? 100
      : Math.round((matchedSkills.length / drive.requiredSkills.length) * 100);

  const isEligible = reasons.length === 0;

  let readinessLabel: EligibilityResult['readinessLabel'] = 'Ineligible';
  if (isEligible) {
    if (skillMatchPercent >= 80) readinessLabel = 'Strong Match';
    else if (skillMatchPercent >= 50) readinessLabel = 'Good Fit';
    else readinessLabel = 'Skill Gap';
  }

  return {
    isEligible,
    reasons,
    skillMatchPercent,
    matchedSkills,
    missingSkills,
    readinessLabel,
  };
}

export function daysUntil(dateIso: string): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(dateIso + 'T00:00:00');
  const diffMs = target.getTime() - today.getTime();
  return Math.ceil(diffMs / (1000 * 60 * 60 * 24));
}

export function formatReadableDate(dateIso: string): string {
  const date = new Date(dateIso + 'T00:00:00');
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}
