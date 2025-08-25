import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GoogleWebPageComponent } from './google-web-page.component';

describe('GoogleWebPageComponent', () => {
  let component: GoogleWebPageComponent;
  let fixture: ComponentFixture<GoogleWebPageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GoogleWebPageComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(GoogleWebPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
