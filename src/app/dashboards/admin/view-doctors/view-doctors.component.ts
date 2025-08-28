import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule, Location } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import Swal from 'sweetalert2';
import { Doctor } from '../../../models/doctor.model';
import { ElasticsearchService } from '../../../services/elasticsearch.service';
import { DoctorService } from '../../../services/doctor.service'; // Keep this for the delete function
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { Subject, Subscription } from 'rxjs';

@Component({
  selector: 'app-view-doctors',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './view-doctors.component.html',
  styleUrls: ['./view-doctors.component.css']
})
export class ViewDoctorsComponent implements OnInit, OnDestroy {
  // We'll use these to hold the data
  doctors: Doctor[] = [];
  filteredDoctors: Doctor[] = []; // This will hold the search results
  paginatedDoctors: Doctor[] = [];
  
  searchText: string = '';
  currentPage: number = 1;
  pageSize: number = 5;
  totalPages: number = 1;
  loading = true;
  errorMessage = '';

  private searchInput$ = new Subject<string>();
  private searchSubscription!: Subscription;

  constructor(
    private location: Location,
    private router: Router,
    private elasticsearchService: ElasticsearchService,
    private doctorService: DoctorService // Inject the original service for delete
  ) {}

  ngOnInit(): void {
    // Initial fetch of all doctors
    this.searchDoctors('');

    // Set up a debounced search stream
    this.searchSubscription = this.searchInput$.pipe(
      debounceTime(400),
      distinctUntilChanged()
    ).subscribe(query => {
      this.searchDoctors(query);
    });
  }

  ngOnDestroy(): void {
    if (this.searchSubscription) {
      this.searchSubscription.unsubscribe();
    }
  }

  onSearchInputChange(): void {
    this.searchInput$.next(this.searchText);
  }

  searchDoctors(query: string): void {
    this.loading = true;
    this.errorMessage = '';

    this.elasticsearchService.searchDoctors(query).subscribe({
      next: (res: any) => {
        // Since your backend returns a ResponseStructure, we need to access the 'data' property.
        // We'll use 'any' to avoid the implicit type error.
        this.filteredDoctors = res.data;
        this.loading = false;
        this.updatePagination();
      },
      error: (err: any) => {
        console.error('❌ Failed to load doctors:', err);
        this.errorMessage = '❌ Failed to load doctors. Please check your backend connection.';
        this.loading = false;
        this.filteredDoctors = [];
        this.updatePagination();
      }
    });
  }
  
  updatePagination() {
    this.currentPage = 1; // Reset to the first page on every search
    const start = (this.currentPage - 1) * this.pageSize;
    this.paginatedDoctors = this.filteredDoctors.slice(start, start + this.pageSize);
    this.totalPages = Math.ceil(this.filteredDoctors.length / this.pageSize);
  }
  
  nextPage() {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
      const start = (this.currentPage - 1) * this.pageSize;
      this.paginatedDoctors = this.filteredDoctors.slice(start, start + this.pageSize);
    }
  }

  previousPage() {
    if (this.currentPage > 1) {
      this.currentPage--;
      const start = (this.currentPage - 1) * this.pageSize;
      this.paginatedDoctors = this.filteredDoctors.slice(start, start + this.pageSize);
    }
  }
  
  onDeleteDoctor(doctorId: number): void {
    Swal.fire({
      title: 'Are you sure?',
      text: 'Do you want to delete this doctor?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, delete it!',
      cancelButtonText: 'No, keep it'
    }).then((result) => {
      if (result.value) {
        this.doctorService.deleteDoctor(doctorId).subscribe({
            next: () => {
                Swal.fire('Deleted!', '✅ Doctor deleted successfully.', 'success');
                // Re-fetch data after a successful delete
                this.searchDoctors(this.searchText);
            },
            error: (err) => {
                console.error('❌ Delete error:', err);
                Swal.fire('Error!', '❌ Failed to delete doctor.', 'error');
            }
        });
      }
    });
  }

  goBack(): void {
    this.location.back();
  }

  goHome(): void {
    this.router.navigate(['/admin']);
  }
}