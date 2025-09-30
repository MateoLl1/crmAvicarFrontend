import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CreatepricelevelComponent } from './createpricelevel.component';

describe('CreatepricelevelComponent', () => {
  let component: CreatepricelevelComponent;
  let fixture: ComponentFixture<CreatepricelevelComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CreatepricelevelComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CreatepricelevelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
