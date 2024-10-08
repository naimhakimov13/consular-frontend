import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BirthCertificate } from '../models/birth.certificate';
import { Observable } from 'rxjs';
import { Params } from '@angular/router';

@Injectable({
  providedIn: 'root',
})
export class BirthCertificateService {
  constructor(private readonly httpClient: HttpClient) {}

  get(params: Params): Observable<BirthCertificate[]> {
    return this.httpClient.get<BirthCertificate[]>('/birth-certificate', {
      params,
    });
  }

  getById(id: string): Observable<BirthCertificate> {
    return this.httpClient.get<BirthCertificate>(`/birth-certificate/${id}`);
  }

  post(data: BirthCertificate): Observable<BirthCertificate> {
    return this.httpClient.post<BirthCertificate>('/birth-certificate', data);
  }

  put(id: string, data: BirthCertificate): Observable<BirthCertificate> {
    return this.httpClient.patch<BirthCertificate>(
      `/birth-certificate/${id}`,
      data,
    );
  }

  delete(id: string): Observable<void> {
    return this.httpClient.delete<void>(`/birth-certificate/${id}`);
  }

  rollback(id: string): Observable<void> {
    return this.httpClient.get<void>(`/birth-certificate/${id}/rollback`);
  }
}
