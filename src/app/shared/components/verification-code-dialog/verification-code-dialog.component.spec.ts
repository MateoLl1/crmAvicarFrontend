import { ComponentFixture, TestBed } from '@angular/core/testing';

import { VerificationCodeDialogComponent } from './verification-code-dialog.component';

describe('VerificationCodeDialogComponent', () => {
  let component: VerificationCodeDialogComponent;
  let fixture: ComponentFixture<VerificationCodeDialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [VerificationCodeDialogComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(VerificationCodeDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
