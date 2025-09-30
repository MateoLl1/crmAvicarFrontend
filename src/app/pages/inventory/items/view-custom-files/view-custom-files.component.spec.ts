import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ViewCustomFilesComponent } from './view-custom-files.component';

describe('ViewCustomFilesComponent', () => {
  let component: ViewCustomFilesComponent;
  let fixture: ComponentFixture<ViewCustomFilesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ViewCustomFilesComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ViewCustomFilesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
