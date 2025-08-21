import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SaleFunnelsComponent } from './sale-funnels.component';

describe('SaleFunnelsComponent', () => {
  let component: SaleFunnelsComponent;
  let fixture: ComponentFixture<SaleFunnelsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SaleFunnelsComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SaleFunnelsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
