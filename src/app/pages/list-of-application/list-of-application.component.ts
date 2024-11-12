import { AsyncPipe, DatePipe } from '@angular/common';
import {
  Component,
  DestroyRef,
  inject,
  OnDestroy,
  OnInit,
} from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Params, Router } from '@angular/router';

import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { finalize, first, switchMap } from 'rxjs';

import { ConfirmationService, MenuItem, MessageService } from 'primeng/api';
import { Button } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ConfirmPopupModule } from 'primeng/confirmpopup';
import { DialogModule } from 'primeng/dialog';
import { DropdownModule } from 'primeng/dropdown';
import { DialogService, DynamicDialogRef } from 'primeng/dynamicdialog';
import { MenuModule } from 'primeng/menu';
import { Ripple } from 'primeng/ripple';
import { TableModule, TablePageEvent } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { ToastModule } from 'primeng/toast';
import { TooltipModule } from 'primeng/tooltip';

import { FeedbackComponent } from '../../components/feedback/feedback.component';
import { BirthCertificate, Status } from '../../models/birth.certificate';
import { BirthCertificateService } from '../../services/birth-certificate.service';
import { FamilyDetailsFormDialogComponent } from '../family-details-form-dialog/family-details-form-dialog.component';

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
    DialogModule,
    DatePipe,
  ],
  templateUrl: './list-of-application.component.html',
  styleUrl: './list-of-application.component.scss',
  providers: [
    ConfirmationService,
    MessageService,
    DialogService,
    DynamicDialogRef,
  ],
})
export class ListOfApplicationComponent implements OnInit, OnDestroy {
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
      label: Status.READY_TO_REVIEW,
    },
    {
      label: Status.WAITING_ON_APPLICANT,
    },
    {
      label: Status.APPROVED,
    },
    {
      label: Status.COMPLETED,
    },
    {
      label: Status.CANCELLED,
    },
    {
      separator: true,
    },
    {
      label: 'Delete',
      styleClass: 'custom-delete',
    },
  ];

  public statusOptions: { [key in string]: string } = {
    [Status.WAITING_ON_APPLICANT]: 'Waiting on applicants',
    [Status.COMPLETED]: 'Completed',
    [Status.CANCELLED]: 'Cancelled',
    [Status.APPROVED]: 'Approved',
    [Status.READY_TO_REVIEW]: 'Ready to review',
  };

  public actionsOptions: { [key in string]: string } = {
    [Status.WAITING_ON_APPLICANT]: 'Return to applicant',
    [Status.COMPLETED]: 'Complete',
    [Status.CANCELLED]: 'Cancel',
    [Status.APPROVED]: 'Approve',
    [Status.READY_TO_REVIEW]: 'Ready to review',
    ['Delete']: 'Delete',
  };

  public listOfStatus = Object.values(Status).map((status) => ({
    label: this.statusOptions[status],
    value: status,
  }));

  private destroyRef = inject(DestroyRef);
  public activeStatus!: Status;
  public dialogService = inject(DialogService);

  public isLoading = false;
  public ref!: DynamicDialogRef;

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

  onEdit(id: string): void {
    this.ref = this.dialogService.open(FamilyDetailsFormDialogComponent, {
      header: 'Edit',
      width: '800px',
      height: 'auto',
      data: {
        id,
      },
      modal: true,
      closeOnEscape: false,
    });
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

  toggle(birthCertificate: BirthCertificate, status: string): void {
    const id = birthCertificate.id;

    if (status === 'Delete') {
      return this.delete(id);
    }

    if (status === Status.WAITING_ON_APPLICANT) {
      return this.returnToApplicant(birthCertificate.email);
    }

    this.confirmationService.confirm({
      header: 'Confirmation',
      message: `Are you sure you want to change the status of this application to ${this.actionsOptions[status].toLowerCase()}?`,
      accept: () => {
        this.birthCertificateService
          .patch(id, { status } as Partial<BirthCertificate>)
          .pipe(first())
          .subscribe(() => {
            this.applications = this.applications.filter((it) => it.id !== id);
            this.messageService.add({
              severity: 'success',
              summary: 'Success',
              detail: 'Application was updated successfully',
            });
          });
      },
    });
  }

  private returnToApplicant(birthCertificateEmail: string): void {
    this.dialogService.open(FeedbackComponent, {
      header: 'Feedback',
      width: '400px',
      height: 'auto',
      modal: true,
      closeOnEscape: false,
    });
  }

  delete(id: string): void {
    this.confirmationService.confirm({
      header: 'Are you sure you want to delete this item?',
      message:
        'This action cannot be undone, and all associated data will be permanently removed',
      acceptLabel: 'Delete',
      rejectLabel: 'Cancel',
      acceptButtonStyleClass: 'p-button-danger',
      accept: () => {
        this.birthCertificateService
          .delete(id)
          .pipe(first())
          .subscribe(() => {
            this.applications = this.applications.filter((it) => it.id !== id);
            this.messageService.add({
              severity: 'success',
              summary: 'Success',
              detail: 'Application was deleted successfully',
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

  ngOnDestroy() {
    if (this.ref) {
      this.ref.close();
    }
  }
}
