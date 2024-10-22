import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';

import { map, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class UploadFileService {
  private httpClient = inject(HttpClient);

  upload(file: File): Observable<string> {
    const formData = new FormData();
    formData.append('files', file);
    return this.httpClient
      .post<{ files: string[] }>('/upload-files', formData)
      .pipe(map((data) => data.files[0]));
  }
}
