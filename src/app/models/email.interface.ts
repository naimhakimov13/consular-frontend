export interface EmailInterface {
  email: string;
  template: Template;
  feedback?: string;
}

export enum Template {
  CONFIRMATION = 'confirmation',
  FEEDBACK = 'feedback',
  APPROVAL = 'approval',
  OTP = 'otp',
}

export interface SendEmailSuccess {
  success: boolean;
  details: string;
}

export interface VerifyOtp {
  email: string;
  otp: string;
}
