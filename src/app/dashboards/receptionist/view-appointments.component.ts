import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Location } from '@angular/common'; // ✅ Import for back button

@Component({
  selector: 'app-view-appointments',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './view-appointments.component.html',
  styleUrls: ['./view-appointments.component.css']
})
export class ViewAppointmentsComponent implements OnInit {
  appointments: any[] = [];
  filteredAppointments: any[] = [];
  paginatedAppointments: any[] = [];
  searchText: string = '';

  currentPage: number = 1;
  pageSize: number = 5;
  totalPages: number = 1;

  constructor(private http: HttpClient, private location: Location) {} // ✅ Inject Location

  ngOnInit(): void {
    this.loadAppointments();
  }

  // ✅ Method for back button
  goBack() {
    this.location.back();
  }

  // Load appointments
  loadAppointments() {
    this.http.get<any>('http://localhost:8081/api/appointments').subscribe({
      next: (response) => {
        this.appointments = response.data || response;
        this.filteredAppointments = [...this.appointments];
        this.updatePagination();
      },
      error: (err) => {
        alert('❌ Failed to fetch appointments');
        console.error(err);
      }
    });
  }

  // Search filter
  filterAppointments() {
    const text = this.searchText.toLowerCase();
    this.filteredAppointments = this.appointments.filter(app => {
      const combinedData = `
        ${app.appointmentId} 
        ${app.patientName} 
        ${app.doctorName} 
        ${app.appointmentDate} 
        ${app.appointmentTime} 
        ${app.cancelled ? 'Cancelled' : 'Confirmed'}
      `.toLowerCase();
      return combinedData.includes(text);
    });
    this.currentPage = 1;
    this.updatePagination();
  }

  // Pagination logic
  updatePagination() {
    this.totalPages = Math.ceil(this.filteredAppointments.length / this.pageSize);
    const start = (this.currentPage - 1) * this.pageSize;
    const end = start + this.pageSize;
    this.paginatedAppointments = this.filteredAppointments.slice(start, end);
  }

  nextPage() {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
      this.updatePagination();
    }
  }

  previousPage() {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.updatePagination();
    }
  }

  cancelAppointment(id: number) {
    if (confirm('Are you sure you want to cancel this appointment?')) {
      this.http.put(`http://localhost:8081/api/appointments/cancel/${id}`, {}).subscribe({
        next: () => {
          alert('🚫 Appointment cancelled');
          this.loadAppointments();
        },
        error: (err) => {
          alert('❌ Failed to cancel appointment');
          console.error(err);
        }
      });
    }
  }
}
