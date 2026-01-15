import { Component, OnInit, effect, ChangeDetectorRef, DestroyRef } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { Product, ProductService } from '../../app/services/product.service';
import { AuthService } from '../../app/services/auth.service';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-listing-page',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './listing-page.html',
  styleUrls: ['./listing-page.css'],
})
export class ListingPage implements OnInit {
  products: Product[] = [];
  search = '';
  // Pagination
  currentPage = 1;
  pageSize = 10;
  totalPages = 1;
  totalItems = 0;
  // Inline confirm
  confirmDeleteId: number | null = null;

  // Form fields
  name = '';
  description = '';
  inStock = true;
  isProductFetched: boolean = false;
  needsInitialLoad: boolean = true; // Track if initial load is needed
  formErrors: Record<string, string> = {};

  // Edit state
  editingId: number | null = null;

  userName = '';
  isAuthenticated = false;
  isSubmitting = false;

  constructor(
    private readonly productService: ProductService,
    private readonly authService: AuthService,
    private readonly router: Router,
    private readonly route: ActivatedRoute,
    private readonly cdr: ChangeDetectorRef,
    private readonly destroyRef: DestroyRef,
    private readonly toastr: ToastrService
  ) {
    // Sync userName and authentication state from auth service
    effect(() => {
      this.userName = this.authService.userName();
      this.isAuthenticated = this.authService.isAuthenticated();
      
      // Load products when authentication state becomes true (only on initial load)
      if (this.isAuthenticated && this.needsInitialLoad) {
        this.loadProducts();
        this.needsInitialLoad = false;
      }
      
      // Trigger change detection after effect updates
      this.cdr.detectChanges();
    });
  }

  get pages(): number[] {
    return Array.from({ length: Math.max(0, this.totalPages) }, (_, i) => i + 1);
  }

  ngOnInit(): void {
    // Check if already authenticated and load products immediately
    if (this.authService.isAuthenticated()) {
      console.log('ngOnInit: User authenticated, loading products...');
      this.loadProducts();
      this.needsInitialLoad = false;
    } else {
      console.log('ngOnInit: User not authenticated, waiting for auth...');
    }
  }

  loadProducts(): void {
    // Update component state to match auth service
    this.isAuthenticated = true;
    
    // Fetch products from the API
    this.productService.getProducts(this.search, this.currentPage, this.pageSize)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (res) => {
          this.products = res?.products ?? [];
          this.currentPage = res?.page ?? this.currentPage;
          this.totalPages = res?.totalPages ?? 1;
          this.totalItems = res?.total ?? 0;
          this.isProductFetched = true;
          // Manually trigger change detection
          this.cdr.detectChanges();
        },
        error: (err: any) => {
          console.error('Error loading products - Full error:', err);
          
          if (err?.status === 401) {
            this.toastr.error('Session expired. Please log in again.', 'Error');
            this.authService.logout();
            return;
          }
          
          let message = 'Failed to load products';
          if (err?.error?.message) {
            message = err?.error?.message;
          } else if (err?.error instanceof ProgressEvent) {
            message = 'Cannot reach server. Check if backend is running on http://localhost:5000.';
          }
          
          this.toastr.error(message, 'Error');
          this.isProductFetched = true; // Set to true to show empty state
          this.cdr.detectChanges();
        },
      });
  }

  onSearchChange() {
    this.currentPage = 1;
    this.loadProducts();
  }

  resetForm() {
    this.name = '';
    this.description = '';
    this.inStock = true;
    this.editingId = null;
    this.formErrors = {};
  }

  validateName(): string | null {
    if (this.name?.trim()) {
      return null;
    }
    return 'Product name is required';
  }

  validateDescription(): string | null {
    if (this.description?.trim()) {
      return null;
    }
    return 'Product description is required';
  }

  get generalError(): string | null {
    return this.formErrors?.['general'] ?? null;
  }

  submitForm(event: Event, form: any): void {
    // Always prevent default form submission
    event.preventDefault();
    event.stopPropagation();
    event.stopImmediatePropagation();

    // Prevent double submission
    if (this.isSubmitting) {
      console.log('Form submission already in progress');
      return;
    }

    // Clear previous errors
    this.formErrors = {};

    // Mark all fields as touched to show validation errors
    if (form?.controls) {
      Object.keys(form.controls).forEach(key => {
        form.controls?.[key]?.markAsTouched();
      });
    }

    // Validate all fields
    const nameError = this.validateName();
    const descriptionError = this.validateDescription();

    if (nameError) {
      this.formErrors['name'] = nameError;
    }
    if (descriptionError) {
      this.formErrors['description'] = descriptionError;
    }

    // Note: inStock is always a boolean, so null check is not needed
    // If we need to validate, we'd check for other invalid states
    // Currently no validation needed for boolean inStock field

    // Early return if validation errors exist
    if (nameError) {
      return;
    }
    if (descriptionError) {
      return;
    }
    // Since inStock is always a boolean, no null check needed here
    // Validation would be for other criteria if needed
    if (form.invalid) {
      return;
    }
    // Continue with submission

    // Set submitting flag immediately
    this.isSubmitting = true;

    const product: Product = {
      itemName: this.name.trim(),
      description: this.description.trim(),
      inStock: Boolean(this.inStock),
    };

    const operation = this.editingId 
      ? this.productService.updateProduct(this.editingId, product)
      : this.productService.addProduct(product);

    operation
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.toastr.success('Product saved successfully', 'Success');
          // Reset form first
          this.resetForm();
          // Reset submitting flag immediately
          this.isSubmitting = false;
          // Trigger change detection
          this.cdr.detectChanges();
          // Then reload products to show updated data
          this.loadProducts();
        },
        error: (err) => {
          this.isSubmitting = false;
          this.formErrors = {};

          if (err?.error?.errors && Array.isArray(err?.error?.errors)) {
            // Handle validation errors from backend
            err?.error?.errors.forEach((error: any) => {
              this.formErrors[error.field] = error.message;
            });
          } else {
            let message = this.editingId 
              ? 'Failed to update product' 
              : 'Failed to add product';
            if (err?.error?.message) {
              message = err?.error?.message;
            } else if (err?.error instanceof ProgressEvent) {
              message = 'Cannot reach server. Check if backend is running.';
            }
            this.formErrors['general'] = message ?? 'An error occurred';
          }
          console.error('Error saving product:', err);
          // Trigger change detection for error state
          this.cdr.detectChanges();
        },
      });
  }

  edit(product: Product, event: Event): void {
    event.preventDefault();
    event.stopPropagation();
    event.stopImmediatePropagation();
    
    if (!product.id || this.isSubmitting) {
      return;
    }
    
    this.editingId = product.id;
    this.name = product?.itemName ?? '';
    this.description = product?.description ?? '';
    this.inStock = product.inStock ?? true;
    
    // Scroll to form
    setTimeout(() => {
      const formElement = document.querySelector('.form-card');
      if (formElement) {
        formElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 100);
  }

  delete(product: Product, event: Event): void {
    event.preventDefault();
    event.stopPropagation();
    event.stopImmediatePropagation();
    
    if (!product.id || this.isSubmitting) {
      return;
    }
    // Inline confirm flow: first click asks for confirmation
    if (this.confirmDeleteId !== product.id) {
      this.confirmDeleteId = product.id;
      // auto-cancel confirm after 6 seconds
      setTimeout(() => {
        if (this.confirmDeleteId === product.id) {
          this.confirmDeleteId = null;
          this.cdr.detectChanges();
        }
      }, 6000);
      return;
    }

    this.isSubmitting = true;

    this.productService.deleteProduct(product.id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.toastr.success('Product deleted successfully', 'Success');
          // Reset submitting flag immediately
          this.isSubmitting = false;
          this.confirmDeleteId = null;
          // Trigger change detection
          this.cdr.detectChanges();
          // Reload products to reflect the deletion
          this.loadProducts();
        },
        error: (err) => {
          this.isSubmitting = false;
          let message = 'Failed to delete product';
          if (err?.error?.message) {
            message = err?.error?.message;
          } else if (err?.error instanceof ProgressEvent) {
            message = 'Cannot reach server. Check if backend is running.';
          }
          this.toastr.error(message, 'Error');
          console.error('Error deleting product:', err);
          this.confirmDeleteId = null;
          // Trigger change detection for error state
          this.cdr.detectChanges();
        },
      });
  }

  cancelDeleteConfirm() {
    this.confirmDeleteId = null;
  }

  prevPage() {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.loadProducts();
    }
  }

  nextPage() {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
      this.loadProducts();
    }
  }

  goToPage(n: number) {
    if (n >= 1 && n <= this.totalPages) {
      this.currentPage = n;
      this.loadProducts();
    }
  }

  logout() {
    this.authService.logout();
  }
  
  // Expose authService for template
  get auth() {
    return this.authService;
  }
}

