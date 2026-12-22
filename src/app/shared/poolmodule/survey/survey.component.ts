import { ChangeDetectorRef, Component, OnInit, input } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Pool } from '../../../lib/pool';
import { Survey, SurveyQuestion, SurveyRepository, SurveyResult } from '../../../lib/survey/repository';

@Component({
  selector: 'app-survey',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './survey.component.html',
  styleUrls: ['./survey.component.scss']
})
export class SurveyComponent implements OnInit {
  readonly pool = input.required<Pool>();
  readonly showEmptyState = input(false);
  survey: Survey | null = null;
  loading = true;
  answers: string[] = [];
  answered = false;
  active = false;
  results: SurveyResult[] | null = null;
  saving = false;
  error = '';

  constructor(private repository: SurveyRepository, private changeDetector: ChangeDetectorRef) {}

  ngOnInit(): void {
    this.repository.get(this.pool()).subscribe({
      next: status => {
        this.loading = false;
        this.survey = status?.survey ?? null;
        this.active = status?.active ?? false;
        if (this.survey) {
          this.answers = this.survey.questions.map(() => '');
          this.answered = status?.answered ?? false;
          if (this.answered) {
            this.loadResults();
          }
        }
        this.changeDetector.markForCheck();
      },
      error: error => {
        this.loading = false;
        this.error = error;
        this.changeDetector.markForCheck();
      }
    });
  }

  loadResults(): void {
    if (!this.survey) {
      return;
    }
    this.error = '';
    this.repository.getResults(this.pool(), this.survey).subscribe({
      next: results => {
        this.results = results;
        this.changeDetector.markForCheck();
      },
      error: error => {
        this.error = error;
        this.changeDetector.markForCheck();
      }
    });
  }

  options(question: SurveyQuestion): string[] {
    return question.options ?? [];
  }

  characterCount(answer: string): number {
    return Array.from(answer).length;
  }

  resultTotal(result: SurveyResult): number {
    return result.options.reduce((total, option) => total + option.count, 0);
  }

  barWidth(count: number, total: number): number {
    return total > 0 ? count / total * 100 : 0;
  }

  validAnswers(): boolean {
    const survey = this.survey;
    return survey !== null && this.active && !this.answered
      && this.answers.length === survey.questions.length
      && this.answers.every((answer, index) => {
        const value = answer.trim();
        const question = survey.questions[index];
        return value !== '' && (question.type === 'open'
          ? this.characterCount(value) <= 200
          : this.options(question).includes(value));
      });
  }

  submit(): void {
    const survey = this.survey;
    if (!survey || this.saving || !this.validAnswers()) {
      return;
    }
    this.saving = true;
    this.error = '';
    this.repository.submit(this.pool(), survey, this.answers).subscribe({
      next: () => {
        this.repository.markAnswered();
        this.answered = true;
        this.saving = false;
        this.loadResults();
        this.changeDetector.markForCheck();
      },
      error: error => {
        this.error = error;
        this.saving = false;
        this.changeDetector.markForCheck();
      }
    });
  }
}
