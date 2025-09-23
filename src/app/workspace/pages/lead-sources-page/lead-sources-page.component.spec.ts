import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LeadSourcesPageComponent } from './lead-sources-page.component';

describe('LeadSourcesPageComponent', () => {
  let component: LeadSourcesPageComponent;
  let fixture: ComponentFixture<LeadSourcesPageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LeadSourcesPageComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(LeadSourcesPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
