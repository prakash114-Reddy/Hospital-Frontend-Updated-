import { Component } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CommonModule } from '@angular/common'; // ⭐ Corrected import for CommonModule
import { FormsModule } from '@angular/forms';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-doctor-availability',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './doctor-availability.component.html',
  styleUrls: ['./doctor-availability.component.css']
})
export class DoctorAvailabilityComponent {
  availability = {
    doctorId: 0,
    availabilityDate: '',
    startTime: '',
    endTime: ''
  };
  
  private baseUrl = 'http://localhost:8081/api/availability';

  constructor(private http: HttpClient) { 
    // For now, let's hardcode a doctorId for testing.
    // In a real scenario, you'd get this from your authentication service.
    this.availability.doctorId = 1; // ⭐ Change this to a valid doctor ID in your database ⭐
  }

  saveAvailability() {
    if (!this.availability.availabilityDate || !this.availability.startTime || !this.availability.endTime) {
      Swal.fire('Error', 'Please fill in all fields.', 'error');
      return;
    }

    this.http.post(this.baseUrl, this.availability).subscribe({
      next: (response: any) => {
        Swal.fire('Success', response.message, 'success');
        // Optionally, reset the form
        this.availability.availabilityDate = '';
        this.availability.startTime = '';
        this.availability.endTime = '';
      },
      error: (error) => {
        console.error('Error saving availability:', error);
        const errorMessage = error.error.message || 'An unexpected error occurred.';
        Swal.fire('Error', errorMessage, 'error');
      }
    });
  }
}
