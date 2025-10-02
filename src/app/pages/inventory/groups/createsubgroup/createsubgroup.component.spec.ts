import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CreatesubgroupComponent } from './createsubgroup.component';

describe('CreatesubgroupComponent', () => {
  let component: CreatesubgroupComponent;
  let fixture: ComponentFixture<CreatesubgroupComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CreatesubgroupComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CreatesubgroupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
