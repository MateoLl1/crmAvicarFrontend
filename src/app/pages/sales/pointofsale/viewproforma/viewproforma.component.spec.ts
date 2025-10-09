import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ViewproformaComponent } from './viewproforma.component';

describe('ViewproformaComponent', () => {
  let component: ViewproformaComponent;
  let fixture: ComponentFixture<ViewproformaComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ViewproformaComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ViewproformaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
