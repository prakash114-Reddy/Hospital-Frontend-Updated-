import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule, Location } from '@angular/common';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { Router } from '@angular/router'; // ✅ Import Router

interface Doctor {
  doctorId: number;
  doctorName: string;
  specialization: string;
}

@Component({
  selector: 'app-doctor-feedback',
  standalone: true,
  imports: [FormsModule, CommonModule, HttpClientModule],
  templateUrl: './doctor-feedback.component.html',
  styleUrls: ['./doctor-feedback.component.css']
})
export class DoctorFeedbackComponent implements OnInit {
  selectedDoctorId: number = 0;
  selectedPatientId: number = 1;
  rating: number = 0;
  comment: string = '';
  doctors: Doctor[] = [];

  // ✅ Inject Router
  constructor(private http: HttpClient, private location: Location, private router: Router) {}

  ngOnInit(): void {
    this.loadDoctors();
  }

  loadDoctors(): void {
    this.http.get<any>('http://localhost:8080/api/doctors').subscribe({
      next: (res) => {
        this.doctors = res.data;
      },
      error: (err) => {
        console.error("Error fetching doctors", err);
        alert("❌ Failed to load doctors");
      }
    });
  }

  submitFeedback(): void {
    const feedback = {
      doctorId: this.selectedDoctorId,
      patientId: this.selectedPatientId,
      rating: this.rating,
      comments: this.comment
    };

    this.http.post('http://localhost:8080/api/feedback/submit', feedback).subscribe({
      next: () => {
        alert('✅ Feedback submitted successfully!');
        this.selectedDoctorId = 0;
        this.rating = 0;
        this.comment = '';
      },
      error: (err) => {
        console.error('Error submitting feedback:', err);
        alert('❌ Failed to submit feedback.');
      }
    });
  }

  goBack(): void {
    this.location.back();
  }

  // ✅ Navigate to Home
  goHome(): void {
    this.router.navigate(['/dashboard/patient']);
  }
}
