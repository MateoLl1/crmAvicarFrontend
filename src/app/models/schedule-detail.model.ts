import {ScheduleClassificationModel} from './schedule-classification.model';

export interface ScheduleDetailModel {
  id: number;
  schedule_id: number;
  schedule_classification_id: number;
  schedule_classification: ScheduleClassificationModel;
  type?: string;
  optional?: string | null;
  date?: string;
  time: string;
  day: number;
}
