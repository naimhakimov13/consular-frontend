import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

import { Button } from 'primeng/button';

@Component({
  selector: 'app-success-page',
  standalone: true,
  imports: [Button, RouterLink],
  templateUrl: './success-page.component.html',
  styleUrl: './success-page.component.scss',
})
export class SuccessPageComponent {}
