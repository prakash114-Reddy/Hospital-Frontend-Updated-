import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-view-appointments',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './view-appointments.component.html',
  styleUrls: ['./view-appointments.component.css']
})
export class ViewAppointmentsComponent implements OnInit {
  appointments: any[] = [];
  filteredAppointments: any[] = []; // Holds the filtered results
  paginatedAppointments: any[] = []; // Holds current page results
  searchText: string = '';

  currentPage: number = 1;
  pageSize: number = 5; // Show 5 items per page
  totalPages: number = 1;

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.loadAppointments();
  }

  // Load all appointments
  loadAppointments() {
    this.http.get<any>('http://localhost:8080/api/appointments').subscribe({
      next: (response) => {
        this.appointments = response.data || response; // Adjust based on API response
        this.filteredAppointments = [...this.appointments];
        this.updatePagination();
      },
      error: (err) => {
        alert('❌ Failed to fetch appointments');
        console.error(err);
      }
    });
  }

  // Filter appointments like ElasticSearch (frontend search)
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

  // Update paginated results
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

  // Cancel appointment
  cancelAppointment(id: number) {
    if (confirm('Are you sure you want to cancel this appointment?')) {
      this.http.put(`http://localhost:8080/api/appointments/cancel/${id}`, {}).subscribe({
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
