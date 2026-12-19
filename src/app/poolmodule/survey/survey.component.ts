import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { NgbAlertModule } from '@ng-bootstrap/ng-bootstrap';
import { concatMap } from 'rxjs';
import { Pool } from '../../lib/pool';
import { PoolRepository } from '../../lib/pool/repository';
import { PoolUserRepository } from '../../lib/pool/user/repository';
import { GlobalEventsManager } from '../../shared/commonmodule/eventmanager';
import { MyNavigation } from '../../shared/commonmodule/navigation';
import { PoolComponent } from '../../shared/poolmodule/component';
import { PoolNavBarComponent } from '../../shared/poolmodule/poolNavBar/poolNavBar.component';
import { SurveyComponent } from '../../shared/poolmodule/survey/survey.component';

@Component({
  selector: 'app-pool-survey',
  standalone: true,
  imports: [NgbAlertModule, PoolNavBarComponent, SurveyComponent],
  templateUrl: './survey.component.html',
  changeDetection: ChangeDetectionStrategy.Eager
})
export class PoolSurveyComponent extends PoolComponent implements OnInit {
  constructor(
    route: ActivatedRoute,
    router: Router,
    poolRepository: PoolRepository,
    globalEventsManager: GlobalEventsManager,
    private poolUserRepository: PoolUserRepository,
    private myNavigation: MyNavigation
  ) {
    super(route, router, poolRepository, globalEventsManager);
  }

  ngOnInit(): void {
    this.parentNgOnInit().pipe(
      concatMap((pool: Pool) => {
        this.setPool(pool);
        return this.poolUserRepository.getObjectFromSession(pool);
      })
    ).subscribe({
      next: poolUser => {
        this.poolUserFromSession = poolUser;
        this.processing.set(false);
      },
      error: error => {
        this.setAlert('danger', error);
        this.processing.set(false);
      }
    });
  }

  navigateBack(): void {
    this.myNavigation.back();
  }
}
