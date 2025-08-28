// src/app/dashboards/super-admin/add-admin/add-admin.component.ts
import { Component } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

@Component({
  selector: 'app-add-admin',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './add-admin.component.html',
  styleUrls: ['./add-admin.component.css']
})
export class AddAdminComponent {

  adminUser = {
    username: '',
    password: '',
    email: '',
    role: 'ADMIN'
  };

  message: string = '';

  constructor(private http: HttpClient, private router: Router) {}

  addAdmin() {
    this.message = '';

    if (!this.adminUser.username || !this.adminUser.password || !this.adminUser.email) {
      this.message = 'Please fill in all fields (Username, Password, Email).';
      return;
    }

    const token = localStorage.getItem('token');
    if (!token) {
      this.message = '❌ You must be logged in as SuperAdmin to perform this action.';
      return;
    }

    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    });

    this.http.post('http://localhost:8081/api/users', this.adminUser, { headers }).subscribe({
      next: res => {
        this.message = '✅ Admin added successfully!';
        this.adminUser = { username: '', password: '', email: '', role: 'ADMIN' };
        setTimeout(() => {
          this.router.navigate(['/superadmin']);
        }, 1500);
      },
      error: err => {
        console.error('Error adding admin:', err);
        this.message = `❌ Failed to add admin: ${err.error?.message || err.message || 'Unknown error'}`;
      }
    });
  }

  goBack() {
    this.router.navigate(['/superadmin']);
  }
}
