import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProcessManagersComponent } from './process-managers.component';

describe('ProcessManagersComponent', () => {
  let component: ProcessManagersComponent;
  let fixture: ComponentFixture<ProcessManagersComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProcessManagersComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ProcessManagersComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
