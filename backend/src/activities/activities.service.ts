import { Injectable } from '@nestjs/common';
import { ActivitiesRepository } from './activities.repository';
import { ActivityField } from '../common/enums';

@Injectable()
export class ActivitiesService {
  constructor(private readonly activitiesRepository: ActivitiesRepository) {}

  log(taskId: number, userId: number, fieldChanged: ActivityField, oldValue: unknown, newValue: unknown) {
    if (oldValue === newValue) return Promise.resolve(null);
    return this.activitiesRepository.log({
      taskId,
      userId,
      fieldChanged,
      oldValue: oldValue === null || oldValue === undefined ? null : String(oldValue),
      newValue: newValue === null || newValue === undefined ? null : String(newValue),
    });
  }

  findByTaskId(taskId: number) {
    return this.activitiesRepository.findByTaskId(taskId);
  }
}
