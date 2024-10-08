import { Component, inject, OnInit } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { Router } from '@angular/router';
import { first, startWith, switchMap } from 'rxjs';

import { TableModule, TablePageEvent } from 'primeng/table';
import { Button } from 'primeng/button';
import { TagModule } from 'primeng/tag';
import { ConfirmationService } from 'primeng/api';

import { BirthCertificateService } from '../../services/birth-certificate.service';
import { BirthCertificate, Status } from '../../models/birth.certificate';
import { DropdownModule } from 'primeng/dropdown';
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-list-of-application',
  standalone: true,
  imports: [
    TableModule,
    Button,
    AsyncPipe,
    TagModule,
    DropdownModule,
    FormsModule,
    ReactiveFormsModule,
  ],
  templateUrl: './list-of-application.component.html',
  styleUrl: './list-of-application.component.scss',
  providers: [ConfirmationService],
})
export class ListOfApplicationComponent implements OnInit {
  private birthCertificateService = inject(BirthCertificateService);
  public listOfApplication: BirthCertificate[] = [];
  private confirmationService = inject(ConfirmationService);
  private router = inject(Router);
  public nameOfStatus: { [key in Status]: string } = {
    [Status.WAITING_ON_APPLICANT]: 'Pending',
    [Status.COMPLETED]: 'Completed',
    [Status.CANCELLED]: 'Cancelled',
    [Status.APPROVED]: 'Approved',
    [Status.READY_TO_REVIEW]: 'Ready to review',
  };
  public listOfStatus = Object.values(Status).map((status) => ({
    label: this.nameOfStatus[status],
    value: status,
  }));
  public statusControl = new FormControl(null);

  public params = {
    limit: 10,
    page: 1,
  };

  ngOnInit(): void {
    this.statusControl.valueChanges
      .pipe(
        startWith(null),
        switchMap((status) =>
          this.birthCertificateService.get(
            status ? { status, ...this.params } : this.params,
          ),
        ),
      )
      .subscribe((data) => {
        this.listOfApplication = data;
      });
  }

  onDelete(id: string): void {
    this.confirmationService.confirm({
      message: 'Are you sure you want to delete this record?',
      accept: () => {
        this.birthCertificateService.delete(id).pipe(first()).subscribe();
      },
    });
  }

  rollBack(id: string): void {
    this.birthCertificateService.rollback(id).pipe(first()).subscribe();
  }

  onEdit(id: string): void {
    this.router.navigate([`/family-details/${id}`]);
  }

  onClear(): void {
    this.statusControl.reset();
  }

  onPageChange(tablePageEvent: TablePageEvent) {
    console.log(tablePageEvent);
  }
}
