import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RedesSocialesPageComponent } from './redes-sociales-page.component';

describe('RedesSocialesPageComponent', () => {
  let component: RedesSocialesPageComponent;
  let fixture: ComponentFixture<RedesSocialesPageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RedesSocialesPageComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RedesSocialesPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
