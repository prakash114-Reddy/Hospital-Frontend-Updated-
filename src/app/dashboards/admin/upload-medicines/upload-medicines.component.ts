import { Component } from '@angular/core';
import { CommonModule, Location } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

@Component({
  selector: 'app-upload-medicines',
  standalone: true,
  imports: [CommonModule, FormsModule, MatSnackBarModule],
  templateUrl: './upload-medicines.component.html',
})
export class UploadMedicinesComponent {
  selectedFile: File | null = null;

  constructor(
    private http: HttpClient,
    private snackBar: MatSnackBar,
    private location: Location,
    private router: Router
  ) {}

  onFileSelected(event: any) {
    this.selectedFile = event.target.files[0];
  }

  uploadFile() {
    if (!this.selectedFile) {
      this.showMessage('⚠️ Please select a CSV file in the required format.');
      return;
    }

    const formData = new FormData();
    formData.append('file', this.selectedFile);

    this.http.post('http://localhost:8081/api/medicines/upload', formData, { responseType: 'text' })
      .subscribe({
        next: (res) => this.showMessage('✅ ' + res),
        error: (err) => this.showMessage('❌ ' + (err.error || 'Upload failed.'))
      });
  }

  private showMessage(message: string) {
    this.snackBar.open(message, 'Close', {
      duration: 4000,
      verticalPosition: 'top'
    });
  }

  goBack(): void {
    this.location.back();
  }

  goHome(): void {
    this.router.navigate(['/dashboard/patient']); // 🔁 Adjust if needed
  }
}
