from django.contrib import admin
from django.http import HttpResponse
from django.utils.html import format_html
from django.db.models import Avg, Count, Q
import csv
from .models import Product, Order, OrderItem, Review, Category, ProductVariant, ExtraOption


class ReviewInline(admin.TabularInline):
    model = Review
    extra = 0
    readonly_fields = ("created_at",)


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ("id", "image_preview", "name", "category", "price", "is_active", "average_rating_admin", "reviews_count_admin")
    list_filter = ("is_active", "category")
    search_fields = ("name", "description")
    inlines = [ReviewInline]
    filter_horizontal = ("extras",)
    actions = ["mark_active", "mark_inactive"]

    @admin.display(description="Image")
    def image_preview(self, obj: Product):
        # Prefer uploaded image; fall back to image_url
        try:
            if obj.image:
                return format_html('<img src="{}" style="height:40px;border-radius:4px;" />', obj.image.url)
            if obj.image_url:
                return format_html('<img src="{}" style="height:40px;border-radius:4px;" />', obj.image_url)
        except Exception:
            pass
        return "—"

    @admin.display(description="Avg Rating")
    def average_rating_admin(self, obj: Product):
        agg = obj.reviews.aggregate(avg=Avg('rating'))
        return round(agg['avg'], 1) if agg['avg'] is not None else "—"

    @admin.display(description="Reviews")
    def reviews_count_admin(self, obj: Product):
        return obj.reviews.aggregate(c=Count('id'))['c'] or 0

    def mark_active(self, request, queryset):
        updated = queryset.update(is_active=True)
        self.message_user(request, f"Activated {updated} product(s).")
    mark_active.short_description = "Mark selected products as Active"

    def mark_inactive(self, request, queryset):
        updated = queryset.update(is_active=False)
        self.message_user(request, f"Deactivated {updated} product(s).")
    mark_inactive.short_description = "Mark selected products as Inactive"


class OrderItemInline(admin.TabularInline):
    model = OrderItem
    extra = 0
    readonly_fields = ("line_total",)
    autocomplete_fields = ("product", "variant")


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = (
        "id", "customer_name", "customer_email", "phone",
        "delivery_method", "city", "items_count", "total", "payment_status", "created_at", "stripe_link"
    )
    list_display_links = ("id", "customer_name")
    list_editable = ("payment_status",)
    list_filter = ("delivery_method", "payment_status", "city")
    search_fields = ("customer_name", "customer_email", "phone", "city", "notes", "stripe_payment_intent_id")
    ordering = ("-created_at",)
    date_hierarchy = "created_at"
    inlines = [OrderItemInline]
    readonly_fields = ("total", "created_at")

    fieldsets = (
        ("Customer", {
            "fields": ("customer_name", "customer_email", "phone"),
        }),
        ("Delivery", {
            "fields": ("delivery_method", "address_line1", "address_line2", "city", "postal_code", "scheduled_time"),
        }),
        ("Payment", {
            "fields": ("payment_status", "stripe_payment_intent_id"),
        }),
        ("Notes", {
            "fields": ("notes",),
        }),
        ("Totals & Meta", {
            "fields": ("total", "created_at"),
        }),
    )

    @admin.display(description="Stripe")
    def stripe_link(self, obj: Order):
        if not obj.stripe_payment_intent_id:
            return "—"
        # Link to PaymentIntent in Stripe test dashboard
        url = f"https://dashboard.stripe.com/test/payments/{obj.stripe_payment_intent_id}"
        return format_html('<a href="{}" target="_blank">View</a>', url)

    @admin.display(description="Items")
    def items_count(self, obj: Order):
        return obj.items.count()

    class HasNotesFilter(admin.SimpleListFilter):
        title = 'has notes'
        parameter_name = 'has_notes'

        def lookups(self, request, model_admin):
            return (
                ('yes', 'Yes'),
                ('no', 'No'),
            )

        def queryset(self, request, queryset):
            value = self.value()
            if value == 'yes':
                return queryset.exclude(notes="").exclude(notes__isnull=True)
            if value == 'no':
                return queryset.filter(Q(notes="") | Q(notes__isnull=True))
            return queryset

    actions = ["mark_as_succeeded", "mark_as_failed", "export_orders_csv"]

    def mark_as_succeeded(self, request, queryset):
        updated = queryset.update(payment_status="succeeded")
        self.message_user(request, f"Marked {updated} order(s) as succeeded.")
    mark_as_succeeded.short_description = "Mark selected orders as payment succeeded"

    def mark_as_failed(self, request, queryset):
        updated = queryset.update(payment_status="failed")
        self.message_user(request, f"Marked {updated} order(s) as failed.")
    mark_as_failed.short_description = "Mark selected orders as payment failed"

    def export_orders_csv(self, request, queryset):
        response = HttpResponse(content_type='text/csv')
        response['Content-Disposition'] = 'attachment; filename=orders.csv'
        writer = csv.writer(response)
        writer.writerow([
            'ID', 'Created', 'Customer', 'Email', 'Phone',
            'Delivery', 'City', 'Total', 'Payment Status', 'Intent ID', 'Items Count'
        ])
        for o in queryset:
            writer.writerow([
                o.id, o.created_at, o.customer_name, o.customer_email, o.phone,
                o.delivery_method, o.city, o.total, o.payment_status, o.stripe_payment_intent_id or '', o.items.count()
            ])
        return response
    export_orders_csv.short_description = "Export selected orders to CSV"


@admin.register(Review)
class ReviewAdmin(admin.ModelAdmin):
    list_display = ("id", "product", "rating", "customer_name", "created_at")
    list_filter = ("rating", "product")
    search_fields = ("customer_name", "comment")
admin.site.site_header = "Zani's Eatery Admin"
admin.site.site_title = "Zani's Eatery Admin"
admin.site.index_title = "Dashboard"


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ("id", "name", "slug", "is_active")
    list_filter = ("is_active",)
    search_fields = ("name", "slug")


@admin.register(ExtraOption)
class ExtraOptionAdmin(admin.ModelAdmin):
    list_display = ("id", "name", "price_delta", "is_active")
    list_filter = ("is_active",)
    search_fields = ("name",)


@admin.register(ProductVariant)
class ProductVariantAdmin(admin.ModelAdmin):
    list_display = ("id", "product", "name", "price_delta", "is_active")
    list_filter = ("is_active", "product")
    search_fields = ("name", "product__name")