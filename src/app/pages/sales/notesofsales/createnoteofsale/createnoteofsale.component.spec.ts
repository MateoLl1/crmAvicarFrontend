import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CreatenoteofsaleComponent } from './createnoteofsale.component';

describe('CreatenoteofsaleComponent', () => {
  let component: CreatenoteofsaleComponent;
  let fixture: ComponentFixture<CreatenoteofsaleComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CreatenoteofsaleComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CreatenoteofsaleComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
