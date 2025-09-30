import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProcesosProcedimientosPageComponent } from './procesos-procedimientos-page.component';

describe('ProcesosProcedimientosPageComponent', () => {
  let component: ProcesosProcedimientosPageComponent;
  let fixture: ComponentFixture<ProcesosProcedimientosPageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProcesosProcedimientosPageComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ProcesosProcedimientosPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
