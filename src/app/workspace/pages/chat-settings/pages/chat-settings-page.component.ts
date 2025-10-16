import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { CustomerTypesAdminComponent } from '../components/customer-types-admin/customer-types-admin.component';
import { LeadLabelsAdminComponent } from '../components/lead-labels-admin/lead-labels-admin.component';
import { QuickRepliesAdminComponent } from '../components/quick-replies-admin/quick-replies-admin.component';


@Component({
  selector: 'app-chat-settings-page',
  standalone: true,
  imports: [CommonModule, MatIconModule, CustomerTypesAdminComponent, LeadLabelsAdminComponent, QuickRepliesAdminComponent],

  templateUrl: './chat-settings-page.component.html',
  styleUrl: './chat-settings-page.component.css'
})
export class ChatSettingsPageComponent {

}
