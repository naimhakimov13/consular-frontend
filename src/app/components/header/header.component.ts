import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { DropdownModule } from 'primeng/dropdown';
import { MenubarModule } from 'primeng/menubar';

interface Menu {
  label: string;
  routerLink: string;
}

const MENU_LIST: Menu[] = [
  {
    label: 'Home',
    routerLink: '/family-details',
  },
  {
    label: 'Application',
    routerLink: '/application',
  },
  {
    label: 'FAQ',
    routerLink: '/faq',
  },
  {
    label: 'Contact',
    routerLink: '/contact',
  },
];

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [MenubarModule, DropdownModule, FormsModule],
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss',
})
export class HeaderComponent {
  public menuList = MENU_LIST;
}
