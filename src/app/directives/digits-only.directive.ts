import { Directive, HostListener, ElementRef, Input } from '@angular/core';

@Directive({
  selector: '[appDigitsOnly]',
  standalone: true
})
export class DigitsOnlyDirective {
  @Input() maxDigits = 10;

  constructor(private el: ElementRef<HTMLInputElement>) {}

  @HostListener('keydown', ['$event'])
  onKeyDown(event: KeyboardEvent) {
    const allowed = ['Backspace', 'Delete', 'ArrowLeft', 'ArrowRight', 'Tab', 'Home', 'End'];
    if (allowed.includes(event.key)) return;
    // Allow Ctrl/Cmd + A/C/V/X
    if ((event.ctrlKey || event.metaKey) && ['a', 'c', 'v', 'x'].includes(event.key.toLowerCase())) return;
    if (!/^[0-9]$/.test(event.key)) {
      event.preventDefault();
    }
  }

  @HostListener('input')
  onInput() {
    const input = this.el.nativeElement;
    input.value = input.value.replace(/[^0-9]/g, '').slice(0, this.maxDigits);
    input.dispatchEvent(new Event('input', { bubbles: true }));
  }

  @HostListener('paste', ['$event'])
  onPaste(event: ClipboardEvent) {
    event.preventDefault();
    const pasted = event.clipboardData?.getData('text') || '';
    const digitsOnly = pasted.replace(/[^0-9]/g, '').slice(0, this.maxDigits);
    const input = this.el.nativeElement;
    const start = input.selectionStart || 0;
    const end = input.selectionEnd || 0;
    const current = input.value;
    const newVal = (current.slice(0, start) + digitsOnly + current.slice(end))
      .replace(/[^0-9]/g, '')
      .slice(0, this.maxDigits);
    input.value = newVal;
    input.dispatchEvent(new Event('input', { bubbles: true }));
  }
}
