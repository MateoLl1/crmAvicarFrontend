import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CreateemployersComponent } from './createemployers.component';

describe('CreateemployersComponent', () => {
  let component: CreateemployersComponent;
  let fixture: ComponentFixture<CreateemployersComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CreateemployersComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CreateemployersComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
