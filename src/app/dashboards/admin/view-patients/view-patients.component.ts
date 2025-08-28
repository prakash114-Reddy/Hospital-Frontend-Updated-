import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CommonModule, Location } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-view-patients',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './view-patients.component.html',
  styleUrls: ['./view-patients.component.css']
})
export class ViewPatientsComponent implements OnInit {
  patients: any[] = [];
  filteredPatients: any[] = [];
  paginatedPatients: any[] = [];
  searchText = '';
  currentPage = 1;
  pageSize = 5;
  totalPages = 1;
  loading = true;
  errorMessage = '';
  router: any;

  constructor(private http: HttpClient, private location: Location) {}

  ngOnInit(): void {
    this.fetchPatients();
  }

  fetchPatients(): void {
    this.http.get<any>('http://localhost:8081/api/patients').subscribe({
      next: res => {
        this.patients = res.data;
        this.filteredPatients = [...this.patients];
        this.loading = false;
        this.updatePagination();
      },
      error: () => {
        this.errorMessage = '❌ Failed to load patients.';
        this.loading = false;
      }
    });
  }

  filterPatients() {
    const text = this.searchText.toLowerCase();
    this.filteredPatients = this.patients.filter(pat =>
      `${pat.patientId} ${pat.fullName} ${pat.age} ${pat.gender} ${pat.phone}`.toLowerCase().includes(text)
    );
    this.currentPage = 1;
    this.updatePagination();
  }

  updatePagination() {
    const start = (this.currentPage - 1) * this.pageSize;
    this.paginatedPatients = this.filteredPatients.slice(start, start + this.pageSize);
    this.totalPages = Math.ceil(this.filteredPatients.length / this.pageSize);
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

  onDeletePatient(patientId: number): void {
    if (confirm('Are you sure you want to delete this patient?')) {
      this.http.delete(`http://localhost:8081/api/patients/${patientId}`).subscribe({
        next: () => {
          alert('✅ Patient deleted successfully');
          this.fetchPatients();
        },
        error: () => alert('❌ Failed to delete patient')
      });
    }
  }

  goBack(): void {
    this.location.back();
  }
   // 🏠 Home button
  goHome(): void {
    this.router.navigate(['/dashboard/patient']); // 🔁 Change if your actual home route differs
  }
}
