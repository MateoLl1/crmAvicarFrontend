import { ComponentFixture, TestBed } from '@angular/core/testing';

import { KpiTypesComponent } from './kpi-types.component';

describe('KpiTypesComponent', () => {
  let component: KpiTypesComponent;
  let fixture: ComponentFixture<KpiTypesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [KpiTypesComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(KpiTypesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
