import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

interface MedicalRecordResponseDto {
  doctorName: string;
  appointmentDate: string;
  appointmentTime: string;
  reason: string;
  diagnosis: string;
  prescription: string;
}

@Component({
  selector: 'app-view-records',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './view-records.component.html'
})
export class ViewRecordsComponent implements OnInit {

  medicalRecords: MedicalRecordResponseDto[] = []; // Strongly typed array

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.loadRecords();
  }

  loadRecords(): void {
    const patientId = Number(localStorage.getItem('patientId'));
    if (!patientId) {
      alert('❌ Patient not logged in');
      return;
    }

    // Backend returns List<MedicalRecordResponseDto>
    this.http.get<MedicalRecordResponseDto[]>(`http://localhost:8080/api/patients/medical-history/${patientId}`)
      .subscribe({
        next: (res) => {
          this.medicalRecords = res;
        },
        error: (err) => {
          alert('❌ Failed to load medical records');
          console.error(err);
        }
      });
  }
}
