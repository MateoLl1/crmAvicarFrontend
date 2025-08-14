import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TypeProcessesComponent } from './type-processes.component';

describe('TypeProcessesComponent', () => {
  let component: TypeProcessesComponent;
  let fixture: ComponentFixture<TypeProcessesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TypeProcessesComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TypeProcessesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
