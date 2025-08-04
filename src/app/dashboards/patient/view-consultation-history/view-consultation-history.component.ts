import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-view-consultation-history',
  standalone: true,
  templateUrl: './view-consultation-history.component.html',
  styleUrls: ['./view-consultation-history.component.css'],
  imports: [CommonModule, FormsModule, RouterModule]
})
export class ViewConsultationHistoryComponent implements OnInit {
  appointments: any[] = [];
  filteredAppointments: any[] = [];
  paginatedAppointments: any[] = [];
  searchText = '';
  loading = true;
  errorMessage = '';
  currentPage = 1;
  pageSize = 5;
  totalPages = 1;

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.fetchAppointments();
  }

  fetchAppointments(): void {
    this.http.get<any>('http://localhost:8080/api/appointments/patient/history').subscribe({
      next: res => {
        this.appointments = res.data || [];
        this.filteredAppointments = [...this.appointments];
        this.updatePagination();
        this.loading = false;
      },
      error: () => {
        this.errorMessage = '❌ Failed to load consultation history.';
        this.loading = false;
      }
    });
  }

  filterAppointments() {
    const text = this.searchText.toLowerCase();
    this.filteredAppointments = this.appointments.filter(appt =>
      `${appt.doctorName} ${appt.reason} ${appt.appointmentDate}`.toLowerCase().includes(text)
    );
    this.currentPage = 1;
    this.updatePagination();
  }

  updatePagination() {
    const start = (this.currentPage - 1) * this.pageSize;
    this.paginatedAppointments = this.filteredAppointments.slice(start, start + this.pageSize);
    this.totalPages = Math.ceil(this.filteredAppointments.length / this.pageSize);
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
}
