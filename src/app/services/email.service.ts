import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Params } from '@angular/router';

import { Observable } from 'rxjs';

import { EmailInterface, SendEmailSuccess } from '../models/email.interface';

@Injectable({
  providedIn: 'root',
})
export class EmailService {
  constructor(private httpClient: HttpClient) {}

  sendEmail(data: EmailInterface): Observable<SendEmailSuccess> {
    return this.httpClient.post<SendEmailSuccess>(`/send-email`, data);
  }

  verifyOtp(data: Params) {
    return this.httpClient.get(`/verify-otp`, {
      params: data,
    });
  }
}
