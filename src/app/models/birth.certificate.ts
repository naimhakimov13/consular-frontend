export interface BirthCertificate {
  children: Children[];
  father: Parent;
  mother: Parent;
  additionalDocuments: AdditionalDocuments;
  approve: boolean;
  id: string;
  status: Status;
  email: string;
}

export enum Status {
  READY_TO_REVIEW = 'readyToReview',
  WAITING_ON_APPLICANT = 'waitingOnApplicant',
  APPROVED = 'approved',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
}

export interface Children {
  fullName: string;
  dateOfBirth: string;
  numChildrenInFamily: number;
  lastName: string;
  gender: string;
  placeOfBirth: string;
  countryOfBirth: string;
}

export enum OccupationType {
  STUDENT = 'student',
  EMPLOYEE = 'employee',
  UNEMPLOYED = 'unemployed',
}

export interface Parent {
  fullName: string;
  dateOfBirth: string;
  countryOfCitizenship: string;
  placeOfIssue: string;
  dateOfIssue: string;
  expirationDate: string;
  passportImage: string;
  placeOfWork: string;
  professionTitle: string;
  startDate: string;
  proofOfUKAddress: string;
  permanentHomeAddress: string;
}

export interface AdditionalDocuments {
  marriageCertificate: string;
  proofOfPayment: string;
  britishBirthCertificate: string;
}
