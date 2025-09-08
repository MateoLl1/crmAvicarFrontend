import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CreateclasificationComponent } from './createclasification.component';

describe('CreateclasificationComponent', () => {
  let component: CreateclasificationComponent;
  let fixture: ComponentFixture<CreateclasificationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CreateclasificationComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CreateclasificationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
