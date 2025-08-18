import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EmbudoVentasPageComponent } from './embudo-ventas-page.component';

describe('EmbudoVentasPageComponent', () => {
  let component: EmbudoVentasPageComponent;
  let fixture: ComponentFixture<EmbudoVentasPageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EmbudoVentasPageComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(EmbudoVentasPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
