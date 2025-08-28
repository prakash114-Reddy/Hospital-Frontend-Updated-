// src/app/services/doctor.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

// The single source of truth for the Doctor interface
export interface Doctor {
  doctorId: number;
  doctorName: string;
  experience: number;
  specialization: string;
}

// Interface for a standardized API response
interface ResponseStructure<T> {
  statuscode: number;
  message: string;
  data: T;
}

@Injectable({
  providedIn: 'root'
})
export class DoctorService {
  private apiUrl = 'http://localhost:8081/api';

  constructor(private http: HttpClient) {}

  // Method to search for doctors using the Elasticsearch endpoint
  searchDoctors(query: string): Observable<ResponseStructure<Doctor[]>> {
    return this.http.get<ResponseStructure<Doctor[]>>(`${this.apiUrl}/es/search-doctors`, {
      params: { q: query }
    });
  }

  // Method to get all doctors
  getAllDoctors(): Observable<ResponseStructure<Doctor[]>> {
    return this.http.get<ResponseStructure<Doctor[]>>(`${this.apiUrl}/doctors`);
  }

  // Method to delete a doctor
  deleteDoctor(doctorId: number): Observable<ResponseStructure<string>> {
    return this.http.delete<ResponseStructure<string>>(`${this.apiUrl}/doctors/${doctorId}`);
  }
}
