import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SourcePickerDialogComponent } from './source-picker-dialog.component';

describe('SourcePickerDialogComponent', () => {
  let component: SourcePickerDialogComponent;
  let fixture: ComponentFixture<SourcePickerDialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SourcePickerDialogComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SourcePickerDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
