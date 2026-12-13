import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { qrPath } from '../core/utils/qr';

/** QR Code em SVG gerado localmente a partir de um texto. */
@Component({
  selector: 'app-qr-code',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <svg
      class="qr"
      [attr.viewBox]="'-2 -2 ' + (qr().size + 4) + ' ' + (qr().size + 4)"
      [attr.width]="pixels()"
      [attr.height]="pixels()"
      role="img"
      [attr.aria-label]="label()"
      shape-rendering="crispEdges"
    >
      <rect x="-2" y="-2" [attr.width]="qr().size + 4" [attr.height]="qr().size + 4" fill="#fff" />
      <path [attr.d]="qr().d" fill="#111827" />
    </svg>
  `,
})
export class QrCode {
  readonly value = input.required<string>();
  readonly label = input('QR Code');
  readonly pixels = input(160);
  protected readonly qr = computed(() => qrPath(this.value()));
}
