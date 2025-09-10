import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CreatetypetaxesComponent } from './createtypetaxes.component';

describe('CreatetypetaxesComponent', () => {
  let component: CreatetypetaxesComponent;
  let fixture: ComponentFixture<CreatetypetaxesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CreatetypetaxesComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CreatetypetaxesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
