import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EditpricingComponent } from './editpricing.component';

describe('EditpricingComponent', () => {
  let component: EditpricingComponent;
  let fixture: ComponentFixture<EditpricingComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EditpricingComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(EditpricingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
