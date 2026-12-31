export type SchemeCategory =
  | 'Education'
  | 'Agriculture'
  | 'Women Welfare'
  | 'Employment'
  | 'Health'
  | 'Housing'
  | 'Financial Assistance';

export interface GovernmentScheme {
  id: string;
  name: string;
  shortName: string;
  category: SchemeCategory;
  ministry: string;
  summary: string;
  maxBenefitAmount: number;
  benefitType: 'Direct Transfer' | 'Subsidy' | 'Loan' | 'Insurance' | 'Scholarship';
  eligibility: {
    minAge: number;
    maxAge: number;
    maxAnnualIncome: number;
    targetGroup: string;
  };
  requiredDocuments: string[];
  nextSteps: string[];
  officialPortal: string;
  processingDays: number;
}

export type GenderOption = 'Male' | 'Female' | 'Other' | 'Prefer not to say';

export interface CitizenProfile {
  name: string;
  age: number;
  gender: GenderOption;
  occupation: string;
  annualIncome: number;
  state: string;
  district: string;
}
