import { Pipe, PipeTransform } from '@angular/core';
import { formatBRL } from '../core/utils/money';

@Pipe({ name: 'brl' })
export class BrlPipe implements PipeTransform {
  transform(cents: number | null | undefined): string {
    return formatBRL(cents ?? 0);
  }
}
