import { TestBed } from '@angular/core/testing';

import { ReceitasService } from './receitas.service';

describe('Receitas', () => {
  let service: ReceitasService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ReceitasService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
