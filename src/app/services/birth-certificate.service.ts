import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Params } from '@angular/router';

import { Observable } from 'rxjs';

import { BirthCertificate } from '../models/birth.certificate';
import { Pagination } from '../models/pagination';

@Injectable({
  providedIn: 'root',
})
export class BirthCertificateService {
  constructor(private readonly httpClient: HttpClient) {}

  get(params: Params): Observable<Pagination<BirthCertificate>> {
    return this.httpClient.get<Pagination<BirthCertificate>>(
      '/birth-certificate',
      {
        params,
      },
    );
  }

  getById(id: string): Observable<BirthCertificate> {
    return this.httpClient.get<BirthCertificate>(`/birth-certificate/${id}`);
  }

  post(data: BirthCertificate): Observable<BirthCertificate> {
    return this.httpClient.post<BirthCertificate>('/birth-certificate', data);
  }

  patch(
    id: string,
    data: Partial<BirthCertificate>,
  ): Observable<BirthCertificate> {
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
