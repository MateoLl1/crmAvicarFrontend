import {FunnelCategoryModel} from './funnel-category.model';

export interface SaleFunnelModel {
  id?: number;
  name?: string;
  description?: string;
  state?: string ;
  position?: number;
  funnel_category_id?: number | null;
  funnel_category?: FunnelCategoryModel
}
