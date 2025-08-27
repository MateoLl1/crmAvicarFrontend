import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AppThemePageComponent } from './app-theme-page.component';

describe('AppThemePageComponent', () => {
  let component: AppThemePageComponent;
  let fixture: ComponentFixture<AppThemePageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppThemePageComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AppThemePageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
