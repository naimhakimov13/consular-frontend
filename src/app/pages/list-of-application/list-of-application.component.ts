import { AsyncPipe } from '@angular/common';
import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Params, Router } from '@angular/router';

import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { finalize, first, switchMap } from 'rxjs';

import { ConfirmationService, MenuItem, MessageService } from 'primeng/api';
import { Button } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ConfirmPopupModule } from 'primeng/confirmpopup';
import { DropdownModule } from 'primeng/dropdown';
import { MenuModule } from 'primeng/menu';
import { Ripple } from 'primeng/ripple';
import { TableModule, TablePageEvent } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { ToastModule } from 'primeng/toast';
import { TooltipModule } from 'primeng/tooltip';

import { BirthCertificate, Status } from '../../models/birth.certificate';
import { AuthService } from '../../services/auth.service';
import { BirthCertificateService } from '../../services/birth-certificate.service';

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
    ConfirmPopupModule,
    ToastModule,
    ConfirmDialogModule,
    TooltipModule,
    MenuModule,
    CardModule,
    Ripple,
  ],
  templateUrl: './list-of-application.component.html',
  styleUrl: './list-of-application.component.scss',
  providers: [ConfirmationService, MessageService],
})
export class ListOfApplicationComponent implements OnInit {
  private birthCertificateService = inject(BirthCertificateService);
  public applications: BirthCertificate[] = [];
  private router = inject(Router);
  private activateRoute = inject(ActivatedRoute);

  public params: Params = {
    limit: 20,
    page: 1,
  };
  public count: number = 0;

  private confirmationService = inject(ConfirmationService);
  private messageService = inject(MessageService);
  public items: MenuItem[] = [
    {
      label: Status.WAITING_ON_APPLICANT,
    },
    {
      label: Status.COMPLETED,
    },
    {
      label: Status.CANCELLED,
    },
    {
      label: Status.APPROVED,
    },
    {
      label: Status.READY_TO_REVIEW,
    },
  ];

  public statusOptions: { [key in string]: string } = {
    [Status.WAITING_ON_APPLICANT]: 'Waiting on applicant',
    [Status.COMPLETED]: 'Completed',
    [Status.CANCELLED]: 'Cancelled',
    [Status.APPROVED]: 'Approved',
    [Status.READY_TO_REVIEW]: 'Ready to review',
  };

  public listOfStatus = Object.values(Status).map((status) => ({
    label: this.statusOptions[status],
    value: status,
  }));

  private destroyRef = inject(DestroyRef);
  private authService = inject(AuthService);
  public activeStatus!: Status;

  public isLoading = false;

  ngOnInit(): void {
    this.activateRoute.queryParams
      .pipe(
        switchMap((params) => {
          this.isLoading = true;
          this.params = { ...this.params, ...params };
          if (params['status']) {
            this.activeStatus = params['status'] as Status;
          }
          return this.birthCertificateService.get(this.params);
        }),
        finalize(() => (this.isLoading = false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((data) => {
        this.applications = data.data;
        this.count = data.count;
        this.isLoading = false;
      });

    if (!this.activeStatus) {
      this.onStatusChange(Status.READY_TO_REVIEW);
    }
  }

  onDelete(id: string): void {
    this.confirmationService.confirm({
      header: 'Confirmation',
      message: 'Are you sure you want to delete this record?',
      accept: () => {
        this.birthCertificateService
          .delete(id)
          .pipe(first())
          .subscribe(() => {
            this.applications = this.applications.filter(
              (application) => application.id !== id,
            );
            this.messageService.add({
              severity: 'success',
              summary: 'Success',
              detail: 'Birth certificate deleted successfully',
            });
          });
      },
    });
  }

  rollBack(id: string): void {
    this.confirmationService.confirm({
      header: 'Confirmation',
      message: 'Are you sure you want to rollback this record?',
      accept: () => {
        this.birthCertificateService
          .rollback(id)
          .pipe(first())
          .subscribe(() => {
            this.messageService.add({
              severity: 'success',
              summary: 'Success',
              detail: 'Birth certificate rollbacked successfully',
            });
          });
      },
    });
  }

  onEdit(id: string): void {
    this.router.navigate([`/family-details/${id}`]);
  }

  onPageChange(tablePageEvent: TablePageEvent): void {
    this.router.navigate([], {
      queryParams: {
        page: tablePageEvent.first / tablePageEvent.rows + 1,
        limit: tablePageEvent.rows,
      },
      queryParamsHandling: 'merge',
    });
  }

  statusOptionsWithoutStatus(status: Status) {
    return this.items.filter((it) => it.label !== status);
  }

  toggle(id: string, status: Status): void {
    this.confirmationService.confirm({
      header: 'Confirmation',
      message: 'Are you sure you want to update this record?',
      accept: () => {
        this.birthCertificateService
          .patch(id, { status })
          .pipe(first())
          .subscribe(() => {
            this.applications = this.applications.filter((it) => it.id !== id);
            this.messageService.add({
              severity: 'success',
              summary: 'Success',
              detail: 'Birth certificate updated successfully',
            });
          });
      },
    });
  }

  onStatusChange(value: string): void {
    this.router.navigate([], {
      queryParams: { status: value },
    });
  }

  logout(): void {
    this.confirmationService.confirm({
      header: 'Confirmation',
      message: 'Are you sure you want to logout?',
      accept: () => {
        this.authService.logout();
      },
    });
  }
}
