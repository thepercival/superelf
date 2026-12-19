import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, Subject } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { Pool } from '../pool';
import { APIRepository } from '../repository';

export interface SurveyQuestion {
  text: string;
  type: 'yesno' | 'choice' | 'open';
  options?: string[];
}

export interface Survey {
  id: string;
  title: string;
  intro?: string;
  start: string;
  end: string;
  questions: SurveyQuestion[];
}

export interface SurveyStatus {
  survey: Survey;
  active: boolean;
  answered: boolean;
}

export interface SurveyResult {
  text: string;
  options: { text: string; count: number }[];
}

@Injectable({ providedIn: 'root' })
export class SurveyRepository extends APIRepository {
  readonly submitted = new Subject<void>();

  constructor(private http: HttpClient) {
    super();
  }

  get(pool: Pool): Observable<SurveyStatus | null> {
    return this.http.get<SurveyStatus | null>(this.url(pool), this.getOptions())
      .pipe(catchError(error => this.handleError(error)));
  }

  getResults(pool: Pool, survey: Survey): Observable<SurveyResult[]> {
    const options = this.getOptions();
    return this.http.get<SurveyResult[]>(`${this.url(pool)}/results`, {
      ...options, params: options.params.set('id', survey.id)
    })
      .pipe(catchError(error => this.handleError(error)));
  }

  submit(pool: Pool, survey: Survey, answers: string[]): Observable<object> {
    return this.http.post<object>(this.url(pool), { id: survey.id, answers }, this.getOptions())
      .pipe(catchError(error => this.handleError(error)));
  }

  markAnswered(): void {
    this.submitted.next();
  }

  private url(pool: Pool): string {
    return `${this.getApiUrl()}pools/${pool.getId()}/survey`;
  }
}
