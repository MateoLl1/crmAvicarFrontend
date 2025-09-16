import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ShowpricingComponent } from './showpricing.component';

describe('ShowpricingComponent', () => {
  let component: ShowpricingComponent;
  let fixture: ComponentFixture<ShowpricingComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ShowpricingComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ShowpricingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
