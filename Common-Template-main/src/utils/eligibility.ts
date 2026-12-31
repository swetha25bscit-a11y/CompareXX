import { CitizenProfile, GovernmentScheme } from '../types/scheme';

export type EligibilityStatus = 'Eligible' | 'Not Eligible' | 'Needs Verification';

export interface EligibilityResult {
  status: EligibilityStatus;
  reason: string;
}

export function checkSchemeEligibility(
  scheme: GovernmentScheme,
  profile: CitizenProfile
): EligibilityResult {
  const { minAge, maxAge, maxAnnualIncome } = scheme.eligibility;

  if (profile.age < minAge || profile.age > maxAge) {
    return {
      status: 'Not Eligible',
      reason: `Age must be between ${minAge} and ${maxAge} years (yours: ${profile.age}).`,
    };
  }

  if (profile.annualIncome > maxAnnualIncome) {
    return {
      status: 'Not Eligible',
      reason: `Annual income exceeds ₹${maxAnnualIncome.toLocaleString('en-IN')}.`,
    };
  }

  // Women Welfare schemes require Female gender or verification
  if (scheme.category === 'Women Welfare' && profile.gender === 'Male') {
    return {
      status: 'Not Eligible',
      reason: 'This scheme is specifically for women beneficiaries.',
    };
  }

  if (
    !profile.occupation.trim() ||
    !profile.state.trim() ||
    !profile.district.trim() ||
    (scheme.category === 'Women Welfare' && profile.gender === 'Prefer not to say')
  ) {
    return {
      status: 'Needs Verification',
      reason: 'Complete your occupation, gender, and location in Profile to confirm.',
    };
  }

  return {
    status: 'Eligible',
    reason: 'Meets age, income, and profile criteria.',
  };
}
