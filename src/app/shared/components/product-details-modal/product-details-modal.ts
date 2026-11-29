import {
  Component,
  EventEmitter,
  HostListener,
  Input,
  Output,
  computed,
  inject,
  signal,
} from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { Product } from '../../models/product.model';
import { CATEGORY_OPTIONS } from '../../models/product-categories';
import { CONDITION_OPTIONS } from '../../models/product-conditions';
import { AuthService } from '../../services/auth.service';
import { UserRole } from '../../models/user-role';
import { environment } from '../../../../environments/environment.development';

type DetailsTab = 'description' | 'pickup-rules';

@Component({
  selector: 'app-product-details-modal',
  standalone: true,
  imports: [CurrencyPipe],
  templateUrl: './product-details-modal.html',
})
export class ProductDetailsModal {
  private readonly authService = inject(AuthService);
  private readonly _product = signal<Product | null>(null);

  @Input({ required: true })
  set product(value: Product) {
    this._product.set(value);
    this.selectedImageIndex.set(0);
    this.activeTab.set('description');
    this.brokenImageIndices.set(new Set());
  }

  get product(): Product {
    return this._product()!;
  }

  @Output() close = new EventEmitter<void>();
  @Output() addToCart = new EventEmitter<Product>();
  @Output() editProduct = new EventEmitter<Product>();
  @Output() deleteProduct = new EventEmitter<Product>();

  selectedImageIndex = signal<number>(0);
  activeTab = signal<DetailsTab>('description');
  brokenImageIndices = signal<Set<number>>(new Set());

  isEmployee = computed(
    () => this.authService.currentUser()?.userRole === UserRole.EMPLOYEE
  );

  imageUrls = computed(() => {
    const rawUrls = this._product()?.imageUrls ?? [];
    return rawUrls.map((rawUrl) => {
      const cleanPath = rawUrl.replace(/^\/uploads/, '');
      if (cleanPath.startsWith('http')) {
        return cleanPath;
      }
      return cleanPath.startsWith('/')
        ? `${environment.apiUrl}${cleanPath}`
        : `${environment.apiUrl}/${cleanPath}`;
    });
  });

  currentImageUrl = computed(() => {
    const urls = this.imageUrls();
    const index = this.selectedImageIndex();
    return urls[index] ?? '';
  });

  categoryLabel = computed(() => {
    const value = this._product()?.category;
    return (
      CATEGORY_OPTIONS.find((cat) => cat.value === value)?.label ?? value ?? ''
    );
  });

  conditionLabel = computed(() => {
    const value = this._product()?.condition;
    return (
      CONDITION_OPTIONS.find((cond) => cond.value === value)?.label ??
      value ??
      ''
    );
  });

  @HostListener('document:keydown.escape')
  onEscapeKey(): void {
    this.close.emit();
  }

  @HostListener('document:keydown.arrowleft')
  onArrowLeft(): void {
    if (this.imageUrls().length > 1) {
      this.previousImage();
    }
  }

  @HostListener('document:keydown.arrowright')
  onArrowRight(): void {
    if (this.imageUrls().length > 1) {
      this.nextImage();
    }
  }

  selectImage(index: number): void {
    this.selectedImageIndex.set(index);
  }

  previousImage(): void {
    const total = this.imageUrls().length;
    if (total <= 1) return;
    this.selectedImageIndex.update((i) => (i - 1 + total) % total);
  }

  nextImage(): void {
    const total = this.imageUrls().length;
    if (total <= 1) return;
    this.selectedImageIndex.update((i) => (i + 1) % total);
  }

  onImageError(index: number): void {
    this.brokenImageIndices.update((prev) => new Set(prev).add(index));
  }

  hasImageError(index: number): boolean {
    return this.brokenImageIndices().has(index);
  }

  onAddToCartClick(): void {
    this.addToCart.emit(this.product);
  }

  onEditClick(): void {
    this.editProduct.emit(this.product);
  }

  onDeleteClick(): void {
    this.deleteProduct.emit(this.product);
  }
}