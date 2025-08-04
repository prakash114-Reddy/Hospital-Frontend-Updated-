  import { Component, OnInit } from '@angular/core';
  import { CommonModule, Location } from '@angular/common'; // ✅ Import Location
  import { HttpClient } from '@angular/common/http';
  import { FormsModule } from '@angular/forms';
  import { Router } from '@angular/router';

  @Component({
    selector: 'app-book-appointment',
    standalone: true,
    imports: [CommonModule, FormsModule],
    templateUrl: './book-appointment.component.html'
  })
  export class BookAppointmentComponent implements OnInit {
    doctorList: any[] = [];
    today: string = new Date().toISOString().split('T')[0];
    minTime: string = "09:00";
    maxTime: string = "18:00";

    timeTouched: boolean = false;
    timeInvalid: boolean = false;

    appointment = {
      appointmentDate: '',
      appointmentTime: '',
      reason: '',
      doctorId: '',
      patientId: 1
    };

    // ✅ Inject Location
    constructor(private http: HttpClient, private router: Router, private location: Location) {}

    ngOnInit(): void {
      this.loadDoctors();
      this.appointment.appointmentDate = this.today;
      this.onDateChange();
    }

    loadDoctors() {
      this.http.get<any>('http://localhost:8080/api/doctors').subscribe({
        next: res => this.doctorList = res.data,
        error: err => {
          alert("❌ Failed to load doctors");
          console.error("Doctor Load Error:", err);
        }
      });
    }

    onDateChange() {
      this.minTime = "09:00";
      this.maxTime = "18:00";
      this.appointment.appointmentTime = '';
      this.timeInvalid = false;
      this.timeTouched = false;
    }

    onTimeChange() {
      this.timeTouched = true;
      const time = this.appointment.appointmentTime;
      this.timeInvalid = !time || time < this.minTime || time > this.maxTime;
    }

    bookAppointment() {
      this.onTimeChange();
      if (this.timeInvalid) {
        alert("⚠️ Please select a valid appointment time.");
        return;
      }

      if (!this.appointment.doctorId || !this.appointment.reason) {
        alert("⚠️ Please fill all required fields.");
        return;
      }

      this.saveAppointment();
    }

    saveAppointment() {
      this.http.post<any>('http://localhost:8080/api/appointments/book', this.appointment).subscribe({
        next: res => {
          alert("✅ Appointment booked successfully!");
          this.router.navigate(['/view-bills']);
        },
        error: err => {
          alert("❌ Failed to book appointment");
          console.error("Booking Error:", err);
        }
      });
    }

    // ✅ Back Button Method
    goBack() {
      this.location.back();
    }
    goHome(): void {
    this.router.navigate(['/dashboard/patient']); // or your desired home route
  }

  }
