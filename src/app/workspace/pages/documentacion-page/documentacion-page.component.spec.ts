import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DocumentacionPageComponent } from './documentacion-page.component';

describe('DocumentacionPageComponent', () => {
  let component: DocumentacionPageComponent;
  let fixture: ComponentFixture<DocumentacionPageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DocumentacionPageComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DocumentacionPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
