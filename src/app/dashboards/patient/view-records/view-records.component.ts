import { Component, OnInit } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';

interface MedicalRecordResponseDto {
  doctorName: string;
  appointmentDate: string;
  appointmentTime: string;
  reason: string;
  diagnosis: string;
  prescription: string;
}

interface ResponseStructure<T> {
  statuscode: number;
  message: string;
  data: T;
}

@Component({
  selector: 'app-view-records',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './view-records.component.html'
})
export class ViewRecordsComponent implements OnInit {
  medicalRecords: MedicalRecordResponseDto[] = [];
  isLoading = true;

  constructor(private http: HttpClient, private router: Router) {}

  ngOnInit(): void {
    this.loadPatientRecords();
  }

  loadPatientRecords(): void {
    const token = localStorage.getItem('token');
    if (!token) {
      alert('❌ Patient not logged in');
      this.isLoading = false;
      return;
    }

    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);

    this.http
      .get<ResponseStructure<MedicalRecordResponseDto[]>>(
        'http://localhost:8080/api/patient-records/my-records',
        { headers }
      )
      .subscribe({
        next: (res) => {
          this.medicalRecords = res?.data ?? [];
          this.isLoading = false;
        },
        error: (err) => {
          console.error('❌ Failed to load medical records:', err);
          alert('❌ Could not load medical records.');
          this.isLoading = false;
        }
      });
  }

  // ✅ Back button functionality
  goBack(): void {
    this.router.navigate(['/patient-dashboard']); // 🔁 Adjust route as per your app routing
  }
}
