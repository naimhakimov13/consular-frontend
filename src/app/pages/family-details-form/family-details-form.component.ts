import {
  Component,
  DestroyRef,
  HostListener,
  inject,
  OnDestroy,
  OnInit,
} from '@angular/core';
import {
  FormArray,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { Router } from '@angular/router';

import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  combineLatest,
  finalize,
  first,
  map,
  Observable,
  switchMap,
} from 'rxjs';

import { AccordionModule } from 'primeng/accordion';
import { MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { CalendarModule } from 'primeng/calendar';
import { DialogModule } from 'primeng/dialog';
import { DividerModule } from 'primeng/divider';
import { DropdownModule } from 'primeng/dropdown';
import { DynamicDialogRef } from 'primeng/dynamicdialog';
import { InputTextModule } from 'primeng/inputtext';
import { Ripple } from 'primeng/ripple';
import { StepperModule } from 'primeng/stepper';
import { StepsModule } from 'primeng/steps';
import { ToastModule } from 'primeng/toast';

import { DragDropFileUploadComponent } from '../../components/drag-drop-file-upload/drag-drop-file-upload.component';
import { ParentFormComponent } from '../../components/parent-form/parent-form.component';
import { SignaturePadComponent } from '../../components/signature-pad/signature-pad.component';
import { CanDeactivateGuard } from '../../guards/can-deactivate.guard';
import { COUNTRIES } from '../../helpers/countries';
import { OccupationType } from '../../models/birth.certificate';
import { EmailInterface, Template } from '../../models/email.interface';
import { BirthCertificateService } from '../../services/birth-certificate.service';
import { EmailService } from '../../services/email.service';
import { UploadFileService } from '../../services/upload.file.service';
import { FormFieldComponent } from '../../shared';

@Component({
  selector: 'app-family-details-form',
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
  templateUrl: './family-details-form.component.html',
  styleUrl: './family-details-form.component.scss',
  providers: [MessageService, DynamicDialogRef],
})
export class FamilyDetailsFormComponent
  implements OnInit, CanDeactivateGuard, OnDestroy
{
  public form!: FormGroup;
  public genders = [
    { label: 'Male', value: 'male' },
    { label: 'Female', value: 'female' },
  ];

  public birthCertificateService = inject(BirthCertificateService);
  public messageService = inject(MessageService);
  public id: string = '';
  private router = inject(Router);
  protected readonly countries = COUNTRIES;
  public isLoading: boolean = false;
  private fileUploadService = inject(UploadFileService);
  private destroyRef = inject(DestroyRef);
  private emailService = inject(EmailService);

  canDeactivate(): boolean | Observable<boolean> {
    if (this.form.dirty) {
      return confirm('You have unsaved changes. Do you really want to leave?');
    }

    return true;
  }

  ngOnInit(): void {
    this.initializeForm();

    const email = localStorage.getItem('email');
    if (email) {
      this.form.controls['email'].patchValue(email);
    }

    this.father.controls['occupation'].valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((occupation: OccupationType) => {
        const requiredValidators = [Validators.required];
        const controlsToClear = [
          'placeOfWork',
          'professionTitle',
          'startDate',
          'placeOfStudy',
          'letterFromSchool',
        ];

        controlsToClear.forEach((control) => {
          this.father.controls[control].clearValidators();
        });

        if (occupation === OccupationType.EMPLOYEE) {
          ['placeOfWork', 'professionTitle', 'startDate'].forEach((control) => {
            this.father.controls[control].setValidators(requiredValidators);
          });
        } else if (occupation === OccupationType.STUDENT) {
          ['placeOfStudy', 'letterFromSchool'].forEach((control) => {
            this.father.controls[control].setValidators(requiredValidators);
          });
        }

        this.father.updateValueAndValidity({ emitEvent: false });
      });
  }

  addChild(): void {
    (this.form.get('children') as FormArray).push(this.createChildForm());
  }

  removeChild(index: number) {
    (this.form.get('children') as FormArray).removeAt(index);
  }

  get children() {
    return this.form.get('children') as FormArray;
  }

  get childrenControls() {
    return (this.form.get('children') as FormArray).controls as FormGroup[];
  }

  get father(): FormGroup {
    return this.form.get('father') as FormGroup;
  }

  get mother(): FormGroup {
    return this.form.get('mother') as FormGroup;
  }

  get additionalDocuments(): FormGroup {
    return this.form.get('additionalDocuments') as FormGroup;
  }

  protected initializeForm(): void {
    this.form = new FormGroup({
      father: this.createParentForm(),
      mother: this.createParentForm(),
      children: new FormArray([this.createChildForm()]),
      additionalDocuments: new FormGroup({
        marriageCertificate: new FormControl('', Validators.required),
        proofOfPayment: new FormControl('', Validators.required),
        britishBirthCertificate: new FormControl('', Validators.required),
        signature: new FormControl('', Validators.required),
      }),
      email: new FormControl('', [Validators.required, Validators.email]),
    });
  }

  private createChildForm(): FormGroup {
    return new FormGroup({
      firstName: new FormControl('', Validators.required),
      lastName: new FormControl('', Validators.required),
      dateOfBirth: new FormControl('', Validators.required),
      gender: new FormControl('', Validators.required),
      placeOfBirth: new FormControl('', Validators.required),
      countryOfBirth: new FormControl('', Validators.required),
      numChildrenInFamily: new FormControl('', [
        Validators.required,
        Validators.min(1),
        Validators.max(100),
      ]),
    });
  }

  private createParentForm(): FormGroup {
    return new FormGroup({
      fullName: new FormControl('', Validators.required),
      dateOfBirth: new FormControl('', Validators.required),
      countryOfCitizenship: new FormControl('', Validators.required),
      placeOfIssue: new FormControl('', Validators.required),
      dateOfIssue: new FormControl('', Validators.required),
      expirationDate: new FormControl('', Validators.required),
      passportImage: new FormControl('', Validators.required),
      placeOfWork: new FormControl(null),
      professionTitle: new FormControl(null),
      startDate: new FormControl(''),
      proofOfUKAddress: new FormControl('', Validators.required),
      permanentHomeAddress: new FormControl('', Validators.required),
      placeOfBirth: new FormControl('', Validators.required),
      shareCode: new FormControl(''),
      nationality: new FormControl('', Validators.required),
      occupation: new FormControl('', Validators.required),
      placeOfStudy: new FormControl(''),
      letterFromSchool: new FormControl(''),
    });
  }

  onSubmit(): void {
    this.birthCertificateService
      .post(this.form.value)
      .pipe(
        switchMap((response) => {
          const emailData: EmailInterface = {
            email: response.email,
            template: Template.CONFIRMATION,
          };
          return this.emailService.sendEmail(emailData);
        }),
        finalize(() => (this.isLoading = false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: () => {
          this.form.reset();
          this.router.navigate(['/success-page']);
        },
        error: () => {
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: `Failed to create the application`,
          });
        },
      });
  }

  uploadFilesBeforeSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return this.messageService.add({
        severity: 'error',
        summary: 'Error',
        detail: 'Form is invalid',
      });
    }

    const fileUploadObservables: Observable<string>[] = [];

    // Handle father's file uploads
    if (this.form.value.father.passportImage instanceof File) {
      fileUploadObservables.push(
        this.uploadFile(
          this.form.value.father.passportImage,
          'father',
          'passportImage',
        ),
      );
    }

    if (this.form.value.father.letterFromSchool instanceof File) {
      fileUploadObservables.push(
        this.uploadFile(
          this.form.value.father.letterFromSchool,
          'father',
          'letterFromSchool',
        ),
      );
    }

    if (this.form.value.mother.letterFromSchool instanceof File) {
      fileUploadObservables.push(
        this.uploadFile(
          this.form.value.mother.letterFromSchool,
          'mother',
          'letterFromSchool',
        ),
      );
    }

    if (this.form.value.father.proofOfUKAddress instanceof File) {
      fileUploadObservables.push(
        this.uploadFile(
          this.form.value.father.proofOfUKAddress,
          'father',
          'proofOfUKAddress',
        ),
      );
    }

    // Handle mother's file uploads
    if (this.form.value.mother.passportImage instanceof File) {
      fileUploadObservables.push(
        this.uploadFile(
          this.form.value.mother.passportImage,
          'mother',
          'passportImage',
        ),
      );
    }

    if (this.form.value.mother.proofOfUKAddress instanceof File) {
      fileUploadObservables.push(
        this.uploadFile(
          this.form.value.mother.proofOfUKAddress,
          'mother',
          'proofOfUKAddress',
        ),
      );
    }

    // Handle additional documents file uploads
    if (
      this.form.value.additionalDocuments.marriageCertificate instanceof File
    ) {
      fileUploadObservables.push(
        this.uploadFile(
          this.form.value.additionalDocuments.marriageCertificate,
          'additionalDocuments',
          'marriageCertificate',
        ),
      );
    }

    if (this.form.value.additionalDocuments.proofOfPayment instanceof File) {
      fileUploadObservables.push(
        this.uploadFile(
          this.form.value.additionalDocuments.proofOfPayment,
          'additionalDocuments',
          'proofOfPayment',
        ),
      );
    }

    if (
      this.form.value.additionalDocuments.britishBirthCertificate instanceof
      File
    ) {
      fileUploadObservables.push(
        this.uploadFile(
          this.form.value.additionalDocuments.britishBirthCertificate,
          'additionalDocuments',
          'britishBirthCertificate',
        ),
      );
    }

    if (this.form.value.additionalDocuments.signature instanceof File) {
      fileUploadObservables.push(
        this.uploadFile(
          this.form.value.additionalDocuments.signature,
          'additionalDocuments',
          'signature',
        ),
      );
    }

    if (this.form.value.additionalDocuments.letterFromSchool instanceof File) {
      fileUploadObservables.push(
        this.uploadFile(
          this.form.value.additionalDocuments.letterFromSchool,
          'additionalDocuments',
          'letterFromSchool',
        ),
      );
    }

    this.isLoading = true;

    if (!fileUploadObservables.length) {
      return this.onSubmit();
    }

    combineLatest(fileUploadObservables)
      .pipe(first())
      .subscribe({
        next: () => {
          this.onSubmit();
        },
        error: () => {
          this.isLoading = false;
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Failed to upload files',
          });
        },
      });
  }

  private uploadFile(
    file: any,
    formGroupName: string,
    formControlName: string,
  ): Observable<string> {
    return this.fileUploadService.upload(file).pipe(
      map((url: string) => {
        this.form.patchValue({
          [formGroupName]: {
            [formControlName]: url,
          },
        });
        return url;
      }),
    );
  }

  nextParent(parent: FormGroup, nextCallback: any): void {
    parent.markAllAsTouched();
    parent.valid && nextCallback.emit();
    this.scrollToTop();
  }

  nextStep(nextCallback: any): void {
    this.children.markAllAsTouched();
    this.children.valid && nextCallback.emit();
    this.scrollToTop();
  }

  public scrollToTop(): void {
    const container = document.getElementById('form');
    if (container) {
      container.scrollTop = 0;
      container.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  public get isEdit(): boolean {
    return Boolean(this.id);
  }

  previousParent(prevCallback: any) {
    prevCallback.emit();
    this.scrollToTop();
  }

  @HostListener('window:beforeunload', ['$event'])
  handleBeforeUnload(event: Event): void {
    if (this.form.dirty) {
      event.preventDefault();
      (event as BeforeUnloadEvent).returnValue = null;
      alert('You have unsaved changes. Do you really want to leave?');
    }
  }

  ngOnDestroy(): void {
    window.removeEventListener('beforeunload', this.handleBeforeUnload);
  }

  ngOnDestroy(): void {
    window.removeEventListener('beforeunload', this.handleBeforeUnload);
  }
}
