import { Component } from '@angular/core';
import { CommonModule, Location } from '@angular/common'; // ✅ Location import
import { FormsModule } from '@angular/forms';
import { RouterModule, Router } from '@angular/router'; // ✅ Router import

@Component({
  selector: 'app-view-doctor-appointments',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './view-doctor-appointments.component.html'
})
export class ViewDoctorAppointmentsComponent {
  searchText: string = '';

  doctorAppointments = [
    { id: 1, patientName: 'John Doe', date: '2025-07-28', time: '10:00 AM' },
    { id: 2, patientName: 'Jane Smith', date: '2025-07-29', time: '2:00 PM' }
  ];

  constructor(private location: Location, private router: Router) {}

  // 🔍 Filter logic
  get filteredAppointments() {
    if (!this.searchText) return this.doctorAppointments;
    return this.doctorAppointments.filter(app =>
      app.patientName.toLowerCase().includes(this.searchText.toLowerCase())
    );
  }

  // 🔙 Go back to previous page
  goBack(): void {
    this.location.back();
  }

  // 🏠 Navigate to Doctor Dashboard
  goHome(): void {
    this.router.navigate(['/dashboard/doctor']); // ✅ Update route if your home is different
  }
}
