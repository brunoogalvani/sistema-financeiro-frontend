import { TestBed } from '@angular/core/testing';

import { SharedMonthService } from './shared-month.service';

describe('SharedMonthService', () => {
  let service: SharedMonthService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(SharedMonthService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
