import { Component, inject, OnInit } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';

import { finalize, first } from 'rxjs';

import { AccordionModule } from 'primeng/accordion';
import { ButtonModule } from 'primeng/button';
import { CalendarModule } from 'primeng/calendar';
import { DialogModule } from 'primeng/dialog';
import { DividerModule } from 'primeng/divider';
import { DropdownModule } from 'primeng/dropdown';
import { DynamicDialogConfig, DynamicDialogRef } from 'primeng/dynamicdialog';
import { InputTextModule } from 'primeng/inputtext';
import { Ripple } from 'primeng/ripple';
import { StepperModule } from 'primeng/stepper';
import { StepsModule } from 'primeng/steps';
import { ToastModule } from 'primeng/toast';

import { FormFieldComponent } from '@shared/controls';

import { DragDropFileUploadComponent } from '../../components/drag-drop-file-upload/drag-drop-file-upload.component';
import { ParentFormComponent } from '../../components/parent-form/parent-form.component';
import { SignaturePadComponent } from '../../components/signature-pad/signature-pad.component';
import { FamilyDetailsFormComponent } from '../family-details-form/family-details-form.component';

@Component({
  selector: 'app-family-details-form-dialog',
  standalone: true,
  imports: [
    AccordionModule,
    ButtonModule,
    ReactiveFormsModule,
    DividerModule,
    FormFieldComponent,
    InputTextModule,
    CalendarModule,
    ParentFormComponent,
    DropdownModule,
    Ripple,
    ToastModule,
    StepsModule,
    StepperModule,
    DragDropFileUploadComponent,
    SignaturePadComponent,
    DialogModule,
  ],
  templateUrl: '../family-details-form/family-details-form.component.html',
  styleUrl: '../family-details-form/family-details-form.component.scss',
})
export class FamilyDetailsFormDialogComponent
  extends FamilyDetailsFormComponent
  implements OnInit
{
  public ref = inject(DynamicDialogRef);
  public config = inject(DynamicDialogConfig<{ id: string }>);

  override ngOnInit() {
    super.ngOnInit();

    if (this.config.data) {
      this.id = this.config.data.id;
    }

    if (this.id) {
      this.birthCertificateService
        .getById(this.id)
        .pipe(first())
        .subscribe((birthCertificateData) => {
          const normalizedBirthCertificateData = {
            ...birthCertificateData,
            father: this.normalizeParentData(birthCertificateData.father),
            mother: this.normalizeParentData(birthCertificateData.mother),
            children: birthCertificateData.children.map((child) =>
              this.normalizeChildData(child),
            ),
          };
          this.form.patchValue(normalizedBirthCertificateData);
        });
    }
  }

  override onSubmit() {
    const formData = this.form.getRawValue();
    this.birthCertificateService
      .patch(this.id, formData)
      .pipe(
        first(),
        finalize(() => (this.isLoading = false)),
      )
      .subscribe({
        next: (value) => {
          this.form.reset();
          this.messageService.add({
            severity: 'success',
            summary: 'Success',
            detail: 'Application was updated successfully',
          });
          this.ref.close(value);
        },
        error: () => {
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: `Failed to update the application`,
          });
        },
      });
  }

  public normalizeParentData(parentData: any): any {
    return {
      ...parentData,
      dateOfBirth: this.normalizeDate(parentData.dateOfBirth),
      dateOfIssue: this.normalizeDate(parentData.dateOfBirth),
      startDate: this.normalizeDate(parentData.startDate),
      expirationDate: this.normalizeDate(parentData.expirationDate),
    };
  }

  private normalizeChildData(childData: any): any {
    return {
      ...childData,
      dateOfBirth: this.normalizeDate(childData.dateOfBirth),
    };
  }

  private normalizeDate(date: string) {
    return new Date(date);
  }
}
