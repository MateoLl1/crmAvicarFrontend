import { ComponentFixture, TestBed } from '@angular/core/testing';

import { WhatsappLiteDialogComponent } from './whatsapp-lite-dialog.component';

describe('WhatsappLiteDialogComponent', () => {
  let component: WhatsappLiteDialogComponent;
  let fixture: ComponentFixture<WhatsappLiteDialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WhatsappLiteDialogComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(WhatsappLiteDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
