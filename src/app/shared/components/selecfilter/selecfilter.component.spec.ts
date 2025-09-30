import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SelecfilterComponent } from './selecfilter.component';

describe('SelecfilterComponent', () => {
  let component: SelecfilterComponent;
  let fixture: ComponentFixture<SelecfilterComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SelecfilterComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SelecfilterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
