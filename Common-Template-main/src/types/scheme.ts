export type SchemeCategory =
  | 'Education'
  | 'Healthcare'
  | 'Agriculture'
  | 'Housing'
  | 'Employment'
  | 'Financial Inclusion';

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

export interface CitizenProfile {
  age: number;
  annualIncome: number;
  category: SchemeCategory | 'All';
  occupation: string;
}
