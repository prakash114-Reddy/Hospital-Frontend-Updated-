import { Component, Input, OnInit } from '@angular/core';
import { Location, CommonModule } from '@angular/common'; // ✅ Added CommonModule
import { Router } from '@angular/router';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule], // ✅ Required for *ngIf and other common directives
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.css']
})
export class HeaderComponent implements OnInit {
  @Input() role: string = '';
  currentUrl: string = '';

  constructor(private router: Router, private location: Location) {}

  ngOnInit(): void {
    this.currentUrl = this.router.url;
  }

  logout(): void {
    this.router.navigate(['']);
  }

  goToDashboard(): void {
    this.router.navigate(['/dashboard']);
  }

  goBack(): void {
    this.location.back();
  }

  goHome(): void {
    this.router.navigate(['/home']);
  }
}
