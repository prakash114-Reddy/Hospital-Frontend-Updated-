import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Doctor } from '../models/doctor.model';

// The environment import has been removed as you do not have that file.
// The base URL is now hardcoded.

@Injectable({
    providedIn: 'root'
})
export class ElasticsearchService {

    // Hardcode your backend API base URL here
    private apiBaseUrl = 'http://localhost:8081';

    constructor(private http: HttpClient) { }

    /**
     * Searches for doctors using the backend Elasticsearch API.
     * The backend API URL is expected to be `apiBaseUrl/search-doctors?q={query}`
     * @param query The search term.
     * @returns An Observable containing the ResponseStructure from your backend.
     */
    searchDoctors(query: string): Observable<any> {
        let params = new HttpParams().set('q', query);
        return this.http.get<any>(`${this.apiBaseUrl}/api/es/search-doctors`, { params });
    }
}
