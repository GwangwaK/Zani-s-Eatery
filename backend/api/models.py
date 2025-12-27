from django.db import models
from django.utils import timezone



class Category(models.Model):
    name = models.CharField(max_length=80, unique=True)
    slug = models.SlugField(max_length=80, unique=True)
    is_active = models.BooleanField(default=True)

    def __str__(self):
        return self.name


class ExtraOption(models.Model):
    name = models.CharField(max_length=100, unique=True)
    price_delta = models.DecimalField(max_digits=8, decimal_places=2, default=0)
    is_active = models.BooleanField(default=True)

    def __str__(self):
        sign = '+' if self.price_delta >= 0 else '-'
        return f"{self.name} ({sign}R{abs(self.price_delta)})"


class Product(models.Model):
    name = models.CharField(max_length=120)
    description = models.TextField(blank=True)
    price = models.DecimalField(max_digits=8, decimal_places=2)
    image = models.ImageField(upload_to='products/', blank=True, null=True)
    image_url = models.URLField(blank=True)
    is_active = models.BooleanField(default=True)
    category = models.ForeignKey('Category', related_name='products', on_delete=models.SET_NULL, null=True, blank=True)
    extras = models.ManyToManyField('ExtraOption', related_name='products', blank=True)

    def __str__(self):
        return self.name


class ProductVariant(models.Model):
    product = models.ForeignKey(Product, related_name='variants', on_delete=models.CASCADE)
    name = models.CharField(max_length=80)
    price_delta = models.DecimalField(max_digits=8, decimal_places=2, default=0)
    is_active = models.BooleanField(default=True)

    class Meta:
        unique_together = ('product', 'name')

    def __str__(self):
        sign = '+' if self.price_delta >= 0 else '-'
        return f"{self.product.name} - {self.name} ({sign}R{abs(self.price_delta)})"


class Order(models.Model):
    created_at = models.DateTimeField(auto_now_add=True)
    customer_name = models.CharField(max_length=120, blank=True)
    customer_email = models.EmailField(blank=True)
    # Customer flow fields
    DELIVERY_CHOICES = (
        ('delivery', 'Delivery'),
        ('collection', 'Collection'),
    )
    delivery_method = models.CharField(max_length=20, choices=DELIVERY_CHOICES, default='delivery')
    phone = models.CharField(max_length=20, blank=True)
    address_line1 = models.CharField(max_length=200, blank=True)
    address_line2 = models.CharField(max_length=200, blank=True)
    city = models.CharField(max_length=120, blank=True)
    postal_code = models.CharField(max_length=20, blank=True)
    scheduled_time = models.DateTimeField(null=True, blank=True)
    notes = models.TextField(blank=True)
    total = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    payment_status = models.CharField(max_length=20, default='pending')  # pending|succeeded|failed
    stripe_payment_intent_id = models.CharField(max_length=64, blank=True, null=True)

    def __str__(self):
        return f"Order #{self.id} - {self.created_at:%Y-%m-%d}"


class OrderItem(models.Model):
    order = models.ForeignKey(Order, related_name='items', on_delete=models.CASCADE)
    product = models.ForeignKey(Product, on_delete=models.PROTECT)
    variant = models.ForeignKey('ProductVariant', related_name='order_items', on_delete=models.SET_NULL, null=True, blank=True)
    extras = models.ManyToManyField('ExtraOption', related_name='order_items', blank=True)
    unit_price = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    quantity = models.PositiveIntegerField(default=1)
    line_total = models.DecimalField(max_digits=10, decimal_places=2, default=0)

    def __str__(self):
        v = f" ({self.variant.name})" if self.variant else ""
        return f"{self.quantity} x {self.product.name}{v}"


class Review(models.Model):
    product = models.ForeignKey(Product, related_name='reviews', on_delete=models.CASCADE)
    rating = models.PositiveSmallIntegerField()
    comment = models.TextField(blank=True)
    customer_name = models.CharField(max_length=120, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Review {self.rating}/5 for {self.product.name}"


class OTPCode(models.Model):
    phone = models.CharField(max_length=20, db_index=True)
    code = models.CharField(max_length=6)
    created_at = models.DateTimeField(auto_now_add=True)
    expires_at = models.DateTimeField()
    attempts = models.PositiveIntegerField(default=0)
    is_used = models.BooleanField(default=False)

    def is_expired(self):
        return timezone.now() >= self.expires_at

    def __str__(self):
        return f"OTP for {self.phone} ({'used' if self.is_used else 'active'})"