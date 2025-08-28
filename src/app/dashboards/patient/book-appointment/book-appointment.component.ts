import { Component, OnInit } from '@angular/core';
import { CommonModule, Location } from '@angular/common';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-book-appointment',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './book-appointment.component.html'
})
export class BookAppointmentComponent implements OnInit {
  doctorList: any[] = [];
  today: string = new Date().toISOString().split('T')[0];
  availableTimeSlots: string[] = [];

  appointment = {
    appointmentDate: '',
    appointmentTime: '',
    reason: '',
    doctorId: '',
    patientId: 1
  };

  private baseUrl = 'http://localhost:8081/api';

  constructor(
    private http: HttpClient,
    private router: Router,
    private location: Location
  ) {}

  ngOnInit(): void {
    this.loadDoctors();
    this.appointment.appointmentDate = this.today;
  }

  // Helper method to get headers with JWT token
  private getAuthHeaders() {
    const token = localStorage.getItem('token');
    if (token) {
      return new HttpHeaders({ Authorization: `Bearer ${token}` });
    }
    return new HttpHeaders();
  }

  loadDoctors(): void {
    const headers = this.getAuthHeaders();

    this.http.get<any>(`${this.baseUrl}/doctors`, { headers }).subscribe({
      next: (res) => {
        this.doctorList = res.data || [];
      },
      error: (err) => {
        Swal.fire('❌ Failed to load doctors', 'Please try again later.', 'error');
        console.error('Doctor Load Error:', err);
      }
    });
  }

  onDoctorOrDateChange(): void {
    this.availableTimeSlots = [];
    this.appointment.appointmentTime = '';

    const { doctorId, appointmentDate } = this.appointment;

    if (doctorId && appointmentDate) {
      const headers = this.getAuthHeaders();

      this.http
        .get<any>(`${this.baseUrl}/availability/${doctorId}?date=${appointmentDate}`, { headers })
        .subscribe({
          next: (response) => {
            const data = response.data || [];
            this.availableTimeSlots = data.map((slot: any) => slot.startTime || '');
          },
          error: (err) => {
            console.error('Availability Error:', err);
            Swal.fire('Error', "Failed to fetch doctor's availability.", 'error');
          }
        });
    }
  }

  bookAppointment(): void {
    if (!this.appointment.doctorId || !this.appointment.reason || !this.appointment.appointmentTime) {
      Swal.fire('⚠️ Missing Fields', 'Please fill all required fields.', 'warning');
      return;
    }
    this.saveAppointment();
  }

  saveAppointment(): void {
    const headers = this.getAuthHeaders();

    this.http.post<any>(`${this.baseUrl}/appointments/book`, this.appointment, { headers }).subscribe({
      next: (res) => {
        Swal.fire('✅ Success!', 'Appointment booked successfully!', 'success');
      },
      error: (err) => {
        Swal.fire('❌ Failed', 'Failed to book appointment. Please try again.', 'error');
        console.error('Booking Error:', err);
      }
    });
  }

  goBack(): void {
    this.location.back();
  }

  goHome(): void {
    this.router.navigate(['/dashboard/patient']);
  }

  trackByDoctorId(index: number, doctor: any): number {
    return doctor.doctorId;
  }
}
