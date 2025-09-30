import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CreatetaxesComponent } from './createtaxes.component';

describe('CreatetaxesComponent', () => {
  let component: CreatetaxesComponent;
  let fixture: ComponentFixture<CreatetaxesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CreatetaxesComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CreatetaxesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
