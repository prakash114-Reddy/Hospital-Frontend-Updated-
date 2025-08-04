import { Component } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CommonModule, Location } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

@Component({
  selector: 'app-add-doctor',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './add-doctor.component.html',
  styleUrls: ['./add-doctor.component.css']
})
export class AddDoctorComponent {
  doctor = {
    doctorName: '',
    specialization: '',
    experience: 0,
    timings: '',
    user: {
      username: '',
      password: '',
      role: 'DOCTOR',
      email: ''
    }
  };

  constructor(
    private http: HttpClient,
    private router: Router,
    private location: Location
  ) {}

  addDoctor() {
    this.http.post('http://localhost:8080/api/doctors', this.doctor).subscribe({
      next: () => {
        alert('✅ Doctor added successfully!');
        this.router.navigate(['/admin']); // redirect to admin home
      },
      error: err => {
        console.error(err);
        alert('❌ Failed to add doctor');
      }
    });
  }

  // 🔙 Back button logic
  goBack() {
    this.location.back();
  }

  // 🏠 Home button logic
  goHome() {
    this.router.navigate(['/home']); // ✅ Change to '/dashboard/admin' if needed
  }
}
