import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CommonModule, Location } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-view-doctors',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './view-doctors.component.html',
  styleUrls: ['./view-doctors.component.css']
})
export class ViewDoctorsComponent implements OnInit {
  doctors: any[] = [];
  filteredDoctors: any[] = [];
  paginatedDoctors: any[] = [];
  searchText: string = '';
  currentPage: number = 1;
  pageSize: number = 5;
  totalPages: number = 1;
  loading = true;
  errorMessage = '';

  constructor(private http: HttpClient, private location: Location, private router: Router) {} // ✅ Added Router

  ngOnInit(): void {
    this.fetchDoctors();
  }

  fetchDoctors(): void {
    this.http.get<any>('http://localhost:8080/api/doctors').subscribe({
      next: res => {
        this.doctors = res.data;
        this.filteredDoctors = this.doctors;
        this.loading = false;
        this.updatePagination();
      },
      error: () => {
        this.errorMessage = '❌ Failed to load doctors.';
        this.loading = false;
      }
    });
  }

  filterDoctors() {
    const text = this.searchText.toLowerCase();
    this.filteredDoctors = this.doctors.filter(doc =>
      `${doc.doctorId} ${doc.doctorName} ${doc.experience} ${doc.specialization}`.toLowerCase().includes(text)
    );
    this.currentPage = 1;
    this.updatePagination();
  }

  updatePagination() {
    const start = (this.currentPage - 1) * this.pageSize;
    this.paginatedDoctors = this.filteredDoctors.slice(start, start + this.pageSize);
    this.totalPages = Math.ceil(this.filteredDoctors.length / this.pageSize);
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

  onDeleteDoctor(doctorId: number): void {
    if (confirm('Are you sure you want to delete this doctor?')) {
      this.http.delete(`http://localhost:8080/api/doctors/${doctorId}`).subscribe({
        next: () => {
          alert('✅ Doctor deleted successfully');
          this.fetchDoctors();
        },
        error: (err) => {
          console.error('❌ Delete error:', err);
          alert('❌ Failed to delete doctor. They may have linked patients or appointments.');
        }
      });
    }
  }

  // 🔙 Back button
  goBack(): void {
    this.location.back();
  }

  // 🏠 Home button
  goHome(): void {
    this.router.navigate(['/dashboard/patient']); // 🔁 Change if your actual home route differs
  }
}
